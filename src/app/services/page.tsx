import type { Metadata } from "next";
import { getPublicSalonData } from "@/lib/salon-data";
import { ServicesClient } from "@/components/ServicesClient";

export const metadata: Metadata = {
  title: "Services & Transparent Rates (₹)",
  description:
    "Explore Metro The Salon's complete hair, skin, nail, and Gujarati bridal service menu with starting prices in ₹ INR and durations in Maninagar, Ahmedabad.",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const { settings, categories, services } = await getPublicSalonData();
  return (
    <ServicesClient
      settings={settings}
      categories={categories}
      services={services}
    />
  );
}
