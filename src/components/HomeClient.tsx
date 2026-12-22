"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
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

const OFFICIAL_PARTNER_LOGOS = [
  { name: "Wella Professionals", src: "/partners/wella-professionals.webp" },
  { name: "System Professional", src: "/partners/system-professional.webp" },
  { name: "Schwarzkopf", src: "/partners/schwarzkopf.webp" },
  { name: "Moroccanoil", src: "/partners/moroccanoil.webp" },
  { name: "GK Hair Professional", src: "/partners/gk-hair-professional.webp" },
  { name: "O3+ Professional", src: "/partners/professional-3-plush.webp" },
  { name: "RICA Made in Italy", src: "/partners/rica-made-in-intaly.webp" },
  { name: "Bluesky", src: "/partners/bluesky.webp" },
  { name: "Biotop Professional", src: "/partners/biotop-professional.webp" },
  { name: "ESLA Italy", src: "/partners/esla-italy.webp" },
  { name: "Beauty Garage", src: "/partners/beauty-garage-professional.webp" },
  { name: "Lotus Professional", src: "/partners/lotus-professional.webp" },
  { name: "Be Care Love Spa", src: "/partners/be-care-love-spa.webp" },
  { name: "Amazon Series", src: "/partners/amazon-series.webp" },
  { name: "De Fabulous", src: "/partners/de-fabulous.webp" },
  { name: "Anita's Aromatics", src: "/partners/anitas-aromatics.webp" },
];

const CORE_DISCIPLINES = [
  {
    num: "01",
    title: "Hair Architecture & Colour",
    subtitle: "Precision cuts, ammonia-free global colour, balayage, keratin & cysteine smoothing.",
    href: "/services?audience=women",
    cta: "EXPLORE HAIR MENU →",
    image: "/portfolio/looks/05-layered-hair-editorial.webp",
  },
  {
    num: "02",
    title: "Professional Skin Care",
    subtitle: "Diagnostic dermal hydra facials, O3+ clinical radiance, de-tan rituals & RICA waxing.",
    href: "/services?q=facial",
    cta: "EXPLORE SKIN CARE →",
    image: "/portfolio/looks/08-clinical-dermal-facial.webp",
  },
  {
    num: "03",
    title: "Nail Care & Beauty",
    subtitle: "Organic aromatherapy manicures, spa pedicures, Bluesky gel overlays & bridal nail art.",
    href: "/services?q=nail",
    cta: "EXPLORE NAIL BAR →",
    image: "/portfolio/looks/07-bridal-nail-art.webp",
  },
  {
    num: "04",
    title: "Men's Grooming & Bridal Couture",
    subtitle: "Dedicated Men's Grooming wing (18.21 Man Made) and private velvet Gujarati Bridal Suite.",
    href: "/bridal",
    cta: "BRIDAL & GROOM STUDIO →",
    image: "/portfolio/looks/01-bridal-lehenga.webp",
  },
];

