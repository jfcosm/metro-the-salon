import { randomBytes } from "crypto";

export const SALON_TIMEZONE = "Asia/Kolkata";
export const SALON_OPEN_MIN = 9 * 60; // 09:00 IST
export const SALON_CLOSE_MIN = 20 * 60; // 20:00 IST
export const SLOT_STEP_MIN = 30;
export const LEAD_TIME_MIN = 30;

export interface BusyInterval {
  start: Date;
  end: Date;
}

export interface AvailableSlot {
  startTime: string; // "09:30"
  endTime: string; // "10:30"
  label: string; // "9:30 AM"
  startIso: string;
  endIso: string;
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function minutesToHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function minutesTo12Hour(totalMinutes: number): string {
  const h24 = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function parseHHMM(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    throw new Error(`Invalid time format: ${timeStr}`);
  }
  return h * 60 + m;
}

/**
 * Converts a date (YYYY-MM-DD) and time (HH:mm) in IST (+05:30) to an exact UTC Date.
 */
export function istDateTimeToDate(dateStr: string, timeStr: string): Date {
  const iso = `${dateStr}T${timeStr}:00+05:30`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid IST date/time: ${dateStr} ${timeStr}`);
  }
  return parsed;
}

/**
 * Returns 0 for Sunday, 1 for Monday ... 6 for Saturday in IST for YYYY-MM-DD.
 */
export function getIstDayOfWeek(dateStr: string): number {
  const midday = new Date(`${dateStr}T12:00:00+05:30`);
  return midday.getUTCDay();
}

export function isSundayDate(dateStr: string): boolean {
  return getIstDayOfWeek(dateStr) === 0;
}

export function getTodayIstDateString(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: SALON_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

export function getSalonLiveStatus(now: Date = new Date()): {
  isOpen: boolean;
  isSunday: boolean;
  istTimeLabel: string;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SALON_TIMEZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === "weekday")?.value || "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value || "10");
  const minute = Number(parts.find((p) => p.type === "minute")?.value || "0");
  const currentMin = (hour === 24 ? 0 : hour) * 60 + minute;

  const isSunday = weekday === "Sun";
  const isOpen =
    !isSunday && currentMin >= SALON_OPEN_MIN && currentMin < SALON_CLOSE_MIN;

  return {
    isOpen,
    isSunday,
    istTimeLabel: minutesTo12Hour(currentMin),
  };
}

export function intervalsOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): boolean {
  return aStart.getTime() < bEnd.getTime() && bStart.getTime() < aEnd.getTime();
}

/**
 * Computes available appointment slots in IST for a given date, total service duration,
 * and busy intervals (from PostgreSQL + Google Calendar FreeBusy).
 */
export function computeAvailableSlots({
  dateStr,
  totalDurationMin,
  busyRanges,
  now = new Date(),
  capacityPerSlot = 1,
}: {
  dateStr: string;
  totalDurationMin: number;
  busyRanges: BusyInterval[];
  now?: Date;
  capacityPerSlot?: number;
}): { isSunday: boolean; slots: AvailableSlot[] } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { isSunday: false, slots: [] };
  }

  if (isSundayDate(dateStr)) {
    return { isSunday: true, slots: [] };
  }

  const effectiveDuration = Math.max(30, totalDurationMin);
  const cutoffMs = now.getTime() + LEAD_TIME_MIN * 60 * 1000;
  const slots: AvailableSlot[] = [];

  for (
    let startMin = SALON_OPEN_MIN;
    startMin + effectiveDuration <= SALON_CLOSE_MIN;
    startMin += SLOT_STEP_MIN
  ) {
    const endMin = startMin + effectiveDuration;
    const startTime = minutesToHHMM(startMin);
    const endTime = minutesToHHMM(endMin);
    const slotStart = istDateTimeToDate(dateStr, startTime);
    const slotEnd = istDateTimeToDate(dateStr, endTime);

    if (slotStart.getTime() < cutoffMs) {
      continue;
    }

    const overlappingCount = busyRanges.filter((busy) =>
      intervalsOverlap(slotStart, slotEnd, busy.start, busy.end)
    ).length;

    if (overlappingCount < capacityPerSlot) {
      slots.push({
        startTime,
        endTime,
        label: minutesTo12Hour(startMin),
        startIso: slotStart.toISOString(),
        endIso: slotEnd.toISOString(),
      });
    }
  }

  return { isSunday: false, slots };
}

export function generateBookingCode(): string {
  const year = new Date().getFullYear();
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `MTR-${year}-${suffix}`;
}

export function generateEnquiryCode(): string {
  const year = new Date().getFullYear();
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `BRD-${year}-${suffix}`;
}

export function generateManageToken(): string {
  return randomBytes(18).toString("hex");
}

export interface BridalEstimateInput {
  packageType: "bridal" | "groom" | "family" | "festive_navratri";
  eventsSelected: string[];
  makeupTier: "HD Luxury" | "Airbrush Couture" | "Signature Editorial";
  venueType: "In-Salon Bridal Suite" | "On-Location (Ahmedabad)";
  familyMembersCount: number;
  trialRequested: boolean;
}

export function calculateBridalEstimate(input: BridalEstimateInput): {
  minInr: number;
  maxInr: number;
} {
  // Grounded directly on Metro The Salon Official 2027-28 Edition Brochures:
  // Wedding/Reception: HD ₹15,500 | Airbrush ₹20,500
  // Occasion (Engagement/Mehendi/Haldi/Cocktail): HD ₹10,500 | Airbrush ₹12,500
  // Side Bride/Guest: HD ₹5,000 | Airbrush ₹7,000
  // Groom: Makeup ₹2,800 · Signature ₹3,800 · Elite ₹5,800 · Royal ₹7,300
  const isAirbrush = input.makeupTier !== "HD Luxury";
  const isEditorial = input.makeupTier === "Signature Editorial";

  const hasWeddingOrReception = input.eventsSelected.some((e) =>
    /wedding|reception/i.test(e)
  );
  const occasionEventsCount = input.eventsSelected.filter(
    (e) => !/wedding|reception/i.test(e)
  ).length;
  const weddingEventsCount = input.eventsSelected.filter((e) =>
    /wedding|reception/i.test(e)
  ).length;

  let baseTotal = 0;

  if (input.packageType === "groom") {
    baseTotal = isEditorial ? 7300 : isAirbrush ? 5800 : 3800;
    if (input.eventsSelected.length > 1) {
      baseTotal += (input.eventsSelected.length - 1) * 2800;
    }
  } else if (input.packageType === "festive_navratri") {
    const perEvent = isAirbrush ? 7000 : 5000;
    baseTotal = Math.max(1, input.eventsSelected.length) * perEvent;
  } else {
    const weddingRate = isAirbrush ? 20500 : 15500;
    const occasionRate = isAirbrush ? 12500 : 10500;
    if (hasWeddingOrReception) {
      baseTotal += weddingEventsCount * weddingRate;
      baseTotal += occasionEventsCount * occasionRate;
    } else {
      baseTotal += Math.max(1, input.eventsSelected.length) * occasionRate;
    }
    if (isEditorial) {
      baseTotal += 4500; // Pre-bridal skin / editorial add-on buffer
    }
  }

  const venuePremium =
    input.venueType === "On-Location (Ahmedabad)" ? 5000 : 0;

  const perGuestRate = isAirbrush ? 7000 : 5000;
  const familyCost = Math.max(0, input.familyMembersCount) * perGuestRate;
  const trialCost = input.trialRequested ? 3500 : 0;

  const minInr =
    Math.round((baseTotal + venuePremium + familyCost + trialCost) / 500) * 500;
  const maxInr = Math.round((minInr * 1.15) / 500) * 500;

  return { minInr, maxInr };
}
