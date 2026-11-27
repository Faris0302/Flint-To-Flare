import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageSquare, Send } from 'lucide-react';
import { VirginiaMap } from '../components/VirginiaMap';
import {
  CONTACT_TOPICS,
  type ContactFieldErrors,
  type ContactFormState,
  validateContactForm,
} from '../utils/contact';

interface InquiryReceipt {
  referenceId: string;
  fullName: string;
  email: string;
  topic: string;
}

interface ContactPageProps {
  onOpenConcierge: () => void;
}

const INITIAL_FORM: ContactFormState = {
  fullName: '',
  email: '',
  topic: 'Order & Sizing Help',
  orderReference: '',
  message: '',
};

export function ContactPage({ onOpenConcierge }: ContactPageProps) {
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validation = validateContactForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as {
        referenceId?: string;
        error?: string;
        errors?: ContactFieldErrors;
      };

      if (!response.ok || !data.referenceId) {
        if (data.errors) {
          setErrors(data.errors);
        }
        setSubmitError(
          data.error ?? 'Unable to submit your inquiry right now. Please try again.',
        );
        return;
      }

      setReceipt({
        referenceId: data.referenceId,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        topic: form.topic,
      });
      setForm(INITIAL_FORM);
    } catch {
      setSubmitError(
        'Network error while sending your message. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-12">
      <header className="space-y-3 border-b border-black/[0.08] pb-8">
        <p className="text-xs font-medium text-[#B85D19]">
          Studio Desk &amp; Client Care
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141413]">
          Contact Us
        </h1>
        <p className="text-sm sm:text-base text-[#5E5A53] max-w-2xl leading-relaxed">
          Based in Virginia, USA—write directly to our studio team for ring
          sizing, custom metal finishes, brass and travertine care, or wholesale
          pickleball paddle inquiries.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Form / Receipt Column */}
        <div className="lg:col-span-7 bg-white border border-black/[0.08] p-6 sm:p-8">
          {receipt ? (
            <div className="py-8 space-y-5" role="status" aria-live="polite">
              <div className="inline-flex items-center gap-2 text-[#B85D19]">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Message Received
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-3xl font-semibold text-[#141413]">
                  Thank you, {receipt.fullName}.
                </h2>
                <p className="text-sm text-[#5E5A53] leading-relaxed">
                  Your note regarding <strong className="text-[#141413]">{receipt.topic}</strong> has
                  been logged under reference{' '}
                  <span className="font-mono text-[#141413] font-medium">
                    {receipt.referenceId}
                  </span>
                  . Our studio team will reply to {receipt.email} within one
                  business day.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#141413] hover:bg-[#B85D19] transition-colors cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#141413]"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    aria-invalid={Boolean(errors.fullName)}
                    placeholder="Maya Lin"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                  />
                  {errors.fullName ? (
                    <p className="text-xs text-[#A63A1E]">{errors.fullName}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[#141413]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    aria-invalid={Boolean(errors.email)}
                    placeholder="maya@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                  />
                  {errors.email ? (
                    <p className="text-xs text-[#A63A1E]">{errors.email}</p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-medium text-[#141413]"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={form.topic}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        topic: e.target.value as ContactFormState['topic'],
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413] cursor-pointer"
                  >
                    {CONTACT_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-order-ref"
                    className="block text-xs font-medium text-[#141413]"
                  >
                    Order Reference (Optional)
                  </label>
                  <input
                    id="contact-order-ref"
                    type="text"
                    value={form.orderReference}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        orderReference: e.target.value,
                      }))
                    }
                    placeholder="e.g. FTF-1048"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[#141413]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  aria-invalid={Boolean(errors.message)}
                  placeholder="Share sizing questions, finish requests, or order details..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-black/15 text-[#141413] resize-y"
                />
                {errors.message ? (
                  <p className="text-xs text-[#A63A1E]">{errors.message}</p>
                ) : null}
              </div>

              {submitError ? (
                <div
                  role="alert"
                  className="bg-[#FDF1ED] border border-[#B85D19]/35 px-4 py-3 text-xs text-[#7D350A]"
                >
                  {submitError}
                </div>
              ) : null}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold text-white bg-[#141413] hover:bg-[#B85D19] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Sending Inquiry...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Studio Info Sidebar */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-[#EFECE6] border border-black/[0.08] p-6 sm:p-7 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              Direct Channels
            </h2>

            <div className="space-y-4 text-sm text-[#4C4943]">
              <div className="pb-4 border-b border-black/[0.08] space-y-1">
                <p className="text-xs font-medium text-[#6B6760]">
                  Client Care &amp; Orders
                </p>
                <a
                  href="mailto:studio@flinttoflare.com"
                  className="inline-flex items-center gap-2 font-medium text-[#141413] hover:text-[#B85D19]"
                >
                  <Mail className="w-4 h-4 text-[#B85D19]" />
                  <span>studio@flinttoflare.com</span>
                </a>
              </div>

              <div className="pb-4 border-b border-black/[0.08] space-y-1">
                <p className="text-xs font-medium text-[#6B6760]">
                  Headquarters &amp; Dispatch
                </p>
                <p className="inline-flex items-center gap-2 text-[#141413] font-medium">
                  <MapPin className="w-4 h-4 text-[#B85D19]" />
                  <span>Virginia, USA</span>
                </p>
              </div>

              <div className="pb-4 border-b border-black/[0.08] space-y-1">
                <p className="text-xs font-medium text-[#6B6760]">
                  Studio Hours
                </p>
                <p className="text-[#141413] font-medium">
                  Monday – Friday · 9:00 AM – 6:00 PM ET
                </p>
                <p className="text-xs text-[#5E5A53]">
                  All messages receive a human reply within one business day.
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-[#6B6760]">
                  Dispatch &amp; Exchanges
                </p>
                <p className="text-xs text-[#5E5A53] leading-relaxed">
                  Complimentary tracked shipping on orders over $200. Unworn
                  jewellery, boxed home goods, and unplayed paddles may be
                  exchanged or returned within 30 days.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#161514] text-white p-6 sm:p-7 space-y-3">
            <p className="text-xs font-medium text-[#F0C89B]">
              Immediate Sizing &amp; Paddle Help
            </p>
            <h3 className="font-display text-2xl font-semibold">
              Need an answer right away?
            </h3>
            <p className="text-xs text-white/75 leading-relaxed">
              Ask our Studio Concierge to compare 14 mm vs 16 mm T700 paddle
              cores, ring sizes, or brass care before placing your order.
            </p>
            <button
              type="button"
              onClick={onOpenConcierge}
              className="mt-1 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#B85D19] hover:bg-[#9D4D12] transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask Studio Concierge</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Virginia HQ Interactive Map */}
      <section className="pt-4 border-t border-black/[0.08] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#B85D19]">
              United States Headquarters
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#141413]">
              Based in Virginia, USA
            </h2>
          </div>
          <p className="text-xs text-[#5E5A53] max-w-md">
            Flint To Flare operates out of Virginia, coordinating fine jewellery,
            sand-cast home goods, and raw carbon pickleball shipments nationwide.
          </p>
        </div>

        <VirginiaMap />
      </section>
    </div>
  );
}
