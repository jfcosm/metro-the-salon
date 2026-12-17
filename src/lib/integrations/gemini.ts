import { GoogleGenAI } from "@google/genai";
import { getDb, schema } from "@/db";
import { asc, eq } from "drizzle-orm";
import { Locale } from "@/lib/i18n/dictionaries";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponsePayload {
  reply: string;
  actions: ("book" | "bridal" | "whatsapp")[];
  provider: "gemini" | "fallback";
}

async function buildLiveSalonContext(): Promise<string> {
  const db = await getDb();
  const [settings] = await db.select().from(schema.siteSettings).limit(1);
  const categories = await db
    .select()
    .from(schema.serviceCategories)
    .orderBy(asc(schema.serviceCategories.sortOrder));
  const activeServices = await db
    .select()
    .from(schema.services)
    .where(eq(schema.services.isActive, true))
    .orderBy(asc(schema.services.sortOrder));
  const activeStylists = await db
    .select()
    .from(schema.stylists)
    .where(eq(schema.stylists.isActive, true))
    .orderBy(asc(schema.stylists.sortOrder));
  const brands = await db
    .select()
    .from(schema.partnerBrands)
    .orderBy(asc(schema.partnerBrands.sortOrder));

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  const servicesList = activeServices
    .map(
      (s) =>
        `- ${s.name} (${catMap.get(s.categoryId) || "Salon"} | ${s.audience}): ${s.priceNote} ₹${s.priceInr.toLocaleString("en-IN")} | ~${s.durationMin} min | Brands: ${s.brandsUsed}`
    )
    .join("\n");

  const stylistsList = activeStylists
    .map(
      (st) =>
        `- ${st.name} — ${st.role} (${st.experienceYears} yrs exp): ${(st.specialties || []).join(", ")}`
    )
    .join("\n");

  return [
    `SALON PROFILE:`,
    `Name: ${settings?.salonName || "Metro The Salon"} (${settings?.tagline || "Since 1960"})`,
    `Proprietor: ${settings?.founderName || "Pranav Gondaliya"}`,
    `Address: ${settings?.address || "Metro House, 32, Pushpkunj Rd, Kankaria, Maninagar, Ahmedabad, Gujarat 380028"}`,
    `Hours: ${settings?.hoursLabel || "Mon – Sat: 9:00 AM – 8:00 PM | Sun: Closed"}`,
    `Phone: Reception ${settings?.receptionPhone || "079 2546-8146"}, Mobile/WhatsApp ${settings?.mobilePhone || "+91 99740 41007"}`,
    `Email: ${settings?.email || "info@metrothesalon.net"}`,
    `Reputation: ${settings?.googleRating || 4.4}★ across ${settings?.googleReviewCount || 1023}+ verified Google reviews`,
    ``,
    `LIVE SERVICES & STARTING PRICES (INR ₹):`,
    servicesList,
    ``,
    `ARTISTS & SPECIALISTS:`,
    stylistsList,
    ``,
    `OFFICIAL PARTNER BRANDS (${brands.length}):`,
    brands.map((b) => b.name).join(", "),
  ].join("\n");
}

function inferActions(text: string): ("book" | "bridal" | "whatsapp")[] {
  const lower = text.toLowerCase();
  const actions: ("book" | "bridal" | "whatsapp")[] = [];

  if (
    /bridal|wedding|bride|groom|sangeet|mehendi|navratri|novia|બ્રાઇડલ|લગ્ન|ब्राइडल|शादी/.test(
      lower
    )
  ) {
    actions.push("bridal");
  }
  if (
    /book|appointment|slot|price|cost|keratin|haircut|facial|spa|nail|balayage|colour|color|corte|cita|બુક|ભાવ|बुक|कीमत/.test(
      lower
    )
  ) {
    actions.push("book");
  }
  actions.push("whatsapp");
  return Array.from(new Set(actions));
}

