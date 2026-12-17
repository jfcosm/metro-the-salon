import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { getPublicSalonData } from "@/lib/salon-data";
import { I18nProvider } from "@/lib/i18n/context";
import { isValidLocale, Locale } from "@/lib/i18n/dictionaries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ChatConcierge } from "@/components/ChatConcierge";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://metrothesalon.net");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Metro The Salon | Luxury Hair, Skin, Nails & Bridal — Maninagar, Ahmedabad (Since 1960)",
    template: "%s | Metro The Salon — Ahmedabad",
  },
  description:
    "Established in 1960 in Maninagar, Ahmedabad. Book precision haircuts, Wella & Schwarzkopf colour, GK Keratin, O3+ facials, Bluesky nails, and private-suite Gujarati bridal couture online.",
  keywords: [
    "Metro The Salon",
    "best salon in Maninagar Ahmedabad",
    "luxury unisex salon Ahmedabad",
    "Gujarati bridal makeup Ahmedabad",
    "hair spa Kankaria Maninagar",
    "GK Keratin Ahmedabad",
    "nail salon Maninagar",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Metro The Salon",
    title: "Metro The Salon | Heritage Luxury Hair, Skin, Nails & Bridal — Ahmedabad",
    description:
      "Six decades of bespoke hair, skin, nails, and Gujarati bridal couture in Maninagar, Ahmedabad. 1,023+ verified Google reviews.",
    images: [{ url: "/images/hero-salon.jpg", width: 1200, height: 675, alt: "Metro The Salon Maninagar Ahmedabad Interior" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Metro The Salon | Luxury Salon in Maninagar, Ahmedabad Since 1960",
    description:
      "Book appointments online with live availability, bridal package estimator, and multilingual AI Beauty Concierge.",
    images: ["/images/hero-salon.jpg"],
  },
  alternates: {
    canonical: "/",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings } = await getPublicSalonData();
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("metro_salon_locale")?.value;
  const initialLocale: Locale = isValidLocale(cookieLocale) ? cookieLocale : "en";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: settings.salonName,
    description: settings.heroSubtitle,
    url: SITE_URL,
    image: `${SITE_URL}/images/hero-salon.jpg`,
    telephone: settings.mobilePhone,
    email: settings.email,
    priceRange: "₹₹–₹₹₹",
    foundingDate: "1960",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Metro House, 32, Pushpkunj Rd, opposite Idgah Masjid, Prankunj Society, Kankaria, Maninagar",
      addressLocality: "Ahmedabad",
      addressRegion: "GJ",
      postalCode: "380028",
      addressCountry: "IN",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "09:00",
        closes: "20:00",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: settings.googleRating,
      reviewCount: settings.googleReviewCount,
    },
    sameAs: [settings.instagramUrl, settings.facebookUrl, settings.youtubeUrl],
  };

  return (
    <html
      lang={initialLocale}
      className={`${cormorant.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=document.querySelector('meta[name="color-scheme"]');if(m){var s=localStorage.getItem("color-scheme");m.content=(s==="light"||s==="dark")?s:"light dark";}}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-dvh flex flex-col antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#d4a672] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0a1612]"
        >
          Skip to main content
        </a>
        <I18nProvider initialLocale={initialLocale}>
          <SiteHeader settings={settings} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter settings={settings} />
          <ChatConcierge whatsappNumber={settings.whatsappNumber} />
        </I18nProvider>
      </body>
    </html>
  );
}
