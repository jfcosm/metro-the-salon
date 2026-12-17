import { NextRequest, NextResponse } from "next/server";
import { getDb, schema } from "@/db";
import { and, eq } from "drizzle-orm";
import { minutesTo12Hour, parseHHMM } from "@/lib/booking/engine";
import {
  composePostVisitReviewMessage,
  composeReminderMessage,
  sendWhatsAppMessage,
} from "@/lib/integrations/whatsapp";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const expected = `Bearer ${process.env.CRON_SECRET || ""}`;
  if (!process.env.CRON_SECRET || authHeader !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const nowMs = Date.now();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  const confirmed = await db
    .select()
    .from(schema.appointments)
    .where(eq(schema.appointments.status, "confirmed"));

  let sent24h = 0;
  let sent2h = 0;

  for (const appt of confirmed) {
    const hoursUntil = (new Date(appt.startAt).getTime() - nowMs) / (1000 * 60 * 60);
    const items = await db
      .select()
      .from(schema.appointmentServices)
      .where(eq(schema.appointmentServices.appointmentId, appt.id));
    const summary =
      items.map((i) => i.serviceNameSnapshot).join(" + ") || "Salon Session";
    const startLabel = minutesTo12Hour(parseHHMM(appt.startTime));
    const manageUrl = `${siteUrl}/book/manage/${appt.manageToken}`;

    if (!appt.reminded24h && hoursUntil > 18 && hoursUntil <= 26) {
      await sendWhatsAppMessage(
        appt.customerPhone,
        composeReminderMessage({
          customerName: appt.customerName,
          bookingCode: appt.bookingCode,
          hoursAhead: 24,
          dateStr: appt.appointmentDate,
          startTimeLabel: startLabel,
          servicesSummary: summary,
          manageUrl,
        })
      );
      await db
        .update(schema.appointments)
        .set({ reminded24h: true })
        .where(eq(schema.appointments.id, appt.id));
      sent24h++;
    }

    if (!appt.reminded2h && hoursUntil > 0.5 && hoursUntil <= 2.5) {
      await sendWhatsAppMessage(
        appt.customerPhone,
        composeReminderMessage({
          customerName: appt.customerName,
          bookingCode: appt.bookingCode,
          hoursAhead: 2,
          dateStr: appt.appointmentDate,
          startTimeLabel: startLabel,
          servicesSummary: summary,
          manageUrl,
        })
      );
      await db
        .update(schema.appointments)
        .set({ reminded2h: true })
        .where(eq(schema.appointments.id, appt.id));
      sent2h++;
    }
  }

  // Post-visit review requests for completed appointments
  const [settings] = await db.select().from(schema.siteSettings).limit(1);
  const completed = await db
    .select()
    .from(schema.appointments)
    .where(
      and(
        eq(schema.appointments.status, "completed"),
        eq(schema.appointments.reviewRequested, false)
      )
    );

  let sentReviews = 0;
  for (const appt of completed) {
    await sendWhatsAppMessage(
      appt.customerPhone,
      composePostVisitReviewMessage({
        customerName: appt.customerName,
        reviewUrl:
          settings?.mapsUrl ||
          "https://www.google.com/maps/search/?api=1&query=Metro%20The%20Salon%2C%20Maninagar%2C%20Ahmedabad",
      })
    );
    await db
      .update(schema.appointments)
      .set({ reviewRequested: true })
      .where(eq(schema.appointments.id, appt.id));
    sentReviews++;
  }

  return NextResponse.json({
    ok: true,
    sent24h,
    sent2h,
    sentReviews,
  });
}
