"use client";

import { useI18n } from "@/lib/i18n/context";
import { Locale, SUPPORTED_LOCALES } from "@/lib/i18n/dictionaries";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <label
      htmlFor="site-language-select"
      className="inline-flex h-9 shrink-0 items-center border border-[var(--rule)] bg-transparent px-2 transition hover:border-[var(--rule-strong)] hover:bg-[var(--bg-subtle)] sm:px-2.5"
    >
      <span className="sr-only">{t.nav.language}</span>
      <select
        id="site-language-select"
        name="locale"
        aria-label={t.nav.language}
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="swiss-mono cursor-pointer bg-transparent text-[var(--text-primary)] outline-none"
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
