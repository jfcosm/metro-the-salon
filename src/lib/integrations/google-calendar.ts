import { google } from "googleapis";
import { BusyInterval, istDateTimeToDate, SALON_TIMEZONE } from "@/lib/booking/engine";

export function isGoogleCalendarConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CALENDAR_ID?.trim() &&
      process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim()
  );
}

function getCalendarClient() {
  const rawJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!rawJson) return null;

  try {
    const credentials = JSON.parse(rawJson);
    const auth = new google.auth.JWT({
      email: credentials.client_email,
      key: credentials.private_key,
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });
    return google.calendar({ version: "v3", auth });
  } catch (err) {
    console.error("[GoogleCalendar] Failed to parse service account JSON:", err);
    return null;
  }
}

export async function getGoogleCalendarBusyRanges(
  dateStr: string,
  calendarId?: string | null
): Promise<BusyInterval[]> {
  if (!isGoogleCalendarConfigured()) return [];

  const targetCalendar = calendarId?.trim() || process.env.GOOGLE_CALENDAR_ID!.trim();
  const calendar = getCalendarClient();
  if (!calendar) return [];

  try {
    const timeMin = istDateTimeToDate(dateStr, "08:00").toISOString();
    const timeMax = istDateTimeToDate(dateStr, "21:30").toISOString();

    const response = await calendar.freebusy.query({
      requestBody: {
        timeMin,
        timeMax,
        timeZone: SALON_TIMEZONE,
        items: [{ id: targetCalendar }],
      },
    });

    const busyList = response.data.calendars?.[targetCalendar]?.busy || [];
    return busyList
      .filter((b): b is { start: string; end: string } => Boolean(b.start && b.end))
      .map((b) => ({
        start: new Date(b.start),
        end: new Date(b.end),
      }));
  } catch (err) {
    console.error("[GoogleCalendar] FreeBusy lookup failed:", err);
    return [];
  }
}

export async function createGoogleCalendarEvent(params: {
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  stylistName: string;
  servicesSummary: string;
  totalPriceInr: number;
  startAt: Date;
  endAt: Date;
  notes?: string | null;
  calendarId?: string | null;
}): Promise<{ status: "synced" | "sandbox" | "failed"; eventId: string | null }> {
  if (!isGoogleCalendarConfigured()) {
    return {
      status: "sandbox",
      eventId: `sandbox-gcal-${params.bookingCode}`,
    };
  }

  const targetCalendar =
    params.calendarId?.trim() || process.env.GOOGLE_CALENDAR_ID!.trim();
  const calendar = getCalendarClient();
  if (!calendar) {
    return { status: "failed", eventId: null };
  }

  try {
    const res = await calendar.events.insert({
      calendarId: targetCalendar,
      requestBody: {
        summary: `[Metro] ${params.customerName} — ${params.servicesSummary}`,
        location:
          "Metro The Salon, Metro House, 32, Pushpkunj Rd, Maninagar, Ahmedabad 380028",
        description: [
          `Booking Code: ${params.bookingCode}`,
          `Guest: ${params.customerName}`,
          `Phone/WhatsApp: ${params.customerPhone}`,
          params.customerEmail ? `Email: ${params.customerEmail}` : null,
          `Artist: ${params.stylistName}`,
          `Services: ${params.servicesSummary}`,
          `Estimated Total: ₹${params.totalPriceInr.toLocaleString("en-IN")}`,
          params.notes ? `Notes: ${params.notes}` : null,
        ]
          .filter(Boolean)
          .join("\n"),
        start: {
          dateTime: params.startAt.toISOString(),
          timeZone: SALON_TIMEZONE,
        },
        end: {
          dateTime: params.endAt.toISOString(),
          timeZone: SALON_TIMEZONE,
        },
      },
    });

    return {
      status: "synced",
      eventId: res.data.id || null,
    };
  } catch (err) {
    console.error("[GoogleCalendar] Failed to create event:", err);
    return { status: "failed", eventId: null };
  }
}

export async function cancelGoogleCalendarEvent(
  eventId: string | null,
  calendarId?: string | null
): Promise<void> {
  if (!eventId || eventId.startsWith("sandbox-") || !isGoogleCalendarConfigured()) {
    return;
  }

  const targetCalendar =
    calendarId?.trim() || process.env.GOOGLE_CALENDAR_ID!.trim();
  const calendar = getCalendarClient();
  if (!calendar) return;

  try {
    await calendar.events.delete({
      calendarId: targetCalendar,
      eventId,
    });
  } catch (err) {
    console.error("[GoogleCalendar] Failed to delete event:", err);
  }
}

export async function rescheduleGoogleCalendarEvent(params: {
  eventId: string | null;
  startAt: Date;
  endAt: Date;
  calendarId?: string | null;
}): Promise<void> {
  if (
    !params.eventId ||
    params.eventId.startsWith("sandbox-") ||
    !isGoogleCalendarConfigured()
  ) {
    return;
  }

  const targetCalendar =
    params.calendarId?.trim() || process.env.GOOGLE_CALENDAR_ID!.trim();
  const calendar = getCalendarClient();
  if (!calendar) return;

  try {
    await calendar.events.patch({
      calendarId: targetCalendar,
      eventId: params.eventId,
      requestBody: {
        start: {
          dateTime: params.startAt.toISOString(),
          timeZone: SALON_TIMEZONE,
        },
        end: {
          dateTime: params.endAt.toISOString(),
          timeZone: SALON_TIMEZONE,
        },
      },
    });
  } catch (err) {
    console.error("[GoogleCalendar] Failed to reschedule event:", err);
  }
}
