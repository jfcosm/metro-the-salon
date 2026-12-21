import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";

const actionSchema = z.discriminatedUnion("entity", [
  z.object({
    entity: z.literal("brand"),
    op: z.enum(["create", "update", "delete"]),
    id: z.number().int().positive().optional(),
    data: z
      .object({
        name: z.string().min(2).max(120).optional(),
        category: z.string().min(2).max(120).optional(),
        origin: z.string().max(80).optional(),
        editorialNote: z.string().max(300).optional(),
        isFeatured: z.boolean().optional(),
      })
      .optional(),
  }),
  z.object({
    entity: z.literal("gallery"),
    op: z.enum(["create", "update", "delete"]),
    id: z.number().int().positive().optional(),
    data: z
      .object({
        title: z.string().min(2).max(140).optional(),
        category: z.string().min(2).max(40).optional(),
        itemType: z.enum(["photo", "video", "before_after"]).optional(),
        imageUrl: z.string().min(1).optional(),
        beforeImageUrl: z.string().nullable().optional(),
        videoUrl: z.string().nullable().optional(),
        serviceTag: z.string().max(120).optional(),
        caption: z.string().max(400).optional(),
        isFeatured: z.boolean().optional(),
      })
      .optional(),
  }),
  z.object({
    entity: z.literal("review"),
    op: z.enum(["create", "update", "delete"]),
    id: z.number().int().positive().optional(),
    data: z
      .object({
        authorName: z.string().min(2).max(100).optional(),
        rating: z.number().int().min(1).max(5).optional(),
        comment: z.string().min(5).max(800).optional(),
        serviceMentioned: z.string().max(120).optional(),
        stylistMentioned: z.string().nullable().optional(),
        isFeatured: z.boolean().optional(),
      })
      .optional(),
  }),
  z.object({
    entity: z.literal("message"),
    op: z.enum(["update", "delete"]),
    id: z.number().int().positive(),
    data: z
      .object({
        status: z.enum(["unread", "replied", "archived"]).optional(),
      })
      .optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = actionSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid content mutation" },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const db = await getDb();

  if (payload.entity === "brand") {
    if (payload.op === "create" && payload.data?.name) {
      const [row] = await db
        .insert(schema.partnerBrands)
        .values({
          name: payload.data.name,
          category: payload.data.category || "Luxury Hair Care",
          origin: payload.data.origin || "Global",
          editorialNote: payload.data.editorialNote || "Authentic salon-grade partner formulation.",
          isFeatured: payload.data.isFeatured ?? true,
        })
        .returning();
      return NextResponse.json({ item: row }, { status: 201 });
    }
    if (payload.op === "update" && payload.id && payload.data) {
      const [row] = await db
        .update(schema.partnerBrands)
        .set(payload.data)
        .where(eq(schema.partnerBrands.id, payload.id))
        .returning();
      return NextResponse.json({ item: row });
    }
    if (payload.op === "delete" && payload.id) {
      await db.delete(schema.partnerBrands).where(eq(schema.partnerBrands.id, payload.id));
      return NextResponse.json({ ok: true });
    }
  }

  if (payload.entity === "gallery") {
    if (payload.op === "create" && payload.data?.title && payload.data?.imageUrl) {
      const [row] = await db
        .insert(schema.galleryItems)
        .values({
          title: payload.data.title,
          category: payload.data.category || "looks",
          itemType: payload.data.itemType || "photo",
          imageUrl: payload.data.imageUrl,
          beforeImageUrl: payload.data.beforeImageUrl || null,
          videoUrl: payload.data.videoUrl || null,
          serviceTag: payload.data.serviceTag || "Metro Signature",
          caption: payload.data.caption || "",
          isFeatured: payload.data.isFeatured ?? true,
        })
        .returning();
      return NextResponse.json({ item: row }, { status: 201 });
    }
    if (payload.op === "update" && payload.id && payload.data) {
      const [row] = await db
        .update(schema.galleryItems)
        .set(payload.data)
        .where(eq(schema.galleryItems.id, payload.id))
        .returning();
      return NextResponse.json({ item: row });
    }
    if (payload.op === "delete" && payload.id) {
      await db.delete(schema.galleryItems).where(eq(schema.galleryItems.id, payload.id));
      return NextResponse.json({ ok: true });
    }
  }

  if (payload.entity === "review") {
    if (payload.op === "create" && payload.data?.authorName && payload.data?.comment) {
      const [row] = await db
        .insert(schema.curatedReviews)
        .values({
          authorName: payload.data.authorName,
          rating: payload.data.rating ?? 5,
          comment: payload.data.comment,
          serviceMentioned: payload.data.serviceMentioned || "Salon Experience",
          stylistMentioned: payload.data.stylistMentioned || null,
          isFeatured: payload.data.isFeatured ?? true,
        })
        .returning();
      return NextResponse.json({ item: row }, { status: 201 });
    }
    if (payload.op === "update" && payload.id && payload.data) {
      const [row] = await db
        .update(schema.curatedReviews)
        .set(payload.data)
        .where(eq(schema.curatedReviews.id, payload.id))
        .returning();
      return NextResponse.json({ item: row });
    }
    if (payload.op === "delete" && payload.id) {
      await db.delete(schema.curatedReviews).where(eq(schema.curatedReviews.id, payload.id));
      return NextResponse.json({ ok: true });
    }
  }

  if (payload.entity === "message") {
    if (payload.op === "update" && payload.data?.status) {
      const [row] = await db
        .update(schema.contactMessages)
        .set({ status: payload.data.status })
        .where(eq(schema.contactMessages.id, payload.id))
        .returning();
      return NextResponse.json({ item: row });
    }
    if (payload.op === "delete") {
      await db.delete(schema.contactMessages).where(eq(schema.contactMessages.id, payload.id));
      return NextResponse.json({ ok: true });
    }
  }

  return NextResponse.json({ error: "Unsupported operation" }, { status: 400 });
}
