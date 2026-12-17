import { getDb, schema } from "@/db";
import { asc, desc, eq } from "drizzle-orm";

export async function getPublicSalonData() {
  const db = await getDb();

  const [
    settingsRows,
    categories,
    services,
    stylists,
    brands,
    gallery,
    reviews,
  ] = await Promise.all([
    db.select().from(schema.siteSettings).limit(1),
    db
      .select()
      .from(schema.serviceCategories)
      .orderBy(asc(schema.serviceCategories.sortOrder)),
    db
      .select()
      .from(schema.services)
      .where(eq(schema.services.isActive, true))
      .orderBy(asc(schema.services.sortOrder)),
    db
      .select()
      .from(schema.stylists)
      .where(eq(schema.stylists.isActive, true))
      .orderBy(asc(schema.stylists.sortOrder)),
    db
      .select()
      .from(schema.partnerBrands)
      .where(eq(schema.partnerBrands.isFeatured, true))
      .orderBy(asc(schema.partnerBrands.sortOrder)),
    db
      .select()
      .from(schema.galleryItems)
      .where(eq(schema.galleryItems.isFeatured, true))
      .orderBy(asc(schema.galleryItems.sortOrder)),
    db
      .select()
      .from(schema.curatedReviews)
      .where(eq(schema.curatedReviews.isFeatured, true))
      .orderBy(desc(schema.curatedReviews.rating), asc(schema.curatedReviews.id)),
  ]);

  return {
    settings: settingsRows[0],
    categories,
    services,
    stylists,
    brands,
    gallery,
    reviews,
  };
}
