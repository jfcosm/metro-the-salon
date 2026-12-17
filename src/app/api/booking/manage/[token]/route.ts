import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";
import {
  istDateTimeToDate,
  isSundayDate,
  minutesToHHMM,
  parseHHMM,
} from "@/lib/booking/engine";
import {
  cancelGoogleCalendarEvent,
  rescheduleGoogleCalendarEvent,
} from "@/lib/integrations/google-calendar";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const db = await getDb();

    const [appointment] = await db
      .select()
      .from(schema.appointments)
      .where(eq(schema.appointments.manageToken, token))
      .limit(1);

    if (!appointment) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const items = await db
      .select()
      .from(schema.appointmentServices)
      .where(eq(schema.appointmentServices.appointmentId, appointment.id));

    return NextResponse.json({ appointment, services: items });
  } catch (err) {
    console.error("[API /booking/manage GET]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

const rescheduleSchema = z.object({
  action: z.enum(["reschedule", "cancel"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const body = await req.json();
    const parsed = rescheduleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const db = await getDb();
    const [appointment] = await db
      .select()
      .from(schema.appointments)
      .where(eq(schema.appointments.manageToken, token))
      .limit(1);

    if (!appointment) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (parsed.data.action === "cancel") {
      await cancelGoogleCalendarEvent(appointment.googleEventId);
      const [updated] = await db
        .update(schema.appointments)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(eq(schema.appointments.id, appointment.id))
        .returning();
      return NextResponse.json({ appointment: updated });
    }

    if (!parsed.data.date || !parsed.data.startTime) {
      return NextResponse.json(
        { error: "New date and start time are required" },
        { status: 400 }
      );
    }

    if (isSundayDate(parsed.data.date)) {
      return NextResponse.json(
        { error: "Metro The Salon is closed on Sundays" },
        { status: 400 }
      );
    }

    const startMin = parseHHMM(parsed.data.startTime);
    const endTime = minutesToHHMM(startMin + appointment.totalDurationMin);
    const startAt = istDateTimeToDate(parsed.data.date, parsed.data.startTime);
    const endAt = istDateTimeToDate(parsed.data.date, endTime);

    await rescheduleGoogleCalendarEvent({
      eventId: appointment.googleEventId,
      startAt,
      endAt,
    });

    const [updated] = await db
      .update(schema.appointments)
      .set({
        appointmentDate: parsed.data.date,
        startTime: parsed.data.startTime,
        endTime,
        startAt,
        endAt,
        status: "confirmed",
        reminded24h: false,
        reminded2h: false,
        updatedAt: new Date(),
      })
      .where(eq(schema.appointments.id, appointment.id))
      .returning();

    return NextResponse.json({ appointment: updated });
  } catch (err) {
    console.error("[API /booking/manage PATCH]", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
