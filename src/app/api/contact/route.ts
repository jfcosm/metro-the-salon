import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema } from "@/db";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(24),
  email: z.string().trim().email().optional().or(z.literal("")),
  serviceInterest: z.string().trim().min(2).max(120),
  preferredTime: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(3).max(1500),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact submission" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [created] = await db
      .insert(schema.contactMessages)
      .values({
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        serviceInterest: parsed.data.serviceInterest,
        preferredTime: parsed.data.preferredTime || null,
        message: parsed.data.message,
      })
      .returning();

    return NextResponse.json({ message: created }, { status: 201 });
  } catch (err) {
    console.error("[API /contact POST]", err);
    return NextResponse.json(
      { error: "Failed to save contact message" },
      { status: 500 }
    );
  }
}
