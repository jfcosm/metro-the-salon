import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";
import { cancelGoogleCalendarEvent } from "@/lib/integrations/google-calendar";
import {
  composePostVisitReviewMessage,
  sendWhatsAppMessage,
} from "@/lib/integrations/whatsapp";

const patchSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["pending", "confirmed", "completed", "cancelled", "no_show"]),
});

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const db = await getDb();
  const [appt] = await db
    .select()
    .from(schema.appointments)
    .where(eq(schema.appointments.id, parsed.data.id))
    .limit(1);

  if (!appt) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }

  if (parsed.data.status === "cancelled" || parsed.data.status === "no_show") {
    await cancelGoogleCalendarEvent(appt.googleEventId);
  }

  let reviewRequested = appt.reviewRequested;
  if (parsed.data.status === "completed" && !appt.reviewRequested) {
    const [settings] = await db.select().from(schema.siteSettings).limit(1);
    await sendWhatsAppMessage(
      appt.customerPhone,
      composePostVisitReviewMessage({
        customerName: appt.customerName,
        reviewUrl:
          settings?.mapsUrl ||
          "https://www.google.com/maps/search/?api=1&query=Metro%20The%20Salon%2C%20Maninagar%2C%20Ahmedabad",
      })
    );
    reviewRequested = true;
  }

  const [updated] = await db
    .update(schema.appointments)
    .set({
      status: parsed.data.status,
      reviewRequested,
      updatedAt: new Date(),
    })
    .where(eq(schema.appointments.id, appt.id))
    .returning();

  return NextResponse.json({ appointment: updated });
}
