"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
    { key: "all", label: "ALL" },
    { key: "interior", label: "METRO HOUSE" },
    { key: "bridal", label: "BRIDAL SUITE" },
    { key: "nails", label: "NAIL LOUNGE" },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-[var(--rule-strong)] pb-8">
        <span className="swiss-mono text-[var(--text-muted)]">
          VISUAL ARCHIVE · MANINAGAR, AHMEDABAD
        </span>
        <h1 className="swiss-display mt-3 text-4xl uppercase text-[var(--text-primary)] sm:text-6xl">
          {t.sections.transformationTitle} &amp; SPACE
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)]">
          {t.sections.sanctuarySubtitle}
        </p>
      </div>

      {beforeAfterItems.length > 0 && (
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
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

      {/* Filter Bar */}
      <div className="mt-14 flex flex-wrap border-b border-[var(--rule)] pb-4 gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`swiss-mono border px-4 py-2 transition ${
              filter === tab.key
                ? "border-[var(--rule-strong)] bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]"
                : "border-[var(--rule)] text-[var(--text-secondary)] hover:border-[var(--rule-strong)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sharp Editorial Grid */}
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {photoItems.map((item, idx) => (
          <article key={item.id} className="group">
            <div className="flex items-center justify-between pb-2">
              <span className="swiss-mono text-[var(--text-muted)]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="swiss-mono text-[var(--text-muted)]">
                {item.serviceTag}
              </span>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-[1.03]"
                loading="lazy"
              />
            </div>
            <h2 className="mt-3 text-lg font-semibold uppercase tracking-tight text-[var(--text-primary)]">
              {item.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {item.caption}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-16 flex flex-col items-start justify-between gap-6 border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-8 sm:flex-row sm:items-center">
        <div>
          <span className="swiss-mono text-[var(--text-muted)]">
            METRO HOUSE · PUSHPKUNJ RD
          </span>
          <h2 className="swiss-heading mt-1 text-2xl uppercase sm:text-3xl">
            Reserve Your Studio Session
          </h2>
        </div>
        <Link
          href="/book"
          className="btn-botanical swiss-mono px-7 py-4"
        >
          {t.hero.ctaBook} →
        </Link>
      </div>
    </div>
  );
}
