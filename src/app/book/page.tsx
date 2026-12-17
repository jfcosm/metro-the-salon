import type { Metadata } from "next";
import { getPublicSalonData } from "@/lib/salon-data";
import { BookingClient } from "@/components/BookingClient";

export const metadata: Metadata = {
  title: "Book Appointment Online",
  description:
    "Smart online appointment booking for Metro The Salon in Maninagar, Ahmedabad — live IST availability, Google Calendar sync, and instant WhatsApp confirmation.",
};

export const dynamic = "force-dynamic";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; stylist?: string }>;
}) {
  const [data, params] = await Promise.all([
    getPublicSalonData(),
    searchParams,
  ]);

  return (
    <BookingClient
      settings={data.settings}
      categories={data.categories}
      services={data.services}
      stylists={data.stylists}
      initialServiceSlug={params.service}
      initialStylistSlug={params.stylist}
    />
  );
}
