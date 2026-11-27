import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';
import { PRODUCTS } from './src/data/products.ts';
import { filterProducts, sortProducts } from './src/utils/catalog.ts';
import {
  type ContactFormState,
  validateContactForm,
} from './src/utils/contact.ts';
import type { AudienceFocus, CategorySlug, SortOption } from './src/types/store.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

type ChatRole = 'user' | 'model';
interface ChatMessagePayload {
  role: ChatRole;
  text: string;
}

const CATALOG_BRIEF = PRODUCTS.map(
  (p) =>
    `- ${p.name} ($${p.price}, ${p.categoryLabel}, ${p.audienceLabel}, Material: ${p.material}${p.editionNote ? `, ${p.editionNote}` : ''}): ${p.shortDescription} Care: ${p.careNote} Variants: ${p.variants.map((v) => v.label).join('; ')}`,
).join('\n');

const CONCIERGE_SYSTEM_INSTRUCTION = [
  'You are the Flint To Flare Studio Concierge, an editorial material and equipment specialist for Flint To Flare.',
  'Flint To Flare designs sculpted jewellery (women’s and unisex fine pieces in 18k gold vermeil, sterling silver, and black onyx), sand-cast brass and travertine home objects, and raw Toray T700 carbon pickleball equipment.',
  'Give clear, grounded guidance on sizing, material care, pickleball core thickness (14 mm speed vs 16 mm control), gifting, 3D Atelier previews (/atelier), and tracked dispatch (free over $200, card or cash on delivery).',
  'Only reference products, prices, materials, and variants listed below. Keep answers concise, warm, and practical without markdown clutter.',
  '',
  'Current Collection:',
  CATALOG_BRIEF,
].join('\n');

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/products', (req, res) => {
    const rawCategory = String(req.query.category ?? 'all');
    const category: CategorySlug =
      rawCategory === 'jewellery' ||
      rawCategory === 'home-goods' ||
      rawCategory === 'pickleball'
        ? rawCategory
        : 'all';

    const rawAudience = String(req.query.audience ?? 'all');
    const audience: AudienceFocus =
      rawAudience === 'women' || rawAudience === 'unisex' ? rawAudience : 'all';

    const rawSort = String(req.query.sortBy ?? 'featured');
    const sortBy: SortOption =
      rawSort === 'price-asc' || rawSort === 'price-desc' ? rawSort : 'featured';

    const searchQuery = String(req.query.q ?? '');

    const filtered = filterProducts(PRODUCTS, {
      category,
      audience: category === 'jewellery' ? audience : 'all',
      searchQuery,
    });
    const sorted = sortProducts(filtered, sortBy);

    res.json({
      products: sorted,
      total: sorted.length,
    });
  });

  app.post('/api/contact', (req, res) => {
    const raw = (req.body ?? {}) as Partial<ContactFormState>;
    const payload: ContactFormState = {
      fullName: typeof raw.fullName === 'string' ? raw.fullName : '',
      email: typeof raw.email === 'string' ? raw.email : '',
      topic: raw.topic ?? 'General Studio Inquiry',
      orderReference:
        typeof raw.orderReference === 'string' ? raw.orderReference.trim() : '',
      message: typeof raw.message === 'string' ? raw.message : '',
    };

    const validation = validateContactForm(payload);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please review the highlighted fields before sending.',
        errors: validation.errors,
      });
      return;
    }

    const referenceId = `INQ-${Math.floor(100000 + Math.random() * 900000)}`;
    res.status(201).json({
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
    });
  });

  app.post('/api/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Studio Concierge is waiting for a Gemini API key. Check Settings > Secrets to attach GEMINI_API_KEY.',
      });
      return;
    }

    const body = req.body as {
      messages?: ChatMessagePayload[];
      mode?: 'concierge' | 'quick';
    };

    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Please include at least one message.' });
      return;
    }

    const sanitized: ChatMessagePayload[] = body.messages
      .filter(
        (m): m is ChatMessagePayload =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0,
      )
      .slice(-24)
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 2000),
      }));

    if (sanitized.length === 0 || sanitized[sanitized.length - 1]?.role !== 'user') {
      res.status(400).json({ error: 'The latest message must come from the user.' });
      return;
    }

    const latestUserMessage = sanitized[sanitized.length - 1]!.text;
    const priorHistory: Content[] = sanitized.slice(0, -1).map((entry) => ({
      role: entry.role,
      parts: [{ text: entry.text }],
    }));

    const model =
      body.mode === 'quick' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';

    const chatConfig =
      model === 'gemini-4-hydrogen'
        ? {
            systemInstruction: CONCIERGE_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          }
        : {
            systemInstruction: CONCIERGE_SYSTEM_INSTRUCTION,
          };

    try {
      let response;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const chat = ai.chats.create({
            model,
            history: priorHistory,
            config: chatConfig,
          });
          response = await chat.sendMessage({ message: latestUserMessage });
          break;
        } catch (innerErr: unknown) {
          const innerMsg =
            innerErr instanceof Error ? innerErr.message : String(innerErr);
          const isTransient =
            innerMsg.includes('503') || innerMsg.includes('UNAVAILABLE');
          if (attempt === 0 && isTransient) {
            await new Promise((r) => setTimeout(r, 700));
            continue;
          }
          throw innerErr;
        }
      }

      const replyText = response?.text?.trim();

      if (!replyText) {
        res.status(502).json({
          error: 'The concierge returned an empty response. Please try phrasing your question again.',
        });
        return;
      }

      res.json({
        reply: replyText,
        model,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach Gemini right now.';
      const status =
        message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
          ? 403
          : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
            ? 429
            : message.includes('503') || message.includes('UNAVAILABLE')
              ? 503
              : 500;

      res.status(status).json({
        error:
          status === 403
            ? 'Gemini API credentials are invalid or restricted. Check Settings > Secrets.'
            : status === 429
              ? 'Concierge rate limit reached. Please wait a moment and try again.'
              : status === 503
                ? 'Studio Concierge is experiencing temporary high demand. Please retry in a moment.'
                : 'Unable to reach Studio Concierge right now. Please try again.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Flint To Flare server listening on http://localhost:${PORT}`);
  });
}

void startServer();
