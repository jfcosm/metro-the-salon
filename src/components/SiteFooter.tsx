"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n/context";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";
import { MetroMark } from "./MetroMark";
import type { SiteSettings } from "@/db/schema";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { t } = useI18n();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const whatsappUrl = buildWhatsAppDeepLink(
    settings.whatsappNumber,
    "Namaste Metro Studio! I would like to reserve a session or enquire about services at Metro House, Maninagar."
  );

  return (
    <>
      <footer className="border-t border-[var(--rule-strong)] bg-[var(--bg-page)] pb-28 pt-16 text-[var(--text-primary)] lg:pb-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          {/* Top Architectural Grid */}
          <div className="grid gap-10 border-b border-[var(--rule)] pb-14 md:grid-cols-12">
            {/* Brand Monument */}
            <div className="space-y-4 md:col-span-5">
              <Link
                href="/"
                className="inline-flex items-center gap-3.5 text-[var(--text-primary)]"
              >
                <MetroMark className="h-9 w-9 shrink-0 sm:h-11 sm:w-11" />
                <span className="swiss-display block text-3xl uppercase sm:text-5xl">
                  METRO STUDIO
                </span>
              </Link>
              <p className="swiss-mono text-[var(--text-muted)]">
                OUR PROMISE — TIMELESS CARE, UNMATCHED RESULTS. CRAFTED FOR YOU.
              </p>
              <p className="swiss-mono text-[var(--text-muted)]">
                {settings.salonName} · EST. 1960 · 2027–28 EDITION · @METROTHESALON
              </p>
              <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                {settings.address}
              </p>
              <div className="flex flex-wrap gap-5 pt-2">
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="swiss-mono text-[var(--text-primary)] underline-offset-4 hover:underline"
                >
                  INSTAGRAM ↗
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="swiss-mono text-[var(--text-primary)] underline-offset-4 hover:underline"
                >
                  FACEBOOK ↗
                </a>
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="swiss-mono text-[var(--text-primary)] underline-offset-4 hover:underline"
                >
                  YOUTUBE ↗
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="swiss-mono text-[var(--text-primary)] underline-offset-4 hover:underline"
                >
                  WHATSAPP ↗
                </a>
              </div>
            </div>

            {/* Index */}
            <div className="md:col-span-2">
              <h2 className="swiss-mono text-[var(--text-muted)]">
                {t.footer.quickLinks}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/" className="hover:underline">
                    {t.nav.home}
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:underline">
                    {t.nav.services}
                  </Link>
                </li>
                <li>
                  <Link href="/bridal" className="hover:underline">
                    {t.nav.bridal}
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio" className="hover:underline">
                    {t.nav.gallery}
                  </Link>
                </li>
                <li>
                  <Link href="/our-story" className="hover:underline">
                    {t.nav.ourStory}
                  </Link>
                </li>
                <li>
                  <Link href="/book" className="hover:underline">
                    {t.nav.bookNow}
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:underline">
                    {t.nav.contact}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Direct Contact */}
            <div className="md:col-span-3">
              <h2 className="swiss-mono text-[var(--text-muted)]">
                {t.footer.connectUs}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm tabular-nums">
                <li>
                  <a
                    href={`tel:${settings.receptionPhone.replace(/\s+/g, "")}`}
                    className="hover:underline"
                  >
                    Reception — {settings.receptionPhone}
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${settings.mobilePhone.replace(/\s+/g, "")}`}
                    className="hover:underline"
                  >
                    Mobile / WA — {settings.mobilePhone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.email}`} className="hover:underline">
                    {settings.email}
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:metrothesalon.pg@gmail.com"
                    className="hover:underline text-[var(--text-secondary)]"
                  >
                    metrothesalon.pg@gmail.com
                  </a>
                </li>
                <li className="pt-1">
                  <a
                    href={settings.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swiss-mono text-[var(--text-primary)] underline underline-offset-4"
                  >
                    GOOGLE MAPS DIRECTIONS ↗
                  </a>
                </li>
              </ul>
            </div>

            {/* Hours */}
            <div className="md:col-span-2">
              <h2 className="swiss-mono text-[var(--text-muted)]">
                {t.footer.hoursTitle}
              </h2>
              <p className="mt-4 text-sm">Mon – Sat</p>
              <p className="font-mono text-xs text-[var(--text-secondary)]">
                09:00 – 20:00 IST
              </p>
              <p className="mt-2 font-mono text-xs text-[var(--text-muted)]">
                Sunday — Closed
              </p>
            </div>
          </div>

          {/* Bottom Copyright & OrangeVibe Attribution (Clear of Concierge Dock) */}
          <div className="mt-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center lg:pr-72">
            <p className="swiss-mono text-[var(--text-muted)]">
              © {new Date().getFullYear()} {settings.salonName} · MANINAGAR, AHMEDABAD · {t.footer.rights}
            </p>
            <p className="swiss-mono text-[var(--text-secondary)]">
              {t.footer.craftedBy}{" "}
              <a
                href="https://orangevibe.studio/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--text-primary)] underline underline-offset-4 transition hover:opacity-70"
              >
                ORANGEVIBE ↗
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Sharp Architectural Bottom Bar */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-[var(--rule-strong)] bg-[var(--bg-page)] lg:hidden">
        <Link
          href="/book"
          className="btn-botanical flex items-center justify-center py-3.5 font-mono text-[11px]"
        >
          {t.footer.stickyBook} →
        </Link>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center border-l border-[var(--rule)] bg-[var(--bg-page)] py-3.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-primary)]"
        >
          {t.footer.stickyWhatsapp} ↗
        </a>
        <a
          href={settings.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center border-l border-[var(--rule)] bg-[var(--bg-page)] py-3.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-primary)]"
        >
          {t.footer.stickyDirections} ↗
        </a>
      </div>
    </>
  );
}
