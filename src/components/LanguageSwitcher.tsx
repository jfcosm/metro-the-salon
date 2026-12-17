"use client";

import { Globe } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { Locale, SUPPORTED_LOCALES } from "@/lib/i18n/dictionaries";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <label className="relative inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-copper)]">
      <Globe className="h-3.5 w-3.5 text-[var(--accent-copper)] shrink-0" aria-hidden="true" />
      <span className="sr-only">{t.nav.language}</span>
      <select
        aria-label={t.nav.language}
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="cursor-pointer bg-transparent pr-1 text-xs font-medium text-[var(--text-primary)] outline-none"
      >
        {SUPPORTED_LOCALES.map((loc) => (
          <option
            key={loc.code}
            value={loc.code}
            className="bg-[var(--bg-elevated)] text-[var(--text-primary)]"
          >
            {loc.nativeLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
