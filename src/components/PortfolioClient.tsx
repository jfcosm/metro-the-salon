"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";
import type { CuratedReview, GalleryItem, SiteSettings } from "@/db/schema";
import type { Locale } from "@/lib/i18n/dictionaries";

interface PortfolioCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  jumpReels: string;
  jumpLooks: string;
  jumpSalon: string;
  jumpReviews: string;
  reelsEyebrow: string;
  reelsTitle: string;
  reelsSubtitle: string;
  watchReel: string;
  openYoutube: string;
  bookThisLook: string;
  looksEyebrow: string;
  looksTitle: string;
  looksSubtitle: string;
  filterAll: string;
  filterBridal: string;
  filterHair: string;
  filterMen: string;
  filterSkinNails: string;
  inspectPhoto: string;
  salonEyebrow: string;
  salonTitle: string;
  salonSubtitle: string;
  beforeAfterEyebrow: string;
  beforeAfterTitle: string;
  reviewsEyebrow: string;
  reviewsTitle: string;
  ctaEyebrow: string;
  ctaTitle: string;
  ctaSubtitle: string;
  prevSlide: string;
  nextSlide: string;
  closeModal: string;
}

const PORTFOLIO_COPY: Record<Locale, PortfolioCopy> = {
  en: {
    eyebrow: "OUR CREATIVE ARTS · METRO HOUSE, MANINAGAR",
    title: "PORTFOLIO",
    subtitle:
      "A look at our recent work and the space behind Metro — signature cuts in motion, bridal & grooming artistry, and the architectural interiors of Metro House.",
    jumpReels: "01 REELS",
    jumpLooks: "02 LOOKS",
    jumpSalon: "03 INSIDE THE SALON",
    jumpReviews: "04 CLIENT REVIEWS",
    reelsEyebrow: "01 / WATCH THE WORK",
    reelsTitle: "Our Latest Looks",
    reelsSubtitle:
      "Vertical studio reels straight from our styling floor — tap any look to stream full-screen.",
    watchReel: "WATCH REEL ▶",
    openYoutube: "OPEN ON YOUTUBE ↗",
    bookThisLook: "BOOK THIS LOOK →",
    looksEyebrow: "02 / LOOKS WE LOVE",
    looksTitle: "Hair, Makeup & Beauty",
    looksSubtitle:
      "Unretouched hair, Gujarati bridal couture, men's precision fades, clinical facials, and bespoke nail art from our Maninagar studio.",
    filterAll: "ALL",
    filterBridal: "BRIDAL & MAKEUP",
    filterHair: "HAIR & CUTS",
    filterMen: "MEN'S GROOMING",
    filterSkinNails: "SKIN & NAILS",
    inspectPhoto: "INSPECT +",
    salonEyebrow: "03 / STEP INSIDE",
    salonTitle: "Inside the Salon",
    salonSubtitle:
      "Eight real views of Metro House on Pushpkunj Road — fluted emerald millwork, copper-lit styling bays, our private crimson bridal suite, nail library, and spa lounge.",
    beforeAfterEyebrow: "SIGNATURE TEXTURE & COLOUR COMPARISON",
    beforeAfterTitle: "Keratin Gloss & Dimensional Colour",
    reviewsEyebrow: "04 / LOVED BY OUR CLIENTS",
    reviewsTitle: "What Our Clients Say",
    ctaEyebrow: "05 / YOUR CHAIR IS WAITING",
    ctaTitle: "Book Your Appointment Today",
    ctaSubtitle:
      "Walk in, reserve your live IST slot online, or message our team on WhatsApp — we will help you choose the right ritual.",
    prevSlide: "Previous reel",
    nextSlide: "Next reel",
    closeModal: "CLOSE ×",
  },
  gu: {
    eyebrow: "અમારી ક્રિએટિવ કલા · મેટ્રો હાઉસ, મણિનગર",
    title: "પોર્ટફોલિયો",
    subtitle:
      "અમારા તાજેતરના કામ અને મેટ્રો હાઉસની અંદરની ઝલક — લાઇવ હેરકટ રીલ્સ, બ્રાઇડલ મેકઅપ, ગ્રૂમિંગ અને સલૂન ઇન્ટિરિયર.",
    jumpReels: "01 રીલ્સ",
    jumpLooks: "02 લુક્સ",
    jumpSalon: "03 સલૂનની અંદર",
    jumpReviews: "04 ગ્રાહક રિવ્યુઝ",
    reelsEyebrow: "01 / અમારું કામ જુઓ",
    reelsTitle: "અમારા લેટેસ્ટ લુક્સ",
    reelsSubtitle:
      "અમારા સ્ટાઇલિંગ ફ્લોર પરથી સીધા વિડિયો રીલ્સ — ફુલ-સ્ક્રીનમાં જોવા કોઈપણ રીલ પર ક્લિક કરો.",
    watchReel: "રીલ જુઓ ▶",
    openYoutube: "YOUTUBE પર ખોલો ↗",
    bookThisLook: "આ લુક બુક કરો →",
    looksEyebrow: "02 / પસંદગીના લુક્સ",
    looksTitle: "હેર, મેકઅપ અને બ્યુટી",
    looksSubtitle:
      "ગુજરાતી બ્રાઇડલ મેકઅપ, લેયર્ડ હેરકટ, મેન્સ ફેડ, ક્લિનિકલ ફેશિયલ અને બ્રાઇડલ નેઇલ આર્ટ.",
    filterAll: "બધા",
    filterBridal: "બ્રાઇડલ અને મેકઅપ",
    filterHair: "હેર અને કટ્સ",
    filterMen: "મેન્સ ગ્રૂમિંગ",
    filterSkinNails: "સ્કિન અને નેઇલ્સ",
    inspectPhoto: "ઝૂમ કરો +",
    salonEyebrow: "03 / અંદર આવો",
    salonTitle: "સલૂનની અંદરની ઝલક",
    salonSubtitle:
      "પુષ્પકુંજ રોડ, મણિનગર ખાતે આવેલા મેટ્રો હાઉસની વાસ્તવિક તસવીરો — એમરાલ્ડ સ્ટાઇલિંગ ફ્લોર, પ્રાઇવેટ બ્રાઇડલ સ્યુટ, નેઇલ બાર અને પેડિક્યોર લાઉન્જ.",
    beforeAfterEyebrow: "વાસ્તવિક પરિણામ સરખામણી",
    beforeAfterTitle: "કેરાટિન શાઇન અને ડાયમેન્શનલ કલર",
    reviewsEyebrow: "04 / ગ્રાહકોનો પ્રેમ",
    reviewsTitle: "અમારા ગ્રાહકો શું કહે છે",
    ctaEyebrow: "05 / તમારી ખુરશી રાહ જોઈ રહી છે",
    ctaTitle: "આજે જ એપોઇન્ટમેન્ટ બુક કરો",
    ctaSubtitle:
      "સીધા પધારો, ઓનલાઇન લાઇવ સ્લોટ બુક કરો અથવા WhatsApp પર સંદેશ મોકલો.",
    prevSlide: "પાછલી રીલ",
    nextSlide: "આગળની રીલ",
    closeModal: "બંધ કરો ×",
  },
  hi: {
    eyebrow: "हमारी क्रिएटिव कला · मेट्रो हाउस, मणिनगर",
    title: "पोर्टफोलियो",
    subtitle:
      "हमारे हालिया काम और मेट्रो हाउस की झलक — लाइव हेयरकट रील्स, ब्राइडल मेकअप, मेन्स ग्रूमिंग और सैलून इंटीरियर।",
    jumpReels: "01 रील्स",
    jumpLooks: "02 लुक्स",
    jumpSalon: "03 सैलून के अंदर",
    jumpReviews: "04 क्लाइंट रिव्यूज़",
    reelsEyebrow: "01 / हमारा काम देखें",
    reelsTitle: "हमारे लेटेस्ट लुक्स",
    reelsSubtitle:
      "हमारे स्टाइलिंग फ्लोर से सीधे वीडियो रील्स — फुल-स्क्रीन में देखने के लिए किसी भी रील पर क्लिक करें।",
    watchReel: "रील देखें ▶",
    openYoutube: "YOUTUBE पर खोलें ↗",
    bookThisLook: "यह लुक बुक करें →",
    looksEyebrow: "02 / पसंदीदा लुक्स",
    looksTitle: "हेयर, मेकअप और ब्यूटी",
    looksSubtitle:
      "गुजराती ब्राइडल कोचर, लेयर्ड हेयरकट, मेन्स प्रिसिजन फेड, क्लिनिकल फेशियल और ब्राइडल नेल आर्ट।",
    filterAll: "सभी",
    filterBridal: "ब्राइडल और मेकअप",
    filterHair: "हेयर और कट्स",
    filterMen: "मेन्स ग्रूमिंग",
    filterSkinNails: "स्किन और नेल्स",
    inspectPhoto: "देखें +",
    salonEyebrow: "03 / अंदर कदम रखें",
    salonTitle: "सैलून के अंदर",
    salonSubtitle:
      "पुष्पकुंज रोड, मणिनगर स्थित मेट्रो हाउस की वास्तविक तस्वीरें — एमराल्ड स्टाइलिंग रो, प्राइवेट ब्राइडल सुइट, नेल बार और पेडीक्योर लाउंज।",
    beforeAfterEyebrow: "असली ट्रांसफॉर्मेशन तुलना",
    beforeAfterTitle: "केराटिन ग्लॉस और डाइमेंशनल कलर",
    reviewsEyebrow: "04 / क्लाइंट्स का भरोसा",
    reviewsTitle: "हमारे क्लाइंट्स क्या कहते हैं",
    ctaEyebrow: "05 / आपकी कुर्सी तैयार है",
    ctaTitle: "आज ही अपना अपॉइंटमेंट बुक करें",
    ctaSubtitle:
      "वॉक-इन करें, ऑनलाइन लाइव स्लॉट बुक करें या WhatsApp पर संदेश भेजें — हमारी टीम सही सेवा चुनने में मदद करेगी।",
    prevSlide: "पिछली रील",
    nextSlide: "अगली रील",
    closeModal: "बंद करें ×",
  },
  es: {
    eyebrow: "NUESTRAS ARTES CREATIVAS · METRO HOUSE, MANINAGAR",
    title: "PORTAFOLIO",
    subtitle:
      "Una mirada a nuestro trabajo reciente y al espacio detrás de Metro: reels en movimiento, alta costura nupcial, grooming masculino e interiores reales de Metro House.",
    jumpReels: "01 REELS",
    jumpLooks: "02 LOOKS",
    jumpSalon: "03 DENTRO DEL SALÓN",
    jumpReviews: "04 RESEÑAS",
    reelsEyebrow: "01 / MIRA EL TRABAJO",
    reelsTitle: "Nuestros Últimos Looks",
    reelsSubtitle:
      "Reels verticales grabados directamente en nuestro estudio — pulsa cualquiera para reproducirlo en pantalla completa.",
    watchReel: "VER REEL ▶",
    openYoutube: "ABRIR EN YOUTUBE ↗",
    bookThisLook: "AGENDAR ESTE LOOK →",
    looksEyebrow: "02 / LOOKS QUE AMAMOS",
    looksTitle: "Cabello, Maquillaje y Belleza",
    looksSubtitle:
      "Maquillaje nupcial gujarati, cortes en capas, fades masculinos de precisión, faciales clínicos y nail art nupcial en Maninagar.",
    filterAll: "TODOS",
    filterBridal: "NOVIAS Y MAQUILLAJE",
    filterHair: "CABELLO Y CORTES",
    filterMen: "GROOMING HOMBRE",
    filterSkinNails: "PIEL Y UÑAS",
    inspectPhoto: "AMPLIAR +",
    salonEyebrow: "03 / ENTRA AL ESTUDIO",
    salonTitle: "Dentro del Salón",
    salonSubtitle:
      "Ocho fotografías reales de Metro House en Pushpkunj Road: estación verde esmeralda, iluminación en cobre, suite nupcial privada, barra de uñas y lounge de pedicura.",
    beforeAfterEyebrow: "COMPARATIVA REAL DE TEXTURA Y COLOR",
    beforeAfterTitle: "Brillo Keratina y Color Dimensional",
    reviewsEyebrow: "04 / ELEGIDOS POR NUESTROS CLIENTES",
    reviewsTitle: "Lo Que Dicen Nuestros Clientes",
    ctaEyebrow: "05 / TU SILLA TE ESPERA",
    ctaTitle: "Agenda Tu Cita Hoy",
    ctaSubtitle:
      "Visítanos, reserva tu horario en vivo o escríbenos por WhatsApp — nuestro equipo te ayudará a elegir el tratamiento ideal.",
    prevSlide: "Reel anterior",
    nextSlide: "Siguiente reel",
    closeModal: "CERRAR ×",
  },
};

