import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";

const settingsPatchSchema = z.object({
  salonName: z.string().min(2).max(120).optional(),
  tagline: z.string().min(2).max(160).optional(),
  announcementText: z.string().max(260).optional(),
  heroEyebrow: z.string().max(180).optional(),
  heroTitle: z.string().min(4).max(200).optional(),
  heroSubtitle: z.string().max(500).optional(),
  founderName: z.string().max(120).optional(),
  founderRole: z.string().max(120).optional(),
  founderBio: z.string().max(1200).optional(),
  address: z.string().max(320).optional(),
  shortLocation: z.string().max(120).optional(),
  receptionPhone: z.string().max(40).optional(),
  mobilePhone: z.string().max(40).optional(),
  whatsappNumber: z.string().max(24).optional(),
  email: z.string().email().optional(),
  hoursLabel: z.string().max(140).optional(),
  mapsUrl: z.string().url().optional(),
  instagramUrl: z.string().url().optional(),
  facebookUrl: z.string().url().optional(),
  youtubeUrl: z.string().url().optional(),
  googleRating: z.number().min(1).max(5).optional(),
  googleReviewCount: z.number().int().min(0).optional(),
  yearsLegacy: z.number().int().min(1).optional(),
  happyClientsLabel: z.string().max(40).optional(),
  allowedPaymentModes: z
    .array(z.enum(["direct_no_prepay", "pay_at_salon_cash", "pay_online"]))
    .min(1)
    .optional(),
  requireOnlinePayment: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = settingsPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings data" },
      { status: 400 }
    );
  }

  const db = await getDb();
  const [existing] = await db.select().from(schema.siteSettings).limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Settings not found" }, { status: 404 });
  }

  const [updated] = await db
    .update(schema.siteSettings)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(schema.siteSettings.id, existing.id))
    .returning();

  return NextResponse.json({ settings: updated });
}
