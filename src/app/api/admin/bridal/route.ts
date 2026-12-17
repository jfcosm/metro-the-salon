import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";

const patchSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["new", "contacted", "trial_booked", "confirmed", "closed"]),
});

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bridal update" }, { status: 400 });
  }

  const db = await getDb();
  const [updated] = await db
    .update(schema.bridalEnquiries)
    .set({ status: parsed.data.status })
    .where(eq(schema.bridalEnquiries.id, parsed.data.id))
    .returning();

  return NextResponse.json({ enquiry: updated });
}
