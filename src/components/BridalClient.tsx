"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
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
        eventsSelected: eventsSelected.length
          ? eventsSelected
          : ["Wedding Day (Pheras)"],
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
      {/* Dark Architectural Bridal Header */}
      <section className="border-b border-[var(--rule)] bg-[#0c0d0c] py-14 text-[#f5f4f0] lg:py-20">
        <div className="mx-auto grid max-w-[1440px] items-end gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-6">
            <span className="swiss-mono text-[#a6aba6]">
              PRIVATE BRIDAL ATELIER · MANINAGAR, AHMEDABAD
            </span>
            <h1 className="swiss-display mt-3 text-4xl uppercase text-[#f5f4f0] sm:text-6xl">
              {t.bridalPage.title}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#b8bdb7]">
              {t.bridalPage.subtitle}
            </p>
            <dl className="mt-6 divide-y divide-white/15 border-y border-white/15 text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="swiss-mono text-[#a6aba6]">★ WEDDING / RECEPTION (3.5 HRS)</dt>
                <dd className="font-mono">HD ₹15,500 · AIRBRUSH ₹20,500</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="swiss-mono text-[#a6aba6]">OCCASION · ENGAGEMENT / MEHENDI / HALDI</dt>
                <dd className="font-mono">HD ₹10,500 · AIRBRUSH ₹12,500</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="swiss-mono text-[#a6aba6]">SIDE BRIDE / GUEST · KIDS (&lt;12)</dt>
                <dd className="font-mono">₹5,000 / ₹7,000 · KIDS ₹3,500</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="swiss-mono text-[#a6aba6]">GROOM PACKAGES (MEN&apos;S EDITION)</dt>
                <dd className="font-mono">₹2,800 · ₹3,800 · ★ ₹5,800 · ₹7,300</dd>
              </div>
            </dl>
            <p className="swiss-mono mt-4 text-[10px] leading-relaxed text-[#a6aba6]">
              LUXURY MAKEUP PORTFOLIO: M·A·C · FENTY BEAUTY · NARS · ANASTASIA BEVERLY HILLS · BOBBI BROWN · HUDA BEAUTY · URBAN DECAY · BENEFIT · SMASHBOX · INGLOT · ESTÉE LAUDER · KRYOLAN · PAC · FOREVER52 · E.L.F. · CLINIQUE
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden bg-[#171918]">
              <Image
                src="/images/bridal-look.jpg"
                alt="Gujarati bridal couture at Metro Studio"
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[3/4] overflow-hidden bg-[#171918]">
              <Image
                src="/images/bridal-suite.jpg"
                alt="Private Crimson Bridal Suite inside Metro House"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Swiss 12-Col Bridal Estimator */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="border-b border-[var(--rule-strong)] pb-6">
          <span className="swiss-mono text-[var(--text-muted)]">
            INTERACTIVE PACKAGE CONFIGURATOR · INR (₹)
          </span>
          <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
            {t.bridalPage.estimatorTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            {t.bridalPage.estimatorSubtitle}
          </p>
        </div>

        {result ? (
          <div className="swiss-panel-strong mt-10 max-w-2xl p-8">
            <span className="swiss-mono text-[var(--text-muted)]">
              CONFIRMED · REF {result.enquiryCode}
            </span>
            <h3 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)]">
              {t.bridalPage.successTitle}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {t.bridalPage.successBody}
            </p>
            <div className="mt-6 border-y border-[var(--rule)] py-4 font-mono text-sm">
              <p>REFERENCE: {result.enquiryCode}</p>
              <p className="mt-1">
                ESTIMATED RANGE: {formatInr(estimate.minInr)} –{" "}
                {formatInr(estimate.maxInr)}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={result.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-botanical swiss-mono px-6 py-3.5"
              >
                {t.bridalPage.sendViaWhatsapp} ↗
              </a>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="btn-swiss-outline swiss-mono px-5 py-3.5"
              >
                NEW ESTIMATE
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-10 grid gap-10 lg:grid-cols-12"
          >
            {/* Left 7 Cols: Configuration Controls */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <p className="swiss-mono text-[var(--text-muted)]">
                  01 / {t.bridalPage.packageType}
                </p>
                <div className="mt-3 grid grid-cols-2 border border-[var(--rule)]">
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
                      className={`border-b border-r border-[var(--rule)] px-4 py-4 text-left text-sm font-medium transition ${
                        packageType === val
                          ? "bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                          : "bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="swiss-mono text-[var(--text-muted)]">
                  02 / {t.bridalPage.eventsLabel}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {EVENT_OPTIONS.map((ev) => {
                    const selected = eventsSelected.includes(ev);
                    return (
                      <button
                        key={ev}
                        type="button"
                        onClick={() => toggleEvent(ev)}
                        className={`flex items-center justify-between border px-4 py-3 text-left text-xs font-medium uppercase tracking-wider transition ${
                          selected
                            ? "border-[var(--rule-strong)] bg-[var(--text-primary)] text-[var(--bg-page)]"
                            : "border-[var(--rule)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--rule-strong)]"
                        }`}
                      >
                        <span>{ev}</span>
                        <span className="font-mono">{selected ? "■" : "+"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="swiss-mono text-[var(--text-muted)]">
                  03 / {t.bridalPage.makeupTierLabel}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {TIER_OPTIONS.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setMakeupTier(tier)}
                      className={`border px-4 py-3.5 text-center font-mono text-xs uppercase transition ${
                        makeupTier === tier
                          ? "border-[var(--rule-strong)] bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                          : "border-[var(--rule)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 border-t border-[var(--rule)] pt-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="bridal-venue"
                    className="swiss-mono block text-[var(--text-muted)]"
                  >
                    04 / {t.bridalPage.venueLabel}
                  </label>
                  <select
                    id="bridal-venue"
                    name="venueType"
                    value={venueType}
                    onChange={(e) =>
                      setVenueType(
                        e.target.value as BridalEstimateInput["venueType"]
                      )
                    }
                    className="mt-2 w-full border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-3.5 py-3 text-sm text-[var(--text-primary)] outline-none"
                  >
                    <option value="In-Salon Bridal Suite">
                      {t.bridalPage.inSalon}
                    </option>
                    <option value="On-Location (Ahmedabad)">
                      {t.bridalPage.onLocation}
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bridal-family-count"
                    className="swiss-mono block text-[var(--text-muted)]"
                  >
                    05 / {t.bridalPage.familyCount}: {familyMembersCount}
                  </label>
                  <input
                    id="bridal-family-count"
                    name="familyMembersCount"
                    type="range"
                    min={0}
                    max={12}
                    value={familyMembersCount}
                    onChange={(e) => setFamilyMembersCount(Number(e.target.value))}
                    className="mt-4 w-full"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between border border-[var(--rule)] bg-[var(--bg-elevated)] p-4 text-sm">
                <span>{t.bridalPage.requestTrial}</span>
                <input
                  type="checkbox"
                  checked={trialRequested}
                  onChange={(e) => setTrialRequested(e.target.checked)}
                  className="h-4 w-4"
                />
              </label>
            </div>

            {/* Right 5 Cols: Live Estimate Block + Guest Form */}
            <div className="space-y-6 lg:col-span-5">
              <div className="bg-[#16382e] p-6 text-[#faf9f6]">
                <span className="swiss-mono text-[#c5d6d0]">
                  {t.bridalPage.estimatedInvestment}
                </span>
                <p className="mt-2 font-mono text-3xl font-medium tabular-nums sm:text-4xl">
                  {formatInr(estimate.minInr)} – {formatInr(estimate.maxInr)}
                </p>
                <p className="swiss-mono mt-3 text-[10px] text-[#c5d6d0]">
                  {eventsSelected.length} EVENT(S) · {makeupTier} · {venueType}
                  {familyMembersCount > 0 ? ` · +${familyMembersCount} FAMILY` : ""}
                </p>
              </div>

              <div className="swiss-panel-strong space-y-4 p-6">
                <div>
                  <label
                    htmlFor="bridal-event-date"
                    className="swiss-mono block text-[var(--text-muted)]"
                  >
                    {t.bridalPage.eventDate} *
                  </label>
                  <input
                    id="bridal-event-date"
                    name="eventDate"
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bridal-name"
                    className="swiss-mono block text-[var(--text-muted)]"
                  >
                    {t.booking.fullName} *
                  </label>
                  <input
                    id="bridal-name"
                    name="customerName"
                    type="text"
                    autoComplete="name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Krupa Patel"
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bridal-phone"
                    className="swiss-mono block text-[var(--text-muted)]"
                  >
                    {t.booking.phoneLabel} *
                  </label>
                  <input
                    id="bridal-phone"
                    name="customerPhone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98250 XXXXX"
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bridal-email"
                    className="swiss-mono block text-[var(--text-muted)]"
                  >
                    {t.booking.emailOptional}
                  </label>
                  <input
                    id="bridal-email"
                    name="customerEmail"
                    type="email"
                    autoComplete="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bridal-notes"
                    className="swiss-mono block text-[var(--text-muted)]"
                  >
                    {t.booking.notesOptional}
                  </label>
                  <textarea
                    id="bridal-notes"
                    name="notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Outfit colour, phera timing, inspiration..."
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>

                {error && <p className="font-mono text-xs text-red-600">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-botanical swiss-mono w-full py-4 disabled:opacity-50"
                >
                  {submitting
                    ? t.bridalPage.submitting
                    : `${t.bridalPage.submitEnquiry} →`}
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
