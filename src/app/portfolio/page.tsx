import type { Metadata } from "next";
import { getPublicSalonData } from "@/lib/salon-data";
import { PortfolioClient } from "@/components/PortfolioClient";

export const metadata: Metadata = {
  title: "Portfolio — Reels, Hair, Makeup & Inside Metro House",
  description:
    "Watch Metro The Salon's latest hair & styling reels, explore bridal couture, men's fades, dermal facials, nail art, and step inside Metro House in Maninagar, Ahmedabad.",
};

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const { gallery, reviews, settings } = await getPublicSalonData();
  return (
    <PortfolioClient gallery={gallery} reviews={reviews} settings={settings} />
  );
}
