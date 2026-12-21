import type { Metadata } from "next";
import { getPublicSalonData } from "@/lib/salon-data";
import { PortfolioClient } from "@/components/PortfolioClient";

export const metadata: Metadata = {
  title: "Portfolio & Gallery — Metro The Salon Ahmedabad",
  description:
    "Explore Metro The Salon's video reels, hair, makeup & beauty looks, Before & After transformations, and real architectural interiors of Metro House in Maninagar.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const { gallery, reviews, settings } = await getPublicSalonData();
  return (
    <PortfolioClient gallery={gallery} reviews={reviews} settings={settings} />
  );
}
