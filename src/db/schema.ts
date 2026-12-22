import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  real,
} from "drizzle-orm/pg-core";

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  salonName: text("salon_name").notNull().default("Metro The Salon"),
  tagline: text("tagline").notNull().default("Hair · Skin · Makeup · Since 1960"),
  announcementText: text("announcement_text")
    .notNull()
    .default("Bridal & Festive 2026 Bookings Now Open — Complimentary Hair & Skin Consultation"),
  heroEyebrow: text("hero_eyebrow").notNull().default("Heritage Craft · Maninagar, Ahmedabad · Since 1960"),
  heroTitle: text("hero_title").notNull().default("Where Classic Artistry Meets Modern Luxury"),
  heroSubtitle: text("hero_subtitle")
    .notNull()
    .default(
      "Six decades of bespoke hair, skin, nails, and Gujarati bridal couture in the heart of Maninagar. Precision craft, global luxury formulations, and serene private suites."
    ),
  founderName: text("founder_name").notNull().default("Pranav Gondaliya"),
  founderRole: text("founder_role").notNull().default("Proprietor & Creative Director"),
  founderBio: text("founder_bio")
    .notNull()
    .default(
      "Carrying forward a family legacy established in 1960, Pranav Gondaliya transformed Metro into Maninagar's flagship luxury unisex sanctuary — pairing timeless hospitality with contemporary international hair, skin, and bridal artistry."
    ),
  address: text("address")
    .notNull()
    .default(
      "Metro House, 32, Pushpkunj Rd, opposite Idgah Masjid, Prankunj Society, Kankaria, Maninagar, Ahmedabad, Gujarat 380028"
    ),
  shortLocation: text("short_location").notNull().default("Maninagar, Kankaria, Ahmedabad"),
  receptionPhone: text("reception_phone").notNull().default("079 2546-8146"),
  mobilePhone: text("mobile_phone").notNull().default("+91 99740 41007"),
  whatsappNumber: text("whatsapp_number").notNull().default("919974041007"),
  email: text("email").notNull().default("info@metrothesalon.net"),
  hoursLabel: text("hours_label").notNull().default("Mon – Sat: 9:00 AM – 8:00 PM | Sun: Closed"),
  mapsUrl: text("maps_url")
    .notNull()
    .default("https://www.google.com/maps/search/?api=1&query=Metro%20The%20Salon%2C%20Maninagar%2C%20Ahmedabad"),
  instagramUrl: text("instagram_url").notNull().default("https://www.instagram.com/metrothesalon/"),
  facebookUrl: text("facebook_url").notNull().default("https://www.facebook.com/metrothesalon/"),
  youtubeUrl: text("youtube_url").notNull().default("https://www.youtube.com/@metrothesalon"),
  googleRating: real("google_rating").notNull().default(4.4),
  googleReviewCount: integer("google_review_count").notNull().default(1023),
  yearsLegacy: integer("years_legacy").notNull().default(66),
  happyClientsLabel: text("happy_clients_label").notNull().default("55,000+"),
  allowedPaymentModes: jsonb("allowed_payment_modes")
    .$type<string[]>()
    .notNull()
    .default(["direct_no_prepay", "pay_at_salon_cash", "pay_online"]),
  requireOnlinePayment: boolean("require_online_payment").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const serviceCategories = pgTable("service_categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  subtitle: text("subtitle").notNull(),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id")
    .notNull()
    .references(() => serviceCategories.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  audience: text("audience").notNull().default("unisex"), // women | men | unisex | bridal
  priceInr: integer("price_inr").notNull(),
  priceNote: text("price_note").notNull().default("Starts at"),
  durationMin: integer("duration_min").notNull().default(45),
  bufferMin: integer("buffer_min").notNull().default(15),
  brandsUsed: text("brands_used").notNull().default("Wella Professionals, System Professional"),
  recommendedAddonSlugs: jsonb("recommended_addon_slugs").$type<string[]>().notNull().default([]),
  isFeatured: boolean("is_featured").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const stylists = pgTable("stylists", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  bio: text("bio").notNull(),
  experienceYears: integer("experience_years").notNull().default(8),
  specialties: jsonb("specialties").$type<string[]>().notNull().default([]),
  imageUrl: text("image_url").notNull(),
  googleCalendarId: text("google_calendar_id"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  bookingCode: text("booking_code").notNull().unique(),
  manageToken: text("manage_token").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email"),
  stylistId: integer("stylist_id").references(() => stylists.id, { onDelete: "set null" }),
  stylistNameSnapshot: text("stylist_name_snapshot").notNull().default("First Available Artist"),
  appointmentDate: text("appointment_date").notNull(), // YYYY-MM-DD in IST
  startTime: text("start_time").notNull(), // HH:mm in IST
  endTime: text("end_time").notNull(), // HH:mm in IST
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  totalPriceInr: integer("total_price_inr").notNull(),
  totalDurationMin: integer("total_duration_min").notNull(),
  paymentMethod: text("payment_method").notNull().default("direct_no_prepay"), // direct_no_prepay | pay_at_salon_cash | pay_online
  paymentStatus: text("payment_status").notNull().default("unpaid"), // unpaid | pay_at_salon | pending_online | paid
  status: text("status").notNull().default("confirmed"), // pending | confirmed | completed | cancelled | no_show
  notes: text("notes"),
  locale: text("locale").notNull().default("en"),
  googleEventId: text("google_event_id"),
  calendarSyncStatus: text("calendar_sync_status").notNull().default("sandbox"), // synced | sandbox | failed
  whatsappStatus: text("whatsapp_status").notNull().default("sandbox"), // sent | sandbox | failed
  reminded24h: boolean("reminded_24h").notNull().default(false),
  reminded2h: boolean("reminded_2h").notNull().default(false),
  reviewRequested: boolean("review_requested").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const appointmentServices = pgTable("appointment_services", {
  id: serial("id").primaryKey(),
  appointmentId: integer("appointment_id")
    .notNull()
    .references(() => appointments.id, { onDelete: "cascade" }),
  serviceId: integer("service_id").references(() => services.id, { onDelete: "set null" }),
  serviceNameSnapshot: text("service_name_snapshot").notNull(),
  priceInrSnapshot: integer("price_inr_snapshot").notNull(),
  durationMinSnapshot: integer("duration_min_snapshot").notNull(),
});

export const bridalEnquiries = pgTable("bridal_enquiries", {
  id: serial("id").primaryKey(),
  enquiryCode: text("enquiry_code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email"),
  packageType: text("package_type").notNull(), // bridal | groom | family | festive_navratri
  eventDate: text("event_date").notNull(),
  eventsSelected: jsonb("events_selected").$type<string[]>().notNull().default([]),
  makeupTier: text("makeup_tier").notNull().default("HD Luxury"), // HD Luxury | Airbrush Couture | Signature Editorial
  venueType: text("venue_type").notNull().default("In-Salon Bridal Suite"),
  familyMembersCount: integer("family_members_count").notNull().default(0),
  trialRequested: boolean("trial_requested").notNull().default(true),
  estimatedMinInr: integer("estimated_min_inr").notNull(),
  estimatedMaxInr: integer("estimated_max_inr").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("new"), // new | contacted | trial_booked | confirmed | closed
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const partnerBrands = pgTable("partner_brands", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  category: text("category").notNull(),
  origin: text("origin").notNull().default("Global"),
  editorialNote: text("editorial_note").notNull(),
  isFeatured: boolean("is_featured").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const galleryItems = pgTable("gallery_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(), // reels | looks | salon | before_after | interior | bridal | nails
  itemType: text("item_type").notNull().default("photo"), // photo | video | before_after
  imageUrl: text("image_url").notNull(),
  beforeImageUrl: text("before_image_url"),
  videoUrl: text("video_url"),
  serviceTag: text("service_tag").notNull(),
  caption: text("caption").notNull(),
  isFeatured: boolean("is_featured").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const curatedReviews = pgTable("curated_reviews", {
  id: serial("id").primaryKey(),
  authorName: text("author_name").notNull(),
  rating: integer("rating").notNull().default(5),
  comment: text("comment").notNull(),
  serviceMentioned: text("service_mentioned").notNull(),
  stylistMentioned: text("stylist_mentioned"),
  source: text("source").notNull().default("Google Verified"),
  reviewDateLabel: text("review_date_label").notNull().default("Verified Client"),
  isFeatured: boolean("is_featured").notNull().default(true),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  serviceInterest: text("service_interest").notNull(),
  preferredTime: text("preferred_time"),
  message: text("message").notNull(),
  status: text("status").notNull().default("unread"), // unread | replied | archived
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull().default("owner"),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type SiteSettings = typeof siteSettings.$inferSelect;
export type ServiceCategory = typeof serviceCategories.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Stylist = typeof stylists.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type BridalEnquiry = typeof bridalEnquiries.$inferSelect;
export type PartnerBrand = typeof partnerBrands.$inferSelect;
export type GalleryItem = typeof galleryItems.$inferSelect;
export type CuratedReview = typeof curatedReviews.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
