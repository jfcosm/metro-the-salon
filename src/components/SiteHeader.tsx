"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n/context";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { getSalonLiveStatus } from "@/lib/booking/engine";
import { MetroMark } from "./MetroMark";
import type { SiteSettings } from "@/db/schema";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [liveStatus, setLiveStatus] = useState(() => getSalonLiveStatus());

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveStatus(getSalonLiveStatus());
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navItems = [
    { href: "/services", label: t.nav.services },
    { href: "/bridal", label: t.nav.bridal },
    { href: "/portfolio", label: t.nav.gallery },
    { href: "/our-story", label: t.nav.ourStory },
    { href: "/contact", label: t.nav.contact },
  ];

  const statusText = liveStatus.isSunday
    ? t.nav.sundayClosed
    : liveStatus.isOpen
    ? t.nav.openNow
    : t.nav.closedNow;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--bg-page)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8 lg:px-12">
        {/* Left: Minimal Brand Wordmark + Live IST Coordinate */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 truncate font-sans text-xs font-bold uppercase tracking-[-0.02em] text-[var(--text-primary)] transition hover:opacity-70 sm:text-base"
          >
            <MetroMark className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <span className="truncate">{settings.salonName}</span>
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[var(--rule)] md:inline-block"
          />
          <span className="swiss-mono hidden items-center gap-2 text-[var(--text-muted)] md:inline-flex">
            <span
              aria-hidden="true"
              className={`inline-block h-1.5 w-1.5 ${
                liveStatus.isOpen ? "bg-[#16382e] dark:bg-emerald-400" : "bg-amber-600"
              }`}
            />
            {statusText}
          </span>
        </div>

        {/* Center/Right: Swiss Editorial Navigation */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <nav
            aria-label="Main Navigation"
            className="mr-2 hidden items-center gap-6 lg:flex"
          >
            {navItems.map((item) => {
              const active =
                pathname?.startsWith(item.href) ||
                (item.href === "/portfolio" && pathname?.startsWith("/gallery"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`swiss-mono relative py-1 transition ${
                    active
                      ? "text-[var(--text-primary)] underline decoration-1 underline-offset-8"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <LanguageSwitcher />
          <ThemeToggle />

          <Link
            href="/book"
            className="btn-botanical hidden h-9 items-center gap-2 px-4 font-mono text-[11px] sm:inline-flex"
          >
            {t.nav.bookNow}
            <span aria-hidden="true">→</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="swiss-mono inline-flex h-9 shrink-0 items-center whitespace-nowrap border border-[var(--rule-strong)] px-2.5 text-[var(--text-primary)] sm:px-3 lg:hidden"
          >
            {menuOpen ? "CLOSE ×" : "MENU +"}
          </button>
        </div>
      </div>

      {/* Mobile Full-Width Swiss Index Drawer */}
      {menuOpen && (
        <div className="border-t border-[var(--rule)] bg-[var(--bg-page)] px-4 pb-6 pt-2 lg:hidden">
          <p className="swiss-mono border-b border-[var(--rule)] py-2.5 text-[var(--text-muted)]">
            {statusText} · MANINAGAR &apos;60
          </p>
          <nav aria-label="Mobile Navigation" className="divide-y divide-[var(--rule)]">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between py-3.5 text-lg font-medium tracking-tight text-[var(--text-primary)]"
            >
              <span>{t.nav.home}</span>
              <span className="swiss-mono text-[var(--text-muted)]">00</span>
            </Link>
            {navItems.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between py-3.5 text-lg font-medium tracking-tight text-[var(--text-primary)]"
              >
                <span>{item.label}</span>
                <span className="swiss-mono text-[var(--text-muted)]">
                  0{index + 1}
                </span>
              </Link>
            ))}
          </nav>
          <div className="mt-4">
            <Link
              href="/book"
              onClick={() => setMenuOpen(false)}
              className="btn-botanical flex w-full items-center justify-center py-3 font-mono text-xs"
            >
              {t.nav.bookNow} →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
