import type { Metadata } from "next";
import { getPublicSalonData } from "@/lib/salon-data";
import { OurStoryClient } from "@/components/OurStoryClient";

export const metadata: Metadata = {
  title: "Our Story & Artists — Since 1960",
  description:
    "Discover Metro The Salon's 60+ year heritage in Maninagar, Ahmedabad, led by Pranav Gondaliya and our senior hair, bridal, and nail artists.",
};

export const dynamic = "force-dynamic";

export default async function OurStoryPage() {
  const { settings, stylists } = await getPublicSalonData();
  return <OurStoryClient settings={settings} stylists={stylists} />;
}