function buildSmartFallbackReply(
  userMessage: string,
  locale: Locale,
  context: string
): string {
  const lower = userMessage.toLowerCase();

  if (/sunday|open|time|hour|timing|રવિવાર|સમય|रविवार|समय|domingo|horario/.test(lower)) {
    if (locale === "gu") {
      return "મેટ્રો ધ સલૂન સોમવાર થી શનિવાર સવારે 9:00 થી રાત્રે 8:00 (IST) સુધી ખુલ્લું રહે છે અને રવિવારે બંધ રહે છે. તમે નીચેના બટનથી સીધો સ્લોટ બુક કરી શકો છો.";
    }
    if (locale === "hi") {
      return "मेट्रो द सैलून सोमवार से शनिवार सुबह 9:00 से रात 8:00 बजे (IST) तक खुला रहता है और रविवार को बंद रहता है। आप नीचे दिए बटन से तुरंत अपना स्लॉट बुक कर सकते हैं।";
    }
    if (locale === "es") {
      return "Metro The Salon abre de lunes a sábado de 9:00 AM a 8:00 PM (IST) y permanece cerrado los domingos. Puedes reservar tu horario online en segundos abajo.";
    }
    return "Metro The Salon is open Monday to Saturday from 9:00 AM to 8:00 PM IST, and closed on Sundays. You can reserve an open slot right now using our Smart Booking Engine below!";
  }

  if (/bridal|wedding|bride|groom|navratri|બ્રાઇડલ|ब्राइडल|novia/.test(lower)) {
    if (locale === "gu") {
      return "અમારું સિગ્નેચર ગુજરાતી બ્રાઇડલ મેકઅપ (HD / Airbrush) ₹18,500 થી શરૂ થાય છે અને અમારા પ્રાઇવેટ વેલ્વેટ બ્રાઇડલ સ્યુટમાં કરવામાં આવે છે. તમે અમારા ઇન્ટરેક્ટિવ બ્રાઇડલ એસ્ટિમેટરથી તમારું પેકેજ ગણી શકો છો!";
    }
    if (locale === "hi") {
      return "हमारा सिग्नेचर गुजराती ब्राइडल मेकअप (HD / Airbrush) ₹18,500 से शुरू होता है और हमारे प्राइवेट वेलवेट ब्राइडल सुइट में किया जाता है। नीचे दिए ब्राइडल एस्टिमेटर से तुरंत पैकेज का अनुमान जानें।";
    }
    if (locale === "es") {
      return "Nuestro paquete Signature Gujarati Bridal Couture (HD / Airbrush) comienza desde ₹18,500 en nuestra suite privada de terciopelo en Metro House. Usa nuestro Cotizador Nupcial interactivo para estimar tu evento y pedir prueba de maquillaje.";
    }
    return "Our Signature Gujarati Bridal Couture (HD / Airbrush) starts at ₹18,500 inside our private crimson-velvet Bridal Suite, with Groom Royal Styling starting at ₹5,500. Use our Interactive Bridal Estimator below to build your exact quote and request a Bridal Trial.";
  }

  if (/frizz|keratin|botox|smooth|spa|ફ્રીઝી|કેરાટિન|केराटिन|फ्रिज़ी|keratina/.test(lower)) {
    if (locale === "es") {
      return "Para el clima de Ahmedabad recomendamos nuestro GK Keratin / Hair Botox Frizz-Free Ritual (desde ₹6,500 · 180 min) o el Moroccanoil Hydration Hair Spa (desde ₹1,800 · 60 min). También puedes enviar una foto de tu cabello por WhatsApp para un diagnóstico previo.";
    }
    if (locale === "gu") {
      return "અમદાવાદના વાતાવરણમાં ફ્રીઝી વાળ માટે અમારું GK Keratin / Hair Botox (₹6,500 થી શરૂ) અથવા Moroccanoil Hair Spa (₹1,800 થી શરૂ) શ્રેષ્ઠ છે. તમે WhatsApp પર ફોટો મોકલીને પણ ફ્રી સલાહ લઈ શકો છો.";
    }
    if (locale === "hi") {
      return "अहमदाबाद के मौसम में फ्रिज़ी बालों के लिए हमारा GK Keratin / Hair Botox (₹6,500 से शुरू) या Moroccanoil Hair Spa (₹1,800 से शुरू) सबसे बेहतरीन है। आप WhatsApp पर बालों की फोटो भेजकर भी सलाह ले सकते हैं।";
    }
    return "For Ahmedabad's heat and humidity, we recommend our formaldehyde-free GK Keratin / Hair Botox Ritual (starts at ₹6,500 · ~3 hrs) or Moroccanoil Hydration Hair Spa (starts at ₹1,800 · 60 min). Feel free to book online or send a hair photo on WhatsApp for a quick stylist pre-diagnosis!";
  }

  // Generic catalog-informed response
  const hasPriceQuery = /price|rate|charge|cost|kitna|કેટલા|भाव|ભાવ|precio/.test(lower);
  if (hasPriceQuery) {
    return locale === "es"
      ? "Nuestras tarifas iniciales en Metro The Salon son: Corte & Blow-dry Mujer desde ₹1,200, Corte & Barba Hombre desde ₹750, Moroccanoil Hair Spa desde ₹1,800, Color Global desde ₹3,500, Balayage desde ₹5,500, Facial O3+ desde ₹2,800, Gel Manicure desde ₹1,100 y Bridal Couture desde ₹18,500."
      : "Starting rates at Metro The Salon (Maninagar): Women's Signature Haircut ₹1,200 · Men's Executive Cut & Beard ₹750 · Moroccanoil Hair Spa ₹1,800 · Global Colour ₹3,500 · Balayage ₹5,500 · O3+ Facial ₹2,800 · Gel Manicure ₹1,100 · Gujarati Bridal Couture ₹18,500.";
  }

  void context;
  return locale === "es"
    ? "¡Con gusto te ayudo! En Metro The Salon (Maninagar, Ahmedabad) ofrecemos peluquería unisex, color, keratina, faciales O3+, uñas y Bridal Couture desde 1960. Puedes agendar online o chatear directo por WhatsApp abajo."
    : "Welcome to Metro The Salon (Maninagar, Ahmedabad — Since 1960)! We offer precision haircuts, Wella/Schwarzkopf colour, GK Keratin, O3+ clinical facials, Bluesky nails, and private-suite Gujarati bridal artistry. Use the buttons below to reserve a live slot or message us on WhatsApp.";
}

