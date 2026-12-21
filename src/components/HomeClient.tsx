"use client";

import { useState, useMemo } from "react";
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

  // Official 2027-28 Dual Experience Mode: Women Atelier (#16382E) vs Men's Grooming (#781224)
  const [heroEdition, setHeroEdition] = useState<"women" | "men">("women");
  const [brandCategory, setBrandCategory] = useState<string>("all");

  const heroServices = useMemo(() => {
    const preferredSlugs =
      heroEdition === "women"
        ? [
            "restyle-transformation-cut-women",
            "global-hair-color-zero-ammonia-women",
            "partial-highlights-women",
            "cysteine-keratin-botox-women",
          ]
        : [
            "classic-precision-haircut-men",
            "luxury-clean-shave-men",
            "zero-ammonia-hair-color-men",
            "elite-groom-package",
          ];

    const matched = preferredSlugs
      .map((slug) => services.find((s) => s.slug === slug))
      .filter((s): s is Service => Boolean(s));

    if (matched.length >= 4) return matched;
    return services
      .filter((s) => s.audience === heroEdition || s.audience === "unisex")
      .slice(0, 4);
  }, [heroEdition, services]);

  const [selectedByEdition, setSelectedByEdition] = useState<{
    women: number | null;
    men: number | null;
  }>({ women: null, men: null });

  const activeService =
    heroServices.find((s) => s.id === selectedByEdition[heroEdition]) ||
    heroServices[0] ||
    services[0];

  const featuredIndex = useMemo(
    () => services.filter((s) => s.isFeatured).slice(0, 8),
    [services]
  );

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const brandCategories = useMemo(
    () => Array.from(new Set(brands.map((b) => b.category))),
    [brands]
  );

  const visibleBrands = useMemo(
    () =>
      brandCategory === "all"
        ? brands
        : brands.filter((b) => b.category === brandCategory),
    [brands, brandCategory]
  );

  const luxuryMakeupBrands = useMemo(
    () => brands.filter((b) => b.category === "Luxury Makeup Portfolio"),
    [brands]
  );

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
      ? `Namaste Metro The Salon! I'd like to enquire about ${activeService.name} (${formatInr(activeService.priceInr)}) at Metro House, Kankaria–Maninagar.`
      : "Namaste Metro The Salon! I'd like to book a session at Metro House, Kankaria–Maninagar."
  );

  const sublineByLocale: Record<string, string> = {
    en: "EXCELLENCE SINCE 1960 · KANKARIA, MANINAGAR, AHMEDABAD · 2027–28 EDITION",
    gu: "1960 થી શ્રેષ્ઠતા · કાંકરિયા, મણિનગર, અમદાવાદ · 2027–28 એડિશન",
    hi: "1960 से उत्कृष्टता · कांकरिया, मणिनगर, अहमदाबाद · 2027–28 एडिशन",
    es: "EXCELENCIA DESDE 1960 · KANKARIA, MANINAGAR, AHMEDABAD · EDICIÓN 2027–28",
  };

  const isMen = heroEdition === "men";
  const ctaClass = isMen ? "btn-oxblood" : "btn-botanical";

  return (
    <div className="overflow-x-clip">
      {/* =====================================================================
          00 / MONUMENTAL SWISS HERO — DUAL WOMEN (#16382E) / MEN (#781224)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)]">
        <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-4 sm:px-8 sm:pt-5 lg:px-12 lg:pb-20">
          {/* Giant Tight-Tracked Masthead */}
          <div className="border-b border-[var(--rule)] pb-3 sm:pb-4">
            <h1 className="swiss-display text-[clamp(2.8rem,8vw,7rem)] uppercase text-[var(--text-primary)]">
              METRO STUDIO
            </h1>
            <div className="mt-2.5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p className="swiss-mono text-[var(--text-secondary)]">
                {sublineByLocale[locale] || sublineByLocale.en}
              </p>
              <p className="swiss-mono tabular-nums text-[var(--text-muted)]">
                {settings.googleRating.toFixed(1)}★ ·{" "}
                {settings.googleReviewCount.toLocaleString("en-IN")}+{" "}
                {t.hero.verifiedGoogle} · {brands.length} PARTNER HOUSES
              </p>
            </div>
          </div>

          {/* 12-Column Swiss Asymmetric Split */}
          <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT 6 COLS: Editorial Photo + Authentic 2027-28 Brochure Art Plate */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="relative aspect-[4/5] overflow-hidden border border-[var(--rule)] bg-[var(--bg-subtle)]">
                  <Image
                    key={`hero-photo-${heroEdition}`}
                    src={
                      isMen
                        ? "/images/styling-copper.jpg"
                        : "/images/hair-after.jpg"
                    }
                    alt={
                      isMen
                        ? "Metro Men's Grooming floor — brushed copper and forest emerald interior"
                        : "Glossy dimensional hair transformation at Metro Studio Ahmedabad"
                    }
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[4/5] overflow-hidden border border-[var(--rule)] bg-[var(--bg-subtle)]">
                  <Image
                    key={`hero-plate-${heroEdition}`}
                    src={
                      isMen
                        ? "/brand/men-cover-art.jpg"
                        : "/brand/women-cover-art.jpg"
                    }
                    alt={
                      isMen
                        ? "Metro The Men's Grooming Experience 2027-28 official cover artwork"
                        : "Metro Exclusively for Women 2027-28 official botanical cover artwork"
                    }
                    fill
                    priority
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-col justify-between gap-1 text-[var(--text-muted)] sm:flex-row">
                <p className="swiss-mono">
                  {isMen
                    ? "01 / THE MEN'S GROOMING EXPERIENCE"
                    : "01 / HAIR · SKIN · MAKEUP · NAIL"}
                </p>
                <p className="swiss-mono">
                  02 / OFFICIAL 2027–28 EDITION PLATE
                </p>
              </div>
            </div>

            {/* RIGHT 6 COLS: Dual Women/Men Switcher + Interactive Official Rate Selector */}
            <div className="flex flex-col justify-between lg:col-span-6 lg:border-l lg:border-[var(--rule)] lg:pl-10">
              <div>
                {/* Official Dual Edition Switcher */}
                <div className="mb-4 grid grid-cols-2 border border-[var(--rule-strong)]">
                  <button
                    type="button"
                    onClick={() => setHeroEdition("women")}
                    className={`swiss-mono py-2.5 text-center transition ${
                      !isMen
                        ? "bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                        : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    WOMEN ATELIER
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroEdition("men")}
                    className={`swiss-mono border-l border-[var(--rule-strong)] py-2.5 text-center transition ${
                      isMen
                        ? "bg-[var(--accent-oxblood)] text-[var(--accent-oxblood-ink)]"
                        : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    MEN&apos;S GROOMING
                  </button>
                </div>

                <div className="flex items-center justify-between border-b border-[var(--rule-strong)] pb-2">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    SELECT SESSION · OFFICIAL 2027–28 RATES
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
                        onClick={() =>
                          setSelectedByEdition((prev) => ({
                            ...prev,
                            [heroEdition]: svc.id,
                          }))
                        }
                        className={`group flex w-full items-start justify-between gap-4 px-3 py-2.5 text-left transition ${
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
                            <span className="text-sm font-semibold uppercase tracking-[-0.02em] text-[var(--text-primary)] sm:text-lg">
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
                          <span className="swiss-mono mt-0.5 block text-[10px] text-[var(--text-muted)]">
                            {selected ? "SELECTED ■" : "SELECT"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Two-Box Swiss Booking Dock */}
              <div className="mt-5 grid gap-3 sm:grid-cols-12">
                <div className="flex flex-col justify-between border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-4 sm:col-span-7">
                  <div className="border-b border-[var(--rule)] pb-2.5">
                    <span className="swiss-mono block text-[var(--text-muted)]">
                      SELECTED ({isMen ? "MEN'S GROOMING" : "WOMEN ATELIER"}):
                    </span>
                    <p className="mt-1 text-sm font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                      {activeService?.name || "Signature Session"}
                    </p>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div>
                      <span className="swiss-mono block text-[10px] text-[var(--text-muted)]">
                        RATE ({activeService?.priceNote || "INR"})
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
                  className={`${ctaClass} flex min-h-[100px] flex-col justify-between p-4 sm:col-span-5`}
                >
                  <span className="swiss-mono text-[10px] opacity-85">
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

              {/* Secondary Utility Row */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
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
          01 / EDITORIAL TREATMENT INDEX (OFFICIAL 2027-28 RATES)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="swiss-mono text-[var(--text-muted)]">
                01 / OFFICIAL 2027–28 MENU INDEX
              </span>
              <h2 className="swiss-heading mt-3 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {t.sections.curatedServicesTitle}
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.sections.curatedServicesSubtitle}
              </p>
              <div className="mt-6 flex flex-col items-start gap-2.5">
                <Link
                  href="/services"
                  className="btn-swiss-outline swiss-mono inline-flex items-center gap-2 px-5 py-3"
                >
                  {t.sections.viewFullMenu} ({services.length}) →
                </Link>
                <div className="flex flex-wrap gap-4 pt-1">
                  <a
                    href="/brochures/metro-women-2027-28.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swiss-mono text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                  >
                    WOMEN PDF ↗
                  </a>
                  <a
                    href="/brochures/metro-men-2027-28.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swiss-mono text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                  >
                    MEN PDF ↗
                  </a>
                </div>
              </div>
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
                      {service.durationMin} {t.servicesPage.mins} ·{" "}
                      {service.audience.toUpperCase()}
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
                      src="/portfolio/salon/01-styling-row.webp"
                      alt="Emerald fluted styling row inside Metro House Maninagar"
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="swiss-mono mt-2 text-[var(--text-muted)]">
                    01 / EMERALD STYLING ROW
                  </figcaption>
                </figure>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
                    <Image
                      src="/portfolio/salon/06-makeup-suite.webp"
                      alt="Private crimson & gold Bridal Makeup Suite at Metro House"
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="swiss-mono mt-2 text-[var(--text-muted)]">
                    02 / PRIVATE BRIDAL SUITE
                  </figcaption>
                </figure>
              </div>

              <div className="border-t border-[var(--rule)] pt-5">
                <Link
                  href="/portfolio"
                  className="swiss-mono text-[var(--text-primary)] underline underline-offset-4 hover:opacity-70"
                >
                  EXPLORE PORTFOLIO, VIDEO REELS &amp; INTERIORS →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          03 / PRIVATE BRIDAL & GROOM ATELIER — OFFICIAL 2027-28 RATES + 16 MAKEUP HOUSES
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] bg-[#0c0d0c] py-16 text-[#f5f4f0] lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <span className="swiss-mono text-[#a6aba6]">
                03 / PRIVATE BRIDAL &amp; GROOM ATELIER · 2027–28
              </span>
              <h2 className="swiss-heading mt-3 text-4xl uppercase text-[#f5f4f0] sm:text-5xl">
                {t.sections.bridalTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#b8bdb7]">
                {t.sections.bridalSubtitle}
              </p>

              <dl className="mt-7 divide-y divide-white/15 border-y border-white/15 text-sm">
                <div className="flex justify-between gap-2 py-3">
                  <dt className="swiss-mono text-[#a6aba6]">★ WEDDING / RECEPTION</dt>
                  <dd className="font-mono">HD ₹15,500 · AIRBRUSH ₹20,500</dd>
                </div>
                <div className="flex justify-between gap-2 py-3">
                  <dt className="swiss-mono text-[#a6aba6]">OCCASION MAKEUP</dt>
                  <dd className="font-mono">HD ₹10,500 · AIRBRUSH ₹12,500</dd>
                </div>
                <div className="flex justify-between gap-2 py-3">
                  <dt className="swiss-mono text-[#a6aba6]">SIDE BRIDE / GUEST</dt>
                  <dd className="font-mono">HD ₹5,000 · AIRBRUSH ₹7,000</dd>
                </div>
                <div className="flex justify-between gap-2 py-3">
                  <dt className="swiss-mono text-[#a6aba6]">GROOM PACKAGES</dt>
                  <dd className="font-mono">₹2,800 – ₹7,300 (★ ELITE ₹5,800)</dd>
                </div>
              </dl>

              {luxuryMakeupBrands.length > 0 && (
                <p className="swiss-mono mt-4 text-[10px] leading-relaxed text-[#a6aba6]">
                  LUXURY KIT ({luxuryMakeupBrands.length}):{" "}
                  {luxuryMakeupBrands.map((b) => b.name).join(" · ")}
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/bridal"
                  className="btn-botanical swiss-mono inline-flex items-center gap-2 px-6 py-3.5"
                >
                  {t.sections.bridalCta} →
                </Link>
                <Link
                  href="/book?service=wedding-reception-bridal-hd"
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
          05 / INDEX OF ALL 36 OFFICIAL PARTNER HOUSES + BOTANICAL SKETCH
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              <div>
                <span className="swiss-mono text-[var(--text-muted)]">
                  05 / TRUSTED INTERNATIONAL PARTNERS ({brands.length})
                </span>
                <h2 className="swiss-heading mt-3 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                  {brands.length} FORMULATIONS &amp; PARTNER HOUSES
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  We use only internationally trusted professional products across
                  hair, skin, nails, men&apos;s grooming, and our 16-house luxury
                  bridal makeup portfolio.
                </p>
              </div>

              <div className="relative aspect-[16/9] overflow-hidden border border-[var(--rule)] bg-[#f4f2ee]">
                <Image
                  src="/brand/apothecary-sketch.jpg"
                  alt="Metro The Salon botanical apothecary formulation illustration"
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-contain p-3"
                  loading="lazy"
                />
              </div>

              {/* Pillar Filter Buttons */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setBrandCategory("all")}
                  className={`swiss-mono border px-3 py-1.5 transition ${
                    brandCategory === "all"
                      ? "border-[var(--rule-strong)] bg-[var(--text-primary)] text-[var(--bg-page)]"
                      : "border-[var(--rule)] text-[var(--text-secondary)] hover:border-[var(--rule-strong)]"
                  }`}
                >
                  ALL ({brands.length})
                </button>
                {brandCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBrandCategory(cat)}
                    className={`swiss-mono border px-3 py-1.5 transition ${
                      brandCategory === cat
                        ? "border-[var(--rule-strong)] bg-[var(--text-primary)] text-[var(--bg-page)]"
                        : "border-[var(--rule)] text-[var(--text-secondary)] hover:border-[var(--rule-strong)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-x-10 border-t border-[var(--rule-strong)] sm:grid-cols-2 lg:col-span-8">
              {visibleBrands.map((brand, idx) => (
                <div
                  key={brand.id}
                  className="flex items-start justify-between gap-4 border-b border-[var(--rule)] py-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="swiss-mono text-[var(--text-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base">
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
                  <p>EMAIL: {settings.email} · metrothesalon.pg@gmail.com</p>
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
