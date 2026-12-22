"use client";

import Image from "next/image";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";
import type { SiteSettings, Stylist } from "@/db/schema";
import type { Locale } from "@/lib/i18n/dictionaries";

interface StoryCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  legacyEyebrow: string;
  legacyTitle: string;
  legacyP1: string;
  legacyP2: string;
  ownerEyebrow: string;
  ownerP1: string;
  ownerP2: string;
  bookWithOwner: string;
  whyEyebrow: string;
  whyTitle: string;
  pillars: { num: string; title: string; desc: string }[];
  expEyebrow: string;
  expTitle: string;
  expSubtitle: string;
  explorePortfolio: string;
  artistsEyebrow: string;
  ctaEyebrow: string;
  ctaTitle: string;
  ctaSubtitle: string;
}

const STORY_COPY: Record<Locale, StoryCopy> = {
  en: {
    eyebrow: "EXCELLENCE SINCE 1960 · MANINAGAR, AHMEDABAD",
    title: "OUR STORY",
    subtitle:
      "Classic artistry and modern luxury in the heart of Maninagar, Ahmedabad — more than six decades of craft, care, and personal confidence.",
    legacyEyebrow: "01 / WHERE IT ALL BEGAN",
    legacyTitle: "A Legacy of Style Since 1960",
    legacyP1:
      "Since 1960, Metro has been a trusted name for hair and grooming in Ahmedabad. For more than six decades we have held on to the craft and care of a classic salon, and paired it with modern techniques, premium products and a space designed for comfort.",
    legacyP2:
      "Today, Metro The Salon brings hair, skin, nail and makeup services together under one roof. Every visit starts with listening, so the result suits your personality, your lifestyle and the way you want to feel.",
    ownerEyebrow: "02 / MEET THE OWNER",
    ownerP1:
      "At the heart of our salon is Pranav Gondaliya, whose passion for beauty, creativity, and client care inspires everything we do. With a commitment to excellence and an eye for detail, Pranav believes that every client deserves a personalized experience that enhances their natural beauty and confidence.",
    ownerP2:
      "Driven by the latest trends, premium products, and exceptional service, he has created a space where luxury meets comfort. Every visit is designed to leave you feeling refreshed, empowered, and looking your absolute best.",
    bookWithOwner: "BOOK WITH PRANAV",
    whyEyebrow: "03 / WHY METRO",
    whyTitle: "What Makes Us Different",
    pillars: [
      {
        num: "01",
        title: "Expert Stylists",
        desc: "Experienced professionals for precision cuts, colour and styling on every hair type.",
      },
      {
        num: "02",
        title: "Premium Products",
        desc: "We work with trusted professional brands like Wella, Schwarzkopf, Moroccanoil and GK Hair.",
      },
      {
        num: "03",
        title: "Personalised Care",
        desc: "Every service starts with a consultation, so the result suits your personality and lifestyle.",
      },
      {
        num: "04",
        title: "Complete Beauty",
        desc: "Hair, skin, nails and makeup under one roof, from everyday grooming to bridal looks.",
      },
    ],
    expEyebrow: "04 / STEP INSIDE",
    expTitle: "The Metro Experience",
    expSubtitle:
      "Six real architectural views of Metro House in Pushpkunj, Maninagar — designed for quiet luxury, privacy, and comfort.",
    explorePortfolio: "EXPLORE FULL PORTFOLIO →",
    artistsEyebrow: "05 / STUDIO ARTISTS",
    ctaEyebrow: "06 / YOUR CHAIR IS WAITING",
    ctaTitle: "Book Your Appointment Today",
    ctaSubtitle:
      "Walk in, call ahead, reserve online in seconds, or send us a message. Our team will help you choose the right service.",
  },
  gu: {
    eyebrow: "1960 થી શ્રેષ્ઠતા · મણિનગર, અમદાવાદ",
    title: "અમારી વાર્તા",
    subtitle:
      "મણિનગર, અમદાવાદના હૃદયમાં ક્લાસિક કલા અને આધુનિક લક્ઝરી — 65+ વર્ષનો વિશ્વાસ અને શ્રેષ્ઠ સંભાળ.",
    legacyEyebrow: "01 / જ્યાંથી શરૂઆત થઈ",
    legacyTitle: "1960 થી સ્ટાઇલનો વારસો",
    legacyP1:
      "1960 થી મેટ્રો અમદાવાદમાં હેર અને ગ્રૂમિંગ માટે વિશ્વસનીય નામ રહ્યું છે. છ દાયકાથી વધુ સમયથી અમે ક્લાસિક સલૂનની કલા અને સંભાળને આધુનિક ટેકનિક, પ્રીમિયમ પ્રોડક્ટ્સ અને આરામદાયક સ્થાન સાથે જોડી છે.",
    legacyP2:
      "આજે, મેટ્રો ધ સલૂન એક જ છત નીચે હેર, સ્કિન, નેઇલ અને મેકઅપ સેવાઓ પૂરી પાડે છે. દરેક મુલાકાત તમારી વાત સાંભળવાથી શરૂ થાય છે, જેથી પરિણામ તમારા વ્યક્તિત્વ અને જીવનશૈલીને અનુરૂપ હોય.",
    ownerEyebrow: "02 / સ્થાપકને મળો",
    ownerP1:
      "અમારા સલૂનના હૃદયમાં પ્રણવ ગોંડલિયા છે, જેમનો સૌંદર્ય, સર્જનાત્મકતા અને ગ્રાહક સંભાળ પ્રત્યેનો પ્રેમ અમારા દરેક કાર્યને પ્રેરણા આપે છે. તેમનું માનવું છે કે દરેક ગ્રાહકને વ્યક્તિગત અનુભવ મળવો જોઈએ.",
    ownerP2:
      "નવીનતમ ટ્રેન્ડ્સ, આંતરરાષ્ટ્રીય પ્રોડક્ટ્સ અને ઉત્કૃષ્ટ સેવા સાથે તેમણે એવી જગ્યા બનાવી છે જ્યાં લક્ઝરી અને આરામ એકસાથે મળે છે.",
    bookWithOwner: "પ્રણવ સાથે બુક કરો",
    whyEyebrow: "03 / મેટ્રો કેમ?",
    whyTitle: "અમને શું અલગ બનાવે છે",
    pillars: [
      {
        num: "01",
        title: "નિષ્ણાત સ્ટાઇલિસ્ટ્સ",
        desc: "દરેક પ્રકારના વાળ માટે પ્રિસિઝન કટ, કલર અને સ્ટાઇલિંગ માટે અનુભવી પ્રોફેશનલ્સ.",
      },
      {
        num: "02",
        title: "પ્રીમિયમ પ્રોડક્ટ્સ",
        desc: "અમે Wella, Schwarzkopf, Moroccanoil અને GK Hair જેવી વિશ્વસનીય બ્રાન્ડ્સ સાથે કામ કરીએ છીએ.",
      },
      {
        num: "03",
        title: "વ્યક્તિગત સંભાળ",
        desc: "દરેક સેવા કન્સલ્ટેશનથી શરૂ થાય છે જેથી પરિણામ તમારી સ્ટાઇલને અનુરૂપ હોય.",
      },
      {
        num: "04",
        title: "સંપૂર્ણ બ્યુટી",
        desc: "એક જ છત નીચે હેર, સ્કિન, નેઇલ્સ અને બ્રાઇડલ મેકઅપ.",
      },
    ],
    expEyebrow: "04 / અંદર પધારો",
    expTitle: "ધ મેટ્રો એક્સપિરિયન્સ",
    expSubtitle:
      "પુષ્પકુંજ, મણિનગર સ્થિત મેટ્રો હાઉસની વાસ્તવિક ઝલક — શાંત લક્ઝરી અને સંપૂર્ણ ગોપનીયતા માટે.",
    explorePortfolio: "સંપૂર્ણ પોર્ટફોલિયો જુઓ →",
    artistsEyebrow: "05 / સ્ટુડિયો આર્ટિસ્ટ્સ",
    ctaEyebrow: "06 / તમારી ખુરશી રાહ જોઈ રહી છે",
    ctaTitle: "આજે જ એપોઇન્ટમેન્ટ બુક કરો",
    ctaSubtitle:
      "સીધા પધારો, ઓનલાઇન બુક કરો અથવા WhatsApp પર સંદેશ મોકલો. અમારી ટીમ તમને યોગ્ય સેવા પસંદ કરવામાં મદદ કરશે.",
  },
  hi: {
    eyebrow: "1960 से उत्कृष्टता · मणिनगर, अहमदाबाद",
    title: "हमारी कहानी",
    subtitle:
      "मणिनगर, अहमदाबाद के केंद्र में क्लासिक कला और आधुनिक लक्ज़री — छह दशकों से अधिक का विश्वास और शिल्प।",
    legacyEyebrow: "01 / जहाँ से शुरुआत हुई",
    legacyTitle: "1960 से स्टाइल की विरासत",
    legacyP1:
      "1960 से मेट्रो अहमदाबाद में हेयर और ग्रूमिंग का एक भरोसेमंद नाम रहा है। छह दशकों से अधिक समय से हमने क्लासिक सैलून की कला और देखभाल को आधुनिक तकनीकों, प्रीमियम उत्पादों और आरामदायक स्थान के साथ जोड़ा है।",
    legacyP2:
      "आज, मेट्रो द सैलून एक ही छत के नीचे हेयर, स्किन, नेल और मेकअप सेवाएं लाता है। हर विज़िट आपकी बात सुनने से शुरू होती है, ताकि परिणाम आपके व्यक्तित्व और जीवनशैली के अनुरूप हो।",
    ownerEyebrow: "02 / संस्थापक से मिलें",
    ownerP1:
      "हमारे सैलून के केंद्र में प्रणव गोंडलिया हैं, जिनका सौंदर्य, रचनात्मकता और क्लाइंट केयर के प्रति जुनून हमारे हर काम को प्रेरित करता है। प्रणव का मानना है कि हर क्लाइंट एक व्यक्तिगत अनुभव का हकदार है।",
    ownerP2:
      "नवीनतम ट्रेंड्स, प्रीमियम उत्पादों और बेहतरीन सेवा से प्रेरित होकर, उन्होंने एक ऐसा स्थान बनाया है जहाँ लक्ज़री और आराम का मेल होता है।",
    bookWithOwner: "प्रणव के साथ बुक करें",
    whyEyebrow: "03 / मेट्रो क्यों?",
    whyTitle: "जो हमें अलग बनाता है",
    pillars: [
      {
        num: "01",
        title: "विशेषज्ञ स्टाइलिस्ट",
        desc: "हर प्रकार के बालों पर प्रिसिजन कट, कलर और स्टाइलिंग के अनुभवी प्रोफेशनल्स।",
      },
      {
        num: "02",
        title: "प्रीमियम उत्पाद",
        desc: "हम Wella, Schwarzkopf, Moroccanoil और GK Hair जैसे विश्वसनीय प्रोफेशनल ब्रांड्स के साथ काम करते हैं।",
      },
      {
        num: "03",
        title: "व्यक्तिगत देखभाल",
        desc: "हर सेवा परामर्श से शुरू होती है, ताकि परिणाम आपके व्यक्तित्व के अनुकूल हो।",
      },
      {
        num: "04",
        title: "सम्पूर्ण ब्यूटी",
        desc: "दैनिक ग्रूमिंग से लेकर ब्राइडल लुक तक — हेयर, स्किन, नेल्स और मेकअप एक ही छत के नीचे।",
      },
    ],
    expEyebrow: "04 / अंदर कदम रखें",
    expTitle: "द मेट्रो एक्सपीरियंस",
    expSubtitle:
      "पुष्पकुंज, मणिनगर स्थित मेट्रो हाउस के छह वास्तविक दृश्य — शांत लक्ज़री और निजी आराम के लिए।",
    explorePortfolio: "पूरा पोर्टफोलियो देखें →",
    artistsEyebrow: "05 / स्टूडियो आर्टिस्ट्स",
    ctaEyebrow: "06 / आपकी कुर्सी तैयार है",
    ctaTitle: "आज ही अपॉइंटमेंट बुक करें",
    ctaSubtitle:
      "वॉक-इन करें, ऑनलाइन बुक करें या हमें संदेश भेजें। हमारी टीम सही सेवा चुनने में आपकी मदद करेगी।",
  },
  es: {
    eyebrow: "EXCELENCIA DESDE 1960 · MANINAGAR, AHMEDABAD",
    title: "NUESTRA HISTORIA",
    subtitle:
      "Arte clásico y lujo moderno en el corazón de Maninagar, Ahmedabad — más de seis décadas de oficio, cuidado y confianza personal.",
    legacyEyebrow: "01 / DONDE TODO COMENZÓ",
    legacyTitle: "Un Legado de Estilo Desde 1960",
    legacyP1:
      "Desde 1960, Metro ha sido un referente de peluquería y cuidado personal en Ahmedabad. Durante más de seis décadas hemos preservado el oficio y la calidez de un salón clásico, integrándolos con técnicas contemporáneas, productos premium y un espacio diseñado para el confort.",
    legacyP2:
      "Hoy, Metro The Salon reúne cabello, piel, uñas y maquillaje bajo un mismo techo. Cada visita comienza escuchándote, para que el resultado acompañe tu personalidad, tu estilo de vida y cómo quieres sentirte.",
    ownerEyebrow: "02 / CONOCE AL PROPIETARIO",
    ownerP1:
      "En el corazón de nuestro salón está Pranav Gondaliya, cuya pasión por la belleza, la creatividad y la atención al cliente inspira todo lo que hacemos. Con un compromiso absoluto con la excelencia y el detalle, Pranav cree que cada cliente merece una experiencia personalizada que realce su belleza natural y confianza.",
    ownerP2:
      "Impulsado por las últimas tendencias, formulaciones internacionales y un servicio impecable, ha creado un espacio donde el lujo se encuentra con el confort.",
    bookWithOwner: "AGENDAR CON PRANAV",
    whyEyebrow: "03 / POR QUÉ METRO",
    whyTitle: "Lo Que Nos Hace Diferentes",
    pillars: [
      {
        num: "01",
        title: "Estilistas Expertos",
        desc: "Profesionales con trayectoria en cortes de precisión, coloración y estilismo para todo tipo de cabello.",
      },
      {
        num: "02",
        title: "Productos Premium",
        desc: "Trabajamos con firmas profesionales de prestigio como Wella, Schwarzkopf, Moroccanoil y GK Hair.",
      },
      {
        num: "03",
        title: "Atención Personalizada",
        desc: "Cada servicio comienza con diagnóstico y escucha para adaptarse a tu personalidad y ritmo de vida.",
      },
      {
        num: "04",
        title: "Belleza Integral",
        desc: "Cabello, piel, uñas y maquillaje bajo un mismo techo, desde el cuidado diario hasta alta costura nupcial.",
      },
    ],
    expEyebrow: "04 / ENTRA AL ESTUDIO",
    expTitle: "La Experiencia Metro",
    expSubtitle:
      "Seis vistas reales de Metro House en Pushpkunj, Maninagar — arquitectura serena, suites privadas y detalle artesanal.",
    explorePortfolio: "EXPLORAR PORTAFOLIO COMPLETO →",
    artistsEyebrow: "05 / ARTISTAS DEL ESTUDIO",
    ctaEyebrow: "06 / TU SILLA TE ESPERA",
    ctaTitle: "Agenda Tu Cita Hoy",
    ctaSubtitle:
      "Visítanos, reserva en segundos online o escríbenos por WhatsApp. Nuestro equipo te ayudará a elegir el servicio ideal.",
  },
};

