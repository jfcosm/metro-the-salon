export type Locale = "en" | "gu" | "hi" | "es";

export const SUPPORTED_LOCALES: { code: Locale; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "EN" },
  { code: "gu", label: "Gujarati", nativeLabel: "ગુજરાતી" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "es", label: "Spanish", nativeLabel: "ES" },
];

export interface Dictionary {
  nav: {
    home: string;
    services: string;
    bridal: string;
    gallery: string;
    ourStory: string;
    contact: string;
    bookNow: string;
    admin: string;
    openNow: string;
    closedNow: string;
    sundayClosed: string;
    switchThemeToDark: string;
    switchThemeToLight: string;
    language: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaBook: string;
    ctaWhatsapp: string;
    ctaServices: string;
    statLegacy: string;
    statReviews: string;
    statBrands: string;
    statClients: string;
    verifiedGoogle: string;
  };
  sections: {
    curatedServicesEyebrow: string;
    curatedServicesTitle: string;
    curatedServicesSubtitle: string;
    viewFullMenu: string;
    bridalEyebrow: string;
    bridalTitle: string;
    bridalSubtitle: string;
    bridalCta: string;
    bridalTrialCta: string;
    transformationEyebrow: string;
    transformationTitle: string;
    transformationSubtitle: string;
    beforeLabel: string;
    afterLabel: string;
    dragToCompare: string;
    sanctuaryEyebrow: string;
    sanctuaryTitle: string;
    sanctuarySubtitle: string;
    artistsEyebrow: string;
    artistsTitle: string;
    artistsSubtitle: string;
    bookWithArtist: string;
    yearsExp: string;
    brandsEyebrow: string;
    brandsTitle: string;
    brandsSubtitle: string;
    reviewsEyebrow: string;
    reviewsTitle: string;
    reviewsSubtitle: string;
    writeReview: string;
    visitEyebrow: string;
    visitTitle: string;
    getDirections: string;
    callReception: string;
    whatsappDirect: string;
  };
  servicesPage: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    all: string;
    women: string;
    men: string;
    unisex: string;
    bridal: string;
    startsAt: string;
    mins: string;
    bookThis: string;
    askWhatsapp: string;
    printRateCard: string;
    noResults: string;
    brandsLabel: string;
  };
  booking: {
    pageEyebrow: string;
    pageTitle: string;
    pageSubtitle: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    selectServices: string;
    smartCombosTitle: string;
    smartCombosHint: string;
    addCombo: string;
    selectArtist: string;
    firstAvailable: string;
    firstAvailableDesc: string;
    selectDateTime: string;
    sundayClosedNotice: string;
    noSlotsNotice: string;
    loadingSlots: string;
    yourDetails: string;
    fullName: string;
    phoneLabel: string;
    emailOptional: string;
    notesOptional: string;
    notesPlaceholder: string;
    confirmBooking: string;
    confirming: string;
    summaryTitle: string;
    estimatedTotal: string;
    totalDuration: string;
    next: string;
    back: string;
    successTitle: string;
    successSubtitle: string;
    bookingCodeLabel: string;
    calendarSynced: string;
    whatsappNotified: string;
    openWhatsappConfirm: string;
    manageBookingLink: string;
    bookAnother: string;
  };
  bridalPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    estimatorTitle: string;
    estimatorSubtitle: string;
    packageType: string;
    bride: string;
    groom: string;
    family: string;
    festive: string;
    eventsLabel: string;
    makeupTierLabel: string;
    venueLabel: string;
    inSalon: string;
    onLocation: string;
    familyCount: string;
    requestTrial: string;
    eventDate: string;
    estimatedInvestment: string;
    submitEnquiry: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    sendViaWhatsapp: string;
  };
  contactPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    sendMessage: string;
    serviceInterest: string;
    preferredTime: string;
    messageLabel: string;
    submit: string;
    sentSuccess: string;
    photoConsultTitle: string;
    photoConsultDesc: string;
    photoConsultCta: string;
  };
  chat: {
    buttonLabel: string;
    title: string;
    subtitle: string;
    placeholder: string;
    welcome: string;
    quickPrompts: string[];
    bookAction: string;
    bridalAction: string;
    whatsappAction: string;
  };
  footer: {
    quickLinks: string;
    connectUs: string;
    hoursTitle: string;
    rights: string;
    craftedBy: string;
    stickyBook: string;
    stickyWhatsapp: string;
    stickyDirections: string;
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    nav: {
      home: "Home",
      services: "Services",
      bridal: "Bridal Studio",
      gallery: "Gallery",
      ourStory: "Our Story",
      contact: "Contact",
      bookNow: "Book Now",
      admin: "Admin",
      openNow: "Open Today · 9 AM – 8 PM IST",
      closedNow: "Closed Now · Opens 9 AM",
      sundayClosed: "Closed Sunday · Opens Mon 9 AM",
      switchThemeToDark: "Switch to dark mode",
      switchThemeToLight: "Switch to light mode",
      language: "Language",
    },
    hero: {
      eyebrow: "Heritage Craft · Maninagar, Ahmedabad · Since 1960",
      title: "Where Classic Artistry Meets Modern Luxury",
      subtitle:
        "Six decades of bespoke hair, skin, nails, and Gujarati bridal couture in the heart of Maninagar. Precision craft, global luxury formulations, and serene private suites.",
      ctaBook: "Book Appointment",
      ctaWhatsapp: "WhatsApp Us",
      ctaServices: "Explore Menu",
      statLegacy: "Years of Legacy",
      statReviews: "Google Reviews",
      statBrands: "Luxury Brands",
      statClients: "Happy Clients",
      verifiedGoogle: "Verified on Google",
    },
    sections: {
      curatedServicesEyebrow: "Signature Craft",
      curatedServicesTitle: "Services Crafted Around You",
      curatedServicesSubtitle:
        "Transparent pricing in ₹, unhurried consultations, and authentic international formulations across hair, skin, nails, and bridal artistry.",
      viewFullMenu: "View Complete Menu & Prices",
      bridalEyebrow: "Private Crimson Suite · Ahmedabad",
      bridalTitle: "Bridal, Groom & Festive Couture",
      bridalSubtitle:
        "From morning Gujarati pheras to Sangeet, Reception, and Navratri — experience skin-first HD & Airbrush artistry inside our private velvet Bridal Suite.",
      bridalCta: "Estimate Your Bridal Package",
      bridalTrialCta: "Book Bridal Trial",
      transformationEyebrow: "Real Craft · Zero Filters",
      transformationTitle: "Signature Transformations",
      transformationSubtitle:
        "Slide across to inspect real texture, shine, and dimensional colour crafted for Indian hair density and Ahmedabad's climate.",
      beforeLabel: "Before",
      afterLabel: "After",
      dragToCompare: "Drag slider to compare",
      sanctuaryEyebrow: "Inside Metro House",
      sanctuaryTitle: "A Sanctuary Designed for Quiet Luxury",
      sanctuarySubtitle:
        "Emerald-green fluted walls, brushed copper mirrors, private bridal and wax suites, and an acoustic hair spa lounge in Pushpkunj, Maninagar.",
      artistsEyebrow: "Meet Our Artists",
      artistsTitle: "Masters Who Listen First",
      artistsSubtitle:
        "Choose your preferred senior stylist, colourist, bridal artist, or nail specialist directly when reserving your session.",
      bookWithArtist: "Book with",
      yearsExp: "yrs exp",
      brandsEyebrow: "Editorial Partners",
      brandsTitle: "16 Global Luxury Brands We Trust",
      brandsSubtitle:
        "Every ritual at Metro uses authentic, sealed salon-grade formulations — never diluted, never compromised.",
      reviewsEyebrow: "Trusted Since 1960",
      reviewsTitle: "Loved by Generations in Ahmedabad",
      reviewsSubtitle:
        "Curated written stories from our 1,023+ verified Google reviews.",
      writeReview: "Write a Google Review",
      visitEyebrow: "Visit Metro House",
      visitTitle: "Find Us in Maninagar, Ahmedabad",
      getDirections: "Get Directions",
      callReception: "Call Reception",
      whatsappDirect: "Chat on WhatsApp",
    },
    servicesPage: {
      title: "Service Menu & Transparent Rates",
      subtitle:
        "Filter by specialty or audience, check estimated duration and starting investment in ₹, and reserve in seconds.",
      searchPlaceholder: "Search haircuts, balayage, keratin, facial, bridal...",
      all: "All",
      women: "Women",
      men: "Men",
      unisex: "Unisex",
      bridal: "Bridal",
      startsAt: "Starts at",
      mins: "min",
      bookThis: "Book This Service",
      askWhatsapp: "WhatsApp Consult",
      printRateCard: "Print / Save Rate Card",
      noResults: "No services match your filter. Try another term or ask our AI Concierge.",
      brandsLabel: "Formulations",
    },
    booking: {
      pageEyebrow: "Smart Appointment Engine · IST",
      pageTitle: "Reserve Your Session",
      pageSubtitle:
        "Real-time availability synced with Metro's studio calendar, smart ritual pairings, and instant WhatsApp confirmation.",
      step1: "1. Services",
      step2: "2. Artist",
      step3: "3. Date & Time",
      step4: "4. Confirm",
      selectServices: "Choose One or More Services",
      smartCombosTitle: "Recommended Pairing",
      smartCombosHint: "Clients booking this service often pair it with:",
      addCombo: "Add to Session",
      selectArtist: "Choose Your Specialist",
      firstAvailable: "First Available Senior Artist",
      firstAvailableDesc: "Fastest availability — matched automatically to your selected services.",
      selectDateTime: "Select Date & Time (IST)",
      sundayClosedNotice: "Metro The Salon is closed on Sundays. Please choose Monday – Saturday.",
      noSlotsNotice: "No open slots remaining for this date. Try the next day or message us on WhatsApp.",
      loadingSlots: "Checking live studio & Google Calendar availability...",
      yourDetails: "Guest Details",
      fullName: "Full Name",
      phoneLabel: "WhatsApp / Mobile Number",
      emailOptional: "Email (Optional)",
      notesOptional: "Hair/Skin Notes or Reference (Optional)",
      notesPlaceholder: "e.g., Shoulder-length hair, first time colouring, bridal trial...",
      confirmBooking: "Confirm Appointment",
      confirming: "Locking your slot...",
      summaryTitle: "Session Summary",
      estimatedTotal: "Estimated Investment",
      totalDuration: "Estimated Duration",
      next: "Continue",
      back: "Back",
      successTitle: "Your Session is Confirmed",
      successSubtitle: "We look forward to welcoming you at Metro House, Maninagar.",
      bookingCodeLabel: "Booking Reference",
      calendarSynced: "Synced with Metro Calendar",
      whatsappNotified: "WhatsApp Confirmation Ready",
      openWhatsappConfirm: "Send Confirmation on WhatsApp",
      manageBookingLink: "Reschedule or Cancel Anytime",
      bookAnother: "Book Another Session",
    },
    bridalPage: {
      eyebrow: "Metro Bridal & Festive Studio",
      title: "Timeless Gujarati Bridal & Groom Artistry",
      subtitle:
        "Private velvet Bridal Suite, bespoke skin preparation, HD & Airbrush couture makeup, and seamless coordination for families across Ahmedabad.",
      estimatorTitle: "Interactive Bridal Package Estimator",
      estimatorSubtitle:
        "Configure your events and styling preferences for an instant ₹ estimate, then reserve your Bridal Trial or send directly to our senior bridal coordinator.",
      packageType: "Celebration Type",
      bride: "Bridal Couture",
      groom: "Groom Royal Styling",
      family: "Bridal + Family",
      festive: "Navratri / Festive Glam",
      eventsLabel: "Events to Cover",
      makeupTierLabel: "Artistry Tier",
      venueLabel: "Preferred Location",
      inSalon: "In-Salon Private Bridal Suite",
      onLocation: "On-Location (Ahmedabad)",
      familyCount: "Additional Family Members",
      requestTrial: "Include Pre-Wedding Bridal Makeup Trial",
      eventDate: "Primary Event Date",
      estimatedInvestment: "Estimated Investment Range",
      submitEnquiry: "Request Bridal Consultation & Lock Date",
      submitting: "Submitting enquiry...",
      successTitle: "Bridal Enquiry Received",
      successBody:
        "Our bridal coordinator will reach out within 2 hours to confirm your trial slot and custom package.",
      sendViaWhatsapp: "Continue on WhatsApp with Summary",
    },
    contactPage: {
      eyebrow: "Maninagar · Kankaria · Ahmedabad",
      title: "Connect With Metro The Salon",
      subtitle:
        "Visit Metro House, call reception directly, send a hair photo for a WhatsApp pre-consultation, or leave us a note.",
      sendMessage: "Send Us a Message",
      serviceInterest: "Service of Interest",
      preferredTime: "Preferred Day / Time (Optional)",
      messageLabel: "How can we help?",
      submit: "Send Message",
      sentSuccess: "Thank you! Your message has been received by Metro reception.",
      photoConsultTitle: "Want a Quick Hair or Bridal Pre-Diagnosis?",
      photoConsultDesc:
        "Share a reference look or a photo of your current hair directly on WhatsApp — our senior stylists will recommend the ideal treatment and ballpark ₹ quote.",
      photoConsultCta: "Send Photo on WhatsApp",
    },
    chat: {
      buttonLabel: "Beauty Concierge",
      title: "Metro AI Beauty Concierge",
      subtitle: "English · ગુજરાતી · हिन्दी · Español · 24/7",
      placeholder: "Ask about prices, keratin, bridal, timings...",
      welcome:
        "Namaste! I'm Metro's AI Beauty Concierge. Ask me about haircuts, colour, keratin, facials, bridal packages, or timings in English, Gujarati, Hindi, or Spanish.",
      quickPrompts: [
        "Haircut & Hair Spa price?",
        "Bridal makeup package details",
        "Best treatment for frizzy hair in Ahmedabad?",
        "Are you open on Sunday?",
      ],
      bookAction: "Book Appointment",
      bridalAction: "Bridal Estimator",
      whatsappAction: "Chat on WhatsApp",
    },
    footer: {
      quickLinks: "Explore",
      connectUs: "Connect",
      hoursTitle: "Salon Hours",
      rights: "All rights reserved.",
      craftedBy: "Crafted with precision by",
      stickyBook: "Book",
      stickyWhatsapp: "WhatsApp",
      stickyDirections: "Map",
    },
  },

  gu: {
    nav: {
      home: "હોમ",
      services: "સેવાઓ",
      bridal: "બ્રાઇડલ સ્ટુડિયો",
      gallery: "ગેલેરી",
      ourStory: "અમારી વાર્તા",
      contact: "સંપર્ક",
      bookNow: "એપોઇન્ટમેન્ટ બુક કરો",
      admin: "એડમિન",
      openNow: "આજે ખુલ્લું છે · સવારે 9 – રાત્રે 8 IST",
      closedNow: "હાલ બંધ છે · સવારે 9 વાગ્યે ખુલશે",
      sundayClosed: "રવિવારે બંધ · સોમવારે સવારે 9 વાગ્યે ખુલશે",
      switchThemeToDark: "ડાર્ક મોડ ચાલુ કરો",
      switchThemeToLight: "લાઇટ મોડ ચાલુ કરો",
      language: "ભાષા",
    },
    hero: {
      eyebrow: "હેરિટેજ કલા · મણિનગર, અમદાવાદ · 1960 થી",
      title: "જ્યાં ક્લાસિક કલા આધુનિક લક્ઝરીને મળે છે",
      subtitle:
        "મણિનગરના હૃદયમાં 60+ વર્ષનો વારસો — બેસ્પોક હેર, સ્કિન, નેઇલ્સ અને ગુજરાતી બ્રાઇડલ મેકઅપ. વિશ્વસ્તરીય પ્રોડક્ટ્સ અને ખાનગી લક્ઝરી સ્યુટ્સ.",
      ctaBook: "એપોઇન્ટમેન્ટ બુક કરો",
      ctaWhatsapp: "WhatsApp પર વાત કરો",
      ctaServices: "સેવા મેનુ જુઓ",
      statLegacy: "વર્ષોનો વારસો",
      statReviews: "Google રિવ્યુઝ",
      statBrands: "લક્ઝરી બ્રાન્ડ્સ",
      statClients: "ખુશ ગ્રાહકો",
      verifiedGoogle: "Google પર વેરિફાઇડ",
    },
    sections: {
      curatedServicesEyebrow: "સિગ્નેચર સેવાઓ",
      curatedServicesTitle: "તમારા માટે ખાસ બનાવેલી સેવાઓ",
      curatedServicesSubtitle:
        "₹ માં પારદર્શક દર, નિષ્ણાત કન્સલ્ટેશન અને હેર, સ્કિન, નેઇલ્સ તથા બ્રાઇડલ માટે ઓરિજિનલ આંતરરાષ્ટ્રીય બ્રાન્ડ્સ.",
      viewFullMenu: "સંપૂર્ણ મેનુ અને ભાવ જુઓ",
      bridalEyebrow: "પ્રાઇવેટ બ્રાઇડલ સ્યુટ · અમદાવાદ",
      bridalTitle: "બ્રાઇડલ, ગ્રૂમ અને ફેસ્ટિવ કોચર",
      bridalSubtitle:
        "ગુજરાતી લગ્નના ફેરા, સંગીત, રિસેપ્શન અને નવરાત્રિ માટે અમારા ખાનગી વેલ્વેટ બ્રાઇડલ સ્યુટમાં નેચરલ HD અને એરબ્રશ મેકઅપ.",
      bridalCta: "બ્રાઇડલ પેકેજ અંદાજ મેળવો",
      bridalTrialCta: "બ્રાઇડલ ટ્રાયલ બુક કરો",
      transformationEyebrow: "વાસ્તવિક પરિણામ",
      transformationTitle: "સિગ્નેચર ટ્રાન્સફોર્મેશન",
      transformationSubtitle:
        "અમદાવાદના વાતાવરણ અને ભારતીય વાળ માટે બનાવેલ કેરાટિન શાઇન અને કલરનું પરિણામ સ્લાઇડ કરીને જુઓ.",
      beforeLabel: "પહેલાં",
      afterLabel: "પછી",
      dragToCompare: "સરખાવવા માટે સ્લાઇડ કરો",
      sanctuaryEyebrow: "મેટ્રો હાઉસની અંદર",
      sanctuaryTitle: "શાંત લક્ઝરી માટે ડિઝાઇન કરેલ સલૂન",
      sanctuarySubtitle:
        "એમરાલ્ડ ગ્રીન ઇન્ટિરિયર, કોપર મિરર્સ, પ્રાઇવેટ બ્રાઇડલ અને વેક્સ સ્યુટ તથા રિલેક્સિંગ હેર સ્પા લાઉન્જ — પુષ્પકુંજ, મણિનગર.",
      artistsEyebrow: "અમારા નિષ્ણાતો",
      artistsTitle: "પહેલા સાંભળતા માસ્ટર આર્ટિસ્ટ્સ",
      artistsSubtitle:
        "એપોઇન્ટમેન્ટ બુક કરતી વખતે તમારા પસંદગીના સિનિયર સ્ટાઇલિસ્ટ, કલરિસ્ટ કે બ્રાઇડલ એક્સપર્ટને સીધા પસંદ કરો.",
      bookWithArtist: "સાથે બુક કરો:",
      yearsExp: "વર્ષ અનુભવ",
      brandsEyebrow: "વિશ્વસ્તરીય ભાગીદારો",
      brandsTitle: "અમારી 16 ગ્લોબલ લક્ઝરી બ્રાન્ડ્સ",
      brandsSubtitle:
        "મેટ્રોની દરેક ટ્રીટમેન્ટમાં 100% અસલી અને સીલબંધ સલૂન-ગ્રેડ ફોર્મ્યુલેશનનો ઉપયોગ થાય છે.",
      reviewsEyebrow: "1960 થી વિશ્વાસ",
      reviewsTitle: "અમદાવાદની પેઢીઓનો પ્રેમ",
      reviewsSubtitle: "અમારા 1,023+ વેરિફાઇડ Google રિવ્યુઝમાંથી પસંદ કરેલા અનુભવો.",
      writeReview: "Google રિવ્યુ લખો",
      visitEyebrow: "મેટ્રો હાઉસની મુલાકાત લો",
      visitTitle: "મણિનગર, અમદાવાદમાં અમને મળો",
      getDirections: "રસ્તો જુઓ (Maps)",
      callReception: "રિસેપ્શનને કૉલ કરો",
      whatsappDirect: "WhatsApp ચેટ",
    },
    servicesPage: {
      title: "સેવા મેનુ અને પારદર્શક ભાવ",
      subtitle: "કેટેગરી મુજબ ફિલ્ટર કરો, ₹ માં શરૂઆતના ભાવ અને સમય જુઓ અને તરત જ બુક કરો.",
      searchPlaceholder: "હેરકટ, બાલાયાજ, કેરાટિન, ફેશિયલ, બ્રાઇડલ શોધો...",
      all: "બધું",
      women: "મહિલાઓ",
      men: "પુરુષો",
      unisex: "યુનિસેક્સ",
      bridal: "બ્રાઇડલ",
      startsAt: "શરૂઆત",
      mins: "મિનિટ",
      bookThis: "આ સેવા બુક કરો",
      askWhatsapp: "WhatsApp પૂછપરછ",
      printRateCard: "રેટ કાર્ડ પ્રિન્ટ / સેવ કરો",
      noResults: "કોઈ સેવા મળી નથી. અન્ય શબ્દ અજમાવો અથવા અમારા AI કોન્સીયર્જને પૂછો.",
      brandsLabel: "બ્રાન્ડ્સ",
    },
    booking: {
      pageEyebrow: "સ્માર્ટ એપોઇન્ટમેન્ટ એન્જિન · IST",
      pageTitle: "તમારું સેશન બુક કરો",
      pageSubtitle: "મેટ્રોના લાઇવ કેલેન્ડર સાથે સિંક, સ્માર્ટ કોમ્બો સૂચન અને તરત WhatsApp કન્ફર્મેશન.",
      step1: "1. સેવાઓ",
      step2: "2. સ્ટાઇલિસ્ટ",
      step3: "3. તારીખ અને સમય",
      step4: "4. કન્ફર્મ",
      selectServices: "એક અથવા વધુ સેવાઓ પસંદ કરો",
      smartCombosTitle: "ભલામણ કરેલ કોમ્બો",
      smartCombosHint: "આ સેવા સાથે ગ્રાહકો મોટાભાગે આ ઉમેરે છે:",
      addCombo: "સેશનમાં ઉમેરો",
      selectArtist: "તમારા નિષ્ણાત પસંદ કરો",
      firstAvailable: "પ્રથમ ઉપલબ્ધ સિનિયર આર્ટિસ્ટ",
      firstAvailableDesc: "સૌથી ઝડપી ઉપલબ્ધતા — તમારી સેવા મુજબ યોગ્ય નિષ્ણાત.",
      selectDateTime: "તારીખ અને સમય પસંદ કરો (IST)",
      sundayClosedNotice: "મેટ્રો ધ સલૂન રવિવારે બંધ રહે છે. કૃપા કરીને સોમવાર થી શનિવાર પસંદ કરો.",
      noSlotsNotice: "આ તારીખ માટે સ્લોટ ઉપલબ્ધ નથી. બીજી તારીખ પસંદ કરો અથવા WhatsApp કરો.",
      loadingSlots: "લાઇવ ઉપલબ્ધતા અને Google Calendar તપાસી રહ્યા છીએ...",
      yourDetails: "તમારી વિગતો",
      fullName: "પૂરું નામ",
      phoneLabel: "WhatsApp / મોબાઇલ નંબર",
      emailOptional: "ઇમેઇલ (વૈકલ્પિક)",
      notesOptional: "ખાસ નોંધ અથવા રેફરન્સ (વૈકલ્પિક)",
      notesPlaceholder: "જેમ કે, વાળની લંબાઈ, પ્રથમ વખત કલર, બ્રાઇડલ ટ્રાયલ...",
      confirmBooking: "એપોઇન્ટમેન્ટ કન્ફર્મ કરો",
      confirming: "તમારો સ્લોટ બુક થઈ રહ્યો છે...",
      summaryTitle: "સેશન સારાંશ",
      estimatedTotal: "અંદાજિત રકમ",
      totalDuration: "અંદાજિત સમય",
      next: "આગળ વધો",
      back: "પાછળ",
      successTitle: "તમારી એપોઇન્ટમેન્ટ કન્ફર્મ થઈ ગઈ છે",
      successSubtitle: "મેટ્રો હાઉસ, મણિનગરમાં તમારું સ્વાગત કરવા આતુર છીએ.",
      bookingCodeLabel: "બુકિંગ કોડ",
      calendarSynced: "મેટ્રો કેલેન્ડર સાથે સિંક થયું",
      whatsappNotified: "WhatsApp કન્ફર્મેશન તૈયાર",
      openWhatsappConfirm: "WhatsApp પર કન્ફર્મેશન મોકલો",
      manageBookingLink: "સમય બદલો અથવા રદ કરો",
      bookAnother: "બીજું સેશન બુક કરો",
    },
    bridalPage: {
      eyebrow: "મેટ્રો બ્રાઇડલ અને ફેસ્ટિવ સ્ટુડિયો",
      title: "શાહી ગુજરાતી બ્રાઇડલ અને ગ્રૂમ આર્ટિસ્ટ્રી",
      subtitle: "ખાનગી વેલ્વેટ બ્રાઇડલ સ્યુટ, પ્રી-બ્રાઇડલ સ્કિન કેર અને HD / એરબ્રશ મેકઅપ.",
      estimatorTitle: "ઇન્ટરેક્ટિવ બ્રાઇડલ પેકેજ એસ્ટિમેટર",
      estimatorSubtitle: "તમારા પ્રસંગો પસંદ કરો, તરત ₹ અંદાજ જુઓ અને બ્રાઇડલ ટ્રાયલ બુક કરો.",
      packageType: "પ્રસંગનો પ્રકાર",
      bride: "બ્રાઇડલ કોચર",
      groom: "ગ્રૂમ રોયલ સ્ટાઇલિંગ",
      family: "બ્રાઇડલ + પરિવાર",
      festive: "નવરાત્રિ / ફેસ્ટિવ ગ્લેમ",
      eventsLabel: "પ્રસંગો પસંદ કરો",
      makeupTierLabel: "મેકઅપ સ્તર",
      venueLabel: "સ્થળ પસંદગી",
      inSalon: "સલૂનના પ્રાઇવેટ બ્રાઇડલ સ્યુટમાં",
      onLocation: "તમારા સ્થળે (અમદાવાદ)",
      familyCount: "પરિવારના અન્ય સભ્યો",
      requestTrial: "પ્રી-વેડિંગ બ્રાઇડલ ટ્રાયલ સામેલ કરો",
      eventDate: "મુખ્ય પ્રસંગની તારીખ",
      estimatedInvestment: "અંદાજિત પેકેજ રેન્જ",
      submitEnquiry: "બ્રાઇડલ કન્સલ્ટેશન મોકલો",
      submitting: "મોકલી રહ્યા છીએ...",
      successTitle: "બ્રાઇડલ પૂછપરછ મળી ગઈ છે",
      successBody: "અમારા બ્રાઇડલ કોઓર્ડિનેટર 2 કલાકમાં તમારો સંપર્ક કરશે.",
      sendViaWhatsapp: "સારાંશ સાથે WhatsApp પર ચાલુ રાખો",
    },
    contactPage: {
      eyebrow: "મણિનગર · કાંકરિયા · અમદાવાદ",
      title: "મેટ્રો ધ સલૂન સાથે જોડાઓ",
      subtitle: "મેટ્રો હાઉસની મુલાકાત લો, રિસેપ્શનને કૉલ કરો અથવા WhatsApp પર ફોટો મોકલી સલાહ લો.",
      sendMessage: "અમને સંદેશ મોકલો",
      serviceInterest: "રસ ધરાવતી સેવા",
      preferredTime: "પસંદગીનો દિવસ / સમય (વૈકલ્પિક)",
      messageLabel: "અમે તમને કેવી રીતે મદદ કરી શકીએ?",
      submit: "સંદેશ મોકલો",
      sentSuccess: "આભાર! તમારો સંદેશ મેટ્રો રિસેપ્શનને મળી ગયો છે.",
      photoConsultTitle: "WhatsApp પર ઝડપી હેર કે બ્રાઇડલ સલાહ જોઈએ છે?",
      photoConsultDesc: "તમારા વાળનો કે રેફરન્સ લુકનો ફોટો WhatsApp પર મોકલો — અમારા સિનિયર સ્ટાઇલિસ્ટ યોગ્ય ટ્રીટમેન્ટ અને ₹ અંદાજ જણાવશે.",
      photoConsultCta: "WhatsApp પર ફોટો મોકલો",
    },
    chat: {
      buttonLabel: "બ્યુટી કોન્સીયર્જ",
      title: "મેટ્રો AI બ્યુટી કોન્સીયર્જ",
      subtitle: "ગુજરાતી · English · हिन्दी · Español · 24/7",
      placeholder: "ભાવ, કેરાટિન, બ્રાઇડલ કે સમય વિશે પૂછો...",
      welcome:
        "નમસ્તે! હું મેટ્રોનો AI બ્યુટી કોન્સીયર્જ છું. હેરકટ, કલર, કેરાટિન, ફેશિયલ, બ્રાઇડલ પેકેજ કે સમય વિશે ગુજરાતી, અંગ્રેજી, હિન્દી કે સ્પેનિશમાં કંઈ પણ પૂછો.",
      quickPrompts: [
        "હેરકટ અને હેર સ્પાનો ભાવ શું છે?",
        "બ્રાઇડલ મેકઅપ પેકેજની વિગતો",
        "ફ્રીઝી વાળ માટે શ્રેષ્ઠ ટ્રીટમેન્ટ?",
        "શું રવિવારે સલૂન ખુલ્લું છે?",
      ],
      bookAction: "એપોઇન્ટમેન્ટ બુક કરો",
      bridalAction: "બ્રાઇડલ એસ્ટિમેટર",
      whatsappAction: "WhatsApp ચેટ",
    },
    footer: {
      quickLinks: "લિંક્સ",
      connectUs: "સંપર્ક",
      hoursTitle: "સલૂનનો સમય",
      rights: "સર્વ હક અબાધિત.",
      craftedBy: "વેબસાઇટ નિર્માણ:",
      stickyBook: "બુક કરો",
      stickyWhatsapp: "WhatsApp",
      stickyDirections: "મેપ",
    },
  },

  hi: {
    nav: {
      home: "होम",
      services: "सेवाएं",
      bridal: "ब्राइडल स्टूडियो",
      gallery: "गैलरी",
      ourStory: "हमारी कहानी",
      contact: "संपर्क",
      bookNow: "अपॉइंटमेंट बुक करें",
      admin: "एडमिन",
      openNow: "आज खुला है · सुबह 9 – रात 8 IST",
      closedNow: "अभी बंद है · सुबह 9 बजे खुलेगा",
      sundayClosed: "रविवार को बंद · सोमवार सुबह 9 बजे खुलेगा",
      switchThemeToDark: "डार्क मोड चालू करें",
      switchThemeToLight: "लाइट मोड चालू करें",
      language: "भाषा",
    },
    hero: {
      eyebrow: "विरासत कला · मणिनगर, अहमदाबाद · 1960 से",
      title: "जहाँ क्लासिक कला आधुनिक लक्ज़री से मिलती है",
      subtitle:
        "मणिनगर के केंद्र में 60+ वर्षों की विरासत — बेस्पोक हेयर, स्किन, नेल्स और गुजराती ब्राइडल मेकअप। विश्वस्तरीय ब्रांड्स और प्राइवेट लक्ज़री सुइट्स।",
      ctaBook: "अपॉइंटमेंट बुक करें",
      ctaWhatsapp: "WhatsApp पर बात करें",
      ctaServices: "सर्विस मेन्यू देखें",
      statLegacy: "वर्षों की विरासत",
      statReviews: "Google रिव्यूज़",
      statBrands: "लक्ज़री ब्रांड्स",
      statClients: "संतुष्ट ग्राहक",
      verifiedGoogle: "Google पर वेरिफाइड",
    },
    sections: {
      curatedServicesEyebrow: "सिग्नेचर क्राफ्ट",
      curatedServicesTitle: "आपके लिए तैयार विशेष सेवाएं",
      curatedServicesSubtitle:
        "₹ में पारदर्शी कीमतें, विशेषज्ञ परामर्श और हेयर, स्किन, नेल्स व ब्राइडल के लिए प्रामाणिक अंतरराष्ट्रीय उत्पाद।",
      viewFullMenu: "पूरा मेन्यू और रेट देखें",
      bridalEyebrow: "प्राइवेट ब्राइडल सुइट · अहमदाबाद",
      bridalTitle: "ब्राइडल, ग्रूम और फेस्टिव कोचर",
      bridalSubtitle:
        "गुजराती शादी, संगीत, रिसेप्शन और नवरात्रि के लिए हमारे प्राइवेट वेलवेट ब्राइडल सुइट में नेचुरल HD और एयरब्रश मेकअप।",
      bridalCta: "ब्राइडल पैकेज अनुमान जानें",
      bridalTrialCta: "ब्राइडल ट्रायल बुक करें",
      transformationEyebrow: "असली परिणाम",
      transformationTitle: "सिग्नेचर ट्रांसफॉर्मेशन",
      transformationSubtitle:
        "भारतीय बालों और अहमदाबाद के मौसम के लिए तैयार केराटिन शाइन व कलर का फर्क स्लाइड करके देखें।",
      beforeLabel: "पहले",
      afterLabel: "बाद में",
      dragToCompare: "तुलना के लिए स्लाइड करें",
      sanctuaryEyebrow: "मेट्रो हाउस के अंदर",
      sanctuaryTitle: "शांत लक्ज़री के लिए बना सैलून",
      sanctuarySubtitle:
        "एमराल्ड ग्रीन इंटीरियर, कॉपर मिरर, प्राइवेट ब्राइडल व वैक्स सुइट और सुकून भरा हेयर स्पा लाउंज — पुष्पकुंज, मणिनगर।",
      artistsEyebrow: "हमारे विशेषज्ञ",
      artistsTitle: "वे कलाकार जो पहले सुनते हैं",
      artistsSubtitle:
        "बुकिंग के समय अपने पसंदीदा सीनियर स्टाइलिस्ट, कलरिस्ट, ब्राइडल आर्टिस्ट या नेल विशेषज्ञ को सीधे चुनें।",
      bookWithArtist: "के साथ बुक करें:",
      yearsExp: "वर्ष अनुभव",
      brandsEyebrow: "ग्लोबल पार्टनर्स",
      brandsTitle: "16 ग्लोबल लक्ज़री ब्रांड्स जिन पर हमें भरोसा है",
      brandsSubtitle:
        "मेट्रो की हर सर्विस में केवल असली और सीलबंद सैलून-ग्रेड उत्पादों का उपयोग होता है।",
      reviewsEyebrow: "1960 से विश्वास",
      reviewsTitle: "अहमदाबाद की पीढ़ियों का भरोसा",
      reviewsSubtitle: "हमारे 1,023+ वेरिफाइड Google रिव्यूज़ से चुनी गई वास्तविक कहानियाँ।",
      writeReview: "Google रिव्यू लिखें",
      visitEyebrow: "मेट्रो हाउस आएं",
      visitTitle: "मणिनगर, अहमदाबाद में हमसे मिलें",
      getDirections: "दिशा देखें (Maps)",
      callReception: "रिसेप्शन पर कॉल करें",
      whatsappDirect: "WhatsApp चैट",
    },
    servicesPage: {
      title: "सर्विस मेन्यू और पारदर्शी रेट्स",
      subtitle: "कैटेगरी चुनें, ₹ में शुरुआती कीमत व समय देखें और तुरंत स्लॉट बुक करें।",
      searchPlaceholder: "हेयरकट, बालायाज, केराटिन, फेशियल, ब्राइडल खोजें...",
      all: "सभी",
      women: "महिलाएं",
      men: "पुरुष",
      unisex: "यूनिसेक्स",
      bridal: "ब्राइडल",
      startsAt: "शुरुआत",
      mins: "मिनट",
      bookThis: "यह सेवा बुक करें",
      askWhatsapp: "WhatsApp पर पूछें",
      printRateCard: "रेट कार्ड प्रिंट / सेव करें",
      noResults: "कोई सेवा नहीं मिली। दूसरा शब्द आज़माएं या हमारे AI कॉन्सियर्ज से पूछें।",
      brandsLabel: "उत्पाद",
    },
    booking: {
      pageEyebrow: "स्मार्ट अपॉइंटमेंट इंजन · IST",
      pageTitle: "अपना सेशन बुक करें",
      pageSubtitle: "लाइव स्टूडियो कैलेंडर से सिंक, स्मार्ट कॉम्बो सुझाव और तुरंत WhatsApp कन्फर्मेशन।",
      step1: "1. सेवाएं",
      step2: "2. स्टाइलिस्ट",
      step3: "3. तारीख व समय",
      step4: "4. कन्फर्म",
      selectServices: "एक या अधिक सेवाएं चुनें",
      smartCombosTitle: "सुझाया गया कॉम्बो",
      smartCombosHint: "इस सेवा के साथ ग्राहक अक्सर इसे जोड़ते हैं:",
      addCombo: "सेशन में जोड़ें",
      selectArtist: "अपना विशेषज्ञ चुनें",
      firstAvailable: "पहला उपलब्ध सीनियर आर्टिस्ट",
      firstAvailableDesc: "सबसे तेज़ उपलब्धता — आपकी चुनी सेवाओं के अनुसार।",
      selectDateTime: "तारीख और समय चुनें (IST)",
      sundayClosedNotice: "मेट्रो द सैलून रविवार को बंद रहता है। कृपया सोमवार से शनिवार चुनें।",
      noSlotsNotice: "इस तारीख को कोई स्लॉट खाली नहीं है। अगला दिन चुनें या WhatsApp करें।",
      loadingSlots: "लाइव उपलब्धता और Google Calendar जांच रहे हैं...",
      yourDetails: "आपका विवरण",
      fullName: "पूरा नाम",
      phoneLabel: "WhatsApp / मोबाइल नंबर",
      emailOptional: "ईमेल (वैकल्पिक)",
      notesOptional: "विशेष नोट या रेफरेंस (वैकल्पिक)",
      notesPlaceholder: "जैसे: बालों की लंबाई, पहली बार कलर, ब्राइडल ट्रायल...",
      confirmBooking: "अपॉइंटमेंट कन्फर्म करें",
      confirming: "आपका स्लॉट बुक हो रहा है...",
      summaryTitle: "सेशन सारांश",
      estimatedTotal: "अनुमानित राशि",
      totalDuration: "अनुमानित समय",
      next: "आगे बढ़ें",
      back: "पीछे",
      successTitle: "आपका अपॉइंटमेंट कन्फर्म हो गया है",
      successSubtitle: "मेट्रो हाउस, मणिनगर में आपका स्वागत करने के लिए हम उत्सुक हैं।",
      bookingCodeLabel: "बुकिंग कोड",
      calendarSynced: "मेट्रो कैलेंडर के साथ सिंक",
      whatsappNotified: "WhatsApp कन्फर्मेशन तैयार",
      openWhatsappConfirm: "WhatsApp पर कन्फर्मेशन भेजें",
      manageBookingLink: "समय बदलें या रद्द करें",
      bookAnother: "एक और सेशन बुक करें",
    },
    bridalPage: {
      eyebrow: "मेट्रो ब्राइडल और फेस्टिव स्टूडियो",
      title: "शाही गुजराती ब्राइडल और ग्रूम आर्टिस्ट्री",
      subtitle: "प्राइवेट वेलवेट ब्राइडल सुइट, प्री-ब्राइडल स्किन केयर और HD / एयरब्रश कोचर मेकअप।",
      estimatorTitle: "इंटरएक्टिव ब्राइडल पैकेज एस्टिमेटर",
      estimatorSubtitle: "अपने इवेंट्स चुनें, तुरंत ₹ अनुमान पाएं और ब्राइडल ट्रायल बुक करें।",
      packageType: "समारोह का प्रकार",
      bride: "ब्राइडल कोचर",
      groom: "ग्रूम रॉयल स्टाइलिंग",
      family: "ब्राइडल + परिवार",
      festive: "नवरात्रि / फेस्टिव ग्लैम",
      eventsLabel: "इवेंट्स चुनें",
      makeupTierLabel: "मेकअप स्तर",
      venueLabel: "पसंदीदा स्थान",
      inSalon: "सैलून के प्राइवेट ब्राइडल सुइट में",
      onLocation: "ऑन-लोकेशन (अहमदाबाद)",
      familyCount: "परिवार के अतिरिक्त सदस्य",
      requestTrial: "प्री-वेडिंग ब्राइडल ट्रायल शामिल करें",
      eventDate: "मुख्य इवेंट की तारीख",
      estimatedInvestment: "अनुमानित पैकेज रेंज",
      submitEnquiry: "ब्राइडल कंसल्टेशन भेजें",
      submitting: "भेजा जा रहा है...",
      successTitle: "ब्राइडल पूछताछ प्राप्त हुई",
      successBody: "हमारी ब्राइडल कोऑर्डिनेटर 2 घंटे के भीतर आपसे संपर्क करेंगी।",
      sendViaWhatsapp: "सारांश के साथ WhatsApp पर जारी रखें",
    },
    contactPage: {
      eyebrow: "मणिनगर · कांकरिया · अहमदाबाद",
      title: "मेट्रो द सैलून से जुड़ें",
      subtitle: "मेट्रो हाउस आएं, रिसेप्शन पर कॉल करें या WhatsApp पर फोटो भेजकर सलाह पाएं।",
      sendMessage: "हमें संदेश भेजें",
      serviceInterest: "इच्छित सेवा",
      preferredTime: "पसंदीदा दिन / समय (वैकल्पिक)",
      messageLabel: "हम आपकी क्या मदद कर सकते हैं?",
      submit: "संदेश भेजें",
      sentSuccess: "धन्यवाद! आपका संदेश मेट्रो रिसेप्शन को मिल गया है।",
      photoConsultTitle: "WhatsApp पर तुरंत हेयर या ब्राइडल सलाह चाहते हैं?",
      photoConsultDesc: "अपने बालों या रेफरेंस लुक की फोटो WhatsApp पर भेजें — हमारे सीनियर स्टाइलिस्ट सही ट्रीटमेंट और ₹ अनुमान बताएंगे।",
      photoConsultCta: "WhatsApp पर फोटो भेजें",
    },
    chat: {
      buttonLabel: "ब्यूटी कॉन्सियर्ज",
      title: "मेट्रो AI ब्यूटी कॉन्सियर्ज",
      subtitle: "हिन्दी · English · ગુજરાતી · Español · 24/7",
      placeholder: "कीमत, केराटिन, ब्राइडल या समय के बारे में पूछें...",
      welcome:
        "नमस्ते! मैं मेट्रो का AI ब्यूटी कॉन्सियर्ज हूँ। हेयरकट, कलर, केराटिन, फेशियल, ब्राइडल पैकेज या समय के बारे में हिन्दी, अंग्रेजी, गुजराती या स्पैनिश में कुछ भी पूछें।",
      quickPrompts: [
        "हेयरकट और हेयर स्पा का चार्ज क्या है?",
        "ब्राइडल मेकअप पैकेज की जानकारी",
        "फ्रिज़ी बालों के लिए सबसे अच्छा ट्रीटमेंट?",
        "क्या रविवार को सैलून खुला है?",
      ],
      bookAction: "अपॉइंटमेंट बुक करें",
      bridalAction: "ब्राइडल एस्टिमेटर",
      whatsappAction: "WhatsApp चैट",
    },
    footer: {
      quickLinks: "एक्सप्लोर",
      connectUs: "संपर्क",
      hoursTitle: "सैलून समय",
      rights: "सर्वाधिकार सुरक्षित।",
      craftedBy: "वेब डिज़ाइन एवं निर्माण:",
      stickyBook: "बुक करें",
      stickyWhatsapp: "WhatsApp",
      stickyDirections: "मैप",
    },
  },

  es: {
    nav: {
      home: "Inicio",
      services: "Servicios",
      bridal: "Estudio Novias",
      gallery: "Galería",
      ourStory: "Historia",
      contact: "Contacto",
      bookNow: "Reservar",
      admin: "Admin",
      openNow: "Abierto Hoy · 9 AM – 8 PM IST",
      closedNow: "Cerrado Ahora · Abre 9 AM",
      sundayClosed: "Domingo Cerrado · Abre Lun 9 AM",
      switchThemeToDark: "Cambiar a modo oscuro",
      switchThemeToLight: "Cambiar a modo claro",
      language: "Idioma",
    },
    hero: {
      eyebrow: "Oficio Heredado · Maninagar, Ahmedabad · Desde 1960",
      title: "Donde el Arte Clásico Encuentra el Lujo Moderno",
      subtitle:
        "Seis décadas de alta peluquería, piel, uñas y maquillaje nupcial gujarati en el corazón de Maninagar. Precisión artesanal, firmas internacionales y suites privadas.",
      ctaBook: "Agendar Sesión",
      ctaWhatsapp: "Escribir por WhatsApp",
      ctaServices: "Ver Menú",
      statLegacy: "Años de Legado",
      statReviews: "Reseñas Google",
      statBrands: "Marcas de Lujo",
      statClients: "Clientes Felices",
      verifiedGoogle: "Verificado en Google",
    },
    sections: {
      curatedServicesEyebrow: "Oficio de Autor",
      curatedServicesTitle: "Servicios Diseñados Para Ti",
      curatedServicesSubtitle:
        "Tarifas transparentes en ₹, diagnóstico sin prisas y formulaciones internacionales originales para cabello, piel, uñas y novias.",
      viewFullMenu: "Ver Menú Completo y Tarifas",
      bridalEyebrow: "Suite Nupcial Privada · Ahmedabad",
      bridalTitle: "Alta Costura Nupcial, Novios y Festividades",
      bridalSubtitle:
        "Desde ceremonias matutinas gujarati hasta Sangeet, Recepción y Navratri: maquillaje HD y Airbrush luminoso en nuestra suite privada de terciopelo.",
      bridalCta: "Cotizar Paquete Nupcial",
      bridalTrialCta: "Reservar Prueba Nupcial",
      transformationEyebrow: "Resultados Reales · Sin Filtros",
      transformationTitle: "Transformaciones de Autor",
      transformationSubtitle:
        "Desliza para apreciar textura, brillo espejo y color dimensional adaptados al clima de Ahmedabad.",
      beforeLabel: "Antes",
      afterLabel: "Después",
      dragToCompare: "Desliza para comparar",
      sanctuaryEyebrow: "Dentro de Metro House",
      sanctuaryTitle: "Un Santuario de Lujo Silencioso",
      sanctuarySubtitle:
        "Muros verde esmeralda, espejos de cobre cepillado, suites privadas nupciales y de depilación, y sala acústica de hair spa en Pushpkunj, Maninagar.",
      artistsEyebrow: "Nuestros Artistas",
      artistsTitle: "Especialistas Que Escuchan Primero",
      artistsSubtitle:
        "Elige directamente a tu estilista senior, colorista, artista bridal o especialista en uñas al agendar tu sesión.",
      bookWithArtist: "Agendar con",
      yearsExp: "años exp.",
      brandsEyebrow: "Firmas Editoriales",
      brandsTitle: "16 Marcas Globales de Lujo en las que Confiamos",
      brandsSubtitle:
        "Cada ritual en Metro emplea fórmulas profesionales originales y selladas, sin compromisos.",
      reviewsEyebrow: "Confianza Desde 1960",
      reviewsTitle: "Elegido por Generaciones en Ahmedabad",
      reviewsSubtitle:
        "Testimonios escritos seleccionados de nuestras más de 1.023 reseñas verificadas en Google.",
      writeReview: "Escribir Reseña en Google",
      visitEyebrow: "Visita Metro House",
      visitTitle: "Encuéntranos en Maninagar, Ahmedabad",
      getDirections: "Cómo Llegar",
      callReception: "Llamar a Recepción",
      whatsappDirect: "Chatear por WhatsApp",
    },
    servicesPage: {
      title: "Menú de Servicios y Tarifas Transparentes",
      subtitle:
        "Filtra por categoría o público, revisa duración estimada y tarifa inicial en ₹, y agenda en segundos.",
      searchPlaceholder: "Buscar corte, balayage, keratina, facial, novia...",
      all: "Todos",
      women: "Mujer",
      men: "Hombre",
      unisex: "Unisex",
      bridal: "Novias",
      startsAt: "Desde",
      mins: "min",
      bookThis: "Agendar Servicio",
      askWhatsapp: "Consultar WhatsApp",
      printRateCard: "Imprimir / Guardar Tarifa",
      noResults: "No encontramos servicios con ese filtro. Prueba otro término o pregunta al Concierge IA.",
      brandsLabel: "Firmas",
    },
    booking: {
      pageEyebrow: "Motor Inteligente de Citas · IST",
      pageTitle: "Agenda Tu Sesión",
      pageSubtitle:
        "Disponibilidad real sincronizada con el calendario del salón, sugerencias de combos y confirmación inmediata por WhatsApp.",
      step1: "1. Servicios",
      step2: "2. Especialista",
      step3: "3. Fecha y Hora",
      step4: "4. Confirmar",
      selectServices: "Elige Uno o Más Servicios",
      smartCombosTitle: "Combinación Recomendada",
      smartCombosHint: "Quienes agendan este servicio suelen complementarlo con:",
      addCombo: "Añadir a la Sesión",
      selectArtist: "Elige a Tu Especialista",
      firstAvailable: "Primer Artista Senior Disponible",
      firstAvailableDesc: "Mayor disponibilidad — asignado automáticamente según tus servicios.",
      selectDateTime: "Selecciona Fecha y Horario (IST)",
      sundayClosedNotice: "Metro The Salon permanece cerrado los domingos. Por favor elige de lunes a sábado.",
      noSlotsNotice: "No quedan horarios disponibles para esta fecha. Prueba otro día o escríbenos por WhatsApp.",
      loadingSlots: "Verificando disponibilidad real y Google Calendar...",
      yourDetails: "Tus Datos",
      fullName: "Nombre Completo",
      phoneLabel: "WhatsApp / Teléfono Móvil",
      emailOptional: "Correo (Opcional)",
      notesOptional: "Notas de Cabello / Piel o Referencia (Opcional)",
      notesPlaceholder: "Ej.: Cabello largo, primera coloración, prueba de novia...",
      confirmBooking: "Confirmar Cita",
      confirming: "Reservando tu horario...",
      summaryTitle: "Resumen de Tu Sesión",
      estimatedTotal: "Inversión Estimada",
      totalDuration: "Duración Estimada",
      next: "Continuar",
      back: "Volver",
      successTitle: "Tu Sesión Está Confirmada",
      successSubtitle: "Te esperamos con mucho gusto en Metro House, Maninagar.",
      bookingCodeLabel: "Código de Reserva",
      calendarSynced: "Sincronizado con Calendario Metro",
      whatsappNotified: "Confirmación WhatsApp Lista",
      openWhatsappConfirm: "Enviar Confirmación por WhatsApp",
      manageBookingLink: "Reprogramar o Cancelar en 1 Clic",
      bookAnother: "Agendar Otra Sesión",
    },
    bridalPage: {
      eyebrow: "Estudio Nupcial y Festivo Metro",
      title: "Alta Costura Nupcial Gujarati y Novios",
      subtitle:
        "Suite privada de terciopelo, preparación de piel, maquillaje HD y Airbrush y atención coordinada para toda la familia en Ahmedabad.",
      estimatorTitle: "Cotizador Interactivo de Paquete Nupcial",
      estimatorSubtitle:
        "Configura tus eventos y preferencias para obtener un estimado inmediato en ₹, solicitar tu prueba nupcial o continuar por WhatsApp.",
      packageType: "Tipo de Celebración",
      bride: "Novia Couture",
      groom: "Novio Royal Grooming",
      family: "Novia + Familia",
      festive: "Navratri / Glam Festivo",
      eventsLabel: "Eventos a Cubrir",
      makeupTierLabel: "Nivel de Maquillaje",
      venueLabel: "Ubicación Preferida",
      inSalon: "En Suite Nupcial Privada del Salón",
      onLocation: "A Domicilio (Ahmedabad)",
      familyCount: "Familiares Adicionales",
      requestTrial: "Incluir Prueba Previa de Maquillaje Nupcial",
      eventDate: "Fecha del Evento Principal",
      estimatedInvestment: "Rango Estimado de Inversión",
      submitEnquiry: "Solicitar Asesoría Nupcial y Bloquear Fecha",
      submitting: "Enviando solicitud...",
      successTitle: "Solicitud Nupcial Recibida",
      successBody:
        "Nuestra coordinadora bridal te contactará en menos de 2 horas para agendar tu prueba y paquete a medida.",
      sendViaWhatsapp: "Continuar en WhatsApp con Resumen",
    },
    contactPage: {
      eyebrow: "Maninagar · Kankaria · Ahmedabad",
      title: "Conecta con Metro The Salon",
      subtitle:
        "Visita Metro House, llama a recepción, envía una foto de tu cabello por WhatsApp para pre-diagnóstico o déjanos un mensaje.",
      sendMessage: "Envíanos un Mensaje",
      serviceInterest: "Servicio de Interés",
      preferredTime: "Día / Horario Preferido (Opcional)",
      messageLabel: "¿Cómo podemos ayudarte?",
      submit: "Enviar Mensaje",
      sentSuccess: "¡Gracias! Tu mensaje fue recibido por la recepción de Metro.",
      photoConsultTitle: "¿Quieres un Pre-Diagnóstico Rápido por Foto?",
      photoConsultDesc:
        "Envía una foto de referencia o de tu cabello actual por WhatsApp — nuestros estilistas senior te recomendarán el tratamiento ideal y un rango de precio en ₹.",
      photoConsultCta: "Enviar Foto por WhatsApp",
    },
    chat: {
      buttonLabel: "Concierge IA",
      title: "Concierge de Belleza IA Metro",
      subtitle: "Español · English · ગુજરાતી · हिन्दी · 24/7",
      placeholder: "Pregunta por precios, keratina, novias, horarios...",
      welcome:
        "¡Namaste! Soy el Concierge de Belleza IA de Metro. Pregúntame por cortes, color, keratina, faciales, paquetes de novia o horarios en español, inglés, gujarati o hindi.",
      quickPrompts: [
        "¿Precios de corte y hair spa?",
        "Detalles de paquete bridal",
        "¿Mejor tratamiento para frizz en Ahmedabad?",
        "¿Abren los domingos?",
      ],
      bookAction: "Agendar Cita",
      bridalAction: "Cotizador Novias",
      whatsappAction: "Ir a WhatsApp",
    },
    footer: {
      quickLinks: "Explorar",
      connectUs: "Contacto",
      hoursTitle: "Horario del Salón",
      rights: "Todos los derechos reservados.",
      craftedBy: "Diseñado y desarrollado por",
      stickyBook: "Reservar",
      stickyWhatsapp: "WhatsApp",
      stickyDirections: "Mapa",
    },
  },
};

export function isValidLocale(value: unknown): value is Locale {
  return value === "en" || value === "gu" || value === "hi" || value === "es";
}
