"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Clock,
  ArrowRight,
  MessageCircle,
  Printer,
  Sparkles,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { formatInr } from "@/lib/booking/engine";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";
import type { Service, ServiceCategory, SiteSettings } from "@/db/schema";

export function ServicesClient({
  settings,
  categories,
  services,
}: {
  settings: SiteSettings;
  categories: ServiceCategory[];
  services: Service[];
}) {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | "all">("all");
  const [audience, setAudience] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (selectedCategory !== "all" && s.categoryId !== selectedCategory) {
        return false;
      }
      if (audience !== "all" && s.audience !== audience) {
        return false;
      }
      if (q) {
        const hay = `${s.name} ${s.description} ${s.brandsUsed}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [services, selectedCategory, audience, search]);

  const catMap = new Map(categories.map((c) => [c.id, c]));

  const audienceOptions = [
    { key: "all", label: t.servicesPage.all },
    { key: "women", label: t.servicesPage.women },
    { key: "men", label: t.servicesPage.men },
    { key: "unisex", label: t.servicesPage.unisex },
    { key: "bridal", label: t.servicesPage.bridal },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-copper)]">
            <Sparkles className="h-3.5 w-3.5" />
            {settings.salonName} · Maninagar
          </span>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[var(--text-primary)] sm:text-5xl">
            {t.servicesPage.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {t.servicesPage.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print btn-outline-luxury inline-flex items-center gap-2 self-start rounded-full px-4 py-2.5 text-xs font-semibold md:self-auto"
        >
          <Printer className="h-4 w-4 text-[var(--accent-copper)]" />
          {t.servicesPage.printRateCard}
        </button>
      </div>

      {/* Filters */}
      <div className="no-print mt-8 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.servicesPage.searchPlaceholder}
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-copper)]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {audienceOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setAudience(opt.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  audience === opt.key
                    ? "bg-[var(--accent-copper)] text-[#0a1612]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-copper)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              selectedCategory === "all"
                ? "bg-[#0a1f19] text-[#d4a672] border border-[#d4a672]/50"
                : "border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {t.servicesPage.all} ({services.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                selectedCategory === cat.id
                  ? "bg-[#0a1f19] text-[#d4a672] border border-[#d4a672]/50"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card mt-10 rounded-3xl p-10 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            {t.servicesPage.noResults}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => {
            const waLink = buildWhatsAppDeepLink(
              settings.whatsappNumber,
              `Hi Metro The Salon! I'd like to enquire about *${service.name}* (${service.priceNote} ${formatInr(service.priceInr)}).`
            );
            return (
              <article
                key={service.id}
                className="surface-card flex flex-col justify-between rounded-3xl p-6 transition hover:border-[var(--accent-copper)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--accent-copper-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-copper)]">
                      {catMap.get(service.categoryId)?.name || "Salon"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                      <Clock className="h-3.5 w-3.5" />
                      {service.durationMin} {t.servicesPage.mins}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-2xl font-semibold text-[var(--text-primary)]">
                    {service.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
                  <p className="text-xs text-[var(--text-muted)]">
                    <strong className="font-medium text-[var(--text-secondary)]">
                      {t.servicesPage.brandsLabel}:
                    </strong>{" "}
                    {service.brandsUsed}
                  </p>

                  <div className="mt-4 flex items-end justify-between gap-2">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {t.servicesPage.startsAt}
                      </span>
                      <span className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                        {formatInr(service.priceInr)}
                      </span>
                    </div>

                    <div className="no-print flex items-center gap-2">
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.servicesPage.askWhatsapp}: ${service.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 transition hover:bg-[#25D366] hover:text-[#062111] dark:text-emerald-400"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                      <Link
                        href={`/book?service=${service.slug}`}
                        className="btn-copper inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                      >
                        {t.servicesPage.bookThis}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
