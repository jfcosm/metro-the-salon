import type { Metadata } from "next";
import { getPublicSalonData } from "@/lib/salon-data";
import { ContactClient } from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Contact & Visit Metro House, Maninagar",
  description:
    "Reach Metro The Salon in Maninagar, Kankaria, Ahmedabad. Call reception, send a WhatsApp hair photo for pre-diagnosis, or get directions on Google Maps.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const { settings, categories } = await getPublicSalonData();
  return <ContactClient settings={settings} categories={categories} />;
}
