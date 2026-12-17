import type { Metadata } from "next";
import { getPublicSalonData } from "@/lib/salon-data";
import { GalleryClient } from "@/components/GalleryClient";

export const metadata: Metadata = {
  title: "Gallery & Before/After Transformations",
  description:
    "Explore Metro The Salon's Maninagar flagship interiors, private crimson Bridal Suite, and interactive Before & After hair transformations.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const { gallery } = await getPublicSalonData();
  return <GalleryClient gallery={gallery} />;
}
