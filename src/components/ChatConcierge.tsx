"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
            "I can help with services, ₹ rates, or appointments — or connect you with reception on WhatsApp.",
          actions: data.actions || ["book", "whatsapp"],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Concierge is momentarily busy. Reserve a live slot online or message reception directly on WhatsApp.",
          actions: ["book", "whatsapp"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const lastUserMsg =
    [...messages].reverse().find((m) => m.role === "user")?.content ||
    "I'd like assistance from Metro Studio";

  const whatsappHandoffUrl = buildWhatsAppDeepLink(
    whatsappNumber,
    `Hi Metro Studio! I was speaking with your Concierge about: "${lastUserMsg}"`
  );

  return (
    <div className="no-print fixed bottom-14 right-4 z-40 lg:bottom-5 lg:right-6">
      {!open ? (
        /* Architectural Flat Swiss Dock (Zero round bubbles) */
        <div className="flex items-stretch border border-[var(--rule-strong)] bg-[var(--bg-elevated)] shadow-sm">
          <a
            href={buildWhatsAppDeepLink(
              whatsappNumber,
              "Namaste Metro Studio! I'd like to enquire about a session."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="swiss-mono hidden items-center border-r border-[var(--rule)] px-3.5 py-2.5 text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] lg:inline-flex"
          >
            WHATSAPP ↗
          </a>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.chat.buttonLabel}
            className="btn-botanical swiss-mono inline-flex items-center gap-2 px-4 py-2.5"
          >
            <span>{t.chat.buttonLabel}</span>
            <span aria-hidden="true">+</span>
          </button>
        </div>
      ) : (
        <section
          aria-label={t.chat.title}
          className="flex h-[min(76dvh,540px)] w-[min(92vw,400px)] flex-col border border-[var(--rule-strong)] bg-[var(--bg-elevated)] shadow-2xl"
        >
          {/* Swiss Panel Header */}
          <div className="flex items-center justify-between border-b border-[var(--rule-strong)] bg-[var(--bg-page)] px-4 py-3">
            <div>
              <h2 className="font-sans text-sm font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                {t.chat.title}
              </h2>
              <p className="swiss-mono mt-0.5 text-[10px] text-[var(--text-muted)]">
                {t.chat.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge"
              className="swiss-mono border border-[var(--rule)] px-2 py-1 text-[var(--text-primary)] transition hover:border-[var(--rule-strong)]"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-sm"
          >
            {displayedMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <span className="swiss-mono mb-1 text-[10px] text-[var(--text-muted)]">
                  {msg.role === "user" ? "GUEST" : "METRO CONCIERGE"}
                </span>
                <div
                  className={`max-w-[90%] whitespace-pre-line border px-3.5 py-2.5 leading-relaxed ${
                    msg.role === "user"
                      ? "border-[var(--accent-botanical)] bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                      : "border-[var(--rule)] bg-[var(--bg-page)] text-[var(--text-primary)]"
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
                        className="btn-botanical swiss-mono px-3 py-1.5"
                      >
                        {t.chat.bookAction} →
                      </Link>
                    )}
                    {msg.actions.includes("bridal") && (
                      <Link
                        href="/bridal"
                        onClick={() => setOpen(false)}
                        className="btn-swiss-outline swiss-mono px-3 py-1.5"
                      >
                        {t.chat.bridalAction} →
                      </Link>
                    )}
                    {msg.actions.includes("whatsapp") && (
                      <a
                        href={whatsappHandoffUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-swiss-outline swiss-mono px-3 py-1.5"
                      >
                        {t.chat.whatsappAction} ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <p className="swiss-mono text-[var(--text-muted)]">
                CONSULTING CATALOG...
              </p>
            )}

            {messages.length === 0 && (
              <div className="space-y-1.5 border-t border-[var(--rule)] pt-3">
                {t.chat.quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="flex w-full items-center justify-between border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-left text-xs text-[var(--text-secondary)] transition hover:border-[var(--rule-strong)] hover:text-[var(--text-primary)]"
                  >
                    <span>{prompt}</span>
                    <span aria-hidden="true" className="font-mono">
                      →
                    </span>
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
            className="flex items-stretch border-t border-[var(--rule-strong)] bg-[var(--bg-page)]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.placeholder}
              className="flex-1 bg-transparent px-3.5 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="btn-botanical swiss-mono px-4 disabled:opacity-40"
            >
              SEND →
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
