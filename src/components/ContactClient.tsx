"use client";

import { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Camera,
  CheckCircle2,
  Loader2,
} from "lucide-react";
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
    "Hi Metro The Salon! I'd like to share a reference photo / current hair photo for a stylist recommendation and ₹ estimate."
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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-copper)]">
          {t.contactPage.eyebrow}
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[var(--text-primary)] sm:text-5xl">
          {t.contactPage.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {t.contactPage.subtitle}
        </p>
      </div>

      {/* WhatsApp Photo Pre-Diagnosis Banner */}
      <div className="mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-emerald-500/35 bg-emerald-950/20 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#25D366]/20 text-[#25D366]">
            <Camera className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
              {t.contactPage.photoConsultTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {t.contactPage.photoConsultDesc}
            </p>
          </div>
        </div>
        <a
          href={photoWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-semibold text-[#062111]"
        >
          <MessageCircle className="h-4 w-4" />
          {t.contactPage.photoConsultCta}
        </a>
      </div>

      {/* Two-Column Split */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Salon Contact Info */}
        <div className="rounded-3xl bg-[#0a1f19] p-8 text-[#f5f0e6] lg:col-span-5">
          <h2 className="font-serif text-3xl font-semibold text-[#d4a672]">
            Metro House, Maninagar
          </h2>
          <ul className="mt-6 space-y-4 text-sm text-[#d3ddd8]">
            <li className="flex items-start gap-3">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#d4a672]" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-[#d4a672]" />
              <a
                href={`tel:${settings.receptionPhone.replace(/\s+/g, "")}`}
                className="hover:text-[#d4a672]"
              >
                Reception: {settings.receptionPhone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-[#d4a672]" />
              <a
                href={`tel:${settings.mobilePhone.replace(/\s+/g, "")}`}
                className="hover:text-[#d4a672]"
              >
                Mobile / WhatsApp: {settings.mobilePhone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-[#d4a672]" />
              <a href={`mailto:${settings.email}`} className="hover:text-[#d4a672]">
                {settings.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Clock className="h-4 w-4 shrink-0 text-[#d4a672]" />
              <span>{settings.hoursLabel}</span>
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={settings.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-copper inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              <MapPin className="h-4 w-4" />
              {t.sections.getDirections}
            </a>
            <a
              href={`tel:${settings.mobilePhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-medium text-white hover:border-[#d4a672]"
            >
              <Phone className="h-4 w-4" />
              {t.sections.callReception}
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="surface-card rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-serif text-3xl font-semibold text-[var(--text-primary)]">
            {t.contactPage.sendMessage}
          </h2>

          {sent ? (
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-emerald-500/15 p-5 text-sm text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <p>{t.contactPage.sentSuccess}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.booking.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.booking.phoneLabel} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91"
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.booking.emailOptional}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.contactPage.serviceInterest}
                  </label>
                  <select
                    value={serviceInterest}
                    onChange={(e) => setServiceInterest(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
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
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  {t.contactPage.preferredTime}
                </label>
                <input
                  type="text"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  placeholder="e.g., Saturday afternoon around 4 PM"
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  {t.contactPage.messageLabel} *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                />
              </div>

              {error && <p className="text-xs text-red-500">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="btn-copper inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {t.contactPage.submit}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Full Width Map */}
      <div className="mt-12 overflow-hidden rounded-3xl border border-[var(--border-subtle)]">
        <iframe
          title="Metro The Salon Location Map"
          src="https://www.google.com/maps?q=Metro+The+Salon,+Maninagar,+Ahmedabad&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[360px] w-full border-0"
        />
      </div>
    </div>
  );
}
