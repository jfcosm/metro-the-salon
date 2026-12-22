import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { and, eq, inArray } from "drizzle-orm";
import {
  computeAvailableSlots,
  generateBookingCode,
  generateManageToken,
  istDateTimeToDate,
  minutesTo12Hour,
  minutesToHHMM,
  parseHHMM,
} from "@/lib/booking/engine";
import {
  createGoogleCalendarEvent,
  getGoogleCalendarBusyRanges,
} from "@/lib/integrations/google-calendar";
import {
  buildWhatsAppDeepLink,
  composeBookingConfirmationMessage,
  sendWhatsAppMessage,
} from "@/lib/integrations/whatsapp";

const reserveSchema = z.object({
  serviceIds: z.array(z.number().int().positive()).min(1, "Select at least one service"),
  stylistId: z.number().int().positive().nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid start time"),
  customerName: z.string().trim().min(2, "Please enter your name").max(120),
  customerPhone: z.string().trim().min(8, "Please enter a valid phone number").max(24),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  paymentMethod: z
    .enum(["direct_no_prepay", "pay_at_salon_cash", "pay_online"])
    .optional()
    .default("direct_no_prepay"),
  locale: z.enum(["en", "gu", "hi", "es"]).optional().default("en"),
});

const PAYMENT_LABELS: Record<
  "direct_no_prepay" | "pay_at_salon_cash" | "pay_online",
  { status: string; label: string }
