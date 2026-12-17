"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import type { GalleryItem } from "@/db/schema";

export function GalleryClient({ gallery }: { gallery: GalleryItem[] }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState<string>("all");

  const beforeAfterItems = gallery.filter(
    (g) => g.itemType === "before_after" && g.beforeImageUrl
  );
  const photoItems = gallery.filter(
    (g) =>
      g.itemType === "photo" &&
      (filter === "all" || g.category === filter)
  );

  const tabs = [
    { key: "all", label: "All Spaces & Looks" },
    { key: "interior", label: "Inside Metro House" },
    { key: "bridal", label: "Bridal & Couture" },
    { key: "nails", label: "Nail Lounge" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-copper)]">
          <Sparkles className="h-3.5 w-3.5" />
          {t.sections.sanctuaryEyebrow}
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[var(--text-primary)] sm:text-5xl">
          {t.sections.transformationTitle} &amp; Sanctuary
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {t.sections.sanctuarySubtitle}
        </p>
      </div>

      {/* Interactive Before & After Showcase */}
      {beforeAfterItems.length > 0 && (
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {beforeAfterItems.map((item) => (
            <BeforeAfterSlider
              key={item.id}
              beforeImage={item.beforeImageUrl!}
              afterImage={item.imageUrl}
              title={item.title}
              serviceTag={item.serviceTag}
              caption={item.caption}
            />
          ))}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="mt-14 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              filter === tab.key
                ? "bg-[var(--accent-copper)] text-[#0a1612]"
                : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Masonry / Editorial Grid */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photoItems.map((item) => (
          <article
            key={item.id}
            className="surface-card group overflow-hidden rounded-3xl"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#0a1f19]">
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="p-5">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-copper)]">
                {item.serviceTag}
              </span>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--text-primary)]">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.caption}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14 rounded-3xl bg-[#0a1f19] p-8 text-center text-[#f5f0e6]">
        <h2 className="font-serif text-3xl font-semibold">
          Ready for Your Own Transformation?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#c8d3ce]">
          Book a consultation or reserve your session inside Metro House, Maninagar.
        </p>
        <Link
          href="/book"
          className="btn-copper mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
        >
          {t.hero.ctaBook}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