function extractYouTubeId(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m?.[1]) return m[1];
  }
  return null;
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

  // Official 2027-28 Dual Experience Preview: Women Atelier (#16382E) vs Men's Grooming (#781224)
  const [heroEdition, setHeroEdition] = useState<"women" | "men">("women");
  const [brandCategory, setBrandCategory] = useState<string>("all");
  const [activeReel, setActiveReel] = useState<GalleryItem | null>(null);

  const videoDialogRef = useRef<HTMLDialogElement>(null);
  const videoTitleId = useId();

  // Safari fallback for closedby="any" light dismiss on native <dialog>
  useEffect(() => {
    const dialog = videoDialogRef.current;
    if (!dialog || typeof window === "undefined") return;
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const openReelModal = useCallback((reel: GalleryItem) => {
    setActiveReel(reel);
    const dialog = videoDialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const closeReelModal = useCallback(() => {
    const dialog = videoDialogRef.current;
    if (dialog?.open) dialog.close();
    setActiveReel(null);
  }, []);

  const videoReels = useMemo(
    () =>
      gallery
        .filter((g) => g.itemType === "video" || g.category === "reels")
        .slice(0, 4),
    [gallery]
  );

  const featuredIndex = useMemo(
    () => services.filter((s) => s.isFeatured).slice(0, 6),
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
    "Namaste Metro The Salon! I'd like to book a session at Metro House, Kankaria–Maninagar."
  );

  const sublineByLocale: Record<string, string> = {
    en: "SINCE 1960 · MANINAGAR, KANKARIA, AHMEDABAD · 2027–28 EDITION",
    gu: "1960 થી શ્રેષ્ઠતા · કાંકરિયા, મણિનગર, અમદાવાદ · 2027–28 એડિશન",
    hi: "1960 से उत्कृष्टता · कांकरिया, मणिनगर, अहमदाबाद · 2027–28 एडिशन",
    es: "DESDE 1960 · MANINAGAR, KANKARIA, AHMEDABAD · EDICIÓN 2027–28",
  };

  const isMen = heroEdition === "men";
  const ctaClass = isMen ? "btn-oxblood" : "btn-botanical";
  const activeVideoId = extractYouTubeId(activeReel?.videoUrl);

  return (
    <div className="overflow-x-clip">
      {/* =====================================================================
          00 / HERO — VALUE PROPOSITION, HERITAGE & IDENTITY FIRST (CLEAN & CALM)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)]">
        <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-5 sm:px-8 sm:pt-7 lg:px-12 lg:pb-16">
          {/* Top Coordinate Line */}
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--rule)] pb-3 sm:flex-row sm:items-center">
            <p className="swiss-mono text-[var(--text-secondary)]">
              {sublineByLocale[locale] || sublineByLocale.en}
            </p>
            <p className="swiss-mono tabular-nums text-[var(--text-muted)]">
              {settings.googleRating.toFixed(1)}★ ·{" "}
              {settings.googleReviewCount.toLocaleString("en-IN")}+{" "}
              {t.hero.verifiedGoogle} · {brands.length} PARTNER HOUSES
            </p>
          </div>

          {/* 12-Column Calm Editorial Hero Split (Identity Left, Real Visuals Right) */}
          <div className="mt-7 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* LEFT 6 COLS: Monumental Identity, Value Proposition & Clear Primary CTAs */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <span className="swiss-mono text-[var(--text-muted)]">
                  HAIR · SKIN · MAKEUP · NAILS · MANINAGAR
                </span>
                <h1 className="swiss-display mt-3 text-[clamp(3rem,7.2vw,6.2rem)] uppercase text-[var(--text-primary)]">
                  METRO STUDIO
                </h1>
                <p className="mt-5 text-xl font-medium tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  Timeless care, unmatched results. Crafted for you.
                </p>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  Blending 65+ years of heritage with modern techniques, sealed
                  international formulations, and personalized consultation
                  under one roof at Metro House, Kankaria–Maninagar.
                </p>
              </div>

              {/* Clean, Decisive Action Row (Zero Cluttered Lists) */}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className={`${ctaClass} swiss-mono inline-flex items-center gap-2.5 px-7 py-4`}
                >
                  <span>{t.hero.ctaBook}</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/services"
                  className="btn-swiss-outline swiss-mono inline-flex items-center px-6 py-4"
                >
                  {t.hero.ctaServices}
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-swiss-outline swiss-mono inline-flex items-center px-5 py-4"
                >
                  {t.hero.ctaWhatsapp} ↗
                </a>
              </div>

              {/* 4 Grounded Proof Pillars (Mirroring Original Hostinger Site) */}
              <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--rule-strong)] pt-6 sm:grid-cols-4">
                <div>
                  <dt className="swiss-mono text-[10px] text-[var(--text-muted)]">
                    EXCELLENCE
                  </dt>
                  <dd className="mt-1 font-mono text-xl font-semibold tabular-nums">
                    {settings.yearsLegacy}+ YRS
                  </dd>
                </div>
                <div>
                  <dt className="swiss-mono text-[10px] text-[var(--text-muted)]">
                    FORMULATIONS
                  </dt>
                  <dd className="mt-1 font-mono text-xl font-semibold tabular-nums">
                    {brands.length} BRANDS
                  </dd>
                </div>
                <div>
                  <dt className="swiss-mono text-[10px] text-[var(--text-muted)]">
                    SPECIALISTS
                  </dt>
                  <dd className="mt-1 font-mono text-xl font-semibold tabular-nums">
                    MASTER TEAM
                  </dd>
                </div>
                <div>
                  <dt className="swiss-mono text-[10px] text-[var(--text-muted)]">
                    REVIEWS
                  </dt>
                  <dd className="mt-1 font-mono text-xl font-semibold tabular-nums">
                    {settings.googleReviewCount.toLocaleString("en-IN")}+
                  </dd>
                </div>
              </dl>
            </div>

            {/* RIGHT 6 COLS: Real Metro House Photo + Official 2027-28 Dual Art Plate */}
            <div className="lg:col-span-6">
              {/* Calm Dual Edition Toggle (Women Atelier #16382E ↔ Men's Grooming #781224) */}
              <div className="mb-3 grid grid-cols-2 border border-[var(--rule-strong)]">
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

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="relative aspect-[4/5] overflow-hidden border border-[var(--rule)] bg-[#0c0d0c]">
                  <Image
                    key={`hero-photo-${heroEdition}`}
                    src={
                      isMen
                        ? "/story/grooming-floor-real.webp"
                        : "/story/metro-house-hero.jpg"
                    }
                    alt={
                      isMen
                        ? "Metro House Men's Grooming wing in Maninagar, Ahmedabad"
                        : "Metro House flagship styling floor with leather chairs and copper lighting"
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
                    ? "01 / METRO HOUSE · MEN'S GROOMING WING"
                    : "01 / METRO HOUSE · MANINAGAR FLAGSHIP"}
                </p>
                <p className="swiss-mono">
                  02 / OFFICIAL 2027–28 EDITION PLATE
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          01 / BRAND PROMISE — FOUR DISCIPLINES UNDER ONE ROOF (CLEAN OVERVIEW)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid items-end gap-6 border-b border-[var(--rule)] pb-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="swiss-mono text-[var(--text-muted)]">
                01 / REFRESH YOUR LOOK · RESTORE YOUR CONFIDENCE
              </span>
              <h2 className="swiss-heading mt-3 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                Hair, Skin, Nails &amp; Bridal Under One Roof
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Every visit begins with listening — tailored to your hair
                density, skin tone, and lifestyle in Ahmedabad.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_DISCIPLINES.map((item) => (
              <article
                key={item.num}
                className="group flex flex-col justify-between border border-[var(--rule)] bg-[var(--bg-elevated)] transition hover:border-[var(--rule-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--rule)] px-3.5 py-2">
                    <span className="swiss-mono text-[var(--text-muted)]">
                      {item.num}
                    </span>
                    <span className="swiss-mono text-[var(--text-muted)]">
                      METRO STUDIO
                    </span>
                  </div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-subtle)]">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <div className="border-t border-[var(--rule)] px-4 py-3">
                  <Link
                    href={item.href}
                    className="swiss-mono text-[var(--text-primary)] hover:opacity-70"
                  >
                    {item.cta}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 / CREATIVE ARTS — COHERENT REELS SHOWCASE + TRANSFORMATION LAB
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] bg-[var(--bg-subtle)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule-strong)] pb-7 md:flex-row md:items-end">
            <div>
              <span className="swiss-mono text-[var(--text-muted)]">
                02 / CREATIVE ARTS · WATCH THE WORK
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                Our Latest Looks
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="btn-swiss-outline swiss-mono shrink-0 px-5 py-3"
            >
              EXPLORE FULL PORTFOLIO &amp; REELS →
            </Link>
          </div>

          {/* 4 Official Studio Reels — Flush 4-Column Architectural Grid */}
          {videoReels.length > 0 && (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {videoReels.map((reel, idx) => (
                <article
                  key={reel.id}
                  className="group flex flex-col border border-[var(--rule)] bg-[var(--bg-elevated)] transition hover:border-[var(--rule-strong)]"
                >
                  <div className="flex items-center justify-between border-b border-[var(--rule)] px-3.5 py-2">
                    <span className="swiss-mono text-[var(--text-muted)]">
                      REEL 0{idx + 1}
                    </span>
                    <span className="swiss-mono text-[var(--text-muted)]">
                      STUDIO MOTION
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openReelModal(reel)}
                    aria-label={`Watch reel ${reel.title}`}
                    className="relative aspect-[4/5] w-full overflow-hidden bg-[#0c0d0c] text-left"
                  >
                    <Image
                      src={reel.imageUrl}
                      alt={reel.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-white/25 bg-[#090a09]/85 px-3.5 py-3 text-[#faf9f6]">
                      <span className="truncate text-sm font-semibold uppercase tracking-tight">
                        {reel.title}
                      </span>
                      <span className="swiss-mono shrink-0 whitespace-nowrap bg-[var(--accent-botanical)] px-2.5 py-1 text-[#faf9f6]">
                        PLAY ▶
                      </span>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          )}

          {/* Compact Transformation Comparison Bar */}
          <div className="mt-12 grid items-center gap-8 border-t border-[var(--rule)] pt-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="swiss-mono text-[var(--text-muted)]">
                SIGNATURE TEXTURE &amp; COLOUR
              </span>
              <h3 className="swiss-heading mt-2 text-2xl uppercase text-[var(--text-primary)] sm:text-4xl">
                {t.sections.transformationTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.sections.transformationSubtitle}
              </p>
              <Link
                href="/book?service=cysteine-keratin-botox-women"
                className="btn-botanical swiss-mono mt-6 inline-flex px-6 py-3.5"
              >
                BOOK THIS TRANSFORMATION →
              </Link>
            </div>
            <div className="lg:col-span-7">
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
          </div>
        </div>
      </section>

      {/* =====================================================================
          03 / STUDIO ARTIST & CREATIVE DIRECTOR (AUTHENTIC — PRANAV GONDALIYA)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule-strong)] pb-8 md:flex-row md:items-end">
            <div>
              <span className="swiss-mono text-[var(--text-muted)]">
                03 / STUDIO ARTIST · MEET THE CREATIVE DIRECTOR
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {stylists.length === 1
                  ? "Creative Direction & Leadership"
                  : t.sections.artistsTitle}
              </h2>
            </div>
            <p className="max-w-md text-sm text-[var(--text-secondary)]">
              {stylists.length === 1
                ? "Reserve your chair directly with Proprietor & Creative Director Pranav Gondaliya or choose our first available specialist."
                : t.sections.artistsSubtitle}
            </p>
          </div>

          {stylists.length === 1 ? (
            <div className="mt-8 grid items-center gap-10 border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="flex items-center justify-between pb-2.5">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    01 / PROPRIETOR
                  </span>
                  <span className="swiss-mono text-[var(--text-muted)]">
                    {stylists[0].experienceYears}+ {t.sections.yearsExp}
                  </span>
                </div>
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--rule)] bg-[#1a1a1a]">
                  <Image
                    src={stylists[0].imageUrl}
                    alt={`${stylists[0].name} — ${stylists[0].role}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 lg:pl-4">
                <span className="swiss-mono text-[var(--text-muted)]">
                  {stylists[0].role}
                </span>
                <h3 className="swiss-display mt-3 text-4xl uppercase text-[var(--text-primary)] sm:text-6xl">
                  {stylists[0].name}
                </h3>
                <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)]">
                  At the heart of our salon is Pranav Gondaliya, whose passion
                  for beauty, creativity, and client care inspires everything we
                  do. With a commitment to excellence and an eye for detail,
                  every visit is tailored to enhance your natural confidence.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {stylists[0].bio}
                </p>

                {(stylists[0].specialties || []).length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2 border-y border-[var(--rule)] py-4">
                    {(stylists[0].specialties || []).map((spec) => (
                      <span
                        key={spec}
                        className="swiss-mono border border-[var(--rule)] px-3 py-1.5 text-[var(--text-primary)]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                )}

                <blockquote className="mt-5 border-l-2 border-[var(--accent-botanical)] pl-4 text-sm italic text-[var(--text-primary)]">
                  &ldquo;Timeless care, unmatched results. Crafted for you.&rdquo;
                </blockquote>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href={`/book?stylist=${stylists[0].slug}`}
                    className="btn-botanical swiss-mono inline-flex items-center gap-3 px-7 py-4"
                  >
                    <span>
                      {t.sections.bookWithArtist}{" "}
                      {stylists[0].name.split(" ")[0]}
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/our-story"
                    className="btn-swiss-outline swiss-mono inline-flex items-center px-6 py-4"
                  >
                    READ OUR STORY →
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {stylists.map((stylist, index) => (
                <article
                  key={stylist.id}
                  className="flex flex-col justify-between border border-[var(--rule)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--rule-strong)]"
                >
                  <div>
                    <div className="flex items-center justify-between pb-2.5">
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
                        className="object-cover object-top"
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
                      className="btn-botanical swiss-mono inline-flex w-full items-center justify-between px-4 py-3"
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
          )}
        </div>
      </section>

      {/* =====================================================================
          04 / OUR VALUED PARTNERS — STABLE, ALIGNED ARCHITECTURAL LOGO BLOCK
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule-strong)] pb-7 lg:flex-row lg:items-end">
            <div>
              <span className="swiss-mono text-[var(--text-muted)]">
                04 / OUR VALUED PARTNERS ({brands.length} FORMULATIONS)
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                Our Valued Partners
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
              Only authentic, sealed salon-grade formulations — anchored by 16
              signature hair, skin, and nail houses alongside our 16-house
              luxury bridal makeup portfolio.
            </p>
          </div>

          {/* Locked, Stationary 16-Logo Swiss Hairline Grid (Zero Floating / Zero Drift) */}
          <div className="mt-8 grid grid-cols-2 border-l border-t border-[var(--rule)] sm:grid-cols-4 lg:grid-cols-8">
            {OFFICIAL_PARTNER_LOGOS.map((partner) => (
              <div
                key={partner.name}
                className="flex h-24 items-center justify-center border-b border-r border-[var(--rule)] bg-white p-4"
              >
                <div className="relative h-12 w-full">
                  <Image
                    src={partner.src}
                    alt={partner.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                    className="object-contain"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Filterable Complete 36-House Directory */}
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <p className="swiss-mono text-[var(--text-primary)]">
                FILTER COMPLETE {brands.length}-HOUSE DIRECTORY
              </p>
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

            <div className="grid gap-x-8 border-t border-[var(--rule-strong)] sm:grid-cols-2 lg:col-span-8">
              {visibleBrands.map((brand, idx) => (
                <div
                  key={brand.id}
                  className="flex items-start justify-between gap-4 border-b border-[var(--rule)] py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="swiss-mono text-[var(--text-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                        {brand.name}
                      </h3>
                    </div>
                    <p className="mt-0.5 pl-7 text-xs text-[var(--text-secondary)]">
                      {brand.editorialNote}
                    </p>
                  </div>
                  <span className="swiss-mono shrink-0 text-[var(--text-muted)]">
                    {brand.origin}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          05 / SALON INFRASTRUCTURE & PRIVATE BRIDAL ATELIER
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] bg-[#0c0d0c] py-16 text-[#f5f4f0] lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <span className="swiss-mono text-[#a6aba6]">
                05 / SALON INFRASTRUCTURE &amp; PRIVATE BRIDAL SUITE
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
                  href="/portfolio#inside-the-salon"
                  className="swiss-mono inline-flex items-center border border-white/30 px-6 py-3.5 text-[#f5f4f0] transition hover:bg-[#f5f4f0] hover:text-[#0c0d0c]"
                >
                  TOUR METRO HOUSE →
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#171918]">
                <Image
                  src="/portfolio/salon/01-styling-row.webp"
                  alt="Emerald fluted styling floor inside Metro House Maninagar"
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#171918]">
                <Image
                  src="/portfolio/salon/06-makeup-suite.webp"
                  alt="Private crimson & brushed-gold Bridal Suite at Metro House"
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#171918]">
                <Image
                  src="/portfolio/salon/04-pedicure-lounge.webp"
                  alt="Pedicure & Foot Spa Lounge inside Metro House"
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#171918]">
                <Image
                  src="/story/hair-spa-wash-real.webp"
                  alt="Acoustic Hair Spa Wash Lounge at Metro House Maninagar"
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
          06 / CURATED TREATMENT PREVIEW & OFFICIAL 2027-28 RATE CARDS
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="swiss-mono text-[var(--text-muted)]">
                06 / TRANSPARENT 2027–28 MENU
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {t.sections.curatedServicesTitle}
              </h2>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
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
                  className="grid items-baseline gap-3 py-4 sm:grid-cols-12"
                >
                  <span className="swiss-mono text-[var(--text-muted)] sm:col-span-1">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="sm:col-span-6">
                    <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                      {service.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {categoryMap.get(service.categoryId) || "Atelier"} ·{" "}
                      {service.durationMin} {t.servicesPage.mins}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:col-span-5 sm:justify-end">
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
          07 / WHAT OUR CLIENTS SAY + VISIT METRO HOUSE
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="swiss-mono text-[var(--text-muted)]">
                07 / LOVED BY OUR CLIENTS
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
                <article key={review.id} className="py-5">
                  <p className="text-base leading-relaxed text-[var(--text-primary)]">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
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

      {/* Visit Metro House Map */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid border border-[var(--rule-strong)] lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5">
              <div>
                <span className="swiss-mono text-[var(--text-muted)]">
                  08 / VISIT METRO HOUSE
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

      {/* Native <dialog> YouTube Reel Player (Modern Web Guidance) */}
      <dialog
        ref={videoDialogRef}
        aria-labelledby={videoTitleId}
        onClose={() => setActiveReel(null)}
        className="portfolio-video-dialog"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        {activeReel && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/20 px-4 py-3">
              <div className="min-w-0">
                <p className="swiss-mono text-[#a6aba6]">
                  {activeReel.serviceTag}
                </p>
                <h1
                  id={videoTitleId}
                  className="truncate text-base font-semibold uppercase tracking-tight text-[#faf9f6]"
                >
                  {activeReel.title}
                </h1>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  autoFocus
                  onClick={closeReelModal}
                  aria-label="Close reel"
                  className="swiss-mono shrink-0 border border-white/30 px-3 py-1.5 text-[#faf9f6] transition hover:bg-[#faf9f6] hover:text-[#090a09]"
                >
                  CLOSE ×
                </button>
              </form>
            </div>
            <div className="relative aspect-[9/16] w-full bg-black">
              {activeVideoId && (
                <iframe
                  key={activeVideoId}
                  src={`https://www.youtube.com/embed/${encodeURIComponent(
                    activeVideoId
                  )}?autoplay=1&rel=0&playsinline=1`}
                  title={activeReel.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              )}
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-white/20 px-4 py-3">
              <Link
                href="/portfolio"
                onClick={closeReelModal}
                className="swiss-mono text-[#b8bdb7] underline underline-offset-4 hover:text-white"
              >
                ALL REELS &amp; PORTFOLIO →
              </Link>
              <Link
                href="/book"
                onClick={closeReelModal}
                className="btn-botanical swiss-mono px-4 py-2"
              >
                BOOK THIS LOOK →
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