const METRO_EXPERIENCE_SPACES = [
  {
    src: "/story/bridal-suite-real.webp",
    tag: "PRIVATE BRIDAL SUITE",
    title: "Crimson Velvet Bridal Sanctuary",
  },
  {
    src: "/portfolio/salon/01-styling-row.webp",
    tag: "STYLING FLOOR",
    title: "Emerald Fluted Styling Row",
  },
  {
    src: "/portfolio/salon/03-styling-chair.webp",
    tag: "GROOMING WING",
    title: "Monochrome Grooming Station",
  },
  {
    src: "/portfolio/salon/04-pedicure-lounge.webp",
    tag: "SPA LOUNGE",
    title: "Pedicure & Foot Spa Lounge",
  },
  {
    src: "/portfolio/salon/06-makeup-suite.webp",
    tag: "MAKEUP SUITE",
    title: "Arched Gold Vanity Suite",
  },
  {
    src: "/portfolio/salon/07-gallery-wall.webp",
    tag: "ARCHITECTURE",
    title: "Botanical Apothecary Wall",
  },
];

export function OurStoryClient({
  settings,
  stylists,
}: {
  settings: SiteSettings;
  stylists: Stylist[];
}) {
  const { locale, t } = useI18n();
  const copy = STORY_COPY[locale] || STORY_COPY.en;

  const whatsappUrl = buildWhatsAppDeepLink(
    settings.whatsappNumber,
    "Namaste Metro The Salon! I'd love to book an appointment at Metro House, Maninagar."
  );

  return (
    <div className="bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* =====================================================================
          00 / EDITORIAL HERO — REAL METRO HOUSE ARCHITECTURE
      ====================================================================== */}
      <section className="border-b border-[var(--rule-strong)]">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12 lg:py-16">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="swiss-mono text-[var(--text-muted)]">
                {copy.eyebrow}
              </span>
              <h1 className="swiss-display mt-3 text-5xl uppercase text-[var(--text-primary)] sm:text-7xl lg:text-8xl">
                {copy.title}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
                {copy.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="btn-botanical swiss-mono inline-flex items-center gap-2 px-6 py-3.5"
                >
                  {t.hero.ctaBook} →
                </Link>
                <Link
                  href="/services"
                  className="btn-swiss-outline swiss-mono inline-flex items-center px-6 py-3.5"
                >
                  {t.hero.ctaServices}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-2">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c0d0c]">
                  <Image
                    src="/story/metro-house-hero.jpg"
                    alt="Metro House Maninagar — Real flagship styling floor with leather chairs and copper lighting"
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    METRO HOUSE · PUSHPKUNJ RD, MANINAGAR
                  </span>
                  <span className="swiss-mono text-[var(--text-primary)]">
                    EST. 1960
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          01 / WHERE IT ALL BEGAN — A LEGACY OF STYLE SINCE 1960
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto grid max-w-[1440px] items-start gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-6">
            <span className="swiss-mono text-[var(--text-muted)]">
              {copy.legacyEyebrow}
            </span>
            <h2 className="swiss-heading mt-3 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
              {copy.legacyTitle}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[var(--text-secondary)]">
              {copy.legacyP1}
            </p>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              {copy.legacyP2}
            </p>

            {/* Heritage 1960 Metrics */}
            <dl className="mt-8 grid grid-cols-3 border-y border-[var(--rule-strong)] py-5">
              <div>
                <dt className="swiss-mono text-[10px] text-[var(--text-muted)]">
                  FOUNDED
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                  1960
                </dd>
              </div>
              <div className="border-l border-[var(--rule)] pl-4">
                <dt className="swiss-mono text-[10px] text-[var(--text-muted)]">
                  HERITAGE
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                  {settings.yearsLegacy}+ YRS
                </dd>
              </div>
              <div className="border-l border-[var(--rule)] pl-4">
                <dt className="swiss-mono text-[10px] text-[var(--text-muted)]">
                  CLIENTS
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                  {settings.happyClientsLabel}
                </dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-12 items-stretch gap-4 lg:col-span-6">
            <div className="col-span-7 flex flex-col border border-[var(--rule)] bg-[var(--bg-elevated)] p-2">
              <div className="relative aspect-[4/5] w-full flex-1 overflow-hidden bg-[#0c0d0c]">
                <Image
                  src="/portfolio/salon/09-mirrors-banner.jpg"
                  alt="Metro House iconic arched gold mirrors and styling stations"
                  fill
                  sizes="(max-width: 1024px) 60vw, 28vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <p className="swiss-mono pt-2 text-[var(--text-muted)]">
                METRO HOUSE · ARCHED VANITY WING
              </p>
            </div>
            <div className="col-span-5 flex flex-col border border-[var(--rule)] bg-[var(--bg-elevated)] p-2">
              <div className="relative min-h-[260px] w-full flex-1 overflow-hidden bg-[#f4f2ee]">
                <Image
                  src="/brand/heritage-1960-chair.jpg"
                  alt="Metro The Salon Excellence Since 1960 — Official heritage engraving plate"
                  fill
                  sizes="(max-width: 1024px) 40vw, 20vw"
                  className="object-cover object-center"
                  loading="lazy"
                />
              </div>
              <p className="swiss-mono pt-2 text-[var(--text-muted)]">
                ARCHIVE · 1960 PLATE
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 / MEET THE OWNER — PRANAV GONDALIYA (AUTHENTIC PORTRAIT)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] bg-[var(--bg-subtle)] py-16 lg:py-24">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-5">
            <div className="border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-2.5">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#1a1a1a]">
                <Image
                  src="/story/pranav-gondaliya.png"
                  alt="Pranav Gondaliya — Proprietor & Creative Director of Metro The Salon"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center justify-between pt-2.5">
                <span className="swiss-mono text-[var(--text-primary)]">
                  {settings.founderName}
                </span>
                <span className="swiss-mono text-[var(--text-muted)]">
                  {settings.founderRole}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-6">
            <span className="swiss-mono text-[var(--text-muted)]">
              {copy.ownerEyebrow}
            </span>
            <h2 className="swiss-display mt-3 text-4xl uppercase text-[var(--text-primary)] sm:text-6xl">
              {settings.founderName}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[var(--text-secondary)]">
              {copy.ownerP1}
            </p>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              {copy.ownerP2}
            </p>
            <blockquote className="mt-6 border-l-2 border-[var(--accent-botanical)] pl-4 text-sm italic text-[var(--text-primary)]">
              &ldquo;Timeless care, unmatched results. Crafted for you.&rdquo; —{" "}
              {settings.founderName}
            </blockquote>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/book?stylist=pranav-gondaliya"
                className="btn-botanical swiss-mono inline-flex items-center gap-2 px-6 py-3.5"
              >
                {copy.bookWithOwner} →
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-swiss-outline swiss-mono inline-flex items-center px-6 py-3.5"
              >
                {t.hero.ctaWhatsapp} ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          03 / WHY METRO — WHAT MAKES US DIFFERENT (4 OFFICIAL PILLARS)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="border-b border-[var(--rule)] pb-6">
            <span className="swiss-mono text-[var(--text-muted)]">
              {copy.whyEyebrow}
            </span>
            <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
              {copy.whyTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {copy.pillars.map((p) => (
              <article
                key={p.num}
                className="border-t border-[var(--rule-strong)] pt-5"
              >
                <span className="swiss-mono text-[var(--text-muted)]">
                  {p.num}
                </span>
                <h3 className="mt-3 text-lg font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {p.desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          04 / STEP INSIDE — THE METRO EXPERIENCE (6 REAL INTERIOR PHOTOS)
      ====================================================================== */}
      <section className="border-b border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule-strong)] pb-6 md:flex-row md:items-end">
            <div>
              <span className="swiss-mono text-[var(--text-muted)]">
                {copy.expEyebrow}
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {copy.expTitle}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
                {copy.expSubtitle}
              </p>
            </div>
            <Link
              href="/portfolio"
              className="btn-swiss-outline swiss-mono shrink-0 px-5 py-3"
            >
              {copy.explorePortfolio}
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {METRO_EXPERIENCE_SPACES.map((space, idx) => (
              <figure
                key={space.src}
                className="border border-[var(--rule)] bg-[var(--bg-elevated)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--rule)] px-3.5 py-2">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    0{idx + 1}
                  </span>
                  <span className="swiss-mono text-[var(--text-muted)]">
                    {space.tag}
                  </span>
                </div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0c0d0c]">
                  <Image
                    src={space.src}
                    alt={space.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
                <figcaption className="px-3.5 py-3 text-sm font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                  {space.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          05 / STUDIO ARTISTS — ONLY SHOWN IF ADDITIONAL TEAM MEMBERS EXIST
      ====================================================================== */}
      {stylists.length > 1 && (
        <section className="border-b border-[var(--rule)] py-16 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
            <div className="border-b border-[var(--rule-strong)] pb-6">
              <span className="swiss-mono text-[var(--text-muted)]">
                {copy.artistsEyebrow}
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase sm:text-5xl">
                {t.sections.artistsTitle}
              </h2>
            </div>

            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {stylists.map((st, idx) => (
                <article key={st.id} className="flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between pb-2">
                      <span className="swiss-mono text-[var(--text-muted)]">
                        0{idx + 1}
                      </span>
                      <span className="swiss-mono text-[var(--text-muted)]">
                        {st.experienceYears}+ {t.sections.yearsExp}
                      </span>
                    </div>
                    <div className="relative aspect-[3/4] overflow-hidden border border-[var(--rule)] bg-[var(--bg-subtle)]">
                      <Image
                        src={st.imageUrl}
                        alt={`${st.name} — ${st.role}`}
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-cover object-top"
                        loading="lazy"
                      />
                    </div>
                    <h3 className="mt-4 text-xl font-semibold uppercase tracking-tight">
                      {st.name}
                    </h3>
                    <p className="swiss-mono mt-1 text-[var(--text-muted)]">
                      {st.role}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {st.bio}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[var(--rule)] pt-3">
                    <Link
                      href={`/book?stylist=${st.slug}`}
                      className="btn-botanical swiss-mono flex w-full items-center justify-between px-4 py-3"
                    >
                      <span>
                        {t.sections.bookWithArtist} {st.name.split(" ")[0]}
                      </span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          06 / YOUR CHAIR IS WAITING — BOOK YOUR APPOINTMENT TODAY
      ====================================================================== */}
      <section className="bg-[#0c0d0c] text-[#f5f4f0]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="grid items-center gap-8 border border-white/20 lg:grid-cols-12">
            <div className="p-6 sm:p-10 lg:col-span-6">
              <span className="swiss-mono text-[#a6aba6]">
                {copy.ctaEyebrow}
              </span>
              <h2 className="swiss-heading mt-3 text-3xl uppercase text-[#f5f4f0] sm:text-5xl">
                {copy.ctaTitle}
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#b8bdb7]">
                {copy.ctaSubtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="btn-botanical swiss-mono inline-flex items-center gap-2 px-6 py-3.5"
                >
                  {t.hero.ctaBook} →
                </Link>
                <a
                  href={`tel:${settings.mobilePhone.replace(/\s+/g, "")}`}
                  className="swiss-mono inline-flex items-center border border-white/30 px-5 py-3.5 text-[#f5f4f0] transition hover:bg-[#f5f4f0] hover:text-[#0c0d0c]"
                >
                  CALL {settings.mobilePhone}
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="swiss-mono inline-flex items-center border border-white/30 px-5 py-3.5 text-[#f5f4f0] transition hover:bg-[#f5f4f0] hover:text-[#0c0d0c]"
                >
                  WHATSAPP ↗
                </a>
              </div>
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden border-t border-white/20 lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[320px] lg:border-l lg:border-t-0">
              <Image
                src="/portfolio/salon/09-mirrors-banner.jpg"
                alt="Metro House arched mirrors styling floor in Maninagar, Ahmedabad"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
