import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";

const createServiceSchema = z.object({
  categoryId: z.number().int().positive(),
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(500),
  audience: z.enum(["women", "men", "unisex", "bridal"]).default("unisex"),
  priceInr: z.number().int().min(50),
  priceNote: z.string().trim().max(40).default("Starts at"),
  durationMin: z.number().int().min(15).max(360),
  brandsUsed: z.string().trim().max(200).default("Wella Professionals"),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

const patchServiceSchema = createServiceSchema.partial().extend({
  id: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createServiceSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service" },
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
    .insert(schema.services)
    .values({
      ...parsed.data,
      slug,
      bufferMin: 15,
      recommendedAddonSlugs: [],
    })
    .returning();

  return NextResponse.json({ service: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = patchServiceSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service update" }, { status: 400 });
  }

  const { id, ...fields } = parsed.data;
  const db = await getDb();
  const [updated] = await db
    .update(schema.services)
    .set(fields)
    .where(eq(schema.services.id, id))
    .returning();

  return NextResponse.json({ service: updated });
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
  await db.delete(schema.services).where(eq(schema.services.id, id));
  return NextResponse.json({ ok: true });
}
