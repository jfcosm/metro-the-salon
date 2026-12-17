"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, ShieldCheck, Sparkles, HeartHandshake } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { SiteSettings, Stylist } from "@/db/schema";

export function OurStoryClient({
  settings,
  stylists,
}: {
  settings: SiteSettings;
  stylists: Stylist[];
}) {
  const { t } = useI18n();

  const pillars = [
    {
      icon: Sparkles,
      title: "60+ Years of Heritage",
      desc: "Serving generations of Ahmedabad families since 1960 with warmth, consistency, and timeless craft.",
    },
    {
      icon: ShieldCheck,
      title: "Authentic Global Formulations",
      desc: "Sealed salon-grade systems from Wella, System Professional, Moroccanoil, O3+, GK Hair, and RICA Italy.",
    },
    {
      icon: HeartHandshake,
      title: "Consultation First",
      desc: "Every session starts with listening to your hair density, skin tone, lifestyle, and Ahmedabad's climate.",
    },
    {
      icon: Award,
      title: "Private Luxury Suites",
      desc: "Dedicated crimson-velvet Bridal Suite, quiet hair-spa wash lounge, and hygienic private waxing suites.",
    },
  ];

  return (
    <div>
      {/* Heritage Banner */}
      <section className="bg-[#0a1f19] py-16 text-[#f5f0e6] lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d4a672]">
              Established 1960 · Maninagar, Ahmedabad
            </span>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight sm:text-6xl">
              A Legacy of Style, Reinvented for Today
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-[#c8d3ce] sm:text-base">
              {settings.founderBio}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/book"
                className="btn-copper inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                {t.hero.ctaBook}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm text-white hover:border-[#d4a672]"
              >
                {t.hero.ctaServices}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-[#d4a672]/30">
              <Image
                src="/images/stylist-founder.jpg"
                alt={`${settings.founderName} — ${settings.founderRole}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6">
                <p className="font-serif text-2xl font-semibold text-white">
                  {settings.founderName}
                </p>
                <p className="text-xs uppercase tracking-widest text-[#d4a672]">
                  {settings.founderRole}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="surface-card rounded-3xl p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-copper-soft)] text-[var(--accent-copper)]">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-serif text-2xl font-semibold text-[var(--text-primary)]">
                  {p.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {p.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Full Artist Directory */}
      <section className="surface-subtle border-t border-[var(--border-subtle)] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-copper)]">
              {t.sections.artistsEyebrow}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[var(--text-primary)] sm:text-5xl">
              {t.sections.artistsTitle}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stylists.map((st) => (
              <article
                key={st.id}
                className="surface-card flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative aspect-[4/5] bg-[#0a1f19]">
                  <Image
                    src={st.imageUrl}
                    alt={st.name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                      {st.name}
                    </h3>
                    <p className="text-xs font-medium text-[var(--accent-copper)]">
                      {st.role} · {st.experienceYears}+ {t.sections.yearsExp}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {st.bio}
                    </p>
                  </div>
                  <Link
                    href={`/book?stylist=${st.slug}`}
                    className="btn-copper mt-5 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
                  >
                    {t.sections.bookWithArtist} {st.name.split(" ")[0]}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