function extractYouTubeId(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m?.[1]) return m[1];
  }
  return null;
}

function normalizeLookFilter(tag: string): string {
  const lower = tag.toLowerCase();
  if (lower.includes("bridal") || lower.includes("makeup")) return "bridal";
  if (lower.includes("men") || lower.includes("groom")) return "men";
  if (lower.includes("nail") || lower.includes("skin") || lower.includes("facial"))
    return "skin_nails";
  return "hair";
}

function attachSafariBackdropDismiss(
  dialog: HTMLDialogElement | null
): (() => void) | undefined {
  if (!dialog || typeof window === "undefined") return undefined;
  if ("closedBy" in HTMLDialogElement.prototype) return undefined;

  const isOutside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  let pressedOutside = false;
  const onDown = (e: PointerEvent) => {
    pressedOutside = isOutside(e);
  };
  const onUp = (e: PointerEvent) => {
    if (pressedOutside && isOutside(e)) {
      dialog.close();
    }
    pressedOutside = false;
  };

  dialog.addEventListener("pointerdown", onDown);
  dialog.addEventListener("pointerup", onUp);
  return () => {
    dialog.removeEventListener("pointerdown", onDown);
    dialog.removeEventListener("pointerup", onUp);
  };
}

export function PortfolioClient({
  gallery,
  reviews,
  settings,
}: {
  gallery: GalleryItem[];
  reviews: CuratedReview[];
  settings: SiteSettings;
}) {
  const { locale, t } = useI18n();
  const copy = PORTFOLIO_COPY[locale] || PORTFOLIO_COPY.en;

  const [lookFilter, setLookFilter] = useState<string>("all");
  const [activeReel, setActiveReel] = useState<GalleryItem | null>(null);
  const [lightboxList, setLightboxList] = useState<GalleryItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number>(-1);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [carouselStatus, setCarouselStatus] = useState<string>("");

  const videoDialogRef = useRef<HTMLDialogElement>(null);
  const photoDialogRef = useRef<HTMLDialogElement>(null);
  const carouselTrackRef = useRef<HTMLDivElement>(null);

  const videoTitleId = useId();
  const photoTitleId = useId();

  const videoReels = useMemo(
    () =>
      gallery.filter(
        (g) => g.itemType === "video" || g.category === "reels"
      ),
    [gallery]
  );

  const allLooks = useMemo(
    () =>
      gallery.filter(
        (g) => g.itemType === "photo" && g.category === "looks"
      ),
    [gallery]
  );

  const filteredLooks = useMemo(() => {
    if (lookFilter === "all") return allLooks;
    return allLooks.filter(
      (item) => normalizeLookFilter(item.serviceTag) === lookFilter
    );
  }, [allLooks, lookFilter]);

  const salonInteriors = useMemo(
    () =>
      gallery.filter(
        (g) =>
          g.itemType === "photo" &&
          (g.category === "salon" || g.category === "interior")
      ),
    [gallery]
  );

  const beforeAfterItems = useMemo(
    () =>
      gallery.filter(
        (g) => g.itemType === "before_after" && Boolean(g.beforeImageUrl)
      ),
    [gallery]
  );

  // Safari fallback for closedby="any" light dismiss on native <dialog>
  useEffect(() => {
    const cleanVideo = attachSafariBackdropDismiss(videoDialogRef.current);
    const cleanPhoto = attachSafariBackdropDismiss(photoDialogRef.current);
    return () => {
      cleanVideo?.();
      cleanPhoto?.();
    };
  }, []);

  // Open / close native <dialog> for YouTube Reels
  const openReelModal = useCallback((reel: GalleryItem) => {
    setActiveReel(reel);
    const dialog = videoDialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const closeReelModal = useCallback(() => {
    const dialog = videoDialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setActiveReel(null);
  }, []);

  // Open / close native <dialog> for Full-Res Photo Lightbox
  const openPhotoLightbox = useCallback(
    (items: GalleryItem[], index: number) => {
      setLightboxList(items);
      setLightboxIndex(index);
      const dialog = photoDialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
      }
    },
    []
  );

  const closePhotoLightbox = useCallback(() => {
    const dialog = photoDialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setLightboxIndex(-1);
  }, []);

  const activePhoto =
    lightboxIndex >= 0 && lightboxIndex < lightboxList.length
      ? lightboxList[lightboxIndex]
      : null;

  const stepPhoto = useCallback(
    (delta: number) => {
      if (lightboxList.length === 0) return;
      setLightboxIndex(
        (prev) => (prev + delta + lightboxList.length) % lightboxList.length
      );
    },
    [lightboxList.length]
  );

  // Carousel track scrolling & live marker sync (Modern Web Guidance)
  const scrollToReel = useCallback(
    (targetIdx: number) => {
      const track = carouselTrackRef.current;
      if (!track || videoReels.length === 0) return;
      const wrapped = (targetIdx + videoReels.length) % videoReels.length;
      const slides = track.querySelectorAll<HTMLElement>(
        '[data-carousel-slide="true"]'
      );
      const targetSlide = slides[wrapped];
      if (!targetSlide) return;
      const offset =
        targetSlide.offsetLeft -
        track.offsetLeft -
        (track.clientWidth - targetSlide.clientWidth) / 2;
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({
        left: Math.max(0, offset),
        behavior: prefersReduced ? "auto" : "smooth",
      });
      setActiveSlideIndex(wrapped);
      setCarouselStatus(`Slide ${wrapped + 1} of ${videoReels.length}: ${videoReels[wrapped]?.title || ""}`);
    },
    [videoReels]
  );

  useEffect(() => {
    const track = carouselTrackRef.current;
    if (!track || videoReels.length === 0) return;

    let rafId = 0;
    const syncNearest = () => {
      const slides = Array.from(
        track.querySelectorAll<HTMLElement>('[data-carousel-slide="true"]')
      );
      if (slides.length === 0) return;
      const center = track.scrollLeft + track.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      slides.forEach((slide, i) => {
        const slideCenter =
          slide.offsetLeft - track.offsetLeft + slide.clientWidth / 2;
        const dist = Math.abs(slideCenter - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      setActiveSlideIndex(bestIdx);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncNearest);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      track.removeEventListener("scroll", onScroll);
    };
  }, [videoReels.length]);

  const activeVideoId = extractYouTubeId(activeReel?.videoUrl);
  const whatsappUrl = buildWhatsAppDeepLink(
    settings.whatsappNumber,
    "Namaste Metro The Salon! I saw your Portfolio & Latest Looks and would like to book a session at Metro House, Maninagar."
  );

  const lookTabs = [
    { key: "all", label: `${copy.filterAll} (${allLooks.length})` },
    { key: "bridal", label: copy.filterBridal },
    { key: "hair", label: copy.filterHair },
    { key: "men", label: copy.filterMen },
    { key: "skin_nails", label: copy.filterSkinNails },
  ];

  return (
    <div className="bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* =====================================================================
          HERO — EDITORIAL PORTFOLIO MONOGRAPH
      ====================================================================== */}
      <section className="border-b border-[var(--rule-strong)]">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12 lg:py-14">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="swiss-mono text-[var(--text-muted)]">
                {copy.eyebrow}
              </span>
              <h1 className="swiss-display mt-3 text-5xl uppercase text-[var(--text-primary)] sm:text-7xl lg:text-8xl">
                {copy.title}
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {copy.subtitle}
              </p>

              {/* Quick Section Index Strip */}
              <nav
                aria-label="Portfolio sections"
                className="mt-7 flex flex-wrap gap-2 border-t border-[var(--rule)] pt-5"
              >
                <a
                  href="#latest-looks"
                  className="swiss-mono border border-[var(--rule-strong)] px-3.5 py-2 text-[var(--text-primary)] transition hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)]"
                >
                  {copy.jumpReels} ({videoReels.length})
                </a>
                <a
                  href="#hair-makeup-beauty"
                  className="swiss-mono border border-[var(--rule)] px-3.5 py-2 text-[var(--text-secondary)] transition hover:border-[var(--rule-strong)] hover:text-[var(--text-primary)]"
                >
                  {copy.jumpLooks} ({allLooks.length})
                </a>
                <a
                  href="#inside-the-salon"
                  className="swiss-mono border border-[var(--rule)] px-3.5 py-2 text-[var(--text-secondary)] transition hover:border-[var(--rule-strong)] hover:text-[var(--text-primary)]"
                >
                  {copy.jumpSalon} ({salonInteriors.length})
                </a>
                <a
                  href="#client-reviews"
                  className="swiss-mono border border-[var(--rule)] px-3.5 py-2 text-[var(--text-secondary)] transition hover:border-[var(--rule-strong)] hover:text-[var(--text-primary)]"
                >
                  {copy.jumpReviews} ({settings.googleReviewCount.toLocaleString("en-IN")}+)
                </a>
              </nav>
            </div>

            {/* Hero Feature Plate (Original Bridal Feature Image) */}
            <div className="lg:col-span-5">
              <div className="border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-2">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-subtle)]">
                  <Image
                    src="/portfolio/looks/01-bridal-lehenga.webp"
                    alt="Metro The Salon Portfolio — Gujarati Bridal Couture in Ahmedabad"
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    ARCHIVE · {videoReels.length} REELS ·{" "}
                    {allLooks.length + salonInteriors.length} PLATES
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
          01 / WATCH THE WORK — OUR LATEST LOOKS (4 OFFICIAL VIDEO REELS)
      ====================================================================== */}
      <section
        id="latest-looks"
        role="region"
        aria-roledescription="carousel"
        aria-label={copy.reelsTitle}
        className="border-b border-[var(--rule)] py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-[var(--rule)] pb-7 md:flex-row md:items-end">
            <div>
              <span className="swiss-mono text-[var(--text-muted)]">
                {copy.reelsEyebrow}
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {copy.reelsTitle}
              </h2>
              <p className="mt-3 max-w-xl text-sm text-[var(--text-secondary)]">
                {copy.reelsSubtitle}
              </p>
            </div>

            {/* Carousel Controls & Numbered Slide Markers */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollToReel(activeSlideIndex - 1)}
                  aria-label={copy.prevSlide}
                  className="swiss-mono inline-flex h-10 min-w-10 touch-manipulation items-center justify-center border border-[var(--rule-strong)] px-3 text-[var(--text-primary)] transition hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)]"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => scrollToReel(activeSlideIndex + 1)}
                  aria-label={copy.nextSlide}
                  className="swiss-mono inline-flex h-10 min-w-10 touch-manipulation items-center justify-center border border-[var(--rule-strong)] px-3 text-[var(--text-primary)] transition hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)]"
                >
                  →
                </button>
              </div>

              <nav
                aria-label="Choose a video reel"
                className="flex items-center gap-1.5"
              >
                {videoReels.map((reel, idx) => {
                  const isCurrent = idx === activeSlideIndex;
                  return (
                    <button
                      key={reel.id}
                      type="button"
                      onClick={() => scrollToReel(idx)}
                      aria-label={`Go to reel ${idx + 1}: ${reel.title}`}
                      aria-current={isCurrent ? "true" : undefined}
                      className={`swiss-mono inline-flex h-10 min-w-10 touch-manipulation items-center justify-center border px-2.5 transition ${
                        isCurrent
                          ? "border-[var(--rule-strong)] bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)] outline outline-1 outline-[var(--rule-strong)]"
                          : "border-[var(--rule)] text-[var(--text-muted)] hover:border-[var(--rule-strong)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {carouselStatus}
          </p>

          {/* Native Scroll-Snap Track (4 Reels — 4-up flush on desktop, snap-carousel on mobile/tablet) */}
          <div
            ref={carouselTrackRef}
            tabIndex={0}
            role="group"
            aria-label="Video reels"
            className="swiss-carousel-track mt-8 gap-5 pb-2"
          >
            {videoReels.map((reel, idx) => (
              <article
                key={reel.id}
                data-carousel-slide="true"
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${videoReels.length}`}
                className="group flex w-[82vw] shrink-0 snap-center flex-col border border-[var(--rule)] bg-[var(--bg-elevated)] transition hover:border-[var(--rule-strong)] sm:w-[46vw] lg:w-[calc((100%-3.75rem)/4)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--rule)] px-3.5 py-2.5">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    REEL 0{idx + 1} / 0{videoReels.length}
                  </span>
                  <span className="swiss-mono text-[var(--text-primary)]">
                    YOUTUBE SHORTS
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openReelModal(reel)}
                  aria-label={`${copy.watchReel} — ${reel.title}`}
                  className="relative aspect-[4/5] w-full overflow-hidden bg-[#0c0d0c] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rule-strong)]"
                >
                  <Image
                    src={reel.imageUrl}
                    alt={reel.title}
                    fill
                    sizes="(max-width: 640px) 82vw, (max-width: 1024px) 46vw, 25vw"
                    className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  {/* Architectural Play Trigger Bar (Zero Rounded Slop) */}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-white/25 bg-[#090a09]/85 px-3.5 py-3 text-[#faf9f6]">
                    <span className="truncate text-sm font-semibold uppercase tracking-tight">
                      {reel.title}
                    </span>
                    <span className="swiss-mono shrink-0 whitespace-nowrap bg-[var(--accent-botanical)] px-2.5 py-1 text-[#faf9f6] transition group-hover:bg-[var(--accent-botanical-hover)]">
                      {copy.watchReel}
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="swiss-mono text-[var(--text-muted)]">
                      {reel.serviceTag}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {reel.caption}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 / LOOKS WE LOVE — HAIR, MAKEUP & BEAUTY (8 OFFICIAL PHOTOS)
      ====================================================================== */}
      <section
        id="hair-makeup-beauty"
        className="border-b border-[var(--rule)] py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-[var(--rule)] pb-7 lg:flex-row lg:items-end">
            <div>
              <span className="swiss-mono text-[var(--text-muted)]">
                {copy.looksEyebrow}
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {copy.looksTitle}
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)]">
                {copy.looksSubtitle}
              </p>
            </div>

            {/* Swiss Hairline Filter Bar */}
            <div className="flex flex-wrap gap-1.5">
              {lookTabs.map((tab) => {
                const isActive = lookFilter === tab.key;
                const activeBg =
                  tab.key === "men"
                    ? "border-[var(--accent-oxblood)] bg-[var(--accent-oxblood)] text-[var(--accent-oxblood-ink)]"
                    : "border-[var(--rule-strong)] bg-[var(--accent-botanical)] text-[var(--accent-botanical-ink)]";
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setLookFilter(tab.key)}
                    className={`swiss-mono border px-3.5 py-2 transition ${
                      isActive
                        ? activeBg
                        : "border-[var(--rule)] text-[var(--text-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredLooks.map((item, idx) => (
              <article
                key={item.id}
                className="group flex flex-col border border-[var(--rule)] bg-[var(--bg-elevated)] transition hover:border-[var(--rule-strong)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--rule)] px-3 py-2">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="swiss-mono truncate text-[var(--text-muted)]">
                    {item.serviceTag}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openPhotoLightbox(filteredLooks, idx)}
                  aria-label={`${copy.inspectPhoto} ${item.title}`}
                  className="relative aspect-square w-full overflow-hidden bg-[var(--bg-subtle)] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rule-strong)]"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <span className="swiss-mono absolute bottom-2 right-2 border border-white/30 bg-[#090a09]/80 px-2 py-1 text-[#faf9f6] opacity-0 transition group-hover:opacity-100">
                    {copy.inspectPhoto}
                  </span>
                </button>
                <div className="p-4">
                  <h3 className="text-base font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.caption}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Interactive Before / After Transformation Lab */}
          {beforeAfterItems.length > 0 && (
            <div className="mt-14 border-t border-[var(--rule)] pt-12">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <span className="swiss-mono text-[var(--text-muted)]">
                    {copy.beforeAfterEyebrow}
                  </span>
                  <h3 className="swiss-heading mt-2 text-2xl uppercase text-[var(--text-primary)] sm:text-4xl">
                    {copy.beforeAfterTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {t.sections.transformationSubtitle}
                  </p>
                  <Link
                    href="/book?service=cysteine-keratin-botox-women"
                    className="btn-botanical swiss-mono mt-6 inline-flex px-6 py-3.5"
                  >
                    {copy.bookThisLook}
                  </Link>
                </div>
                <div className="lg:col-span-7">
                  {beforeAfterItems.map((item) => (
                    <BeforeAfterSlider
                      key={item.id}
                      beforeImage={item.beforeImageUrl!}
                      afterImage={item.imageUrl}
                      title={item.title}
                      serviceTag={item.serviceTag}
                      caption={item.caption}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          03 / STEP INSIDE — INSIDE THE SALON (8 REAL METRO HOUSE PHOTOS)
      ====================================================================== */}
      <section
        id="inside-the-salon"
        className="border-b border-[var(--rule)] bg-[var(--bg-subtle)] py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule-strong)] pb-7 md:flex-row md:items-end">
            <div>
              <span className="swiss-mono text-[var(--text-muted)]">
                {copy.salonEyebrow}
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-5xl">
                {copy.salonTitle}
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {copy.salonSubtitle}
            </p>
          </div>

          {/* 12-Column Flush Swiss Architectural Composition (8 Real Metro House Spaces — Zero Orphans) */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-12">
            {salonInteriors.map((item, idx) => {
              // Row 1: 6 + 6 | Row 2: 4 + 4 + 4 | Row 3: 6 + 3 + 3 (flush heights per row)
              const spanClass =
                idx === 0 || idx === 1
                  ? "lg:col-span-6"
                  : idx >= 2 && idx <= 4
                  ? "lg:col-span-4"
                  : idx === 5
                  ? "lg:col-span-6"
                  : "lg:col-span-3";
              const frameHeight =
                idx === 0 || idx === 1
                  ? "aspect-[16/10] lg:aspect-auto lg:h-[380px]"
                  : "aspect-[4/3] lg:aspect-auto lg:h-[290px]";
              return (
                <article
                  key={item.id}
                  className={`group flex flex-col border border-[var(--rule)] bg-[var(--bg-elevated)] transition hover:border-[var(--rule-strong)] ${spanClass}`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--rule)] px-3.5 py-2">
                    <span className="swiss-mono shrink-0 text-[var(--text-muted)]">
                      SPACE {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="swiss-mono truncate text-[var(--text-muted)]">
                      {item.serviceTag}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openPhotoLightbox(salonInteriors, idx)}
                    aria-label={`${copy.inspectPhoto} ${item.title}`}
                    className={`relative w-full overflow-hidden bg-[#0c0d0c] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rule-strong)] ${frameHeight}`}
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes={
                        idx === 0 || idx === 1 || idx === 5
                          ? "(max-width: 1024px) 100vw, 50vw"
                          : idx >= 2 && idx <= 4
                          ? "(max-width: 1024px) 50vw, 33vw"
                          : "(max-width: 1024px) 50vw, 25vw"
                      }
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <span className="swiss-mono absolute bottom-2.5 right-2.5 border border-white/30 bg-[#090a09]/80 px-2.5 py-1 text-[#faf9f6] opacity-0 transition group-hover:opacity-100">
                      {copy.inspectPhoto}
                    </span>
                  </button>
                  <div className="flex-1 p-4">
                    <h3 className="text-base font-semibold uppercase tracking-tight text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.caption}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          04 / LOVED BY OUR CLIENTS — WHAT OUR CLIENTS SAY (GOOGLE REVIEWS)
      ====================================================================== */}
      <section
        id="client-reviews"
        className="border-b border-[var(--rule)] py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="swiss-mono text-[var(--text-muted)]">
                {copy.reviewsEyebrow}
              </span>
              <h2 className="swiss-heading mt-2 text-3xl uppercase text-[var(--text-primary)] sm:text-4xl">
                {copy.reviewsTitle}
              </h2>
              <div className="mt-6 border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-6">
                <p className="swiss-display text-6xl tabular-nums text-[var(--text-primary)]">
                  {settings.googleRating.toFixed(1)}
                </p>
                <p
                  aria-label={`${settings.googleRating} out of 5 stars`}
                  className="mt-2 font-mono text-sm tracking-[0.2em] text-[var(--accent-copper)]"
                >
                  ★★★★★
                </p>
                <p className="swiss-mono mt-2 text-[var(--text-secondary)]">
                  {settings.googleReviewCount.toLocaleString("en-IN")} GOOGLE
                  REVIEWS · VERIFIED
                </p>
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-swiss-outline swiss-mono mt-5 inline-flex w-full items-center justify-center py-3"
                >
                  {t.sections.writeReview} ↗
                </a>
              </div>
            </div>

            <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule-strong)] lg:col-span-8">
              {reviews.slice(0, 6).map((review) => (
                <article key={review.id} className="py-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="swiss-mono text-[var(--text-primary)]">
                      {review.authorName}
                    </span>
                    <span className="font-mono text-xs tracking-widest text-[var(--accent-copper)]">
                      {"★".repeat(review.rating)}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <p className="swiss-mono mt-2 text-[var(--text-muted)]">
                    {review.serviceMentioned}
                    {review.stylistMentioned
                      ? ` · ARTIST: ${review.stylistMentioned}`
                      : ""}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          05 / YOUR CHAIR IS WAITING — BOOK YOUR APPOINTMENT TODAY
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

            <div className="relative aspect-[16/10] w-full overflow-hidden border-t border-white/20 lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[340px] lg:border-l lg:border-t-0">
              <Image
                src="/portfolio/salon/09-mirrors-banner.jpg"
                alt="Metro House arched gold mirrors and private styling suite in Maninagar"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          NATIVE <dialog> — YOUTUBE VIDEO REEL PLAYER (Modern Web Guidance)
      ====================================================================== */}
      <dialog
        ref={videoDialogRef}
        aria-labelledby={videoTitleId}
        onClose={() => setActiveReel(null)}
        className="portfolio-video-dialog"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        {activeReel && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/20 px-4 py-3">
              <div className="min-w-0">
                <p className="swiss-mono text-[#a6aba6]">
                  {activeReel.serviceTag}
                </p>
                <h1
                  id={videoTitleId}
                  className="truncate text-base font-semibold uppercase tracking-tight text-[#faf9f6]"
                >
                  {activeReel.title}
                </h1>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  autoFocus
                  onClick={closeReelModal}
                  aria-label={copy.closeModal}
                  className="swiss-mono shrink-0 border border-white/30 px-3 py-1.5 text-[#faf9f6] transition hover:bg-[#faf9f6] hover:text-[#090a09]"
                >
                  {copy.closeModal}
                </button>
              </form>
            </div>

            <div className="relative aspect-[9/16] w-full bg-black">
              {activeVideoId ? (
                <iframe
                  key={activeVideoId}
                  src={`https://www.youtube.com/embed/${encodeURIComponent(
                    activeVideoId
                  )}?autoplay=1&rel=0&playsinline=1`}
                  title={activeReel.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-center text-sm text-[#a6aba6]">
                  Video unavailable.
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/20 px-4 py-3">
              {activeVideoId && (
                <a
                  href={`https://www.youtube.com/shorts/${encodeURIComponent(
                    activeVideoId
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="swiss-mono text-[#b8bdb7] underline underline-offset-4 hover:text-white"
                >
                  {copy.openYoutube}
                </a>
              )}
              <Link
                href="/book"
                onClick={closeReelModal}
                className="btn-botanical swiss-mono px-4 py-2"
              >
                {copy.bookThisLook}
              </Link>
            </div>
          </div>
        )}
      </dialog>

      {/* =====================================================================
          NATIVE <dialog> — FULL-RES PHOTO LIGHTBOX (Modern Web Guidance)
      ====================================================================== */}
      <dialog
        ref={photoDialogRef}
        aria-labelledby={photoTitleId}
        onClose={() => setLightboxIndex(-1)}
        className="portfolio-media-dialog"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        {activePhoto && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/20 px-4 py-3">
              <div className="min-w-0">
                <p className="swiss-mono text-[#a6aba6]">
                  {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                  {String(lightboxList.length).padStart(2, "0")} ·{" "}
                  {activePhoto.serviceTag}
                </p>
                <h1
                  id={photoTitleId}
                  className="truncate text-base font-semibold uppercase tracking-tight text-[#faf9f6]"
                >
                  {activePhoto.title}
                </h1>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  autoFocus
                  onClick={closePhotoLightbox}
                  aria-label={copy.closeModal}
                  className="swiss-mono shrink-0 border border-white/30 px-3 py-1.5 text-[#faf9f6] transition hover:bg-[#faf9f6] hover:text-[#090a09]"
                >
                  {copy.closeModal}
                </button>
              </form>
            </div>

            <div className="relative h-[62dvh] w-full bg-[#090a09]">
              <Image
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                fill
                sizes="96vw"
                className="object-contain p-2 sm:p-4"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/20 px-4 py-3">
              <p className="max-w-xl text-xs leading-relaxed text-[#b8bdb7]">
                {activePhoto.caption}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepPhoto(-1)}
                  aria-label="Previous photo"
                  className="swiss-mono border border-white/30 px-3 py-2 text-[#faf9f6] transition hover:bg-[#faf9f6] hover:text-[#090a09]"
                >
                  ← PREV
                </button>
                <button
                  type="button"
                  onClick={() => stepPhoto(1)}
                  aria-label="Next photo"
                  className="swiss-mono border border-white/30 px-3 py-2 text-[#faf9f6] transition hover:bg-[#faf9f6] hover:text-[#090a09]"
                >
                  NEXT →
                </button>
                <Link
                  href="/book"
                  onClick={closePhotoLightbox}
                  className="btn-botanical swiss-mono px-4 py-2"
                >
                  {copy.bookThisLook}
                </Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
