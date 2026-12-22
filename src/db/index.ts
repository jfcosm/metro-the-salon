import path from "path";
import fs from "fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite, PgliteDatabase } from "drizzle-orm/pglite";
import { drizzle as drizzlePg, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import {
  INITIAL_CATEGORIES,
  INITIAL_GALLERY_ITEMS,
  INITIAL_PARTNER_BRANDS,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_STYLISTS,
} from "./seed-data";
import { hashPassword } from "@/lib/auth";
import { count, eq, inArray } from "drizzle-orm";

export type AppDb =
  | PgliteDatabase<typeof schema>
  | NodePgDatabase<typeof schema>;

const DDL_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS site_settings (
    id SERIAL PRIMARY KEY,
    salon_name TEXT NOT NULL DEFAULT 'Metro The Salon',
    tagline TEXT NOT NULL DEFAULT 'Hair · Skin · Makeup · Since 1960',
    announcement_text TEXT NOT NULL DEFAULT 'Bridal & Festive 2026 Bookings Now Open',
    hero_eyebrow TEXT NOT NULL DEFAULT 'Heritage Craft · Maninagar, Ahmedabad · Since 1960',
    hero_title TEXT NOT NULL DEFAULT 'Where Classic Artistry Meets Modern Luxury',
    hero_subtitle TEXT NOT NULL DEFAULT 'Six decades of bespoke hair, skin, nails, and Gujarati bridal couture in the heart of Maninagar.',
    founder_name TEXT NOT NULL DEFAULT 'Pranav Gondaliya',
    founder_role TEXT NOT NULL DEFAULT 'Proprietor & Creative Director',
    founder_bio TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    short_location TEXT NOT NULL DEFAULT 'Maninagar, Kankaria, Ahmedabad',
    reception_phone TEXT NOT NULL DEFAULT '079 2546-8146',
    mobile_phone TEXT NOT NULL DEFAULT '+91 99740 41007',
    whatsapp_number TEXT NOT NULL DEFAULT '919974041007',
    email TEXT NOT NULL DEFAULT 'info@metrothesalon.net',
    hours_label TEXT NOT NULL DEFAULT 'Mon – Sat: 9:00 AM – 8:00 PM | Sun: Closed',
    maps_url TEXT NOT NULL DEFAULT '',
    instagram_url TEXT NOT NULL DEFAULT '',
    facebook_url TEXT NOT NULL DEFAULT '',
    youtube_url TEXT NOT NULL DEFAULT '',
    google_rating REAL NOT NULL DEFAULT 4.4,
    google_review_count INTEGER NOT NULL DEFAULT 1023,
    years_legacy INTEGER NOT NULL DEFAULT 66,
    happy_clients_label TEXT NOT NULL DEFAULT '55,000+',
    allowed_payment_modes JSONB NOT NULL DEFAULT '["direct_no_prepay","pay_at_salon_cash","pay_online"]'::jsonb,
    require_online_payment BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );`,
  `CREATE TABLE IF NOT EXISTS service_categories (
    id SERIAL PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    image_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE CASCADE,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    audience TEXT NOT NULL DEFAULT 'unisex',
    price_inr INTEGER NOT NULL,
    price_note TEXT NOT NULL DEFAULT 'Starts at',
    duration_min INTEGER NOT NULL DEFAULT 45,
    buffer_min INTEGER NOT NULL DEFAULT 15,
    brands_used TEXT NOT NULL DEFAULT '',
    recommended_addon_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS stylists (
    id SERIAL PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    bio TEXT NOT NULL,
    experience_years INTEGER NOT NULL DEFAULT 8,
    specialties JSONB NOT NULL DEFAULT '[]'::jsonb,
    image_url TEXT NOT NULL,
    google_calendar_id TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    booking_code TEXT NOT NULL UNIQUE,
    manage_token TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    stylist_id INTEGER REFERENCES stylists(id) ON DELETE SET NULL,
    stylist_name_snapshot TEXT NOT NULL DEFAULT 'First Available Artist',
    appointment_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    total_price_inr INTEGER NOT NULL,
    total_duration_min INTEGER NOT NULL,
    payment_method TEXT NOT NULL DEFAULT 'direct_no_prepay',
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    status TEXT NOT NULL DEFAULT 'confirmed',
    notes TEXT,
    locale TEXT NOT NULL DEFAULT 'en',
    google_event_id TEXT,
    calendar_sync_status TEXT NOT NULL DEFAULT 'sandbox',
    whatsapp_status TEXT NOT NULL DEFAULT 'sandbox',
    reminded_24h BOOLEAN NOT NULL DEFAULT FALSE,
    reminded_2h BOOLEAN NOT NULL DEFAULT FALSE,
    review_requested BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );`,
  `CREATE TABLE IF NOT EXISTS appointment_services (
    id SERIAL PRIMARY KEY,
    appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
    service_name_snapshot TEXT NOT NULL,
    price_inr_snapshot INTEGER NOT NULL,
    duration_min_snapshot INTEGER NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS bridal_enquiries (
    id SERIAL PRIMARY KEY,
    enquiry_code TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    package_type TEXT NOT NULL,
    event_date TEXT NOT NULL,
    events_selected JSONB NOT NULL DEFAULT '[]'::jsonb,
    makeup_tier TEXT NOT NULL DEFAULT 'HD Luxury',
    venue_type TEXT NOT NULL DEFAULT 'In-Salon Bridal Suite',
    family_members_count INTEGER NOT NULL DEFAULT 0,
    trial_requested BOOLEAN NOT NULL DEFAULT TRUE,
    estimated_min_inr INTEGER NOT NULL,
    estimated_max_inr INTEGER NOT NULL,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );`,
  `CREATE TABLE IF NOT EXISTS partner_brands (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    origin TEXT NOT NULL DEFAULT 'Global',
    editorial_note TEXT NOT NULL,
    is_featured BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS gallery_items (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    item_type TEXT NOT NULL DEFAULT 'photo',
    image_url TEXT NOT NULL,
    before_image_url TEXT,
    video_url TEXT,
    service_tag TEXT NOT NULL,
    caption TEXT NOT NULL,
    is_featured BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
  );`,
  `ALTER TABLE gallery_items ADD COLUMN IF NOT EXISTS video_url TEXT;`,
  `CREATE TABLE IF NOT EXISTS curated_reviews (
    id SERIAL PRIMARY KEY,
    author_name TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    comment TEXT NOT NULL,
    service_mentioned TEXT NOT NULL,
    stylist_mentioned TEXT,
    source TEXT NOT NULL DEFAULT 'Google Verified',
    review_date_label TEXT NOT NULL DEFAULT 'Verified Client',
    is_featured BOOLEAN NOT NULL DEFAULT TRUE
  );`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    service_interest TEXT NOT NULL,
    preferred_time TEXT,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );`,
  `CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'owner',
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );`,
  `ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS allowed_payment_modes JSONB NOT NULL DEFAULT '["direct_no_prepay","pay_at_salon_cash","pay_online"]'::jsonb;`,
  `ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS require_online_payment BOOLEAN NOT NULL DEFAULT FALSE;`,
  `ALTER TABLE appointments ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'direct_no_prepay';`,
  `ALTER TABLE appointments ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid';`,
];

const globalForDb = globalThis as unknown as {
  __metroDb?: AppDb;
  __metroPglite?: PGlite;
  __metroPool?: Pool;
  __metroInitPromise?: Promise<AppDb>;
};

async function runDDL(execSql: (sql: string) => Promise<void>) {
  for (const stmt of DDL_STATEMENTS) {
    await execSql(stmt);
  }
}

async function seedIfEmpty(db: AppDb) {
  const DEFAULT_SITE_SETTINGS = {
    salonName: "Metro The Salon",
    tagline: "Hair · Skin · Makeup · Since 1960",
    announcementText:
      "Official 2027–28 Edition Menu · Women Atelier & The Men's Grooming Experience",
    heroEyebrow: "Excellence Since 1960 · Kankaria, Maninagar, Ahmedabad",
    heroTitle: "Timeless care, unmatched results. Crafted for you.",
    heroSubtitle:
      "We use only internationally trusted professional products, backed by a proud legacy of 65+ years in hair, skin, and beauty expertise. Blending heritage with modern techniques, we deliver personalized services with exceptional care, precision, and premium results.",
    founderName: "Pranav Gondaliya",
    founderRole: "Proprietor & Creative Director",
    founderBio:
      "Carrying forward a family legacy established in 1960, Pranav Gondaliya transformed Metro House into Ahmedabad's benchmark for luxury unisex hair, skin, nails, and bridal couture — renowned for understanding luxury and effortless sophistication.",
    address:
      "METRO HOUSE, Prankunj Society, Pushpakunj Circle Opp-Eid Gaah, Kankaria, Maninagar, Ahmedabad – 380002",
    shortLocation: "Pushpakunj Circle, Kankaria, Ahmedabad",
    receptionPhone: "079 2546-8146",
    mobilePhone: "+91 99740 41007",
    whatsappNumber: "919974041007",
    email: "info@metrothesalon.net",
    hoursLabel: "Mon – Sat: 9:00 AM – 8:00 PM | Sun: Closed",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Metro%20The%20Salon%2C%20Maninagar%2C%20Ahmedabad",
    instagramUrl: "https://www.instagram.com/metrothesalon/",
    facebookUrl: "https://www.facebook.com/metrothesalon/",
    youtubeUrl: "https://www.youtube.com/@metrothesalon",
    googleRating: 4.4,
    googleReviewCount: 1023,
    yearsLegacy: 66,
    happyClientsLabel: "55,000+",
  };

  const existingSettings = await db.select().from(schema.siteSettings).limit(1);

  if (existingSettings.length === 0) {
    await db.insert(schema.siteSettings).values(DEFAULT_SITE_SETTINGS);
  } else {
    const cur = existingSettings[0];
    if (
      !cur.address ||
      !cur.mapsUrl ||
      !cur.instagramUrl ||
      !cur.facebookUrl ||
      !cur.youtubeUrl ||
      !cur.founderBio
    ) {
      await db
        .update(schema.siteSettings)
        .set({
          address: cur.address || DEFAULT_SITE_SETTINGS.address,
          mapsUrl: cur.mapsUrl || DEFAULT_SITE_SETTINGS.mapsUrl,
          instagramUrl: cur.instagramUrl || DEFAULT_SITE_SETTINGS.instagramUrl,
          facebookUrl: cur.facebookUrl || DEFAULT_SITE_SETTINGS.facebookUrl,
          youtubeUrl: cur.youtubeUrl || DEFAULT_SITE_SETTINGS.youtubeUrl,
          founderBio: cur.founderBio || DEFAULT_SITE_SETTINGS.founderBio,
        })
        .where(eq(schema.siteSettings.id, cur.id));
    }
  }

  // Auto-upgrade legacy pre-brochure catalog to official 2027-28 catalog
  const hasOfficialService = await db
    .select({ id: schema.services.id })
    .from(schema.services)
    .where(eq(schema.services.slug, "restyle-transformation-cut-women"))
    .limit(1);

  const [{ total: catCount }] = await db
    .select({ total: count() })
    .from(schema.serviceCategories);

  if (catCount === 0 || hasOfficialService.length === 0) {
    if (catCount > 0) {
      await db.delete(schema.services);
      await db.delete(schema.serviceCategories);
    }
    const insertedCats = await db
      .insert(schema.serviceCategories)
      .values(INITIAL_CATEGORIES)
      .returning();

    const slugToId = new Map(insertedCats.map((c) => [c.slug, c.id]));

    await db.insert(schema.services).values(
      INITIAL_SERVICES.map((s) => ({
        categoryId: slugToId.get(s.categorySlug)!,
        slug: s.slug,
        name: s.name,
        description: s.description,
        audience: s.audience,
        priceInr: s.priceInr,
        priceNote: s.priceNote,
        durationMin: s.durationMin,
        bufferMin: s.bufferMin,
        brandsUsed: s.brandsUsed,
        recommendedAddonSlugs: s.recommendedAddonSlugs,
        isFeatured: s.isFeatured,
        isActive: true,
        sortOrder: s.sortOrder,
      }))
    );
  }

  const [{ total: stylistCount }] = await db
    .select({ total: count() })
    .from(schema.stylists);
  if (stylistCount === 0) {
    await db.insert(schema.stylists).values(INITIAL_STYLISTS);
  } else {
    // Keep only authentic team profiles — remove legacy placeholder stylists & ensure Pranav's real portrait
    await db
      .delete(schema.stylists)
      .where(
        inArray(schema.stylists.slug, [
          "vishwa-patel",
          "aarav-mehta",
          "meera-desai",
        ])
      );
    await db
      .update(schema.stylists)
      .set({ imageUrl: "/story/pranav-gondaliya.png" })
      .where(eq(schema.stylists.slug, "pranav-gondaliya"));
  }

  // Upgrade partner brands to full 36 official 2027-28 houses (including 16 Luxury Makeup & Men's Grooming)
  const [{ total: brandCount }] = await db
    .select({ total: count() })
    .from(schema.partnerBrands);
  if (brandCount < 30) {
    if (brandCount > 0) {
      await db.delete(schema.partnerBrands);
    }
    await db.insert(schema.partnerBrands).values(INITIAL_PARTNER_BRANDS);
  }

  const [{ total: galleryCount }] = await db
    .select({ total: count() })
    .from(schema.galleryItems);
  if (galleryCount === 0) {
    await db.insert(schema.galleryItems).values(INITIAL_GALLERY_ITEMS);
  } else {
    const hasOfficialPortfolio = await db
      .select({ id: schema.galleryItems.id })
      .from(schema.galleryItems)
      .where(eq(schema.galleryItems.imageUrl, "/portfolio/salon/01-styling-row.webp"))
      .limit(1);
    if (hasOfficialPortfolio.length === 0) {
      await db.delete(schema.galleryItems);
      await db.insert(schema.galleryItems).values(INITIAL_GALLERY_ITEMS);
    }
  }

  const [{ total: reviewCount }] = await db
    .select({ total: count() })
    .from(schema.curatedReviews);
  if (reviewCount === 0) {
    await db.insert(schema.curatedReviews).values(INITIAL_REVIEWS);
  } else {
    const legacyNamedReviews = await db
      .select({ id: schema.curatedReviews.id })
      .from(schema.curatedReviews)
      .where(
        inArray(schema.curatedReviews.stylistMentioned, [
          "Vishwa",
          "Aarav Mehta",
          "Meera Desai",
        ])
      )
      .limit(1);
    if (legacyNamedReviews.length > 0) {
      await db.delete(schema.curatedReviews);
      await db.insert(schema.curatedReviews).values(INITIAL_REVIEWS);
    }
  }

  // Ensure default admin exists
  const adminEmail =
    process.env.ADMIN_DEFAULT_EMAIL || "admin@metrothesalon.net";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "Metro@1960!";
  const existingAdmin = await db
    .select()
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.email, adminEmail));

  if (existingAdmin.length === 0) {
    await db.insert(schema.adminUsers).values({
      email: adminEmail,
      name: "Pranav Gondaliya",
      role: "owner",
      passwordHash: hashPassword(adminPassword),
    });
  }

  // Seed one sample upcoming bridal enquiry & appointment so Admin Dashboard looks rich on first load
  const [{ total: bridalCount }] = await db
    .select({ total: count() })
    .from(schema.bridalEnquiries);

  if (bridalCount === 0) {
    await db.insert(schema.bridalEnquiries).values({
      enquiryCode: "BRD-2026-1001",
      customerName: "Krupa Desai",
      customerPhone: "+919825011223",
      customerEmail: "krupa.desai@example.com",
      packageType: "bridal",
      eventDate: "2026-12-28",
      eventsSelected: ["Mehendi", "Sangeet", "Wedding Day"],
      makeupTier: "Airbrush Couture",
      venueType: "In-Salon Bridal Suite",
      familyMembersCount: 3,
      trialRequested: true,
      estimatedMinInr: 42000,
      estimatedMaxInr: 54000,
      notes: "Looking for soft luminous Gujarati bridal look for morning pheras.",
      status: "trial_booked",
    });
  }
}

export async function getDb(): Promise<AppDb> {
  if (globalForDb.__metroDb) return globalForDb.__metroDb;
  if (globalForDb.__metroInitPromise) return globalForDb.__metroInitPromise;

  globalForDb.__metroInitPromise = (async () => {
    const databaseUrl =
      process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();

    if (databaseUrl) {
      const isLocalPg =
        databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1");
      const pool = new Pool({
        connectionString: databaseUrl,
        ssl: isLocalPg ? undefined : { rejectUnauthorized: false },
      });
      globalForDb.__metroPool = pool;
      const db = drizzlePg(pool, { schema });
      await runDDL(async (sql) => {
        await pool.query(sql);
      });
      await seedIfEmpty(db);
      globalForDb.__metroDb = db;
      return db;
    }

    // Zero-config embedded PostgreSQL (PGlite WASM)
    // On Vercel / serverless read-only filesystems or tests, run cleanly in-memory
    const isServerless =
      Boolean(process.env.VERCEL) ||
      Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
      Boolean(process.env.NETLIFY);
    const isTest =
      process.env.VITEST === "true" || process.env.NODE_ENV === "test";

    let pglite: PGlite;
    if (isTest || isServerless) {
      pglite = new PGlite();
    } else {
      try {
        const dataDir = path.join(process.cwd(), "data", "pglite");
        fs.mkdirSync(dataDir, { recursive: true });
        pglite = new PGlite(dataDir);
      } catch {
        pglite = new PGlite();
      }
    }

    await pglite.waitReady;
    globalForDb.__metroPglite = pglite;
    const db = drizzlePglite(pglite, { schema });
    await runDDL(async (sql) => {
      await pglite.exec(sql);
    });
    await seedIfEmpty(db);
    globalForDb.__metroDb = db;
    return db;
  })();

  return globalForDb.__metroInitPromise;
}

export { schema };
