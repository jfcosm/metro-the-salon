"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import {
  Crown,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  Loader2,
  Calendar,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import {
  BridalEstimateInput,
  calculateBridalEstimate,
  formatInr,
} from "@/lib/booking/engine";
import type { SiteSettings } from "@/db/schema";

const EVENT_OPTIONS = [
  "Engagement / Ring Ceremony",
  "Mehendi",
  "Haldi",
  "Sangeet / Garba",
  "Wedding Day (Pheras)",
  "Reception",
];

const TIER_OPTIONS: BridalEstimateInput["makeupTier"][] = [
  "HD Luxury",
  "Airbrush Couture",
  "Signature Editorial",
];

export function BridalClient({ settings }: { settings: SiteSettings }) {
  const { t } = useI18n();

  const [packageType, setPackageType] =
    useState<BridalEstimateInput["packageType"]>("bridal");
  const [eventsSelected, setEventsSelected] = useState<string[]>([
    "Sangeet / Garba",
    "Wedding Day (Pheras)",
  ]);
  const [makeupTier, setMakeupTier] =
    useState<BridalEstimateInput["makeupTier"]>("Airbrush Couture");
  const [venueType, setVenueType] =
    useState<BridalEstimateInput["venueType"]>("In-Salon Bridal Suite");
  const [familyMembersCount, setFamilyMembersCount] = useState(2);
  const [trialRequested, setTrialRequested] = useState(true);
  const [eventDate, setEventDate] = useState("2026-12-28");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    enquiryCode: string;
    whatsappUrl: string;
  } | null>(null);

  const estimate = useMemo(
    () =>
      calculateBridalEstimate({
        packageType,
        eventsSelected: eventsSelected.length ? eventsSelected : ["Wedding Day (Pheras)"],
        makeupTier,
        venueType,
        familyMembersCount,
        trialRequested,
      }),
    [
      packageType,
      eventsSelected,
      makeupTier,
      venueType,
      familyMembersCount,
      trialRequested,
    ]
  );

  const toggleEvent = (ev: string) => {
    setEventsSelected((prev) =>
      prev.includes(ev)
        ? prev.length > 1
          ? prev.filter((item) => item !== ev)
          : prev
        : [...prev, ev]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/bridal-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          packageType,
          eventDate,
          eventsSelected,
          makeupTier,
          venueType,
          familyMembersCount,
          trialRequested,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry");
        return;
      }
      setResult({
        enquiryCode: data.enquiry.enquiryCode,
        whatsappUrl: data.whatsappUrl,
      });
    } catch {
      setError("Network error. Please try again or reach us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  void settings;

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#0a1f19] py-16 text-[#f5f0e6] lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d4a672]/40 bg-[#7a1f2b]/50 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#f5d8b2]">
              <Crown className="h-3.5 w-3.5" />
              {t.bridalPage.eyebrow}
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-6xl">
              {t.bridalPage.title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#c8d3ce] sm:text-base">
              {t.bridalPage.subtitle}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-white/10">
              <Image
                src="/images/bridal-look.jpg"
                alt="Gujarati Bride Couture Look"
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative mt-6 aspect-[3/4] overflow-hidden rounded-3xl border border-white/10">
              <Image
                src="/images/bridal-suite.jpg"
                alt="Metro House Private Bridal Suite"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Bridal Estimator */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-copper)]">
            <Sparkles className="h-3.5 w-3.5" />
            Live Package Configurator
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
            {t.bridalPage.estimatorTitle}
          </h2>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            {t.bridalPage.estimatorSubtitle}
          </p>
        </div>

        {result ? (
          <div className="surface-card mt-10 max-w-2xl rounded-3xl p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-serif text-3xl font-semibold text-[var(--text-primary)]">
              {t.bridalPage.successTitle}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {t.bridalPage.successBody}
            </p>
            <div className="mt-5 rounded-2xl bg-[var(--bg-subtle)] p-4 text-sm">
              <p>
                <strong>Reference:</strong> {result.enquiryCode}
              </p>
              <p className="mt-1">
                <strong>Estimated Range:</strong> {formatInr(estimate.minInr)} –{" "}
                {formatInr(estimate.maxInr)}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={result.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#062111]"
              >
                <MessageCircle className="h-4 w-4" />
                {t.bridalPage.sendViaWhatsapp}
              </a>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="btn-outline-luxury rounded-full px-5 py-3 text-sm font-medium"
              >
                Build Another Estimate
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-10 grid gap-8 lg:grid-cols-12"
          >
            {/* Left Configurator Controls */}
            <div className="surface-card space-y-6 rounded-3xl p-6 sm:p-8 lg:col-span-7">
              {/* Package Type */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.bridalPage.packageType}
                </label>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {(
                    [
                      ["bridal", t.bridalPage.bride],
                      ["groom", t.bridalPage.groom],
                      ["family", t.bridalPage.family],
                      ["festive_navratri", t.bridalPage.festive],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPackageType(val)}
                      className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                        packageType === val
                          ? "border-[var(--accent-copper)] bg-[var(--accent-copper-soft)] text-[var(--text-primary)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Events */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.bridalPage.eventsLabel}
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {EVENT_OPTIONS.map((ev) => {
                    const selected = eventsSelected.includes(ev);
                    return (
                      <button
                        key={ev}
                        type="button"
                        onClick={() => toggleEvent(ev)}
                        className={`rounded-full px-3.5 py-2 text-xs font-medium transition ${
                          selected
                            ? "bg-[var(--accent-copper)] text-[#0a1612]"
                            : "border border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {ev}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Makeup Tier */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.bridalPage.makeupTierLabel}
                </label>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {TIER_OPTIONS.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setMakeupTier(tier)}
                      className={`rounded-2xl border px-3.5 py-3 text-center text-xs font-semibold transition ${
                        makeupTier === tier
                          ? "border-[var(--accent-copper)] bg-[var(--accent-copper-soft)] text-[var(--text-primary)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              {/* Venue & Family Count */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t.bridalPage.venueLabel}
                  </label>
                  <select
                    value={venueType}
                    onChange={(e) =>
                      setVenueType(e.target.value as BridalEstimateInput["venueType"])
                    }
                    className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                  >
                    <option value="In-Salon Bridal Suite">{t.bridalPage.inSalon}</option>
                    <option value="On-Location (Ahmedabad)">{t.bridalPage.onLocation}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t.bridalPage.familyCount}: {familyMembersCount}
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    value={familyMembersCount}
                    onChange={(e) => setFamilyMembersCount(Number(e.target.value))}
                    className="mt-4 w-full"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 text-sm">
                <input
                  type="checkbox"
                  checked={trialRequested}
                  onChange={(e) => setTrialRequested(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>{t.bridalPage.requestTrial}</span>
              </label>
            </div>

            {/* Right Sticky Estimate + Guest Form */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl border border-[#d4a672]/40 bg-[#0a1f19] p-6 text-[#f5f0e6]">
                <span className="text-xs uppercase tracking-[0.2em] text-[#d4a672]">
                  {t.bridalPage.estimatedInvestment}
                </span>
                <p className="mt-2 font-serif text-4xl font-semibold text-[#f8f4ec]">
                  {formatInr(estimate.minInr)} – {formatInr(estimate.maxInr)}
                </p>
                <p className="mt-2 text-xs text-[#b7c4be]">
                  {eventsSelected.length} event(s) · {makeupTier} · {venueType}
                  {familyMembersCount > 0 ? ` · +${familyMembersCount} family` : ""}
                </p>
              </div>

              <div className="surface-card space-y-4 rounded-3xl p-6">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.bridalPage.eventDate} *
                  </label>
                  <div className="relative mt-1">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-copper)]" />
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.booking.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Krupa Patel"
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
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98250 XXXXX"
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.booking.emailOptional}
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.booking.notesOptional}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Outfit colour, ceremony timing, inspiration..."
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                  />
                </div>

                {error && <p className="text-xs font-medium text-red-500">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-copper flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.bridalPage.submitting}
                    </>
                  ) : (
                    t.bridalPage.submitEnquiry
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
