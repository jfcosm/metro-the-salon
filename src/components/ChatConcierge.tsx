"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  X,
  Send,
  Calendar,
  Crown,
  MessageCircle,
  Loader2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";

interface MessageItem {
  role: "user" | "assistant";
  content: string;
  actions?: ("book" | "bridal" | "whatsapp")[];
}

export function ChatConcierge({ whatsappNumber }: { whatsappNumber: string }) {
  const pathname = usePathname();
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const displayedMessages: MessageItem[] = [
    { role: "assistant", content: t.chat.welcome },
    ...messages,
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, open]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const nextMessages: MessageItem[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            "I'd be delighted to assist! Feel free to book online or reach reception on WhatsApp.",
          actions: data.actions || ["book", "whatsapp"],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Our AI Concierge is momentarily busy. You can reserve a live slot directly or message reception on WhatsApp!",
          actions: ["book", "whatsapp"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const lastUserMsg =
    [...messages].reverse().find((m) => m.role === "user")?.content ||
    "I'd like beauty assistance from Metro The Salon";

  const whatsappHandoffUrl = buildWhatsAppDeepLink(
    whatsappNumber,
    `Hi Metro The Salon! I was chatting with your AI Concierge about: "${lastUserMsg}"`
  );

  return (
    <div className="no-print fixed bottom-20 right-4 z-40 lg:bottom-6 lg:right-6">
      {!open ? (
        <div className="flex flex-col items-end gap-2.5">
          {/* Direct WhatsApp Quick Pill (Desktop) */}
          <a
            href={buildWhatsAppDeepLink(
              whatsappNumber,
              "Namaste Metro The Salon! I'd like to book or consult about a service."
            )}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat directly on WhatsApp"
            className="hidden items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-[#062111] shadow-lg transition hover:scale-105 lg:inline-flex"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>

          {/* AI Concierge Launcher */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.chat.buttonLabel}
            className="inline-flex items-center gap-2 rounded-full border border-[#d4a672]/50 bg-[#0b221c] px-4 py-3 text-sm font-medium text-[#f5f0e6] shadow-2xl transition hover:scale-105 hover:border-[#d4a672]"
          >
            <Sparkles className="h-4 w-4 text-[#d4a672]" />
            <span>{t.chat.buttonLabel}</span>
          </button>
        </div>
      ) : (
        <section
          aria-label={t.chat.title}
          className="flex h-[min(78dvh,560px)] w-[min(92vw,390px)] flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0a1f19] px-4 py-3.5 text-[#f5f0e6]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4a672]/50 bg-[#14362c] text-[#d4a672]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif text-base font-semibold leading-tight">
                  {t.chat.title}
                </h2>
                <p className="text-[11px] text-[#b7c4be]">{t.chat.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge"
              className="rounded-full p-1.5 text-[#c8d3ce] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm"
          >
            {displayedMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[86%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-[#0f2f27] text-[#f5f0e6]"
                      : "rounded-bl-sm border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === "assistant" && msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.actions.includes("book") && (
                      <Link
                        href="/book"
                        onClick={() => setOpen(false)}
                        className="btn-copper inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px]"
                      >
                        <Calendar className="h-3 w-3" />
                        {t.chat.bookAction}
                      </Link>
                    )}
                    {msg.actions.includes("bridal") && (
                      <Link
                        href="/bridal"
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#7a1f2b] px-3 py-1 text-[11px] font-medium text-white"
                      >
                        <Crown className="h-3 w-3" />
                        {t.chat.bridalAction}
                      </Link>
                    )}
                    {msg.actions.includes("whatsapp") && (
                      <a
                        href={whatsappHandoffUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#25D366] px-3 py-1 text-[11px] font-semibold text-[#062111]"
                      >
                        <MessageCircle className="h-3 w-3" />
                        {t.chat.whatsappAction}
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-copper)]" />
                <span>Concierge is crafting your recommendation...</span>
              </div>
            )}

            {/* Quick Prompt Chips */}
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {t.chat.quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-left text-xs text-[var(--text-secondary)] transition hover:border-[var(--accent-copper)] hover:text-[var(--text-primary)]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.placeholder}
              className="flex-1 bg-transparent px-2 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="btn-copper inline-flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
