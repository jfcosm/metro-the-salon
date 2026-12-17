import { getPublicSalonData } from "@/lib/salon-data";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicSalonData();
  return <HomeClient {...data} />;
}
