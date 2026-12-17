"use client";

import { useState } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";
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
  const [position, setPosition] = useState(52);

  return (
    <div className="surface-card overflow-hidden rounded-3xl">
      <div className="relative aspect-[4/5] w-full select-none overflow-hidden bg-[#0a1f19] sm:aspect-[4/3]">
        {/* After Image (Full Base) */}
        <Image
          src={afterImage}
          alt={`${title} — ${t.sections.afterLabel}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          loading="lazy"
        />

        {/* Before Image (Clipped Overlay) */}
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

        {/* Labels */}
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
          {t.sections.beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-[#d4a672] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#0a1612]">
          {t.sections.afterLabel}
        </span>

        {/* Divider Line & Handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#d4a672] shadow-[0_0_12px_rgba(0,0,0,0.6)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#d4a672] bg-[#0a1f19] text-[#d4a672] shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Accessible Range Overlay */}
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

      <div className="p-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-copper)]">
          {serviceTag}
        </span>
        <h3 className="mt-1 font-serif text-2xl font-semibold text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {caption}
        </p>
      </div>
    </div>
  );
}
