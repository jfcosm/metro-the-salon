"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, MapPin, Calendar, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { getSalonLiveStatus } from "@/lib/booking/engine";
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
    { href: "/", label: t.nav.home },
    { href: "/services", label: t.nav.services },
    { href: "/bridal", label: t.nav.bridal },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/our-story", label: t.nav.ourStory },
    { href: "/contact", label: t.nav.contact },
  ];

  const statusText = liveStatus.isSunday
    ? t.nav.sundayClosed
    : liveStatus.isOpen
    ? t.nav.openNow
    : t.nav.closedNow;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/92 backdrop-blur-md">
      {/* Top Utility Bar — Visible on desktop AND compactly on mobile */}
      <div className="border-b border-[var(--border-subtle)] bg-[#0a1f19] text-[#f5f0e6]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6 sm:text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                liveStatus.isOpen ? "bg-emerald-400" : "bg-amber-400"
              }`}
              aria-hidden="true"
            />
            <span className="font-medium tracking-wide">{statusText}</span>
          </div>

          <div className="hidden items-center gap-5 md:flex">
            <span className="inline-flex items-center gap-1.5 text-[#c8d3ce]">
              <MapPin className="h-3.5 w-3.5 text-[#d4a672]" aria-hidden="true" />
              {settings.shortLocation}
            </span>
            <a
              href={`tel:${settings.mobilePhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 font-medium text-[#d4a672] hover:underline"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {settings.mobilePhone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Clickable Brand Logo (Fixes original site's dead logo!) */}
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-copper)]"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--accent-copper)] bg-[#0a1f19] font-serif text-xl font-semibold tracking-wider text-[#d4a672] transition group-hover:scale-105"
          >
            M
          </span>
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-serif text-lg font-semibold tracking-wide text-[var(--text-primary)] sm:text-2xl">
              {settings.salonName}
            </span>
            <span
              aria-hidden="true"
              className="block truncate text-[10px] uppercase tracking-[0.22em] text-[var(--accent-copper)]"
            >
              Since 1960 · Ahmedabad
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main Navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[var(--accent-copper-soft)] text-[var(--accent-copper)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Controls & Primary CTA */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle compact />

          <Link
            href="/book"
            className="btn-copper hidden items-center gap-1.5 rounded-full px-4 py-2 text-sm sm:inline-flex"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            {t.nav.bookNow}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 pb-6 pt-3 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 text-base font-medium transition ${
                    active
                      ? "bg-[var(--accent-copper-soft)] text-[var(--accent-copper)]"
                      : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <Link
                href="/book"
                onClick={() => setMenuOpen(false)}
                className="btn-copper flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm"
              >
                <Sparkles className="h-4 w-4" />
                {t.nav.bookNow}
              </Link>
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="btn-outline-luxury flex items-center justify-center rounded-xl px-4 py-3 text-sm font-medium"
              >
                {t.nav.admin}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
