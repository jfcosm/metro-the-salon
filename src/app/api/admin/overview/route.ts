import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb, schema } from "@/db";
import { asc, desc } from "drizzle-orm";
import { isGoogleCalendarConfigured } from "@/lib/integrations/google-calendar";
import { isWhatsAppConfigured } from "@/lib/integrations/whatsapp";
import { isGeminiConfigured } from "@/lib/integrations/gemini";
import { getTodayIstDateString } from "@/lib/booking/engine";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getDb();
    const [
      settingsRows,
      categories,
      services,
      stylists,
      appointments,
      appointmentItems,
      bridalEnquiries,
      brands,
      gallery,
      reviews,
      messages,
    ] = await Promise.all([
      db.select().from(schema.siteSettings).limit(1),
      db
        .select()
        .from(schema.serviceCategories)
        .orderBy(asc(schema.serviceCategories.sortOrder)),
      db.select().from(schema.services).orderBy(asc(schema.services.sortOrder)),
      db.select().from(schema.stylists).orderBy(asc(schema.stylists.sortOrder)),
      db
        .select()
        .from(schema.appointments)
        .orderBy(desc(schema.appointments.createdAt)),
      db.select().from(schema.appointmentServices),
      db
        .select()
        .from(schema.bridalEnquiries)
        .orderBy(desc(schema.bridalEnquiries.createdAt)),
      db
        .select()
        .from(schema.partnerBrands)
        .orderBy(asc(schema.partnerBrands.sortOrder)),
      db
        .select()
        .from(schema.galleryItems)
        .orderBy(asc(schema.galleryItems.sortOrder)),
      db.select().from(schema.curatedReviews).orderBy(asc(schema.curatedReviews.id)),
      db
        .select()
        .from(schema.contactMessages)
        .orderBy(desc(schema.contactMessages.createdAt)),
    ]);

    const itemsByAppt = new Map<number, typeof appointmentItems>();
    for (const item of appointmentItems) {
      const list = itemsByAppt.get(item.appointmentId) || [];
      list.push(item);
      itemsByAppt.set(item.appointmentId, list);
    }

    const appointmentsWithServices = appointments.map((a) => ({
      ...a,
      services: itemsByAppt.get(a.id) || [],
    }));

    const todayIst = getTodayIstDateString();
    const todayBookingsCount = appointments.filter(
      (a) => a.appointmentDate === todayIst && a.status !== "cancelled"
    ).length;
    const confirmedRevenueInr = appointments
      .filter((a) => a.status === "confirmed" || a.status === "completed")
      .reduce((sum, a) => sum + a.totalPriceInr, 0);

    return NextResponse.json({
      user: session,
      kpis: {
        totalAppointments: appointments.length,
        todayBookingsCount,
        bridalLeadsCount: bridalEnquiries.length,
        unreadMessagesCount: messages.filter((m) => m.status === "unread").length,
        confirmedRevenueInr,
        activeServicesCount: services.filter((s) => s.isActive).length,
      },
      integrations: {
        databaseMode:
          process.env.DATABASE_URL || process.env.POSTGRES_URL
            ? "PostgreSQL (Remote Persistent)"
            : process.env.VERCEL
            ? "PGlite In-Memory (Add DATABASE_URL for persistence)"
            : "PostgreSQL (PGlite Local)",
        googleCalendar: isGoogleCalendarConfigured() ? "Connected" : "Sandbox Mode",
        whatsappCloud: isWhatsAppConfigured() ? "Connected" : "Deep-Link + Sandbox",
        geminiAi: isGeminiConfigured() ? "Connected (Gemini API)" : "Fallback Mode",
      },
      settings: settingsRows[0],
      categories,
      services,
      stylists,
      appointments: appointmentsWithServices,
      bridalEnquiries,
      brands,
      gallery,
      reviews,
      messages,
    });
  } catch (err) {
    console.error("[API /admin/overview]", err);
    return NextResponse.json({ error: "Failed to load admin overview" }, { status: 500 });
  }
}
