import { describe, it, expect } from "vitest";
import {
  calculateBridalEstimate,
  computeAvailableSlots,
  formatInr,
  isSundayDate,
  istDateTimeToDate,
} from "./engine";
import { buildWhatsAppDeepLink, normalizeIndianPhone } from "@/lib/integrations/whatsapp";
import { hashPassword, verifyPassword } from "@/lib/auth";

describe("Metro Smart Booking Engine (IST)", () => {
  it("blocks all slots on Sundays", () => {
    // 2026-12-20 is a Sunday
    expect(isSundayDate("2026-12-20")).toBe(true);
    const res = computeAvailableSlots({
      dateStr: "2026-12-20",
      totalDurationMin: 60,
      busyRanges: [],
      now: new Date("2026-12-16T06:00:00Z"),
    });
    expect(res.isSunday).toBe(true);
    expect(res.slots).toHaveLength(0);
  });

  it("generates accurate 30-min IST slots that finish by 8:00 PM", () => {
    // 2026-12-21 is a Monday
    expect(isSundayDate("2026-12-21")).toBe(false);
    const res = computeAvailableSlots({
      dateStr: "2026-12-21",
      totalDurationMin: 60,
      busyRanges: [],
      now: new Date("2026-12-16T06:00:00Z"),
    });
    expect(res.isSunday).toBe(false);
    expect(res.slots[0].startTime).toBe("09:00");
    expect(res.slots[0].label).toBe("9:00 AM");
    expect(res.slots[res.slots.length - 1].startTime).toBe("19:00");
    expect(res.slots[res.slots.length - 1].endTime).toBe("20:00");
  });

  it("prevents overlapping slots when stylist is busy in DB or Google Calendar", () => {
    const busyStart = istDateTimeToDate("2026-12-21", "11:00");
    const busyEnd = istDateTimeToDate("2026-12-21", "12:00");

    const res = computeAvailableSlots({
      dateStr: "2026-12-21",
      totalDurationMin: 60,
      busyRanges: [{ start: busyStart, end: busyEnd }],
      now: new Date("2026-12-16T06:00:00Z"),
      capacityPerSlot: 1,
    });

    const times = res.slots.map((s) => s.startTime);
    expect(times).not.toContain("10:30"); // 10:30-11:30 overlaps 11:00-12:00
    expect(times).not.toContain("11:00");
    expect(times).not.toContain("11:30");
    expect(times).toContain("10:00"); // 10:00-11:00 ends cleanly at 11:00
    expect(times).toContain("12:00"); // 12:00-13:00 starts cleanly at 12:00
  });

  it("calculates deterministic Bridal ₹ ranges including tier, venue, family & trial", () => {
    const hd = calculateBridalEstimate({
      packageType: "bridal",
      eventsSelected: ["Wedding Day (Pheras)"],
      makeupTier: "HD Luxury",
      venueType: "In-Salon Bridal Suite",
      familyMembersCount: 0,
      trialRequested: false,
    });
    const airbrushOnLocation = calculateBridalEstimate({
      packageType: "bridal",
      eventsSelected: ["Sangeet / Garba", "Wedding Day (Pheras)"],
      makeupTier: "Airbrush Couture",
      venueType: "On-Location (Ahmedabad)",
      familyMembersCount: 2,
      trialRequested: true,
    });

    expect(hd.minInr).toBe(18500);
    expect(hd.maxInr).toBeGreaterThan(hd.minInr);
    expect(airbrushOnLocation.minInr).toBeGreaterThan(hd.minInr + 20000);
  });

  it("formats INR and builds valid WhatsApp deep links", () => {
    expect(formatInr(18500)).toBe("₹18,500");
    expect(normalizeIndianPhone("99740 41007")).toBe("919974041007");
    const link = buildWhatsAppDeepLink("+91 99740 41007", "Hi Metro!");
    expect(link).toBe("https://wa.me/919974041007?text=Hi%20Metro!");
  });

  it("hashes and verifies admin passwords securely", () => {
    const hash = hashPassword("Metro@1960!");
    expect(verifyPassword("Metro@1960!", hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
  });
});
