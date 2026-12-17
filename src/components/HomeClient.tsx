"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  MessageCircle,
  ArrowRight,
  Star,
  Clock,
  Sparkles,
  Crown,
  MapPin,
  Phone,
  CheckCircle2,
  Award,
} from "lucide-react";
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

  const heroTitle = locale === "en" ? settings.heroTitle : t.hero.title;
  const heroSubtitle = locale === "en" ? settings.heroSubtitle : t.hero.subtitle;
  const heroEyebrow = locale === "en" ? settings.heroEyebrow : t.hero.eyebrow;

  const featuredServices = services.filter((s) => s.isFeatured).slice(0, 6);
  const beforeAfterItem =
    gallery.find((g) => g.itemType === "before_after" && g.beforeImageUrl) || {
      title: "Keratin Gloss & Caramel Dimension",
      imageUrl: "/images/hair-after.jpg",
      beforeImageUrl: "/images/hair-before.jpg",
      serviceTag: "GK Keratin + Dimensional Balayage",
      caption:
        "Humidity-proof mirror gloss and soft warm caramel ribbons — crafted for Ahmedabad's climate.",
    };
  const interiorPhotos = gallery.filter((g) => g.itemType === "photo").slice(0, 5);

  const whatsappUrl = buildWhatsAppDeepLink(
    settings.whatsappNumber,
    "Namaste Metro The Salon! I'd like to book an appointment or enquire about services at Metro House, Maninagar."
  );

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="overflow-x-clip">
      {/* 1. EDITORIAL HERO — Above-the-Fold Conversion Ready on Mobile & Desktop */}
      <section className="relative isolate overflow-hidden bg-[#0a1f19] text-[#f5f0e6]">
        <Image
          src="/images/hero-salon.jpg"
          alt="Metro The Salon luxury emerald and copper interior in Maninagar, Ahmedabad"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071612]/95 via-[#091c17]/75 to-[#071612]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071612] via-transparent to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-20 lg:pb-24 lg:pt-24">
          <div className="max-w-3xl">
            {/* Eyebrow & Live Google Trust Badge */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#d4a672]/40 bg-[#0d2820]/80 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#d4a672] backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                {heroEyebrow}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#f5f0e6] backdrop-blur-sm">
                <Star className="h-3.5 w-3.5 fill-[#d4a672] text-[#d4a672]" />
                {settings.googleRating} · {settings.googleReviewCount.toLocaleString("en-IN")}+{" "}
                {t.hero.verifiedGoogle}
              </span>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#f8f4ec] sm:text-6xl lg:text-7xl">
              {heroTitle}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#d3ddd8] sm:text-lg">
              {heroSubtitle}
            </p>

            {/* Primary Above-the-Fold CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/book"
                className="btn-copper inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold shadow-lg sm:text-base"
              >
                <Calendar className="h-4 w-4" />
                {t.hero.ctaBook}
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-[#062111] shadow-lg transition hover:bg-[#2be06f] sm:text-base"
              >
                <MessageCircle className="h-4 w-4" />
                {t.hero.ctaWhatsapp}
              </a>
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-medium text-[#f5f0e6] backdrop-blur-sm transition hover:border-[#d4a672] hover:text-[#d4a672]"
              >
                {t.hero.ctaServices}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 4 Verified Legacy Stats — Visible on Mobile & Desktop */}
          <div className="mt-10 grid grid-cols-2 gap-3 border-t border-white/15 pt-8 sm:mt-14 sm:grid-cols-4 sm:gap-6">
            <div>
              <p className="font-serif text-3xl font-semibold text-[#d4a672] sm:text-4xl">
                {settings.yearsLegacy}+
              </p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#b7c4be]">
                {t.hero.statLegacy}
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl font-semibold text-[#d4a672] sm:text-4xl">
                {settings.googleReviewCount.toLocaleString("en-IN")}+
              </p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#b7c4be]">
                {t.hero.statReviews}
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl font-semibold text-[#d4a672] sm:text-4xl">
                {brands.length}
              </p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#b7c4be]">
                {t.hero.statBrands}
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl font-semibold text-[#d4a672] sm:text-4xl">
                {settings.happyClientsLabel}
              </p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#b7c4be]">
                {t.hero.statClients}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CURATED SERVICES WITH TRANSPARENT ₹ RATES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-copper)]">
              {t.sections.curatedServicesEyebrow}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
              {t.sections.curatedServicesTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {t.sections.curatedServicesSubtitle}
            </p>
          </div>
          <Link
            href="/services"
            className="btn-outline-luxury inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-sm font-medium md:self-auto"
          >
            {t.sections.viewFullMenu}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((service) => (
            <article
              key={service.id}
              className="surface-card group flex flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-0.5 hover:border-[var(--accent-copper)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--accent-copper-soft)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-copper)]">
                    {categoryMap.get(service.categoryId) || "Signature"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <Clock className="h-3.5 w-3.5" />
                    {service.durationMin} {t.servicesPage.mins}
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-2xl font-semibold leading-snug text-[var(--text-primary)]">
                  {service.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
                <p className="text-[11px] text-[var(--text-muted)]">
                  {t.servicesPage.brandsLabel}: {service.brandsUsed}
                </p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {t.servicesPage.startsAt}
                    </span>
                    <span className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                      {formatInr(service.priceInr)}
                    </span>
                  </div>
                  <Link
                    href={`/book?service=${service.slug}`}
                    className="btn-copper inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                  >
                    {t.servicesPage.bookThis}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. BRIDAL, GROOM & FESTIVE STUDIO SPOTLIGHT */}
      <section className="bg-[#0a1f19] py-16 text-[#f5f0e6] lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d4a672]/40 bg-[#7a1f2b]/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#f0d0a8]">
              <Crown className="h-3.5 w-3.5" />
              {t.sections.bridalEyebrow}
            </span>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
              {t.sections.bridalTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#c8d3ce] sm:text-base">
              {t.sections.bridalSubtitle}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-[#e4ece8]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#d4a672]" />
                Private Crimson-Velvet Bridal Suite with true-tone Hollywood lighting
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#d4a672]" />
                Pre-wedding skin prep, HD / Airbrush couture, floral hair & Panetar draping
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#d4a672]" />
                Interactive ₹ package estimator for Bride, Groom, Family & Navratri
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/bridal"
                className="btn-copper inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
              >
                {t.sections.bridalCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/book?service=signature-gujarati-bridal-hd"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-medium text-[#f5f0e6] transition hover:border-[#d4a672] hover:text-[#d4a672]"
              >
                {t.sections.bridalTrialCta}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-white/10">
              <Image
                src="/images/bridal-look.jpg"
                alt="Gujarati bridal couture makeup at Metro The Salon Ahmedabad"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
                loading="lazy"
              />
            </div>
            <div className="relative mt-8 aspect-[3/4] overflow-hidden rounded-3xl border border-white/10">
              <Image
                src="/images/bridal-suite.jpg"
                alt="Private crimson velvet bridal suite inside Metro House Maninagar"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE BEFORE & AFTER TRANSFORMATION + SANCTUARY */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <BeforeAfterSlider
              beforeImage={beforeAfterItem.beforeImageUrl || "/images/hair-before.jpg"}
              afterImage={beforeAfterItem.imageUrl}
              title={beforeAfterItem.title}
              serviceTag={beforeAfterItem.serviceTag}
              caption={beforeAfterItem.caption}
            />
          </div>

          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-copper)]">
              {t.sections.transformationEyebrow}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
              {t.sections.transformationTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {t.sections.transformationSubtitle}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              {interiorPhotos.slice(1, 5).map((item) => (
                <div
                  key={item.id}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--border-subtle)]"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3">
                    <p className="text-xs font-medium text-white">{item.title}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <Link
                href="/gallery"
                className="btn-outline-luxury inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
              >
                Explore Full Gallery & Sanctuary
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MEET OUR ARTISTS */}
      <section className="surface-subtle border-y border-[var(--border-subtle)] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-copper)]">
              {t.sections.artistsEyebrow}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
              {t.sections.artistsTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {t.sections.artistsSubtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stylists.map((stylist) => (
              <article
                key={stylist.id}
                className="surface-card flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0a1f19]">
                  <Image
                    src={stylist.imageUrl}
                    alt={`${stylist.name} — ${stylist.role} at Metro The Salon`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                    loading="lazy"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#0a1f19]/85 px-3 py-1 text-[11px] font-medium text-[#d4a672] backdrop-blur-sm">
                    {stylist.experienceYears}+ {t.sections.yearsExp}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                      {stylist.name}
                    </h3>
                    <p className="text-xs font-medium text-[var(--accent-copper)]">
                      {stylist.role}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {stylist.bio}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(stylist.specialties || []).slice(0, 3).map((spec) => (
                        <span
                          key={spec}
                          className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    href={`/book?stylist=${stylist.slug}`}
                    className="btn-outline-luxury mt-5 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                  >
                    {t.sections.bookWithArtist} {stylist.name.split(" ")[0]}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. EDITORIAL SHOWCASE OF 16 LUXURY PARTNER BRANDS (Replaces Product 1-5 placeholders!) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-copper)]">
            {t.sections.brandsEyebrow}
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
            {t.sections.brandsTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {t.sections.brandsSubtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="surface-card rounded-2xl p-5 transition hover:border-[var(--accent-copper)]"
            >
              <div className="flex items-center justify-between gap-2">
                <Award className="h-4 w-4 text-[var(--accent-copper)]" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                  {brand.origin}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-[var(--text-primary)]">
                {brand.name}
              </h3>
              <p className="text-[11px] font-medium text-[var(--accent-copper)]">
                {brand.category}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {brand.editorialNote}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. CURATED WRITTEN GOOGLE REVIEWS */}
      <section className="surface-subtle border-y border-[var(--border-subtle)] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-copper)]">
                {t.sections.reviewsEyebrow}
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
                {t.sections.reviewsTitle}
              </h2>
              <p className="mt-3 text-sm text-[var(--text-secondary)] sm:text-base">
                {t.sections.reviewsSubtitle}
              </p>
            </div>

            <a
              href={settings.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-luxury inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-sm font-medium md:self-auto"
            >
              <Star className="h-4 w-4 fill-[var(--accent-copper)] text-[var(--accent-copper)]" />
              {t.sections.writeReview}
            </a>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="surface-card flex flex-col justify-between rounded-3xl p-6"
              >
                <div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-[var(--accent-copper)] text-[var(--accent-copper)]"
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)]">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <div>
                    <p className="font-semibold text-sm text-[var(--text-primary)]">
                      {review.authorName}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {review.serviceMentioned}
                      {review.stylistMentioned ? ` · ${review.stylistMentioned}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--accent-copper-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent-copper)]">
                    {review.source}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. LOCATION & FINAL CONVERSION CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[#0a1f19] text-[#f5f0e6] lg:grid-cols-12">
          <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d4a672]">
                {t.sections.visitEyebrow}
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
                {t.sections.visitTitle}
              </h2>
              <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-[#c8d3ce]">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#d4a672]" />
                {settings.address}
              </p>
              <p className="mt-3 text-sm text-[#d4a672]">{settings.hoursLabel}</p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/book"
                className="btn-copper inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
              >
                <Calendar className="h-4 w-4" />
                {t.hero.ctaBook}
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#062111]"
              >
                <MessageCircle className="h-4 w-4" />
                {t.sections.whatsappDirect}
              </a>
              <a
                href={`tel:${settings.receptionPhone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-medium text-white hover:border-[#d4a672]"
              >
                <Phone className="h-4 w-4" />
                {t.sections.callReception}
              </a>
            </div>
          </div>

          <div className="min-h-[320px] lg:col-span-6">
            <iframe
              title="Metro The Salon Maninagar Ahmedabad Google Maps"
              src="https://www.google.com/maps?q=Metro+The+Salon,+Maninagar,+Ahmedabad&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
