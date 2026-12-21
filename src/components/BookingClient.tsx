"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useI18n } from "@/lib/i18n/context";
import {
  AvailableSlot,
  formatInr,
  getTodayIstDateString,
  isSundayDate,
} from "@/lib/booking/engine";
import type { Service, ServiceCategory, Stylist, SiteSettings } from "@/db/schema";

interface BookingClientProps {
  settings: SiteSettings;
  categories: ServiceCategory[];
  services: Service[];
  stylists: Stylist[];
  initialServiceSlug?: string;
  initialStylistSlug?: string;
}

function getNextOpenDate(): string {
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const candidate = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
    const str = getTodayIstDateString(candidate);
    if (!isSundayDate(str)) return str;
  }
  return getTodayIstDateString(today);
}

export function BookingClient({
  categories,
  services,
  stylists,
  initialServiceSlug,
  initialStylistSlug,
}: BookingClientProps) {
  const { locale, t } = useI18n();

  const initialServiceId = services.find((s) => s.slug === initialServiceSlug)?.id;
  const initialStylistId = stylists.find((st) => st.slug === initialStylistSlug)?.id;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>(
    initialServiceId ? [initialServiceId] : []
  );
  const [selectedStylistId, setSelectedStylistId] = useState<number | null>(
    initialStylistId ?? null
  );
  const [dateStr, setDateStr] = useState<string>(() => getNextOpenDate());
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [isSunday, setIsSunday] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<{
    bookingCode: string;
    date: string;
    startTimeLabel: string;
    stylistName: string;
    totalPriceInr: number;
    calendarSyncStatus: string;
    whatsappConfirmLink: string;
    manageUrl: string;
  } | null>(null);

  const selectedServices = useMemo(
    () => services.filter((s) => selectedServiceIds.includes(s.id)),
    [services, selectedServiceIds]
  );

  const totalPriceInr = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.priceInr, 0),
    [selectedServices]
  );

  const totalDurationMin = useMemo(
    () =>
      Math.max(
        30,
        selectedServices.reduce((sum, s) => sum + s.durationMin, 0)
      ),
    [selectedServices]
  );

  const recommendedAddons = useMemo(() => {
    const orderedSlugs: string[] = [];
    for (const s of selectedServices) {
      for (const slug of s.recommendedAddonSlugs || []) {
        if (!orderedSlugs.includes(slug)) orderedSlugs.push(slug);
      }
    }
    const bySlug = new Map(services.map((s) => [s.slug, s]));
    return orderedSlugs
      .map((slug) => bySlug.get(slug))
      .filter(
        (s): s is Service =>
          s !== undefined && !selectedServiceIds.includes(s.id)
      )
      .slice(0, 4);
  }, [selectedServices, services, selectedServiceIds]);

  const toggleService = (id: number) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (step !== 3 || !dateStr) return;
    let active = true;

    async function fetchSlots() {
      setLoadingSlots(true);
      setSelectedSlot(null);
      try {
        const params = new URLSearchParams({
          date: dateStr,
          durationMin: String(totalDurationMin),
          stylistId: selectedStylistId ? String(selectedStylistId) : "any",
        });
        const res = await fetch(`/api/booking/availability?${params}`);
        const data = await res.json();
        if (!active) return;
        setIsSunday(Boolean(data.isSunday));
        setSlots(data.slots || []);
      } catch {
        if (!active) return;
        setSlots([]);
      } finally {
        if (active) setLoadingSlots(false);
      }
    }

    fetchSlots();
    return () => {
      active = false;
    };
  }, [step, dateStr, totalDurationMin, selectedStylistId]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/booking/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceIds: selectedServiceIds,
          stylistId: selectedStylistId,
          date: dateStr,
          startTime: selectedSlot.startTime,
          customerName,
          customerPhone,
          customerEmail,
          notes,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to confirm slot");
        return;
      }

      setConfirmed({
        bookingCode: data.appointment.bookingCode,
        date: data.appointment.appointmentDate,
        startTimeLabel: data.startTimeLabel,
        stylistName: data.appointment.stylistNameSnapshot,
        totalPriceInr: data.appointment.totalPriceInr,
        calendarSyncStatus: data.appointment.calendarSyncStatus,
        whatsappConfirmLink: data.whatsappConfirmLink,
        manageUrl: data.manageUrl,
      });
    } catch {
      setError("Network error while booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-8">
        <div className="swiss-panel-strong p-8 sm:p-10">
          <span className="swiss-mono text-[var(--text-muted)]">
            CONFIRMED · {confirmed.bookingCode}
          </span>
          <h1 className="swiss-display mt-3 text-4xl uppercase text-[var(--text-primary)]">
            {t.booking.successTitle}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {t.booking.successSubtitle}
          </p>

          <dl className="mt-8 divide-y divide-[var(--rule)] border-y border-[var(--rule-strong)] text-sm">
            <div className="flex justify-between py-3">
              <dt className="swiss-mono text-[var(--text-muted)]">
                {t.booking.bookingCodeLabel}
              </dt>
              <dd className="font-mono font-semibold">{confirmed.bookingCode}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="swiss-mono text-[var(--text-muted)]">
                DATE &amp; TIME (IST)
              </dt>
              <dd className="font-mono">
                {confirmed.date} · {confirmed.startTimeLabel}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="swiss-mono text-[var(--text-muted)]">ARTIST</dt>
              <dd>{confirmed.stylistName}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="swiss-mono text-[var(--text-muted)]">
                {t.booking.estimatedTotal}
              </dt>
              <dd className="font-mono font-semibold tabular-nums">
                {formatInr(confirmed.totalPriceInr)}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="swiss-mono text-[var(--text-muted)]">SYNC</dt>
              <dd className="swiss-mono text-[var(--text-secondary)]">
                CALENDAR ({confirmed.calendarSyncStatus}) · WHATSAPP READY
              </dd>
            </div>
          </dl>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <a
              href={confirmed.whatsappConfirmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-botanical swiss-mono flex items-center justify-center py-3.5"
            >
              {t.booking.openWhatsappConfirm} ↗
            </a>
            <Link
              href={confirmed.manageUrl}
              className="btn-swiss-outline swiss-mono flex items-center justify-center py-3.5"
            >
              {t.booking.manageBookingLink}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              setStep(1);
              setSelectedServiceIds([]);
              setSelectedSlot(null);
            }}
            className="swiss-mono mt-6 text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-primary)]"
          >
            {t.booking.bookAnother} →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-[var(--rule-strong)] pb-6">
        <span className="swiss-mono text-[var(--text-muted)]">
          {t.booking.pageEyebrow}
        </span>
        <h1 className="swiss-display mt-2 text-4xl uppercase text-[var(--text-primary)] sm:text-6xl">
          {t.booking.pageTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          {t.booking.pageSubtitle}
        </p>
      </div>

      {/* Sharp Architectural Stepper */}
      <ol className="mt-6 grid grid-cols-2 border border-[var(--rule)] sm:grid-cols-4">
        {[
          { num: 1 as const, label: t.booking.step1 },
          { num: 2 as const, label: t.booking.step2 },
          { num: 3 as const, label: t.booking.step3 },
          { num: 4 as const, label: t.booking.step4 },
        ].map((s) => (
          <li
            key={s.num}
            className={`swiss-mono border-b border-r border-[var(--rule)] px-4 py-3 last:border-r-0 sm:border-b-0 ${
              step === s.num
                ? "bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                : step > s.num
                ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
            }`}
          >
            {s.label}
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Left 8 Cols */}
        <div className="lg:col-span-8">
          {step === 1 && (
            <div className="space-y-8">
              {recommendedAddons.length > 0 && (
                <div className="border border-[var(--rule-strong)] bg-[var(--bg-subtle)] p-5">
                  <p className="swiss-mono text-[var(--text-primary)]">
                    RECOMMENDED PAIRING — {t.booking.smartCombosHint}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {recommendedAddons.map((addon) => (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleService(addon.id)}
                        className="btn-swiss-outline swiss-mono px-3.5 py-2"
                      >
                        + {addon.name} ({formatInr(addon.priceInr)})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {categories.map((cat) => {
                const catServices = services.filter((s) => s.categoryId === cat.id);
                if (catServices.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <h2 className="swiss-mono border-b border-[var(--rule-strong)] pb-2 text-[var(--text-primary)]">
                      {cat.name}
                    </h2>
                    <div className="divide-y divide-[var(--rule)]">
                      {catServices.map((service) => {
                        const checked = selectedServiceIds.includes(service.id);
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => toggleService(service.id)}
                            className={`flex w-full items-center justify-between gap-4 py-4 text-left transition ${
                              checked
                                ? "bg-[var(--bg-subtle)] px-3 -mx-3"
                                : "hover:bg-[var(--bg-subtle)]/50"
                            }`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-[var(--text-primary)]">
                                {service.name}
                              </p>
                              <p className="swiss-mono mt-1 text-[10px] text-[var(--text-muted)]">
                                {service.durationMin} {t.servicesPage.mins} ·{" "}
                                {service.brandsUsed}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-4">
                              <span className="font-mono text-sm font-medium tabular-nums">
                                {formatInr(service.priceInr)}
                              </span>
                              <span
                                className={`swiss-mono flex h-6 w-6 items-center justify-center border ${
                                  checked
                                    ? "border-[var(--accent-botanical)] bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                                    : "border-[var(--rule-strong)]"
                                }`}
                              >
                                {checked ? "✓" : "+"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="swiss-mono border-b border-[var(--rule-strong)] pb-2 text-[var(--text-primary)]">
                {t.booking.selectArtist}
              </h2>

              <button
                type="button"
                onClick={() => setSelectedStylistId(null)}
                className={`flex w-full items-center justify-between border p-5 text-left transition ${
                  selectedStylistId === null
                    ? "border-[var(--rule-strong)] bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                    : "border-[var(--rule)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                }`}
              >
                <div>
                  <p className="font-semibold text-sm uppercase">
                    {t.booking.firstAvailable}
                  </p>
                  <p className="mt-1 text-xs opacity-80">
                    {t.booking.firstAvailableDesc}
                  </p>
                </div>
                <span className="swiss-mono">
                  {selectedStylistId === null ? "SELECTED ■" : "SELECT"}
                </span>
              </button>

              <div className="grid gap-3 sm:grid-cols-2">
                {stylists.map((st) => {
                  const chosen = selectedStylistId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStylistId(st.id)}
                      className={`flex items-center gap-4 border p-4 text-left transition ${
                        chosen
                          ? "border-[var(--rule-strong)] bg-[var(--bg-subtle)]"
                          : "border-[var(--rule)] bg-[var(--bg-elevated)] hover:border-[var(--rule-strong)]"
                      }`}
                    >
                      <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-[var(--bg-subtle)]">
                        <Image
                          src={st.imageUrl}
                          alt={st.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-sm uppercase">
                          {st.name}
                        </p>
                        <p className="swiss-mono mt-0.5 truncate text-[10px] text-[var(--text-muted)]">
                          {st.role}
                        </p>
                        <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                          {(st.specialties || []).join(" · ")}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="swiss-panel space-y-6 p-6">
              <div>
                <h2 className="swiss-mono text-[var(--text-muted)]">
                  {t.booking.selectDateTime}
                </h2>
                <div className="mt-3 max-w-xs">
                  <input
                    type="date"
                    min={getTodayIstDateString()}
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    className="w-full border border-[var(--rule-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 font-mono text-sm outline-none"
                  />
                </div>
              </div>

              {loadingSlots ? (
                <p className="swiss-mono py-8 text-[var(--text-muted)]">
                  {t.booking.loadingSlots}
                </p>
              ) : isSunday ? (
                <div className="border border-amber-600/50 bg-amber-500/10 p-4 text-sm">
                  {t.booking.sundayClosedNotice}
                </div>
              ) : slots.length === 0 ? (
                <div className="border border-[var(--rule)] p-5 text-sm text-[var(--text-secondary)]">
                  {t.booking.noSlotsNotice}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {slots.map((slot) => {
                    const active = selectedSlot?.startTime === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`border py-3 font-mono text-xs tabular-nums transition ${
                          active
                            ? "border-[var(--accent-botanical)] bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                            : "border-[var(--rule)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--rule-strong)]"
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <form
              id="booking-confirm-form"
              onSubmit={handleConfirm}
              className="swiss-panel space-y-5 p-6"
            >
              <h2 className="swiss-mono border-b border-[var(--rule)] pb-2 text-[var(--text-primary)]">
                {t.booking.yourDetails}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="swiss-mono block text-[var(--text-muted)]">
                    {t.booking.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Manthan Patel"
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
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98250 XXXXX"
                    className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                  />
                </div>
              </div>

              <div>
                <label className="swiss-mono block text-[var(--text-muted)]">
                  {t.booking.emailOptional}
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                />
              </div>

              <div>
                <label className="swiss-mono block text-[var(--text-muted)]">
                  {t.booking.notesOptional}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.booking.notesPlaceholder}
                  className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
                />
              </div>

              {error && <p className="font-mono text-xs text-red-600">{error}</p>}
            </form>
          )}
        </div>

        {/* Right 4 Cols: Sharp Session Summary */}
        <aside className="lg:col-span-4">
          <div className="swiss-panel-strong sticky top-24 p-6">
            <h2 className="swiss-mono border-b border-[var(--rule-strong)] pb-3 text-[var(--text-primary)]">
              {t.booking.summaryTitle}
            </h2>

            {selectedServices.length === 0 ? (
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                {t.booking.selectServices}
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--rule)] border-b border-[var(--rule)] pb-3 text-sm">
                {selectedServices.map((s) => (
                  <li key={s.id} className="flex justify-between gap-2 py-2">
                    <span>{s.name}</span>
                    <span className="shrink-0 font-mono tabular-nums">
                      {formatInr(s.priceInr)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="swiss-mono text-[var(--text-muted)]">ARTIST</dt>
                <dd className="font-medium">
                  {stylists.find((s) => s.id === selectedStylistId)?.name ||
                    t.booking.firstAvailable}
                </dd>
              </div>
              {selectedSlot && (
                <div className="flex justify-between">
                  <dt className="swiss-mono text-[var(--text-muted)]">SLOT (IST)</dt>
                  <dd className="font-mono">
                    {dateStr} · {selectedSlot.label}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="swiss-mono text-[var(--text-muted)]">
                  {t.booking.totalDuration}
                </dt>
                <dd className="font-mono">
                  {selectedServices.length > 0 ? `${totalDurationMin} MIN` : "—"}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-[var(--rule-strong)] pt-4">
              <span className="swiss-mono text-[var(--text-muted)]">
                {t.booking.estimatedTotal}
              </span>
              <span className="font-mono text-2xl font-semibold tabular-nums">
                {formatInr(totalPriceInr)}
              </span>
            </div>

            <div className="mt-6 flex gap-2">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
                  className="btn-swiss-outline swiss-mono px-4 py-3.5"
                >
                  ← {t.booking.back}
                </button>
              )}

              {step < 4 ? (
                <button
                  key="booking-next-btn"
                  type="button"
                  disabled={
                    (step === 1 && selectedServiceIds.length === 0) ||
                    (step === 3 && !selectedSlot)
                  }
                  onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4)}
                  className="btn-botanical swiss-mono flex-1 py-3.5 disabled:opacity-40"
                >
                  {t.booking.next} →
                </button>
              ) : (
                <button
                  key="booking-submit-btn"
                  type="submit"
                  form="booking-confirm-form"
                  disabled={submitting}
                  className="btn-botanical swiss-mono flex-1 py-3.5 disabled:opacity-60"
                >
                  {submitting
                    ? t.booking.confirming
                    : `${t.booking.confirmBooking} →`}
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
