import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema } from "@/db";
import {
  calculateBridalEstimate,
  formatInr,
  generateEnquiryCode,
} from "@/lib/booking/engine";
import {
  buildWhatsAppDeepLink,
  sendWhatsAppMessage,
} from "@/lib/integrations/whatsapp";

const bridalSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(8).max(24),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  packageType: z.enum(["bridal", "groom", "family", "festive_navratri"]),
  eventDate: z.string().min(4).max(32),
  eventsSelected: z.array(z.string()).min(1),
  makeupTier: z.enum(["HD Luxury", "Airbrush Couture", "Signature Editorial"]),
  venueType: z.enum(["In-Salon Bridal Suite", "On-Location (Ahmedabad)"]),
  familyMembersCount: z.number().int().min(0).max(25),
  trialRequested: z.boolean(),
  notes: z.string().trim().max(800).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bridalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid bridal enquiry" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const estimate = calculateBridalEstimate({
      packageType: input.packageType,
      eventsSelected: input.eventsSelected,
      makeupTier: input.makeupTier,
      venueType: input.venueType,
      familyMembersCount: input.familyMembersCount,
      trialRequested: input.trialRequested,
    });

    const enquiryCode = generateEnquiryCode();
    const db = await getDb();

    const [created] = await db
      .insert(schema.bridalEnquiries)
      .values({
        enquiryCode,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        customerEmail: input.customerEmail || null,
        packageType: input.packageType,
        eventDate: input.eventDate,
        eventsSelected: input.eventsSelected,
        makeupTier: input.makeupTier,
        venueType: input.venueType,
        familyMembersCount: input.familyMembersCount,
        trialRequested: input.trialRequested,
        estimatedMinInr: estimate.minInr,
        estimatedMaxInr: estimate.maxInr,
        notes: input.notes || null,
        status: "new",
      })
      .returning();

    await sendWhatsAppMessage(
      input.customerPhone,
      `Namaste ${input.customerName}! ✨ Thank you for your Metro Bridal Studio enquiry (${enquiryCode}). Estimated package: ${formatInr(estimate.minInr)} – ${formatInr(estimate.maxInr)}. Our senior bridal coordinator will connect shortly to schedule your consultation.`
    );

    const [settings] = await db.select().from(schema.siteSettings).limit(1);
    const whatsappUrl = buildWhatsAppDeepLink(
      settings?.whatsappNumber || "919974041007",
      `Hi Metro Bridal Studio! Ref *${enquiryCode}*\nName: ${input.customerName}\nDate: ${input.eventDate}\nEvents: ${input.eventsSelected.join(", ")}\nTier: ${input.makeupTier} (${input.venueType})\nFamily Members: ${input.familyMembersCount}\nTrial: ${input.trialRequested ? "Yes" : "No"}\nEstimate: ${formatInr(estimate.minInr)} – ${formatInr(estimate.maxInr)}`
    );

    return NextResponse.json(
      { enquiry: created, whatsappUrl },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API /bridal-enquiries POST]", err);
    return NextResponse.json(
      { error: "Unable to submit bridal enquiry" },
      { status: 500 }
    );
  }
}
