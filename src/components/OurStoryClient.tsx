"use client";

import Image from "next/image";
import Link from "next/link";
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

  const principles = [
    {
      num: "01",
      title: "SIXTY-SIX YEARS IN MANINAGAR",
      desc: "Established in 1960 and evolved across generations of Ahmedabad families — combining deep neighborhood trust with contemporary technique.",
    },
    {
      num: "02",
      title: "SEALED GLOBAL FORMULATIONS",
      desc: "Sixteen verified salon-grade partners — Wella, System Professional, Moroccanoil, Schwarzkopf, O3+, GK Hair, RICA Italy, and Bluesky.",
    },
    {
      num: "03",
      title: "DIAGNOSIS BEFORE SCISSORS",
      desc: "Every appointment begins with hair density, scalp condition, undertone, and climate assessment tailored to Gujarat.",
    },
    {
      num: "04",
      title: "ARCHITECTURAL PRIVACY",
      desc: "Dedicated crimson-velvet Bridal Suite, quiet acoustic hair-spa lounge, and private hygienic waxing suites inside Metro House.",
    },
  ];

  return (
    <div>
      {/* Editorial Story Masthead */}
      <section className="border-b border-[var(--rule)] py-12 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] items-start gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-7">
            <span className="swiss-mono text-[var(--text-muted)]">
              ATELIER CHRONICLE · EST. 1960 · MANINAGAR, AHMEDABAD
            </span>
            <h1 className="swiss-display mt-3 text-4xl uppercase text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
              CRAFT BUILT TO OUTLAST TRENDS
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              {settings.founderBio}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn-botanical swiss-mono px-6 py-3.5">
                {t.hero.ctaBook} →
              </Link>
              <Link
                href="/services"
                className="btn-swiss-outline swiss-mono px-6 py-3.5"
              >
                {t.hero.ctaServices}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="relative aspect-[3/4] overflow-hidden border border-[var(--rule)] bg-[#f4f2ee]">
                <Image
                  src="/brand/heritage-1960-chair.jpg"
                  alt="Metro The Salon Excellence Since 1960 — Archway entrance and vintage chair engraving"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-[var(--rule-strong)] pt-3">
                <p className="font-semibold uppercase tracking-tight">
                  EXCELLENCE SINCE 1960
                </p>
                <p className="swiss-mono text-[var(--text-muted)]">
                  OFFICIAL ARCHIVE PLATE
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 border border-[var(--rule)] bg-[var(--bg-elevated)] p-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-[var(--bg-subtle)]">
                <Image
                  src="/images/stylist-founder.jpg"
                  alt={`${settings.founderName} — ${settings.founderRole}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-semibold uppercase tracking-tight">
                  {settings.founderName}
                </p>
                <p className="swiss-mono mt-0.5 text-[var(--text-muted)]">
                  {settings.founderRole}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  &ldquo;Timeless care, unmatched results. Crafted for you.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Numbered Principles */}
      <section className="border-b border-[var(--rule)] py-16">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-12">
          {principles.map((p) => (
            <div key={p.num} className="border-t border-[var(--rule-strong)] pt-5">
              <span className="swiss-mono text-[var(--text-muted)]">{p.num}</span>
              <h2 className="mt-3 text-base font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                {p.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Full Artist Directory */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="border-b border-[var(--rule-strong)] pb-6">
            <span className="swiss-mono text-[var(--text-muted)]">
              THE SPECIALISTS
            </span>
            <h2 className="swiss-heading mt-2 text-3xl uppercase sm:text-5xl">
              {t.sections.artistsTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stylists.map((st, idx) => (
              <article key={st.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex justify-between pb-2">
                    <span className="swiss-mono text-[var(--text-muted)]">
                      0{idx + 1}
                    </span>
                    <span className="swiss-mono text-[var(--text-muted)]">
                      {st.experienceYears}+ {t.sections.yearsExp}
                    </span>
                  </div>
                  <div className="relative aspect-[3/4] overflow-hidden bg-[var(--bg-subtle)]">
                    <Image
                      src={st.imageUrl}
                      alt={st.name}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold uppercase tracking-tight">
                    {st.name}
                  </h3>
                  <p className="swiss-mono mt-1 text-[var(--text-muted)]">
                    {st.role}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {st.bio}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--rule)] pt-3">
                  <Link
                    href={`/book?stylist=${st.slug}`}
                    className="btn-botanical swiss-mono flex w-full items-center justify-between px-4 py-3"
                  >
                    <span>
                      {t.sections.bookWithArtist} {st.name.split(" ")[0]}
                    </span>
                    <span aria-hidden="true">→</span>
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