export async function generateConciergeReply({
  messages,
  locale,
}: {
  messages: ChatTurn[];
  locale: Locale;
}): Promise<ChatResponsePayload> {
  const context = await buildLiveSalonContext();
  const latestUserText =
    [...messages].reverse().find((m) => m.role === "user")?.content || "";

  const languageNames: Record<Locale, string> = {
    en: "English",
    gu: "Gujarati (ગુજરાતી)",
    hi: "Hindi (हिन्दी)",
    es: "Spanish (Español)",
  };

  if (!isGeminiConfigured()) {
    return {
      reply: buildSmartFallbackReply(latestUserText, locale, context),
      actions: inferActions(latestUserText),
      provider: "fallback",
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY!.trim() });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

    const systemInstruction = `You are the official AI Beauty Concierge for Metro The Salon in Maninagar, Ahmedabad, Gujarat, India (established 1960).
TONE: Warm, refined, quiet luxury hospitality — concise (2–4 short sentences or crisp bullets), never robotic or pushy.
LANGUAGE RULE: Automatically reply in the exact language the guest writes in (English, Gujarati, Hindi, Hinglish, or Spanish). If ambiguous, default to ${languageNames[locale]}.
GROUNDING RULE: Only cite prices, durations, hours, address, stylists, and brands from the LIVE SALON DATA below. Never invent unavailable discounts or claim the salon is open on Sundays (Sundays are strictly CLOSED).
CONVERSION GUIDANCE: When recommending a treatment, mention its starting ₹ price and invite the guest to book directly via the Smart Booking Engine or share a reference photo on WhatsApp.

${context}`;

    const contents = messages.slice(-10).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.45,
        maxOutputTokens: 380,
      },
    });

    const replyText = response.text?.trim();
    if (!replyText) {
      throw new Error("Empty Gemini response");
    }

    return {
      reply: replyText,
      actions: inferActions(`${latestUserText} ${replyText}`),
      provider: "gemini",
    };
  } catch (err) {
    console.error("[Gemini] Falling back to grounded local responder:", err);
    return {
      reply: buildSmartFallbackReply(latestUserText, locale, context),
      actions: inferActions(latestUserText),
      provider: "fallback",
    };
  }
}
