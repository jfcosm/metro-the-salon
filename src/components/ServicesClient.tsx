"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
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
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      {/* Masthead */}
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--rule-strong)] pb-8 md:flex-row md:items-end">
        <div>
          <span className="swiss-mono text-[var(--text-muted)]">
            01 / RATE INDEX · MANINAGAR, AHMEDABAD
          </span>
          <h1 className="swiss-display mt-3 text-4xl uppercase text-[var(--text-primary)] sm:text-6xl">
            {t.servicesPage.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)]">
            {t.servicesPage.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print btn-swiss-outline swiss-mono self-start px-5 py-3 md:self-auto"
        >
          {t.servicesPage.printRateCard} ↗
        </button>
      </div>

      {/* Filter Bar */}
      <div className="no-print mt-8 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-stretch md:justify-between">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.servicesPage.searchPlaceholder}
            className="w-full border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none md:max-w-md"
          />

          <div className="flex flex-wrap border border-[var(--rule)]">
            {audienceOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setAudience(opt.key)}
                className={`swiss-mono border-r border-[var(--rule)] px-3.5 py-2.5 last:border-r-0 transition ${
                  audience === opt.key
                    ? "bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                    : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Hairline Strip */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`swiss-mono border px-3.5 py-2 transition ${
              selectedCategory === "all"
                ? "border-[var(--rule-strong)] bg-[var(--text-primary)] text-[var(--bg-page)]"
                : "border-[var(--rule)] text-[var(--text-secondary)] hover:border-[var(--rule-strong)]"
            }`}
          >
            {t.servicesPage.all} ({services.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`swiss-mono border px-3.5 py-2 transition ${
                selectedCategory === cat.id
                  ? "border-[var(--rule-strong)] bg-[var(--text-primary)] text-[var(--bg-page)]"
                  : "border-[var(--rule)] text-[var(--text-secondary)] hover:border-[var(--rule-strong)]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Swiss Editorial Index Table */}
      {filtered.length === 0 ? (
        <div className="mt-10 border border-[var(--rule)] p-10 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            {t.servicesPage.noResults}
          </p>
        </div>
      ) : (
        <div className="mt-10 border-t border-[var(--rule-strong)]">
          <div className="hidden grid-cols-12 border-b border-[var(--rule)] py-3 text-[var(--text-muted)] lg:grid">
            <span className="swiss-mono col-span-1">NO.</span>
            <span className="swiss-mono col-span-5">TREATMENT &amp; FORMULATIONS</span>
            <span className="swiss-mono col-span-2">CATEGORY / AUDIENCE</span>
            <span className="swiss-mono col-span-1">DURATION</span>
            <span className="swiss-mono col-span-1 text-right">RATE (₹)</span>
            <span className="swiss-mono col-span-2 text-right">ACTION</span>
          </div>

          <div className="divide-y divide-[var(--rule)]">
            {filtered.map((service, idx) => {
              const waLink = buildWhatsAppDeepLink(
                settings.whatsappNumber,
                `Hi Metro Studio! I'd like to enquire about *${service.name}* (${service.priceNote} ${formatInr(service.priceInr)}).`
              );
              return (
                <article
                  key={service.id}
                  className="grid items-start gap-4 py-6 transition hover:bg-[var(--bg-subtle)]/50 lg:grid-cols-12 lg:items-center"
                >
                  <span className="swiss-mono hidden text-[var(--text-muted)] lg:col-span-1 lg:block">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <div className="lg:col-span-5">
                    <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                      {service.name}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {service.description}
                    </p>
                    <p className="swiss-mono mt-2 text-[10px] text-[var(--text-muted)]">
                      {t.servicesPage.brandsLabel}: {service.brandsUsed}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 lg:col-span-2 lg:flex-col lg:items-start lg:gap-1">
                    <span className="swiss-mono text-[var(--text-primary)]">
                      {catMap.get(service.categoryId)?.name || "Atelier"}
                    </span>
                    <span className="swiss-mono text-[var(--text-muted)]">
                      {service.audience}
                    </span>
                  </div>

                  <div className="font-mono text-xs text-[var(--text-secondary)] lg:col-span-1">
                    {service.durationMin} {t.servicesPage.mins}
                  </div>

                  <div className="lg:col-span-1 lg:text-right">
                    <span className="swiss-mono block text-[10px] text-[var(--text-muted)]">
                      {t.servicesPage.startsAt}
                    </span>
                    <span className="font-mono text-lg font-medium tabular-nums text-[var(--text-primary)]">
                      {formatInr(service.priceInr)}
                    </span>
                  </div>

                  <div className="no-print flex items-center gap-2 lg:col-span-2 lg:justify-end">
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t.servicesPage.askWhatsapp}: ${service.name}`}
                      className="btn-swiss-outline swiss-mono px-3 py-2"
                    >
                      WA ↗
                    </a>
                    <Link
                      href={`/book?service=${service.slug}`}
                      className="btn-botanical swiss-mono px-3.5 py-2"
                    >
                      BOOK →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
