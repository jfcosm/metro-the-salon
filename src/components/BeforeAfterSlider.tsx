"use client";

import { useState } from "react";
import Image from "next/image";
import { useI18n } from "@/lib/i18n/context";

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  title,
  serviceTag,
  caption,
}: {
  beforeImage: string;
  afterImage: string;
  title: string;
  serviceTag: string;
  caption: string;
}) {
  const { t } = useI18n();
  const [position, setPosition] = useState(50);

  return (
    <div className="border border-[var(--rule)] bg-[var(--bg-elevated)]">
      <div className="relative aspect-[4/5] w-full select-none overflow-hidden bg-[#111312] sm:aspect-[4/3]">
        <Image
          src={afterImage}
          alt={`${title} — ${t.sections.afterLabel}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          loading="lazy"
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={beforeImage}
            alt={`${title} — ${t.sections.beforeLabel}`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            loading="lazy"
          />
        </div>

        {/* Crisp Rectangular Mono Stamps */}
        <span className="swiss-mono pointer-events-none absolute left-3 top-3 border border-white/25 bg-[#090a09]/85 px-2.5 py-1 text-[#f5f4f0]">
          {t.sections.beforeLabel}
        </span>
        <span className="swiss-mono pointer-events-none absolute right-3 top-3 bg-[#16382e] px-2.5 py-1 text-[#faf9f6]">
          {t.sections.afterLabel}
        </span>

        {/* Hairline Vertical Rule & Sharp Drag Tab */}
        <div
          className="pointer-events-none absolute inset-y-0 w-px bg-[#faf9f6]"
          style={{ left: `${position}%` }}
        >
          <div className="swiss-mono absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-[#faf9f6] bg-[#090a09] text-[#faf9f6]">
            ↔
          </div>
        </div>

        <input
          type="range"
          min={5}
          max={95}
          value={position}
          aria-label={`${title} — ${t.sections.dragToCompare}`}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <div className="border-t border-[var(--rule)] p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="swiss-mono text-[var(--text-muted)]">
            {serviceTag}
          </span>
          <span className="swiss-mono text-[var(--text-muted)]">
            {t.sections.dragToCompare}
          </span>
        </div>
        <h3 className="swiss-heading mt-2 text-2xl text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {caption}
        </p>
      </div>
    </div>
  );
}
