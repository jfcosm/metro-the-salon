import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";

const createStylistSchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  bio: z.string().trim().min(5).max(500),
  experienceYears: z.number().int().min(1).max(60).default(5),
  specialties: z.array(z.string()).default([]),
  imageUrl: z.string().trim().default("/story/metro-house-hero.jpg"),
  googleCalendarId: z.string().trim().nullable().optional(),
  isActive: z.boolean().default(true),
});

const patchStylistSchema = createStylistSchema.partial().extend({
  id: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createStylistSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid stylist data" },
      { status: 400 }
    );
  }

  const slug =
    parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Math.floor(Math.random() * 900 + 100);

  const db = await getDb();
  const [created] = await db
    .insert(schema.stylists)
    .values({ ...parsed.data, slug })
    .returning();

  return NextResponse.json({ stylist: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = patchStylistSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid stylist update" }, { status: 400 });
  }

  const { id, ...fields } = parsed.data;
  const db = await getDb();
  const [updated] = await db
    .update(schema.stylists)
    .set(fields)
    .where(eq(schema.stylists.id, id))
    .returning();

  return NextResponse.json({ stylist: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id || Number.isNaN(id)) {
    return NextResponse.json({ error: "Valid id required" }, { status: 400 });
  }

  const db = await getDb();
  await db.delete(schema.stylists).where(eq(schema.stylists.id, id));
  return NextResponse.json({ ok: true });
}
