"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Calendar,
  MessageCircle,
  ExternalLink,
  Shield,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";
import type { SiteSettings } from "@/db/schema";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { t } = useI18n();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const whatsappUrl = buildWhatsAppDeepLink(
    settings.whatsappNumber,
    "Namaste Metro The Salon! I'd like to enquire about an appointment at Metro House, Maninagar."
  );

  return (
    <>
      <footer className="border-t border-[var(--border-subtle)] bg-[#091814] pb-28 pt-16 text-[#f5f0e6] lg:pb-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4a672] bg-[#0f2b23] font-serif text-xl font-semibold text-[#d4a672]">
                M
              </span>
              <div>
                <span className="block font-serif text-2xl font-semibold text-[#f5f0e6]">
                  {settings.salonName}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.22em] text-[#d4a672]">
                  {settings.tagline}
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#b7c4be]">
              {settings.heroSubtitle}
            </p>
            {/* Working Social Media Links (Fixes all 17 dead links!) */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Metro The Salon on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f5f0e6] transition hover:border-[#d4a672] hover:text-[#d4a672]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Metro The Salon on Facebook"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f5f0e6] transition hover:border-[#d4a672] hover:text-[#d4a672]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Metro The Salon on YouTube"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f5f0e6] transition hover:border-[#d4a672] hover:text-[#d4a672]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Metro The Salon"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 transition hover:bg-emerald-500 hover:text-[#071510]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h2 className="font-serif text-lg font-semibold tracking-wide text-[#d4a672]">
              {t.footer.quickLinks}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#c8d3ce]">
              <li>
                <Link href="/" className="hover:text-[#d4a672]">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-[#d4a672]">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link href="/bridal" className="hover:text-[#d4a672]">
                  {t.nav.bridal}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#d4a672]">
                  {t.nav.gallery}
                </Link>
              </li>
              <li>
                <Link href="/our-story" className="hover:text-[#d4a672]">
                  {t.nav.ourStory}
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-[#d4a672]">
                  {t.nav.bookNow}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#d4a672]">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h2 className="font-serif text-lg font-semibold tracking-wide text-[#d4a672]">
              {t.footer.connectUs}
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#c8d3ce]">
              <li>
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 hover:text-[#d4a672]"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4a672]" />
                  <span>{settings.address}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${settings.receptionPhone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2.5 hover:text-[#d4a672]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#d4a672]" />
                  <span>Reception: {settings.receptionPhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${settings.mobilePhone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2.5 hover:text-[#d4a672]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#d4a672]" />
                  <span>Mobile / WhatsApp: {settings.mobilePhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 hover:text-[#d4a672]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#d4a672]" />
                  <span>{settings.email}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Hours & Admin */}
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-semibold tracking-wide text-[#d4a672]">
              {t.footer.hoursTitle}
            </h2>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
              <div className="flex items-start gap-2.5 text-[#f5f0e6]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#d4a672]" />
                <div>
                  <p className="font-medium">Mon – Sat: 9:00 AM – 8:00 PM</p>
                  <p className="mt-1 text-xs text-amber-300">Sunday: Closed</p>
                  <p className="mt-2 text-xs text-[#9fb0a8]">
                    IST (Asia/Kolkata) · Complimentary Consultations
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-xs text-[#b7c4be] transition hover:border-[#d4a672] hover:text-[#d4a672]"
            >
              <Shield className="h-3.5 w-3.5" />
              Staff / Admin Portal
            </Link>
          </div>
        </div>

        {/* Bottom Copyright & OrangeVibe Attribution */}
        <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/10 px-4 pt-6 text-xs text-[#9fb0a8] sm:flex-row sm:px-6 lg:pr-56">
          <p>
            © {new Date().getFullYear()} {settings.salonName}. {t.footer.rights}
          </p>
          <p className="flex items-center gap-1.5">
            <span>{t.footer.craftedBy}</span>
            <a
              href="https://orangevibe.studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#ff8a3d] transition hover:text-[#ffa566] hover:underline"
            >
              OrangeVibe
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </p>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Conversion Bar */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/95 px-3 py-2 backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
          <Link
            href="/book"
            className="btn-copper flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold"
          >
            <Calendar className="h-4 w-4" />
            {t.footer.stickyBook}
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] py-2.5 text-xs font-semibold text-[#062111]"
          >
            <MessageCircle className="h-4 w-4" />
            {t.footer.stickyWhatsapp}
          </a>
          <a
            href={settings.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-luxury flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold"
          >
            <MapPin className="h-4 w-4 text-[var(--accent-copper)]" />
            {t.footer.stickyDirections}
          </a>
        </div>
      </div>
    </>
  );
}
