"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { formatInr } from "@/lib/booking/engine";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import type {
  SiteSettings,
  ServiceCategory,
  Service,
  Stylist,
  PartnerBrand,
  GalleryItem,
  CuratedReview,
} from "@/db/schema";

interface HomeClientProps {
  settings: SiteSettings;
  categories: ServiceCategory[];
  services: Service[];
  stylists: Stylist[];
  brands: PartnerBrand[];
  gallery: GalleryItem[];
  reviews: CuratedReview[];
}

export function HomeClient({
  settings,
  categories,
  services,
  stylists,
  brands,
  gallery,
  reviews,
}: HomeClientProps) {
  const { locale, t } = useI18n();

  const heroServices = services.filter((s) => s.isFeatured).slice(0, 4);
  const [activeServiceId, setActiveServiceId] = useState<number>(
    heroServices[0]?.id ?? services[0]?.id ?? 0
  );

  const activeService =
    heroServices.find((s) => s.id === activeServiceId) ||
    heroServices[0] ||
    services[0];

  const featuredIndex = services.filter((s) => s.isFeatured).slice(0, 8);
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const beforeAfterItem =
    gallery.find((g) => g.itemType === "before_after" && g.beforeImageUrl) || {
      title: "Keratin Gloss & Caramel Dimension",
      imageUrl: "/images/hair-after.jpg",
      beforeImageUrl: "/images/hair-before.jpg",
      serviceTag: "GK Keratin + Dimensional Balayage",
      caption:
        "Humidity-proof mirror gloss and soft warm caramel ribbons crafted for Ahmedabad's climate.",
    };

  const whatsappUrl = buildWhatsAppDeepLink(
    settings.whatsappNumber,
    activeService
      ? `Namaste Metro Studio! I'd like to enquire about ${activeService.name} (${formatInr(activeService.priceInr)}) at Metro House, Maninagar.`
      : "Namaste Metro Studio! I'd like to book a session at Metro House, Maninagar."
  );

  const sublineByLocale: Record<string, string> = {
    en: "HAIR ATELIER & BRIDAL LAB / MANINAGAR, AHMEDABAD · EST. 1960",
    gu: "હેર એટેલિયર અને બ્રાઇડલ લેબ / મણિનગર, અમદાવાદ · 1960 થી",
    hi: "हेयर एटेलियर व ब्राइडल लैब / मणिनगर, अहमदाबाद · 1960 से",
    es: "ATELIER CAPILAR Y ESTUDIO NUPCIAL / MANINAGAR, AHMEDABAD · EST. 1960",
  };

  return (
    <div className="overflow-x-clip">
      {/* =====================================================================
          00 / MONUMENTAL SWISS HERO — INTERACTIVE SESSION BUILDER
      ====================================================================== */}
      <section className="border-b border-[var(--rule)]">
        <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-5 sm:px-8 sm:pt-7 lg:px-12 lg:pb-20">
          {/* Giant Tight-Tracked Masthead */}
          <div className="border-b border-[var(--rule)] pb-4 sm:pb-6">
            <h1 className="swiss-display text-[clamp(3rem,9.6vw,8.4rem)] uppercase text-[var(--text-primary)]">
              METRO STUDIO
            </h1>
            <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p className="swiss-mono text-[var(--text-secondary)]">
                {sublineByLocale[locale] || sublineByLocale.en}
              </p>
              <p className="swiss-mono tabular-nums text-[var(--text-muted)]">
                {settings.googleRating.toFixed(1)}★ ·{" "}
                {settings.googleReviewCount.toLocaleString("en-IN")}+{" "}
                {t.hero.verifiedGoogle} · {settings.yearsLegacy} YRS
              </p>
            </div>
          </div>

          {/* 12-Column Swiss Asymmetric Split */}
          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* LEFT 6 COLS: Sharp Uncropped Editorial Photography Duo */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="relative aspect-[3/4] overflow-hidden bg-[var(--bg-subtle)]">
                  <Image
                    src="/images/hair-after.jpg"
                    alt="Glossy dimensional hair transformation at Metro Studio Ahmedabad"
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[3/4] overflow-hidden bg-[var(--bg-subtle)]">
                  <Image
                    src="/images/styling-copper.jpg"
                    alt="Custom brushed copper and forest emerald styling station at Metro House"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-col justify-between gap-1 text-[var(--text-muted)] sm:flex-row">
                <p className="swiss-mono">
                  01 / EDITORIAL TRANSFORMATION — KERATIN GLOSS
                </p>
                <p className="swiss-mono">
                  02 / ATELIER FURNISHING — COPPER &amp; EMERALD
                </p>
              </div>
            </div>

            {/* RIGHT 6 COLS: Interactive Ruled Service Selector + Instant Booking Dock */}
            <div className="flex flex-col justify-between lg:col-span-6 lg:border-l lg:border-[var(--rule)] lg:pl-10">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--rule-strong)] pb-2.5">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    SELECT SESSION TO RESERVE
                  </span>
                  <span className="swiss-mono text-[var(--text-muted)]">
                    INR (₹) / IST
                  </span>
                </div>

                {/* Interactive Ruled List */}
                <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
                  {heroServices.map((svc, idx) => {
                    const selected = activeService?.id === svc.id;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setActiveServiceId(svc.id)}
                        className={`group flex w-full items-start justify-between gap-4 px-3 py-3.5 text-left transition ${
                          selected
                            ? "bg-[var(--bg-subtle)]"
                            : "hover:bg-[var(--bg-subtle)]/50"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2.5">
                            <span className="swiss-mono text-[var(--text-muted)]">
                              0{idx + 1}
                            </span>
                            <span className="text-base font-semibold uppercase tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl">
                              {svc.name}
                            </span>
                          </div>
                          <p className="swiss-mono mt-1 pl-7 text-[var(--text-muted)]">
                            {svc.durationMin} MIN · {svc.brandsUsed}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="font-mono text-sm font-medium tabular-nums text-[var(--text-primary)] sm:text-base">
                            {formatInr(svc.priceInr)}
                          </span>
                          <span className="swiss-mono mt-1 block text-[10px] text-[var(--text-muted)]">
                            {selected ? "SELECTED ■" : "SELECT"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Two-Box Swiss Booking Dock (Mirrors Approved Mockup!) */}
              <div className="mt-6 grid gap-3 sm:grid-cols-12">
                <div className="flex flex-col justify-between border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-4 sm:col-span-7">
                  <div className="border-b border-[var(--rule)] pb-3">
                    <span className="swiss-mono block text-[var(--text-muted)]">
                      SELECTED:
                    </span>
                    <p className="mt-1 text-sm font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                      {activeService?.name || "Signature Session"}
                    </p>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div>
                      <span className="swiss-mono block text-[10px] text-[var(--text-muted)]">
                        INVESTMENT
                      </span>
                      <span className="font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                        {activeService ? formatInr(activeService.priceInr) : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="swiss-mono block text-[10px] text-[var(--text-muted)]">
                        DURATION
                      </span>
                      <span className="font-mono text-sm tabular-nums text-[var(--text-primary)]">
                        {activeService ? `${activeService.durationMin} MIN` : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={
                    activeService
                      ? `/book?service=${activeService.slug}`
                      : "/book"
                  }
                  className="btn-botanical flex min-h-[124px] flex-col justify-between p-5 sm:col-span-5"
                >
                  <span className="swiss-mono text-[10px] opacity-80">
                    LIVE IST SLOTS
                  </span>
                  <span className="flex items-end justify-between font-sans text-base font-semibold uppercase leading-tight tracking-tight">
                    <span>{t.hero.ctaBook}</span>
                    <span aria-hidden="true" className="font-mono text-xl">
                      →
                    </span>
                  </span>
                </Link>
              </div>

              {/* Clean Secondary Utility Links */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                <Link
                  href="/services"
                  className="swiss-mono text-[var(--text-primary)] underline underline-offset-4 hover:opacity-70"
                >
                  {t.sections.viewFullMenu} ({services.length}) →
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="swiss-mono text-[var(--text-primary)] underline underline-offset-4 hover:opacity-70"
                >
                  {t.hero.ctaWhatsapp} ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          01 / EDITORIAL SERVICE INDEX (NO SYMMETRIC 3x3 CARDS)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="swiss-mono text-[var(--text-muted)]">
                01 / MENU INDEX
              </span>
              <h2 className="swiss-heading mt-3 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {t.sections.curatedServicesTitle}
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.sections.curatedServicesSubtitle}
              </p>
              <Link
                href="/services"
                className="btn-swiss-outline swiss-mono mt-6 inline-flex items-center gap-2 px-5 py-3"
              >
                {t.sections.viewFullMenu} →
              </Link>
            </div>

            <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule-strong)] lg:col-span-8">
              {featuredIndex.map((service, i) => (
                <div
                  key={service.id}
                  className="grid items-baseline gap-3 py-5 sm:grid-cols-12"
                >
                  <span className="swiss-mono text-[var(--text-muted)] sm:col-span-1">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="sm:col-span-6">
                    <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                      {service.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {service.description}
                    </p>
                  </div>
                  <div className="sm:col-span-3">
                    <span className="swiss-mono block text-[var(--text-muted)]">
                      {categoryMap.get(service.categoryId) || "Atelier"}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {service.durationMin} {t.servicesPage.mins}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:col-span-2 sm:flex-col sm:items-end">
                    <span className="font-mono text-base font-medium tabular-nums text-[var(--text-primary)]">
                      {formatInr(service.priceInr)}
                    </span>
                    <Link
                      href={`/book?service=${service.slug}`}
                      className="swiss-mono text-[var(--text-primary)] underline underline-offset-4 hover:opacity-70"
                    >
                      BOOK →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 / TRANSFORMATION LAB & ARCHITECTURE
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <BeforeAfterSlider
                beforeImage={
                  beforeAfterItem.beforeImageUrl || "/images/hair-before.jpg"
                }
                afterImage={beforeAfterItem.imageUrl}
                title={beforeAfterItem.title}
                serviceTag={beforeAfterItem.serviceTag}
                caption={beforeAfterItem.caption}
              />
            </div>

            <div className="flex flex-col justify-between space-y-8 lg:col-span-6">
              <div>
                <span className="swiss-mono text-[var(--text-muted)]">
                  02 / TEXTURE &amp; SPACE
                </span>
                <h2 className="swiss-heading mt-3 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                  {t.sections.transformationTitle}
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
                  {t.sections.transformationSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
                    <Image
                      src="/images/hair-spa.jpg"
                      alt="Acoustic Hair Spa Sanctuary at Metro House Maninagar"
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="swiss-mono mt-2 text-[var(--text-muted)]">
                    01 / WASH SANCTUARY
                  </figcaption>
                </figure>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
                    <Image
                      src="/images/nail-lounge.jpg"
                      alt="Minimalist Travertine Nail & Pedicure Lounge at Metro House"
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="swiss-mono mt-2 text-[var(--text-muted)]">
                    02 / NAIL &amp; PEDICURE LOUNGE
                  </figcaption>
                </figure>
              </div>

              <div className="border-t border-[var(--rule)] pt-5">
                <Link
                  href="/gallery"
                  className="swiss-mono text-[var(--text-primary)] underline underline-offset-4 hover:opacity-70"
                >
                  EXPLORE FULL ARCHIVE &amp; INTERIORS →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          03 / PRIVATE BRIDAL ATELIER — INVERTED OBSIDIAN BAND
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] bg-[#0c0d0c] py-16 text-[#f5f4f0] lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <span className="swiss-mono text-[#a6aba6]">
                03 / PRIVATE BRIDAL SUITE · AHMEDABAD
              </span>
              <h2 className="swiss-heading mt-3 text-4xl uppercase text-[#f5f4f0] sm:text-5xl">
                {t.sections.bridalTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#b8bdb7]">
                {t.sections.bridalSubtitle}
              </p>

              <dl className="mt-8 divide-y divide-white/15 border-y border-white/15 text-sm">
                <div className="flex justify-between py-3">
                  <dt className="swiss-mono text-[#a6aba6]">SUITE</dt>
                  <dd>Private Crimson Velvet Room · Metro House</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="swiss-mono text-[#a6aba6]">ARTISTRY</dt>
                  <dd>HD Luxury · Airbrush Couture · Draping</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="swiss-mono text-[#a6aba6]">OCCASIONS</dt>
                  <dd>Pheras · Sangeet · Reception · Navratri</dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/bridal"
                  className="btn-botanical swiss-mono inline-flex items-center gap-2 px-6 py-3.5"
                >
                  {t.sections.bridalCta} →
                </Link>
                <Link
                  href="/book?service=signature-gujarati-bridal-hd"
                  className="swiss-mono inline-flex items-center border border-white/30 px-6 py-3.5 text-[#f5f4f0] transition hover:bg-[#f5f4f0] hover:text-[#0c0d0c]"
                >
                  {t.sections.bridalTrialCta}
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              <div className="relative aspect-[3/4] overflow-hidden bg-[#171918]">
                <Image
                  src="/images/bridal-look.jpg"
                  alt="Gujarati bridal couture makeup at Metro Studio Ahmedabad"
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <div className="relative aspect-[3/4] overflow-hidden bg-[#171918]">
                <Image
                  src="/images/bridal-suite.jpg"
                  alt="Private crimson velvet bridal suite inside Metro House Maninagar"
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          04 / MASTER ARTISTS — RAZOR-EDGED PORTRAIT INDEX
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule)] pb-8 md:flex-row md:items-end">
            <div>
              <span className="swiss-mono text-[var(--text-muted)]">
                04 / THE ATELIER TEAM
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {t.sections.artistsTitle}
              </h2>
            </div>
            <p className="max-w-md text-sm text-[var(--text-secondary)]">
              {t.sections.artistsSubtitle}
            </p>
          </div>

          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stylists.map((stylist, index) => (
              <article key={stylist.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2">
                    <span className="swiss-mono text-[var(--text-muted)]">
                      0{index + 1}
                    </span>
                    <span className="swiss-mono text-[var(--text-muted)]">
                      {stylist.experienceYears}+ {t.sections.yearsExp}
                    </span>
                  </div>
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-subtle)]">
                    <Image
                      src={stylist.imageUrl}
                      alt={`${stylist.name} — ${stylist.role}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                    {stylist.name}
                  </h3>
                  <p className="swiss-mono mt-1 text-[var(--text-muted)]">
                    {stylist.role}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {stylist.bio}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--rule)] pt-3">
                  <Link
                    href={`/book?stylist=${stylist.slug}`}
                    className="swiss-mono inline-flex w-full items-center justify-between text-[var(--text-primary)] hover:opacity-70"
                  >
                    <span>
                      {t.sections.bookWithArtist} {stylist.name.split(" ")[0]}
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          05 / INDEX OF 16 FORMULATIONS (SWISS CATALOG TABLE — ZERO BOX CLUTTER)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="swiss-mono text-[var(--text-muted)]">
                05 / FORMULATIONS &amp; PARTNERS
              </span>
              <h2 className="swiss-heading mt-3 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {t.sections.brandsTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.sections.brandsSubtitle}
              </p>
            </div>

            <div className="grid gap-x-10 border-t border-[var(--rule-strong)] sm:grid-cols-2 lg:col-span-8">
              {brands.map((brand, idx) => (
                <div
                  key={brand.id}
                  className="flex items-start justify-between gap-4 border-b border-[var(--rule)] py-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="swiss-mono text-[var(--text-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                        {brand.name}
                      </h3>
                    </div>
                    <p className="mt-1 pl-7 text-xs text-[var(--text-secondary)]">
                      {brand.editorialNote}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="swiss-mono block text-[var(--text-muted)]">
                      {brand.origin}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      {brand.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          06 / ARCHIVE OF VOICES — EDITORIAL REVIEWS
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="swiss-mono text-[var(--text-muted)]">
                06 / ARCHIVE OF VOICES
              </span>
              <p className="swiss-display mt-4 text-7xl tabular-nums text-[var(--text-primary)] sm:text-8xl">
                {settings.googleRating.toFixed(1)}
              </p>
              <p className="swiss-mono mt-3 text-[var(--text-secondary)]">
                {settings.googleReviewCount.toLocaleString("en-IN")}+ VERIFIED
                GOOGLE REVIEWS · EST. 1960
              </p>
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-swiss-outline swiss-mono mt-6 inline-block px-5 py-3"
              >
                {t.sections.writeReview} ↗
              </a>
            </div>

            <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule-strong)] lg:col-span-8">
              {reviews.map((review) => (
                <article key={review.id} className="py-6">
                  <p className="text-base leading-relaxed text-[var(--text-primary)] sm:text-lg">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="swiss-mono text-[var(--text-primary)]">
                      {review.authorName}
                    </span>
                    <span className="swiss-mono text-[var(--text-muted)]">
                      {review.serviceMentioned}
                      {review.stylistMentioned
                        ? ` · ARTIST: ${review.stylistMentioned}`
                        : ""}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          07 / MANINAGAR HOUSE & STUDIO MAP
      ====================================================================== */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid border border-[var(--rule-strong)] lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5">
              <div>
                <span className="swiss-mono text-[var(--text-muted)]">
                  07 / VISIT METRO HOUSE
                </span>
                <h2 className="swiss-heading mt-3 text-3xl uppercase text-[var(--text-primary)] sm:text-4xl">
                  {t.sections.visitTitle}
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {settings.address}
                </p>
                <p className="swiss-mono mt-4 text-[var(--text-primary)]">
                  {settings.hoursLabel}
                </p>
                <div className="mt-4 space-y-1 font-mono text-xs text-[var(--text-secondary)]">
                  <p>RECEPTION: {settings.receptionPhone}</p>
                  <p>MOBILE / WHATSAPP: {settings.mobilePhone}</p>
                  <p>EMAIL: {settings.email}</p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-2.5">
                <Link
                  href="/book"
                  className="btn-botanical swiss-mono flex items-center justify-center py-3.5"
                >
                  {t.hero.ctaBook} →
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-swiss-outline swiss-mono flex items-center justify-center py-3.5"
                >
                  WHATSAPP ↗
                </a>
              </div>
            </div>

            <div className="min-h-[340px] border-t border-[var(--rule)] lg:col-span-7 lg:border-l lg:border-t-0">
              <iframe
                title="Metro Studio Maninagar Ahmedabad Map"
                src="https://www.google.com/maps?q=Metro+The+Salon,+Maninagar,+Ahmedabad&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0 grayscale-[30%]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
