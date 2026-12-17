import type { Metadata } from "next";
import { getPublicSalonData } from "@/lib/salon-data";
import { BridalClient } from "@/components/BridalClient";

export const metadata: Metadata = {
  title: "Bridal, Groom & Festive Studio",
  description:
    "Private crimson-velvet Bridal Suite in Maninagar, Ahmedabad. Configure your Gujarati bridal, groom, family, or Navratri package with instant ₹ estimate and bridal trial booking.",
};

export const dynamic = "force-dynamic";

export default async function BridalPage() {
  const { settings } = await getPublicSalonData();
  return <BridalClient settings={settings} />;
}
