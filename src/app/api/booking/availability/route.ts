import { NextRequest, NextResponse } from "next/server";
import { getDb, schema } from "@/db";
import { and, eq, inArray } from "drizzle-orm";
import {
  BusyInterval,
  computeAvailableSlots,
} from "@/lib/booking/engine";
import {
  getGoogleCalendarBusyRanges,
  isGoogleCalendarConfigured,
} from "@/lib/integrations/google-calendar";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get("date") || "";
    const durationMin = Math.min(
      360,
      Math.max(30, Number(searchParams.get("durationMin") || "60"))
    );
    const stylistIdRaw = searchParams.get("stylistId");
    const stylistId =
      stylistIdRaw && stylistIdRaw !== "any" ? Number(stylistIdRaw) : null;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return NextResponse.json(
        { error: "Valid date parameter (YYYY-MM-DD) is required" },
        { status: 400 }
      );
    }

    const db = await getDb();

    let targetCalendarId: string | null = null;
    let capacityPerSlot = 1;

    if (stylistId && !Number.isNaN(stylistId)) {
      const [stylist] = await db
        .select()
        .from(schema.stylists)
        .where(eq(schema.stylists.id, stylistId))
        .limit(1);
      targetCalendarId = stylist?.googleCalendarId || null;
      capacityPerSlot = 1;
    } else {
      const activeStylists = await db
        .select()
        .from(schema.stylists)
        .where(eq(schema.stylists.isActive, true));
      capacityPerSlot = Math.max(1, activeStylists.length);
    }

    const whereCond = stylistId
      ? and(
          eq(schema.appointments.appointmentDate, dateStr),
          eq(schema.appointments.stylistId, stylistId),
          inArray(schema.appointments.status, ["pending", "confirmed"])
        )
      : and(
          eq(schema.appointments.appointmentDate, dateStr),
          inArray(schema.appointments.status, ["pending", "confirmed"])
        );

    const existing = await db.select().from(schema.appointments).where(whereCond);

    const dbBusy: BusyInterval[] = existing.map((a) => ({
      start: new Date(a.startAt),
      end: new Date(a.endAt),
    }));

    const gcalBusy = await getGoogleCalendarBusyRanges(dateStr, targetCalendarId);
    const busyRanges = [...dbBusy, ...gcalBusy];

    const result = computeAvailableSlots({
      dateStr,
      totalDurationMin: durationMin,
      busyRanges,
      capacityPerSlot,
    });

    return NextResponse.json({
      date: dateStr,
      durationMin,
      isSunday: result.isSunday,
      slots: result.slots,
      calendarLiveSync: isGoogleCalendarConfigured(),
    });
  } catch (err) {
    console.error("[API /booking/availability]", err);
    return NextResponse.json(
      { error: "Unable to check availability right now" },
      { status: 500 }
    );
  }
}
