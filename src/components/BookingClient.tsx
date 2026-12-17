"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  Sparkles,
  Calendar,
  Clock,
  User,
  MessageCircle,
  CheckCircle2,
  Loader2,
  Plus,
  AlertCircle,
} from "lucide-react";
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
    () => Math.max(30, selectedServices.reduce((sum, s) => sum + s.durationMin, 0)),
    [selectedServices]
  );

  // Smart combo recommendations based on selected services
  const recommendedAddons = useMemo(() => {
    const addonSlugs = new Set<string>();
    for (const s of selectedServices) {
      for (const slug of s.recommendedAddonSlugs || []) {
        addonSlugs.add(slug);
      }
    }
    return services
      .filter(
        (s) => addonSlugs.has(s.slug) && !selectedServiceIds.includes(s.id)
      )
      .slice(0, 3);
  }, [selectedServices, services, selectedServiceIds]);

  const toggleService = (id: number) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Load real-time availability whenever Step 3, date, duration, or stylist changes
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
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="surface-card rounded-3xl p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-serif text-4xl font-semibold text-[var(--text-primary)]">
            {t.booking.successTitle}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {t.booking.successSubtitle}
          </p>

          <div className="mt-6 rounded-2xl bg-[var(--bg-subtle)] p-5 text-left text-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">{t.booking.bookingCodeLabel}</span>
              <span className="font-mono font-bold text-[var(--accent-copper)]">
                {confirmed.bookingCode}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">Date & Time (IST)</span>
              <span className="font-semibold">
                {confirmed.date} · {confirmed.startTimeLabel}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">Artist</span>
              <span className="font-semibold">{confirmed.stylistName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">{t.booking.estimatedTotal}</span>
              <span className="font-serif text-xl font-semibold">
                {formatInr(confirmed.totalPriceInr)}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-600 dark:text-emerald-400">
                ✓ {t.booking.calendarSynced} ({confirmed.calendarSyncStatus})
              </span>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-600 dark:text-emerald-400">
                ✓ {t.booking.whatsappNotified}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={confirmed.whatsappConfirmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#062111]"
            >
              <MessageCircle className="h-4 w-4" />
              {t.booking.openWhatsappConfirm}
            </a>
            <Link
              href={confirmed.manageUrl}
              className="btn-outline-luxury inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-medium"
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
            className="mt-5 text-xs font-medium text-[var(--accent-copper)] hover:underline"
          >
            {t.booking.bookAnother}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
      {/* Header */}
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-copper)]">
          <Sparkles className="h-3.5 w-3.5" />
          {t.booking.pageEyebrow}
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[var(--text-primary)] sm:text-5xl">
          {t.booking.pageTitle}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {t.booking.pageSubtitle}
        </p>
      </div>

      {/* Stepper */}
      <ol className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { num: 1 as const, label: t.booking.step1 },
          { num: 2 as const, label: t.booking.step2 },
          { num: 3 as const, label: t.booking.step3 },
          { num: 4 as const, label: t.booking.step4 },
        ].map((s) => (
          <li
            key={s.num}
            className={`rounded-2xl border px-4 py-2.5 text-xs font-semibold transition ${
              step === s.num
                ? "border-[var(--accent-copper)] bg-[var(--accent-copper-soft)] text-[var(--accent-copper)]"
                : step > s.num
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
            }`}
          >
            {s.label}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Main Step Area */}
        <div className="lg:col-span-8">
          {/* STEP 1: Services + Smart Combos */}
          {step === 1 && (
            <div className="space-y-6">
              {recommendedAddons.length > 0 && (
                <div className="rounded-3xl border border-[var(--accent-copper)]/40 bg-[var(--accent-copper-soft)] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-copper)]">
                    ✨ {t.booking.smartCombosTitle}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {t.booking.smartCombosHint}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {recommendedAddons.map((addon) => (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleService(addon.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-copper)]/50 bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--accent-copper)] hover:text-[#0a1612]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {addon.name} ({formatInr(addon.priceInr)})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {categories.map((cat) => {
                const catServices = services.filter((s) => s.categoryId === cat.id);
                if (catServices.length === 0) return null;
                return (
                  <div key={cat.id} className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                      {cat.name}
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {catServices.map((service) => {
                        const checked = selectedServiceIds.includes(service.id);
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => toggleService(service.id)}
                            className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                              checked
                                ? "border-[var(--accent-copper)] bg-[var(--accent-copper-soft)]"
                                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent-copper)]/60"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-medium text-sm text-[var(--text-primary)]">
                                {service.name}
                              </span>
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                  checked
                                    ? "border-[var(--accent-copper)] bg-[var(--accent-copper)] text-[#0a1612]"
                                    : "border-[var(--border-strong)]"
                                }`}
                              >
                                {checked && <Check className="h-3 w-3" />}
                              </span>
                            </div>
                            <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
                              <span>
                                {service.durationMin} {t.servicesPage.mins}
                              </span>
                              <span className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                                {formatInr(service.priceInr)}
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

          {/* STEP 2: Artist Selection */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                {t.booking.selectArtist}
              </h2>

              <button
                type="button"
                onClick={() => setSelectedStylistId(null)}
                className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${
                  selectedStylistId === null
                    ? "border-[var(--accent-copper)] bg-[var(--accent-copper-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                }`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0a1f19] text-[#d4a672]">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-sm text-[var(--text-primary)]">
                    {t.booking.firstAvailable}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {t.booking.firstAvailableDesc}
                  </p>
                </div>
              </button>

              <div className="grid gap-3 sm:grid-cols-2">
                {stylists.map((st) => {
                  const chosen = selectedStylistId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStylistId(st.id)}
                      className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                        chosen
                          ? "border-[var(--accent-copper)] bg-[var(--accent-copper-soft)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                      }`}
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#0a1f19]">
                        <Image
                          src={st.imageUrl}
                          alt={st.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-sm text-[var(--text-primary)]">
                          {st.name}
                        </p>
                        <p className="truncate text-xs text-[var(--accent-copper)]">
                          {st.role}
                        </p>
                        <p className="mt-1 truncate text-[11px] text-[var(--text-muted)]">
                          {(st.specialties || []).join(" · ")}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Live Date & Time Slots (IST + Google Calendar Sync) */}
          {step === 3 && (
            <div className="surface-card space-y-6 rounded-3xl p-6">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                  {t.booking.selectDateTime}
                </h2>
                <div className="mt-3 max-w-xs">
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-copper)]" />
                    <input
                      type="date"
                      min={getTodayIstDateString()}
                      value={dateStr}
                      onChange={(e) => setDateStr(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                    />
                  </div>
                </div>
              </div>

              {loadingSlots ? (
                <div className="flex items-center gap-2 py-8 text-sm text-[var(--text-muted)]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-copper)]" />
                  {t.booking.loadingSlots}
                </div>
              ) : isSunday ? (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>{t.booking.sundayClosedNotice}</p>
                </div>
              ) : slots.length === 0 ? (
                <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-sm text-[var(--text-secondary)]">
                  {t.booking.noSlotsNotice}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                  {slots.map((slot) => {
                    const active = selectedSlot?.startTime === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                          active
                            ? "border-[var(--accent-copper)] bg-[var(--accent-copper)] text-[#0a1612]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--accent-copper)]"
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

          {/* STEP 4: Guest Details */}
          {step === 4 && (
            <form
              id="booking-confirm-form"
              onSubmit={handleConfirm}
              className="surface-card space-y-4 rounded-3xl p-6"
            >
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                {t.booking.yourDetails}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {t.booking.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Manthan Patel"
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
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.booking.notesPlaceholder}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-copper)]"
                />
              </div>

              {error && <p className="text-xs font-medium text-red-500">{error}</p>}
            </form>
          )}
        </div>

        {/* Sticky Session Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="surface-card sticky top-28 rounded-3xl p-6">
            <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
              {t.booking.summaryTitle}
            </h2>

            {selectedServices.length === 0 ? (
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                {t.booking.selectServices}
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5 border-b border-[var(--border-subtle)] pb-4 text-sm">
                {selectedServices.map((s) => (
                  <li key={s.id} className="flex items-start justify-between gap-2">
                    <span className="text-[var(--text-primary)]">{s.name}</span>
                    <span className="shrink-0 font-semibold">
                      {formatInr(s.priceInr)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 space-y-2 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[var(--accent-copper)]" />
                  Artist
                </span>
                <span className="font-medium text-[var(--text-primary)]">
                  {stylists.find((s) => s.id === selectedStylistId)?.name ||
                    t.booking.firstAvailable}
                </span>
              </div>

              {selectedSlot && (
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[var(--accent-copper)]" />
                    Slot (IST)
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {dateStr} · {selectedSlot.label}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[var(--accent-copper)]" />
                  {t.booking.totalDuration}
                </span>
                <span className="font-medium text-[var(--text-primary)]">
                  {selectedServices.length > 0 ? `${totalDurationMin} min` : "—"}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-[var(--border-subtle)] pt-4">
              <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {t.booking.estimatedTotal}
              </span>
              <span className="font-serif text-3xl font-semibold text-[var(--text-primary)]">
                {formatInr(totalPriceInr)}
              </span>
            </div>

            <div className="mt-6 flex gap-2">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
                  className="btn-outline-luxury rounded-full px-4 py-3 text-sm font-medium"
                >
                  {t.booking.back}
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
                  className="btn-copper flex-1 rounded-full py-3 text-sm font-semibold disabled:opacity-40"
                >
                  {t.booking.next}
                </button>
              ) : (
                <button
                  key="booking-submit-btn"
                  type="submit"
                  form="booking-confirm-form"
                  disabled={submitting}
                  className="btn-copper flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.booking.confirming}
                    </>
                  ) : (
                    t.booking.confirmBooking
                  )}
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
