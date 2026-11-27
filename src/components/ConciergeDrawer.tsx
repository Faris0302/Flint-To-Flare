import { FormEvent, useEffect, useRef, useState } from 'react';
import { MessageSquare, RotateCcw, Send, Sparkles, X } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  model?: string;
}

type ConciergeMode = 'concierge' | 'quick';

const STARTER_PROMPTS = [
  'Which ring size & finish holds up best for daily wear?',
  'Compare the Apex T700 Paddle vs the Flare Lite Control Paddle.',
  'How should I care for sand-cast brass and unfilled travertine?',
];

interface ConciergeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ConciergeDrawer({ isOpen, onClose }: ConciergeDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Welcome to Flint To Flare Studio. Ask about 18k gold vermeil ring sizing, home object care, or selecting between our 14 mm and 16 mm carbon pickleball paddles.',
      model: 'gemini-4-hydrogen',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [mode, setMode] = useState<ConciergeMode>('concierge');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, isSending]);

  async function submitMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isSending) {
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputValue('');
    setIsSending(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          messages: nextHistory
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        model?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setErrorMessage(
          data.error ?? `Unable to get a concierge reply (${response.status}).`,
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: data.reply!,
          model: data.model,
        },
      ]);
    } catch {
      setErrorMessage(
        'Network issue while contacting Studio Concierge. Please try again.',
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitMessage(inputValue);
  }

  function handleResetThread() {
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: 'Started a fresh studio session. What can I help you compare across our jewellery, home objects, or pickleball paddles?',
        model: mode === 'quick' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen',
      },
    ]);
    setErrorMessage(null);
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Flint To Flare Studio Concierge"
    >
      <div
        className="fixed inset-0 bg-black/35"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-[#F8F7F4] h-full flex flex-col border-l border-black/15 shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 bg-[#141413] text-white flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F0C89B]" />
              <h2 className="font-display text-xl font-semibold">
                Studio Concierge
              </h2>
            </div>
            <p className="text-[11px] text-white/70">
              Material Specialist · Sizing · Paddle Specs
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetThread}
              aria-label="Clear conversation history"
              title="New conversation"
              className="w-8 h-8 inline-flex items-center justify-center border border-white/20 text-white/80 hover:text-white hover:border-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Studio Concierge"
              className="w-8 h-8 inline-flex items-center justify-center border border-white/20 text-white/80 hover:text-white hover:border-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Response Mode Selector */}
        <div className="px-6 py-2.5 bg-[#EFECE6] border-b border-black/[0.08] flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium text-[#5E5A53]">
            Assistant Mode
          </span>
          <div
            role="group"
            aria-label="Concierge response speed"
            className="inline-flex bg-white border border-black/10 p-0.5"
          >
            <button
              type="button"
              aria-pressed={mode === 'concierge'}
              onClick={() => setMode('concierge')}
              className={`px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                mode === 'concierge'
                  ? 'bg-[#141413] text-white'
                  : 'text-[#5E5A53] hover:text-[#141413]'
              }`}
            >
              Detailed
            </button>
            <button
              type="button"
              aria-pressed={mode === 'quick'}
              onClick={() => setMode('quick')}
              className={`px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                mode === 'quick'
                  ? 'bg-[#B85D19] text-white'
                  : 'text-[#5E5A53] hover:text-[#141413]'
              }`}
            >
              Quick Spec
            </button>
          </div>
        </div>

        {/* Scrollable Thread */}
        <div
          role="log"
          aria-live="polite"
          aria-label="Concierge conversation thread"
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] font-medium text-[#6B6760] mb-1">
                  {isUser ? 'You' : 'Studio Concierge'}
                </span>
                <div
                  className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[#141413] text-white'
                      : 'bg-white border border-black/[0.08] text-[#141413]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {isSending ? (
            <div className="flex flex-col items-start">
              <span className="text-[11px] font-medium text-[#6B6760] mb-1">
                Studio Concierge
              </span>
              <div className="bg-white border border-black/[0.08] px-4 py-3 space-y-2 w-56">
                <div className="h-3 w-44 bg-[#EAE7E0] skeleton-shimmer" />
                <div className="h-3 w-32 bg-[#EAE7E0] skeleton-shimmer" />
              </div>
            </div>
          ) : null}

          {errorMessage ? (
            <div
              role="alert"
              className="bg-[#FDF1ED] border border-[#B85D19]/35 px-4 py-3 text-xs text-[#7D350A]"
            >
              {errorMessage}
            </div>
          ) : null}

          {messages.length === 1 && !isSending ? (
            <div className="pt-2 space-y-2">
              <p className="text-[11px] font-medium text-[#6B6760]">
                Suggested Questions
              </p>
              <div className="flex flex-col gap-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void submitMessage(prompt)}
                    className="text-left px-3.5 py-2.5 text-xs text-[#141413] bg-white border border-black/10 hover:border-[#B85D19] hover:text-[#B85D19] transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 text-[#B85D19]" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div ref={threadEndRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleFormSubmit}
          className="p-4 border-t border-black/[0.08] bg-white flex items-center gap-2"
        >
          <label htmlFor="concierge-input" className="sr-only">
            Ask Studio Concierge
          </label>
          <input
            id="concierge-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about sizing, care, or paddles..."
            disabled={isSending}
            className="flex-1 px-3 py-2.5 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
          />
          <button
            type="submit"
            disabled={isSending || inputValue.trim().length === 0}
            aria-label="Send message"
            className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#B85D19] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
