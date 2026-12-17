import { NextResponse } from "next/server";
import { getPublicSalonData } from "@/lib/salon-data";

export async function GET() {
  try {
    const data = await getPublicSalonData();
    return NextResponse.json(data);
  } catch (err) {
    console.error("[API /catalog]", err);
    return NextResponse.json(
      { error: "Failed to load salon catalog" },
      { status: 500 }
    );
  }
}
