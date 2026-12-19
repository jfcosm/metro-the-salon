"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/context";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";
import type { SiteSettings, ServiceCategory } from "@/db/schema";

export function ContactClient({
  settings,
  categories,
}: {
  settings: SiteSettings;
  categories: ServiceCategory[];
}) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceInterest, setServiceInterest] = useState(
    categories[0]?.name || "Haircuts & Styling"
  );
  const [preferredTime, setPreferredTime] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const photoWhatsAppUrl = buildWhatsAppDeepLink(
    settings.whatsappNumber,
    "Hi Metro Studio! I'd like to share a reference photo / current hair photo for a stylist recommendation and ₹ estimate."
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          serviceInterest,
          preferredTime,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message");
        return;
      }
      setSent(true);
      setName("");
      setPhone("");
      setEmail("");
      setPreferredTime("");
      setMessage("");
    } catch {
      setError("Network error. Please try WhatsApp directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-[var(--rule-strong)] pb-8">
        <span className="swiss-mono text-[var(--text-muted)]">
          {t.contactPage.eyebrow}
        </span>
        <h1 className="swiss-display mt-3 text-4xl uppercase text-[var(--text-primary)] sm:text-6xl">
          {t.contactPage.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)]">
          {t.contactPage.subtitle}
        </p>
      </div>

      {/* WhatsApp Photo Pre-Consultation Strip */}
      <div className="mt-8 flex flex-col justify-between gap-4 border border-[var(--rule-strong)] bg-[var(--bg-subtle)] p-6 sm:flex-row sm:items-center">
        <div>
          <span className="swiss-mono text-[var(--text-muted)]">
            DIRECT WHATSAPP DIAGNOSTIC
          </span>
          <h2 className="mt-1 text-xl font-semibold uppercase tracking-tight">
            {t.contactPage.photoConsultTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-[var(--text-secondary)] sm:text-sm">
            {t.contactPage.photoConsultDesc}
          </p>
        </div>
        <a
          href={photoWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-botanical swiss-mono shrink-0 px-6 py-3.5 text-center"
        >
          {t.contactPage.photoConsultCta} ↗
        </a>
      </div>

      {/* 12-Col Swiss Split */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="bg-[#0c0d0c] p-8 text-[#f5f4f0] lg:col-span-5">
          <span className="swiss-mono text-[#a6aba6]">STUDIO ADDRESS</span>
          <h2 className="swiss-heading mt-2 text-3xl uppercase">
            Metro House, Maninagar
          </h2>

          <dl className="mt-8 divide-y divide-white/15 border-y border-white/15 text-sm">
            <div className="py-3.5">
              <dt className="swiss-mono text-[#a6aba6]">LOCATION</dt>
              <dd className="mt-1 text-[#d9ddd8]">{settings.address}</dd>
            </div>
            <div className="flex justify-between py-3.5">
              <dt className="swiss-mono text-[#a6aba6]">RECEPTION</dt>
              <dd className="font-mono">
                <a href={`tel:${settings.receptionPhone.replace(/\s+/g, "")}`}>
                  {settings.receptionPhone}
                </a>
              </dd>
            </div>
            <div className="flex justify-between py-3.5">
              <dt className="swiss-mono text-[#a6aba6]">MOBILE / WA</dt>
              <dd className="font-mono">
                <a href={`tel:${settings.mobilePhone.replace(/\s+/g, "")}`}>
                  {settings.mobilePhone}
                </a>
              </dd>
            </div>
            <div className="flex justify-between py-3.5">
              <dt className="swiss-mono text-[#a6aba6]">EMAIL</dt>
              <dd className="font-mono">
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="swiss-mono text-[#a6aba6]">HOURS</dt>
              <dd className="mt-1 font-mono text-xs">{settings.hoursLabel}</dd>
            </div>
          </dl>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <a
              href={settings.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-botanical swiss-mono flex items-center justify-center py-3.5"
            >
              {t.sections.getDirections} ↗
            </a>
            <a
              href={`tel:${settings.mobilePhone.replace(/\s+/g, "")}`}
              className="swiss-mono flex items-center justify-center border border-white/30 py-3.5 text-[#f5f4f0] hover:bg-[#f5f4f0] hover:text-[#0c0d0c]"
            >
              {t.sections.callReception}
            </a>
          </div>
        </div>

        <div className="swiss-panel-strong p-6 sm:p-8 lg:col-span-7">
          <h2 className="swiss-heading text-2xl uppercase">
            {t.contactPage.sendMessage}
          </h2>

          {sent ? (
            <div className="mt-6 border border-[var(--rule-strong)] bg-[var(--bg-subtle)] p-5 text-sm">
              {t.contactPage.sentSuccess}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="swiss-mono block text-[var(--text-muted)]">
                    {t.booking.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>
                <div>
                  <label className="swiss-mono block text-[var(--text-muted)]">
                    {t.booking.phoneLabel} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91"
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="swiss-mono block text-[var(--text-muted)]">
                    {t.booking.emailOptional}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>
                <div>
                  <label className="swiss-mono block text-[var(--text-muted)]">
                    {t.contactPage.serviceInterest}
                  </label>
                  <select
                    value={serviceInterest}
                    onChange={(e) => setServiceInterest(e.target.value)}
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="swiss-mono block text-[var(--text-muted)]">
                  {t.contactPage.preferredTime}
                </label>
                <input
                  type="text"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  placeholder="Saturday afternoon around 4 PM IST"
                  className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                />
              </div>

              <div>
                <label className="swiss-mono block text-[var(--text-muted)]">
                  {t.contactPage.messageLabel} *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                />
              </div>

              {error && <p className="font-mono text-xs text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="btn-botanical swiss-mono px-8 py-3.5 disabled:opacity-60"
              >
                {submitting ? "SENDING..." : `${t.contactPage.submit} →`}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Sharp Map */}
      <div className="mt-12 border border-[var(--rule-strong)]">
        <iframe
          title="Metro Studio Location Map"
          src="https://www.google.com/maps?q=Metro+The+Salon,+Maninagar,+Ahmedabad&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[360px] w-full border-0 grayscale-[30%]"
        />
      </div>
    </div>
  );
}
