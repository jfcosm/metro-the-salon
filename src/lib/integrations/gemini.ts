import { GoogleGenAI } from "@google/genai";
import { getDb, schema } from "@/db";
import { asc, eq } from "drizzle-orm";
import { Locale } from "@/lib/i18n/dictionaries";

function getSanitizedGeminiApiKey(): string {
  const raw = process.env.GEMINI_API_KEY?.trim() || "";
  // Strip accidental surrounding quotes or trailing punctuation (e.g. copy-pasted ".")
  return raw.replace(/^["'\s]+|["'\s.;,]+$/g, "");
}

export function isGeminiConfigured(): boolean {
  return Boolean(getSanitizedGeminiApiKey());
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

function detectMessageLocale(text: string, fallbackLocale: Locale): Locale {
  if (/[\u0A80-\u0AFF]/.test(text)) return "gu";
  if (/[\u0900-\u097F]/.test(text)) return "hi";

  const lower = text.toLowerCase();
  if (
    /[áéíóúñ¿¡]|\b(hola|buenas|precio|precios|cuanto|cuánto|tienen|tienes|tratamiento|tratamientos|cabello|pelo|corte|tinte|coloración|novia|horario|domingo|disponibles|quiero|necesito|gracias|salón)\b/.test(
      lower
    )
  ) {
    return "es";
  }

  if (
    /\b(namaste|kitna|kitne|kya|kaise|bal|baal|chahiye|hai|hain|khula|band|shaadi|dulhan|bhav|kahan)\b/.test(
      lower
    )
  ) {
    return "hi";
  }

  return fallbackLocale;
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
    /bridal|wedding|bride|groom|sangeet|mehendi|navratri|novia|boda|બ્રાઇડલ|લગ્ન|ब्राइडल|शादी/.test(
      lower
    )
  ) {
    actions.push("bridal");
  }
  if (
    /book|appointment|slot|price|cost|keratin|haircut|facial|spa|nail|balayage|colour|color|tinte|mechas|tratamiento|corte|cita|agendar|reservar|બુક|ભાવ|बुक|कीमत/.test(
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
  uiLocale: Locale
): string {
  const lang = detectMessageLocale(userMessage, uiLocale);
  const lower = userMessage.toLowerCase();

  // Colour & Balayage
  if (
    /colou?r|balayage|highlight|root|tinte|mechas|coloración|કલર|બાલાયાજ|कलर|बालायाज/.test(
      lower
    )
  ) {
    if (lang === "es") {
      return "En Metro The Salon contamos con coloración oficial 2027–28 con Wella, L'Oréal Professionnel y Schwarzkopf:\n• Mujer: Color Global desde ₹2,700* (Zero Ammonia ₹3,000*), ★ Partial Highlights ₹6,000, Full Head ₹9,000*, Balayage/Ombre ₹12,000*.\n• Hombre: Global ₹800*, ★ Zero Ammonia ₹1,000*, Highlights ₹1,500, Barba ₹400.\nPuedes añadir nuestro Bond Repair Booster por ₹1,000.";
    }
    if (lang === "gu") {
      return "મેટ્રો ધ સલૂનની 2027–28 ઓફિશિયલ કલર સેવાઓ (Wella / L'Oréal / Schwarzkopf):\n• મહિલાઓ: ગ્લોબલ ₹2,700* (ઝીરો એમોનિયા ₹3,000*), ★ પાર્શિયલ હાઇલાઇટ્સ ₹6,000, ફુલ હેડ ₹9,000*, બાલાયાજ ₹12,000*.\n• પુરુષો: ગ્લોબલ ₹800*, ★ ઝીરો એમોનિયા ₹1,000*, હાઇલાઇટ્સ ₹1,500, દાઢી ₹400.";
    }
    if (lang === "hi") {
      return "मेट्रो द सैलून के 2027–28 ऑफिशियल हेयर कलर रेट्स (Wella / L'Oréal / Schwarzkopf):\n• महिलाएँ: ग्लोबल ₹2,700* (ज़ीरो अमोनिया ₹3,000*), ★ पार्शियल हाइलाइट्स ₹6,000, फुल हेड ₹9,000*, बालायाज ₹12,000*.\n• पुरुष: ग्लोबल ₹800*, ★ ज़ीरो अमोनिया ₹1,000*, हाइलाइट्स ₹1,500, बियर्ड कलर ₹400.";
    }
    return "Official 2027–28 hair colour rates (Wella, L'Oréal Professionnel & Schwarzkopf):\n• Women: Global ₹2,700* (Zero Ammonia ₹3,000*), ★ Partial Highlights ₹6,000, Full Head ₹9,000*, Balayage/Ombre ₹12,000*.\n• Men: Global ₹800*, ★ Zero Ammonia ₹1,000*, Highlights ₹1,500, Beard Color ₹400.\nAdd our Bond Repair Booster to any ritual for ₹1,000.";
  }

  // Sunday / Hours
  if (/sunday|open|time|hour|timing|રવિવાર|સમય|रविवार|समय|domingo|horario|abren/.test(lower)) {
    if (lang === "gu") {
      return "મેટ્રો ધ સલૂન સોમવાર થી શનિવાર સવારે 9:00 થી રાત્રે 8:00 (IST) સુધી ખુલ્લું રહે છે અને રવિવારે બંધ રહે છે. તમે નીચેના બટનથી સીધો સ્લોટ બુક કરી શકો છો.";
    }
    if (lang === "hi") {
      return "मेट्रो द सैलून सोमवार से शनिवार सुबह 9:00 से रात 8:00 बजे (IST) तक खुला रहता है और रविवार को बंद रहता है। आप नीचे दिए बटन से तुरंत अपना स्लॉट बुक कर सकते हैं।";
    }
    if (lang === "es") {
      return "Metro The Salon abre de lunes a sábado de 9:00 AM a 8:00 PM (IST) y permanece cerrado los domingos. Puedes reservar tu horario online en segundos abajo.";
    }
    return "Metro The Salon is open Monday to Saturday from 9:00 AM to 8:00 PM IST, and closed on Sundays. You can reserve an open slot right now using our Smart Booking Engine below!";
  }

  // Bridal
  if (/bridal|wedding|bride|groom|navratri|બ્રાઇડલ|ब्राइडल|novia|boda/.test(lower)) {
    if (lang === "gu") {
      return "અમારું સિગ્નેચર ગુજરાતી બ્રાઇડલ મેકઅપ (HD / Airbrush) ₹18,500 થી શરૂ થાય છે અને અમારા પ્રાઇવેટ વેલ્વેટ બ્રાઇડલ સ્યુટમાં કરવામાં આવે છે. તમે અમારા ઇન્ટરેક્ટિવ બ્રાઇડલ એસ્ટિમેટરથી તમારું પેકેજ ગણી શકો છો!";
    }
    if (lang === "hi") {
      return "हमारा सिग्नेचर गुजराती ब्राइडल मेकअप (HD / Airbrush) ₹18,500 से शुरू होता है और हमारे प्राइवेट वेलवेट ब्राइडल सुइट में किया जाता है। नीचे दिए ब्राइडल एस्टिमेटर से तुरंत पैकेज का अनुमान जानें।";
    }
    if (lang === "es") {
      return "Nuestras tarifas oficiales 2027–28 de Bridal Couture (todo incluido con M·A·C, NARS, Fenty Beauty, Huda Beauty y Estée Lauder):\n• ★ Wedding / Reception Bridal: HD ₹15,500 | Airbrush ₹20,500 (3.5 hrs, incluye peinado, drapeado, pestañas, lentes, extensiones y flores).\n• Occasion (Engagement/Mehendi/Haldi/Cocktail): HD ₹10,500 | Airbrush ₹12,500.\n• Side Bride / Guest: HD ₹5,000 | Airbrush ₹7,000.\n• Paquetes Groom: desde ₹2,800 hasta ₹7,300 (★ Elite Groom ₹5,800).";
    }
    return "Official 2027–28 Bridal & Groom rates (using M·A·C, Fenty Beauty, NARS, Bobbi Brown, Huda Beauty & Estée Lauder):\n• ★ Wedding / Reception Bridal: HD ₹15,500 | Airbrush ₹20,500 (3.5 hrs, all-inclusive with hair, draping, lashes, lenses, extensions & flowers).\n• Occasion (Engagement/Mehendi/Haldi/Cocktail): HD ₹10,500 | Airbrush ₹12,500.\n• Side Bride / Guest: HD ₹5,000 | Airbrush ₹7,000 · Kids ₹3,500.\n• Groom Packages: Makeup ₹2,800 · Signature ₹3,800 · ★ Elite ₹5,800 · Royal ₹7,300.";
  }

  // Keratin / Frizz / Hair Spa
  if (/frizz|keratin|botox|smooth|spa|ફ્રીઝી|કેરાટિન|केराटिन|फ्रिज़ी|keratina|alisado/.test(lower)) {
    if (lang === "es") {
      return "Para el clima de Ahmedabad recomendamos nuestro GK Keratin / Hair Botox Frizz-Free Ritual (desde ₹6,500 · ~180 min) o el Moroccanoil Hydration Hair Spa (desde ₹1,800 · ~60 min). También puedes enviar una foto de tu cabello por WhatsApp para un diagnóstico previo.";
    }
    if (lang === "gu") {
      return "અમદાવાદના વાતાવરણમાં ફ્રીઝી વાળ માટે અમારું GK Keratin / Hair Botox (₹6,500 થી શરૂ) અથવા Moroccanoil Hair Spa (₹1,800 થી શરૂ) શ્રેષ્ઠ છે. તમે WhatsApp પર ફોટો મોકલીને પણ ફ્રી સલાહ લઈ શકો છો.";
    }
    if (lang === "hi") {
      return "अहमदाबाद के मौसम में फ्रिज़ी बालों के लिए हमारा GK Keratin / Hair Botox (₹6,500 से शुरू) या Moroccanoil Hair Spa (₹1,800 से शुरू) सबसे बेहतरीन है। आप WhatsApp पर बालों की फोटो भेजकर भी सलाह ले सकते हैं।";
    }
    return "For Ahmedabad's heat and humidity, we recommend our formaldehyde-free GK Keratin / Hair Botox Ritual (starts at ₹6,500 · ~3 hrs) or Moroccanoil Hydration Hair Spa (starts at ₹1,800 · 60 min). Feel free to book online or send a hair photo on WhatsApp for a quick stylist pre-diagnosis!";
  }

  // Prices / General menu
  const hasPriceQuery = /price|rate|charge|cost|kitna|કેટલા|भाव|ભાવ|precio|cuesta|tarifa/.test(lower);
  if (hasPriceQuery) {
    if (lang === "es") {
      return "Nuestras tarifas iniciales en Metro The Salon son: Corte & Blow-dry Mujer desde ₹1,200, Corte & Barba Hombre desde ₹750, Moroccanoil Hair Spa desde ₹1,800, Color Global desde ₹3,500, Balayage desde ₹5,500, Facial O3+ desde ₹2,800, Gel Manicure desde ₹1,100 y Bridal Couture desde ₹18,500.";
    }
    return "Starting rates at Metro The Salon (Maninagar): Women's Signature Haircut ₹1,200 · Men's Executive Cut & Beard ₹750 · Moroccanoil Hair Spa ₹1,800 · Global Colour ₹3,500 · Balayage ₹5,500 · O3+ Facial ₹2,800 · Gel Manicure ₹1,100 · Gujarati Bridal Couture ₹18,500.";
  }

  if (lang === "es") {
    return "¡Hola! En Metro The Salon (Maninagar, Ahmedabad — desde 1960) ofrecemos cortes de autor, coloración Wella/Schwarzkopf, balayage, GK Keratin, faciales clínicos O3+, uñas Bluesky y Bridal Couture. ¿Qué servicio te gustaría consultar o agendar?";
  }
  if (lang === "gu") {
    return "નમસ્તે! મેટ્રો ધ સલૂન (મણિનગર, અમદાવાદ — 1960 થી) માં હેરકટ, કલર, બાલાયાજ, GK કેરાટિન, O3+ ફેશિયલ, નેઇલ્સ અને બ્રાઇડલ મેકઅપ ઉપલબ્ધ છે. તમે કઈ સેવા વિશે જાણવા માંગો છો?";
  }
  if (lang === "hi") {
    return "नमस्ते! मेट्रो द सैलून (मणिनगर, अहमदाबाद — 1960 से) में हेयरकट, कलर, बालायाज, GK केराटिन, O3+ फेशियल, नेल्स और ब्राइडल मेकअप उपलब्ध हैं। आप किस सेवा के बारे में जानना चाहते हैं?";
  }

  return "Welcome to Metro The Salon (Maninagar, Ahmedabad — Since 1960)! We offer precision haircuts, Wella/Schwarzkopf colour, GK Keratin, O3+ clinical facials, Bluesky nails, and private-suite Gujarati bridal artistry. Use the buttons below to reserve a live slot or message us on WhatsApp.";
}

export async function generateConciergeReply({
  messages,
  locale,
}: {
  messages: ChatTurn[];
  locale: Locale;
}): Promise<ChatResponsePayload> {
  const latestUserText =
    [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const effectiveLocale = detectMessageLocale(latestUserText, locale);
  const apiKey = getSanitizedGeminiApiKey();

  const languageNames: Record<Locale, string> = {
    en: "English",
    gu: "Gujarati (ગુજરાતી)",
    hi: "Hindi (हिन्दी)",
    es: "Spanish (Español)",
  };

  if (!apiKey) {
    return {
      reply: buildSmartFallbackReply(latestUserText, effectiveLocale),
      actions: inferActions(latestUserText),
      provider: "fallback",
    };
  }

  const context = await buildLiveSalonContext();
  const preferredModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const candidateModels = Array.from(
    new Set([preferredModel, "gemini-3.5-flash-lite", "gemini-2.5-flash"])
  );

  const systemInstruction = `You are the official AI Beauty Concierge for Metro The Salon in Maninagar, Ahmedabad, Gujarat, India (established 1960).
TONE: Warm, refined, quiet luxury hospitality — concise (2–4 short sentences or crisp bullets), never robotic or pushy.
LANGUAGE RULE (CRITICAL): ALWAYS reply in the exact language of the user's latest message (${languageNames[effectiveLocale]}). If the user writes in Spanish, reply 100% in natural Spanish. If in Gujarati, reply in Gujarati. If in Hindi or Hinglish, reply in Hindi/Hinglish. If in English, reply in English.
GROUNDING RULE: Only cite prices, durations, hours, address, stylists, and brands from the LIVE SALON DATA below. Never invent unavailable discounts or claim the salon is open on Sundays (Sundays are strictly CLOSED).
CONVERSION GUIDANCE: When recommending a treatment, mention its starting ₹ price and invite the guest to book directly via the Smart Booking Engine or share a reference photo on WhatsApp.

${context}`;

  const ai = new GoogleGenAI({ apiKey });
  const contents = messages.slice(-10).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.45,
          maxOutputTokens: 420,
        },
      });

      const replyText = response.text?.trim();
      if (replyText) {
        return {
          reply: replyText,
          actions: inferActions(`${latestUserText} ${replyText}`),
          provider: "gemini",
        };
      }
    } catch (err) {
      console.error(`[Gemini] Model ${model} failed:`, err);
    }
  }

  return {
    reply: buildSmartFallbackReply(latestUserText, effectiveLocale),
    actions: inferActions(latestUserText),
    provider: "fallback",
  };
}