> = {
  direct_no_prepay: {
    status: "unpaid",
    label: "Direct Reservation (No Prepayment Required)",
  },
  pay_at_salon_cash: {
    status: "pay_at_salon",
    label: "Pay at Salon (Cash / UPI / Card)",
  },
  pay_online: {
    status: "pending_online",
    label: "Online Payment Link (UPI / Card via WhatsApp)",
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = reserveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking input" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const db = await getDb();

    const selectedServices = await db
      .select()
      .from(schema.services)
      .where(
        and(
          inArray(schema.services.id, input.serviceIds),
          eq(schema.services.isActive, true)
        )
      );

    if (selectedServices.length === 0) {
      return NextResponse.json(
        { error: "Selected services are no longer available" },
        { status: 400 }
      );
    }

    const totalPriceInr = selectedServices.reduce((acc, s) => acc + s.priceInr, 0);
    const totalDurationMin = selectedServices.reduce(
      (acc, s) => acc + s.durationMin,
      0
    );

    let stylistRecord = null;
    let capacityPerSlot = 1;

    if (input.stylistId) {
      const [found] = await db
        .select()
        .from(schema.stylists)
        .where(eq(schema.stylists.id, input.stylistId))
        .limit(1);
      stylistRecord = found || null;
      capacityPerSlot = 1;
    } else {
      const activeStylists = await db
        .select()
        .from(schema.stylists)
        .where(eq(schema.stylists.isActive, true));
      capacityPerSlot = Math.max(1, activeStylists.length);
    }

    // Re-verify live slot availability to prevent double-booking
    const whereCond = stylistRecord
      ? and(
          eq(schema.appointments.appointmentDate, input.date),
          eq(schema.appointments.stylistId, stylistRecord.id),
          inArray(schema.appointments.status, ["pending", "confirmed"])
        )
      : and(
          eq(schema.appointments.appointmentDate, input.date),
          inArray(schema.appointments.status, ["pending", "confirmed"])
        );

    const existing = await db.select().from(schema.appointments).where(whereCond);
    const gcalBusy = await getGoogleCalendarBusyRanges(
      input.date,
      stylistRecord?.googleCalendarId
    );
    const busyRanges = [
      ...existing.map((a) => ({
        start: new Date(a.startAt),
        end: new Date(a.endAt),
      })),
      ...gcalBusy,
    ];

    const availability = computeAvailableSlots({
      dateStr: input.date,
      totalDurationMin,
      busyRanges,
      capacityPerSlot,
    });

    const chosenSlot = availability.slots.find(
      (slot) => slot.startTime === input.startTime
    );

    if (!chosenSlot) {
      return NextResponse.json(
        {
          error: availability.isSunday
            ? "Metro The Salon is closed on Sundays. Please pick Monday – Saturday."
            : "This time slot was just reserved. Please select another available slot.",
        },
        { status: 409 }
      );
    }

    const startMin = parseHHMM(input.startTime);
    const endTime = minutesToHHMM(startMin + totalDurationMin);
    const startAt = istDateTimeToDate(input.date, input.startTime);
    const endAt = istDateTimeToDate(input.date, endTime);

    const bookingCode = generateBookingCode();
    const manageToken = generateManageToken();
    const stylistName = stylistRecord?.name || "First Available Senior Artist";
    const servicesSummary = selectedServices.map((s) => s.name).join(" + ");

    // Sync to Google Calendar
    const gcalResult = await createGoogleCalendarEvent({
      bookingCode,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail || null,
      stylistName,
      servicesSummary,
      totalPriceInr,
      startAt,
      endAt,
      notes: input.notes || null,
      calendarId: stylistRecord?.googleCalendarId,
    });

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      "http://localhost:3000";
    const manageUrl = `${siteUrl}/book/manage/${manageToken}`;
    const startTimeLabel = minutesTo12Hour(startMin);

    const waMessage = composeBookingConfirmationMessage({
      customerName: input.customerName,
      bookingCode,
      dateStr: input.date,
      startTimeLabel,
      servicesSummary,
      stylistName,
      totalPriceInr,
      manageUrl,
    });

    // Trigger automated WhatsApp Cloud API confirmation (or sandbox)
    const waResult = await sendWhatsAppMessage(input.customerPhone, waMessage);

    const paymentMeta = PAYMENT_LABELS[input.paymentMethod];

    // Persist appointment
    const [created] = await db
      .insert(schema.appointments)
      .values({
        bookingCode,
        manageToken,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        customerEmail: input.customerEmail || null,
        stylistId: stylistRecord?.id || null,
        stylistNameSnapshot: stylistName,
        appointmentDate: input.date,
        startTime: input.startTime,
        endTime,
        startAt,
        endAt,
        totalPriceInr,
        totalDurationMin,
        paymentMethod: input.paymentMethod,
        paymentStatus: paymentMeta.status,
        status: "confirmed",
        notes: input.notes || null,
        locale: input.locale,
        googleEventId: gcalResult.eventId,
        calendarSyncStatus: gcalResult.status,
        whatsappStatus: waResult.status,
      })
      .returning();

    await db.insert(schema.appointmentServices).values(
      selectedServices.map((s) => ({
        appointmentId: created.id,
        serviceId: s.id,
        serviceNameSnapshot: s.name,
        priceInrSnapshot: s.priceInr,
        durationMinSnapshot: s.durationMin,
      }))
    );

    const [settings] = await db.select().from(schema.siteSettings).limit(1);
    const whatsappConfirmLink = buildWhatsAppDeepLink(
      settings?.whatsappNumber || "919974041007",
      `Hi Metro The Salon! I just booked appointment *${bookingCode}* for *${servicesSummary}* (${totalDurationMin} min · ₹${totalPriceInr.toLocaleString("en-IN")}) on *${input.date} at ${startTimeLabel} IST* with *${stylistName}*. Payment preference: *${paymentMeta.label}*. Looking forward to visiting!`
    );

    return NextResponse.json(
      {
        appointment: created,
        services: selectedServices.map((s) => ({
          id: s.id,
          name: s.name,
          priceInr: s.priceInr,
          durationMin: s.durationMin,
        })),
        paymentMethodLabel: paymentMeta.label,
        startTimeLabel,
        manageUrl: `/book/manage/${manageToken}`,
        whatsappConfirmLink,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API /booking/reserve]", err);
    return NextResponse.json(
      { error: "Unable to complete booking right now. Please try again or WhatsApp us." },
      { status: 500 }
    );
  }
}
