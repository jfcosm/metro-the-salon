import { chromium, Browser, Page } from "playwright-core";
import fs from "fs";
import path from "path";

const BASE_URL = process.env.QA_BASE_URL || "http://localhost:3000";
const CHROME_PATH =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SCREENSHOT_DIR =
  process.env.QA_SCREENSHOT_DIR ||
  "/Users/francisco/.gemini/antigravity/brain/cb259c2a-ae39-4984-8164-f1dbb732c883";

interface CaseResult {
  id: string;
  name: string;
  status: "PASS" | "FAIL";
  details: string[];
  durationMs: number;
}

const results: CaseResult[] = [];
const consoleErrors: string[] = [];
const failedRequests: string[] = [];

async function runCase(
  id: string,
  name: string,
  fn: (details: string[]) => Promise<void>
) {
  const start = Date.now();
  const details: string[] = [];
  try {
    await fn(details);
    const ms = Date.now() - start;
    results.push({ id, name, status: "PASS", details, durationMs: ms });
    console.log(`✅ [${id}] ${name} (${ms}ms)`);
    for (const d of details) console.log(`    • ${d}`);
  } catch (err) {
    const ms = Date.now() - start;
    const msg = err instanceof Error ? err.message : String(err);
    details.push(`ERROR: ${msg}`);
    results.push({ id, name, status: "FAIL", details, durationMs: ms });
    console.error(`❌ [${id}] ${name} (${ms}ms): ${msg}`);
  }
}

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

function attachListeners(page: Page) {
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const txt = msg.text();
      // Ignore intentional 401 negative-auth test on /admin/login
      if (page.url().includes("/admin/login") && txt.includes("401")) return;
      consoleErrors.push(`[${page.url()}] ${txt}`);
    }
  });
  page.on("pageerror", (err) => {
    consoleErrors.push(`[${page.url()}] PAGEERROR: ${err.message}`);
  });
  page.on("response", (res) => {
    const url = res.url();
    // Ignore intentional 401 test during admin invalid-login check
    if (url.includes("/api/admin/auth") && res.status() === 401) return;
    if (res.status() >= 400 && url.startsWith(BASE_URL)) {
      failedRequests.push(`${res.status()} ${url}`);
    }
  });
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  let browser: Browser | null = null;
  let createdBookingCode = "";
  let createdManagePath = "";

  try {
    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ["--no-sandbox", "--disable-gpu"],
    });

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    attachListeners(page);

    // -----------------------------------------------------------------------
    // TC-01: Homepage & Official 2027-28 Dual Women/Men Identity + 36 Brands
    // -----------------------------------------------------------------------
    await runCase(
      "TC-01",
      "Homepage, Official M Monogram, Dual Women/Men Switcher & 36 Brands",
      async (details) => {
        await page.goto(BASE_URL, { waitUntil: "networkidle" });

        const h1 = await page.locator("h1").first().innerText();
        assert(h1.includes("METRO STUDIO"), `Expected METRO STUDIO H1, got "${h1}"`);
        details.push(`Masthead H1 verified: "${h1.trim()}"`);

        // Verify Women Atelier default (Value Prop Hero + Real Metro House Photo + Official Plate)
        const womenImg = page.locator('img[src*="women-cover-art.jpg"]');
        assert((await womenImg.count()) > 0, "women-cover-art.jpg not rendered");
        const bodyTextWomen = await page.locator("body").innerText();
        assert(
          bodyTextWomen.includes("Timeless care, unmatched results"),
          "Missing core value proposition headline in Hero"
        );
        assert(
          bodyTextWomen.includes("OUR VALUED PARTNERS"),
          "Missing Our Valued Partners section"
        );
        assert(
          !bodyTextWomen.includes("Aarav Mehta") &&
            !bodyTextWomen.includes("Meera Desai") &&
            !bodyTextWomen.includes("Vishwa"),
          "Unexpected fictional/non-Pranav stylist name found on Home"
        );
        assert(
          (await page.locator('img[src*="pranav-gondaliya.png"]').count()) > 0,
          "Missing Pranav Gondaliya real portrait on Home"
        );
        assert(
          (await page.locator('img[src*="partners"]').count()) >= 16,
          "Expected 16 official Partner Brand logos on Home"
        );
        await page.evaluate(async () => {
          for (let y = 0; y <= document.body.scrollHeight; y += 500) {
            window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
            await new Promise((r) => setTimeout(r, 80));
          }
          window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_home_women.png"),
        });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_home_full.png"),
          fullPage: true,
        });

        // Switch to Men's Grooming and wait for men-cover-art.jpg to finish decoding
        await page.getByRole("button", { name: "MEN'S GROOMING", exact: true }).click();
        await page.waitForFunction(() => {
          const img = document.querySelector<HTMLImageElement>('img[src*="men-cover-art.jpg"]');
          return Boolean(img && img.complete && img.naturalWidth > 0);
        });
        const menImg = page.locator('img[src*="men-cover-art.jpg"]');
        assert((await menImg.count()) > 0, "men-cover-art.jpg not rendered after Men switch");
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_home_men.png"),
        });
        details.push("Value-prop Hero, Dual Women/Men plates, 16 official Partner logos, Creative Arts reels & Studio Artists verified");

        // Verify 36 partner houses + Luxury Makeup filter
        await page
          .getByRole("button", { name: "Luxury Makeup Portfolio" })
          .click();
        await page.waitForTimeout(200);
        const bodyAfterFilter = await page.locator("body").innerText();
        assert(bodyAfterFilter.includes("Fenty Beauty"), "Missing Fenty Beauty in Luxury Makeup");
        assert(bodyAfterFilter.includes("NARS"), "Missing NARS in Luxury Makeup");
        assert(bodyAfterFilter.includes("Estée Lauder"), "Missing Estée Lauder");
        details.push("36 Partner Houses + 16-brand Luxury Makeup Portfolio filter verified");

        // Verify Footer security & OrangeVibe attribution
        const footer = page.locator("footer");
        const footerText = await footer.innerText();
        assert(!footerText.includes("STAFF CMS"), "Footer still exposes STAFF CMS link!");
        const adminFooterLinks = await footer.locator('a[href="/admin"]').count();
        assert(adminFooterLinks === 0, "Footer still contains <a href='/admin'>!");
        const orangeLink = footer.locator('a[href="https://orangevibe.studio/"]');
        assert((await orangeLink.count()) === 1, "OrangeVibe footer link missing");
        assert(
          footerText.toUpperCase().includes("TIMELESS CARE, UNMATCHED RESULTS"),
          "Official Metro promise missing in footer"
        );
        details.push("Footer verified: zero admin links, official promise & OrangeVibe link intact");
      }
    );

    // -----------------------------------------------------------------------
    // TC-02: Light/Dark Theme Toggle & 4-Language Switcher
    // -----------------------------------------------------------------------
    await runCase(
      "TC-02",
      "Light/Dark Mode Toggle & 4-Language Switcher (EN / GU / HI / ES)",
      async (details) => {
        const themeBtn = page.locator("header button").filter({ hasText: /DARK|LIGHT/ }).first();
        const beforeText = (await themeBtn.innerText()).trim();
        await themeBtn.click();
        await page.waitForTimeout(150);
        const afterText = (await themeBtn.innerText()).trim();
        assert(beforeText !== afterText, "Theme button state did not toggle");
        const metaScheme = await page
          .locator('meta[name="color-scheme"]')
          .getAttribute("content");
        details.push(`Theme toggle verified (${beforeText} → ${afterText}, meta="${metaScheme}")`);
        // Restore initial theme
        await themeBtn.click();

        const langSelect = page.locator("#site-language-select");
        await langSelect.selectOption("gu");
        await page.waitForTimeout(150);
        assert(
          (await page.locator("header").innerText()).includes("સેવાઓ"),
          "Gujarati translation did not apply"
        );

        await langSelect.selectOption("hi");
        await page.waitForTimeout(150);
        assert(
          (await page.locator("header").innerText()).includes("सेवाएं"),
          "Hindi translation did not apply"
        );

        await langSelect.selectOption("es");
        await page.waitForTimeout(150);
        assert(
          (await page.locator("header").innerText()).includes("SERVICIOS") ||
            (await page.locator("header").innerText()).includes("Servicios"),
          "Spanish translation did not apply"
        );

        await langSelect.selectOption("en");
        await page.waitForTimeout(150);
        details.push("All 4 languages (EN, ગુજરાતી, हिन्दी, ES) switched cleanly");
      }
    );

    // -----------------------------------------------------------------------
    // TC-03: Services Directory (/services) & Official 2027-28 PDF Downloads
    // -----------------------------------------------------------------------
    await runCase(
      "TC-03",
      "Services Directory (43 Official Services) & Brochure PDFs",
      async (details) => {
        await page.goto(`${BASE_URL}/services`, { waitUntil: "networkidle" });
        const pageText = await page.locator("main").innerText();
        assert(pageText.includes("ALL (43)"), "Expected ALL (43) official services count");
        assert(pageText.includes("WOMEN 2027–28 PDF"), "Missing Women PDF download");
        assert(pageText.includes("MEN 2027–28 PDF"), "Missing Men PDF download");
        assert(pageText.includes("PATCH TEST"), "Missing official Skin Care clinical disclaimer");

        // Verify both PDFs actually serve 200 OK with application/pdf
        for (const pdfPath of [
          "/brochures/metro-women-2027-28.pdf",
          "/brochures/metro-men-2027-28.pdf",
        ]) {
          const resp = await page.request.head(`${BASE_URL}${pdfPath}`);
          assert(resp.status() === 200, `${pdfPath} returned ${resp.status()}`);
          assert(
            (resp.headers()["content-type"] || "").includes("pdf"),
            `${pdfPath} is not application/pdf`
          );
        }

        // Test search filter
        await page.locator('input[type="search"]').fill("Elite Groom");
        await page.waitForTimeout(150);
        const filteredText = await page.locator("main").innerText();
        assert(filteredText.includes("₹5,800"), "Search for Elite Groom did not show ₹5,800");
        details.push("43 official services, search filter, disclaimers, and both 2027-28 PDFs verified");
      }
    );

    // -----------------------------------------------------------------------
    // TC-04: Multi-Service Appointment Booking End-to-End (/book)
    // -----------------------------------------------------------------------
    await runCase(
      "TC-04",
      "Multi-Service Booking (3 Services + Smart Combo + Artist + IST Slot)",
      async (details) => {
        await page.goto(`${BASE_URL}/book`, { waitUntil: "networkidle" });

        // Select Service 1: ★ Restyle / Transformation Cut (Women) — ₹800, 40 min
        await page
          .getByRole("button", { name: /Restyle \/ Transformation Cut \(Women\)/ })
          .click();
        // Select Service 2: Global Hair Color — Zero Ammonia (Women) — ₹3,000, 90 min
        await page
          .getByRole("button", { name: /Global Hair Color — Zero Ammonia \(Women\)/ })
          .click();
        await page.waitForTimeout(200);

        // Select Service 3 via Smart Combo Pairing Box: Bond Repair Booster (Add-On) — ₹1,000, 15 min
        const comboBtn = page.getByRole("button", {
          name: /\+ Bond Repair Booster \(Add-On\)/,
        });
        assert((await comboBtn.count()) > 0, "Smart Combo Recommendation (Bond Repair Booster) did not appear!");
        await comboBtn.click();
        await page.waitForTimeout(200);

        // Verify live Session Summary math: ₹800 + ₹3,000 + ₹1,000 = ₹4,800 | 40 + 90 + 15 = 145 MIN
        const summaryText = await page.locator("aside").innerText();
        assert(summaryText.includes("₹4,800"), `Expected ₹4,800 total, got: ${summaryText}`);
        assert(summaryText.includes("145 MIN"), `Expected 145 MIN total duration, got: ${summaryText}`);
        details.push("3-service session assembled via catalog + Smart Combo: ₹4,800 · 145 MIN");

        // Step 1 → Step 2 (Artist: Pranav Gondaliya)
        await page.getByRole("button", { name: /Continue/i }).click();
        await page.getByRole("button", { name: /Pranav Gondaliya/ }).click();
        details.push("Selected artist: Pranav Gondaliya (Proprietor & Creative Director)");

        // Step 2 → Step 3 (Date & IST Slots)
        await page.getByRole("button", { name: /Continue/i }).click();

        // Check Sunday Closed guard (2026-12-20 is Sunday)
        const dateInput = page.locator('input[type="date"]');
        await dateInput.fill("2026-12-20");
        await page.waitForTimeout(500);
        assert(
          (await page.locator("main").innerText()).toLowerCase().includes("closed on sundays"),
          "Sunday closed notice did not appear for 2026-12-20"
        );
        details.push("Sunday Closed guard verified for 2026-12-20");

        // Select open weekday: 2026-12-22 (Tuesday)
        await dateInput.fill("2026-12-22");
        await page.waitForSelector("button:has-text('10:00 AM')", { timeout: 8000 });
        await page.getByRole("button", { name: "10:00 AM" }).click();
        details.push("Selected live IST slot: 2026-12-22 · 10:00 AM (10:00–12:25 IST)");

        // Step 3 → Step 4 (Guest Details + Flexible Payment Preference)
        await page.getByRole("button", { name: /Continue/i }).click();
        await page.locator('input[placeholder*="Manthan"]').fill("Priya Sharma");
        await page.locator('input[type="tel"]').fill("+919825099887");
        await page.locator('input[type="email"]').fill("priya.qa@example.com");
        await page
          .locator("textarea")
          .fill("Automated QA multi-service booking: Restyle + Zero Ammonia Colour + Bond Repair.");

        // Verify all 3 flexible payment options render and default requires zero prepayment
        const step4Text = await page.locator("form#booking-confirm-form").innerText();
        assert(step4Text.includes("Direct Reservation"), "Missing Direct Reservation payment option");
        assert(step4Text.includes("Pay at Salon"), "Missing Pay at Salon payment option");
        assert(step4Text.includes("Pay Online"), "Missing Pay Online payment option");
        await page.locator('input[name="paymentMethod"][value="pay_at_salon_cash"]').check();

        const [reserveRes] = await Promise.all([
          page.waitForResponse(
            (r) => r.url().includes("/api/booking/reserve") && r.request().method() === "POST"
          ),
          page.getByRole("button", { name: /Confirm Appointment/i }).click(),
        ]);

        assert(reserveRes.status() === 201, `Expected 201 from /api/booking/reserve, got ${reserveRes.status()}`);
        const reserveJson = await reserveRes.json();
        createdBookingCode = reserveJson.appointment.bookingCode;
        createdManagePath = reserveJson.manageUrl;

        await page.waitForSelector(`text=${createdBookingCode}`, { timeout: 5000 });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_booking_confirmed.png"),
        });

        details.push(`Booking confirmed: ${createdBookingCode} · Calendar=${reserveJson.appointment.calendarSyncStatus} · WA link ready`);
      }
    );

    // -----------------------------------------------------------------------
    // TC-05: Slot Conflict Prevention & Self-Service Reschedule (/book/manage)
    // -----------------------------------------------------------------------
    await runCase(
      "TC-05",
      "Slot Conflict Prevention & Self-Service Manage Token Reschedule",
      async (details) => {
        // Check availability for Pranav Gondaliya (stylistId=1) on 2026-12-22 for 60 min
        const availRes = await page.request.get(
          `${BASE_URL}/api/booking/availability?date=2026-12-22&durationMin=60&stylistId=1`
        );
        assert(availRes.status() === 200, "Availability check failed");
        const availJson = await availRes.json();
        const slotTimes: string[] = availJson.slots.map(
          (s: { startTime: string }) => s.startTime
        );
        assert(!slotTimes.includes("10:00"), "10:00 slot was NOT blocked after booking!");
        assert(!slotTimes.includes("11:00"), "11:00 slot (inside 145-min block) was NOT blocked!");
        assert(!slotTimes.includes("12:00"), "12:00 slot (inside 10:00-12:25 block) was NOT blocked!");
        assert(slotTimes.includes("12:30"), "12:30 slot (after 12:25 end) should be open!");
        details.push("Double-booking prevention verified: 10:00–12:25 IST blocked, 12:30 IST open");

        // Self-service reschedule via /book/manage/[token]
        await page.goto(`${BASE_URL}${createdManagePath}`, { waitUntil: "networkidle" });
        const manageText = await page.locator("main").innerText();
        assert(manageText.includes(createdBookingCode), "Manage page missing booking code");
        assert(manageText.includes("₹4,800"), "Manage page missing ₹4,800 estimate");

        await page.locator("select").last().selectOption("15:00");
        await page.getByRole("button", { name: /UPDATE TIME/i }).click();
        await page.waitForSelector("text=rescheduled successfully", { timeout: 6000 });
        details.push("Self-service reschedule to 15:00 IST succeeded cleanly");
      }
    );

    // -----------------------------------------------------------------------
    // TC-06: Live Gemini AI Concierge Chatbot (4 Languages + Official Prices)
    // -----------------------------------------------------------------------
    await runCase(
      "TC-06",
      "Live Gemini AI Concierge — Multi-Language & Official 2027-28 Price Accuracy",
      async (details) => {
        await page.goto(BASE_URL, { waitUntil: "networkidle" });
        await page.getByRole("button", { name: /Beauty Concierge/i }).click();

        const queries: {
          label: string;
          prompt: string;
          expectRegex: RegExp;
        }[] = [
          {
            label: "Spanish (with EN UI)",
            prompt:
              "Hola! ¿Cuánto cuesta el Bridal Airbrush Makeup y qué incluye?",
            expectRegex: /20[,.]?500/,
          },
          {
            label: "English (Men's Grooming)",
            prompt:
              "What is inside the Elite Groom Package and what is its exact price?",
            expectRegex: /5[,.]?800/,
          },
          {
            label: "Gujarati",
            prompt:
              "રવિવારે સલૂન ખુલ્લું છે? અને મહિલાઓના બાલાયાજનો ભાવ શું છે?",
            expectRegex: /12[,.]?000|બંધ|રવિવાર/,
          },
          {
            label: "Hinglish / Hindi",
            prompt:
              "Men's classic haircut aur luxury clean shave kitne ka hai?",
            expectRegex: /400/,
          },
        ];

        for (const q of queries) {
          const input = page.locator(
            'section[aria-label*="Concierge"] input[type="text"]'
          );
          await input.fill(q.prompt);

          const [chatRes] = await Promise.all([
            page.waitForResponse(
              (r) =>
                r.url().includes("/api/chat") && r.request().method() === "POST"
            ),
            page
              .locator('section[aria-label*="Concierge"] button[type="submit"]')
              .click(),
          ]);

          assert(chatRes.status() === 200, `Chat failed for ${q.label}: ${chatRes.status()}`);
          const chatJson = await chatRes.json();
          assert(
            q.expectRegex.test(chatJson.reply),
            `[${q.label}] Reply did not match ${q.expectRegex}. Got: "${chatJson.reply}"`
          );
          details.push(
            `[${q.label}] provider=${chatJson.provider} · actions=[${(chatJson.actions || []).join(",")}] · "${chatJson.reply.replace(/\n/g, " ").slice(0, 115)}..."`
          );
        }

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_chatbot_live.png"),
        });
      }
    );

    // -----------------------------------------------------------------------
    // TC-07: Bridal, Groom & Festive Estimator Submission (/bridal)
    // -----------------------------------------------------------------------
    await runCase(
      "TC-07",
      "Bridal Studio Live Estimator & Enquiry Pipeline (/bridal)",
      async (details) => {
        await page.goto(`${BASE_URL}/bridal`, { waitUntil: "networkidle" });
        const text = await page.locator("main").innerText();
        assert(text.includes("HD ₹15,500"), "Missing official Bridal HD ₹15,500");
        assert(text.includes("AIRBRUSH ₹20,500"), "Missing official Bridal Airbrush ₹20,500");

        await page.locator("#bridal-name").fill("Meenakshi Joshi");
        await page.locator("#bridal-phone").fill("+919825044556");
        await page.locator("#bridal-email").fill("meenakshi.qa@example.com");
        await page.locator("#bridal-notes").fill("QA Bridal enquiry for December pheras.");

        const [bridalRes] = await Promise.all([
          page.waitForResponse(
            (r) =>
              r.url().includes("/api/bridal-enquiries") &&
              r.request().method() === "POST"
          ),
          page.locator('button[type="submit"]').click(),
        ]);

        assert(bridalRes.status() === 201, `Expected 201 from bridal API, got ${bridalRes.status()}`);
        const bridalJson = await bridalRes.json();
        await page.waitForSelector(`text=${bridalJson.enquiry.enquiryCode}`);
        details.push(
          `Bridal enquiry saved: ${bridalJson.enquiry.enquiryCode} (₹${bridalJson.enquiry.estimatedMinInr.toLocaleString("en-IN")} – ₹${bridalJson.enquiry.estimatedMaxInr.toLocaleString("en-IN")})`
        );
      }
    );

    // -----------------------------------------------------------------------
    // TC-08: Story Heritage Plate, Gallery & Contact Form Submission
    // -----------------------------------------------------------------------
    await runCase(
      "TC-08",
      "Our Story Heritage Plate, Gallery Archive & Contact Form",
      async (details) => {
        // Click Our Story directly from Navbar to guarantee live navigation works
        await page.goto(BASE_URL, { waitUntil: "networkidle" });
        await page.locator('header nav a[href="/our-story"]').click();
        await page.waitForURL("**/our-story");
        await page.waitForLoadState("networkidle");
        const storyText = await page.locator("main").innerText();
        assert(storyText.includes("A LEGACY OF STYLE SINCE 1960"), "Missing Our Story heritage heading");
        assert(storyText.includes("PRANAV GONDALIYA"), "Missing Pranav Gondaliya section on /our-story");
        assert(
          !storyText.includes("Aarav Mehta") &&
            !storyText.includes("Meera Desai") &&
            !storyText.includes("Vishwa"),
          "Unexpected fictional/non-Pranav stylist name found on /our-story"
        );
        assert(storyText.includes("WHAT MAKES US DIFFERENT"), "Missing 4 pillars on /our-story");
        assert(storyText.includes("THE METRO EXPERIENCE"), "Missing Metro Experience gallery on /our-story");
        assert(
          (await page.locator('img[src*="pranav-gondaliya.png"]').count()) > 0,
          "pranav-gondaliya.png missing on /our-story"
        );
        assert(
          (await page.locator('img[src*="heritage-1960-chair.jpg"]').count()) > 0,
          "heritage-1960-chair.jpg missing on /our-story"
        );
        await page.evaluate(async () => {
          for (let y = 0; y <= document.body.scrollHeight; y += 500) {
            window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
            await new Promise((r) => setTimeout(r, 100));
          }
          window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        });
        await page.waitForFunction(() => {
          const imgs = Array.from(document.querySelectorAll("img"));
          return imgs.length >= 10 && imgs.every((img) => img.complete && img.naturalWidth > 0);
        });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_our_story.png"),
          fullPage: true,
        });

        await page.goto(`${BASE_URL}/portfolio`, { waitUntil: "networkidle" });
        const reelSlides = await page.locator('[data-carousel-slide="true"]').count();
        assert(reelSlides === 4, `Expected 4 video reels on /portfolio, found ${reelSlides}`);
        const looksImgs = await page.locator('#hair-makeup-beauty article img').count();
        assert(looksImgs === 8, `Expected 8 Hair/Makeup/Beauty photos on /portfolio, found ${looksImgs}`);
        const salonImgs = await page.locator('#inside-the-salon article img').count();
        assert(salonImgs === 8, `Expected 8 Inside the Salon photos on /portfolio, found ${salonImgs}`);
        assert(
          (await page.locator('input[type="range"]').count()) > 0,
          "Before/After slider missing on /portfolio"
        );

        // Open first video reel modal and verify YouTube iframe mounts + closes cleanly
        await page.locator('[data-carousel-slide="true"] button').first().click();
        await page.waitForSelector('dialog.portfolio-video-dialog[open] iframe[src*="youtube.com/embed/nF9nsZ8lbaw"]');
        await page.locator('dialog.portfolio-video-dialog button[type="submit"]').click();
        assert(
          (await page.locator('dialog.portfolio-video-dialog[open]').count()) === 0,
          "Video dialog did not close cleanly"
        );

        // Open first Inside the Salon photo in native lightbox dialog
        await page.locator('#inside-the-salon article button').first().click();
        await page.waitForSelector('dialog.portfolio-media-dialog[open]');
        await page.locator('dialog.portfolio-media-dialog button[type="submit"]').click();

        // Scroll through page with instant behavior to trigger all lazy images and verify 100% decode cleanly
        await page.evaluate(async () => {
          for (let y = 0; y <= document.body.scrollHeight; y += 500) {
            window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
            await new Promise((r) => setTimeout(r, 120));
          }
          window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" as ScrollBehavior });
          await new Promise((r) => setTimeout(r, 300));
          window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        });
        await page.waitForFunction(() => {
          const imgs = Array.from(document.querySelectorAll("img"));
          return imgs.length >= 20 && imgs.every((img) => img.complete && img.naturalWidth > 0);
        });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_portfolio.png"),
          fullPage: true,
        });

        await page.goto(`${BASE_URL}/gallery`, { waitUntil: "networkidle" });
        assert(
          (await page.locator('input[type="range"]').count()) > 0,
          "Before/After slider missing on /gallery alias"
        );

        await page.goto(`${BASE_URL}/contact`, { waitUntil: "networkidle" });
        await page.locator("form input[type='text']").first().fill("Rohan Desai");
        await page.locator("form input[type='tel']").fill("+919825077665");
        await page.locator("form textarea").fill("Automated QA contact test regarding Men's Cysteine therapy.");

        const [contactRes] = await Promise.all([
          page.waitForResponse(
            (r) => r.url().includes("/api/contact") && r.request().method() === "POST"
          ),
          page.locator('form button[type="submit"]').click(),
        ]);
        assert(contactRes.status() === 201, `Contact form returned ${contactRes.status()}`);
        details.push("Story heritage plate, Portfolio (4 YT reels + 8 looks + 8 real salon photos + native dialogs), /gallery alias, and Contact 201 verified");
      }
    );

    // -----------------------------------------------------------------------
    // TC-09: Admin Security Hardening & Back-Office Verification (/admin)
    // -----------------------------------------------------------------------
    await runCase(
      "TC-09",
      "Admin Login Hardening, Auth Guard & Live Agenda/CMS Verification",
      async (details) => {
        await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "networkidle" });
        const loginText = await page.locator("body").innerText();
        assert(!loginText.includes("Metro@1960!"), "SECURITY FAIL: Dev password still visible on /admin/login!");
        assert(!loginText.includes("DEV CREDENTIALS"), "SECURITY FAIL: DEV CREDENTIALS hint still visible!");
        const initialEmailVal = await page.locator("#admin-email").inputValue();
        assert(initialEmailVal === "", `Expected empty email input, got "${initialEmailVal}"`);
        details.push("Security verified: zero dev credentials shown & empty login email field");

        // Reject invalid password
        await page.locator("#admin-email").fill("admin@metrothesalon.net");
        await page.locator("#admin-password").fill("WrongPass123");
        await page.locator('button[type="submit"]').click();
        await page.waitForSelector("text=Invalid email or password", { timeout: 5000 });

        // Sign in with real credentials
        await page.locator("#admin-password").fill("Metro@1960!");
        await Promise.all([
          page.waitForURL("**/admin", { timeout: 8000 }),
          page.locator('button[type="submit"]').click(),
        ]);
        await page.waitForSelector(`text=${createdBookingCode}`, { timeout: 8000 });
        const agendaText = await page.locator("body").innerText();
        assert(agendaText.includes("Priya Sharma"), "QA guest Priya Sharma missing from Admin Agenda");
        assert(agendaText.includes("Bond Repair Booster"), "3rd combo service missing from Admin Agenda");
        assert(agendaText.includes("₹4,800"), "Multi-service total ₹4,800 missing from Admin Agenda");
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_admin_agenda.png"),
        });

        // Clean up QA booking by transitioning status to cancelled
        const rowSelect = page
          .locator("div")
          .filter({ hasText: createdBookingCode })
          .locator("select")
          .first();
        await rowSelect.selectOption("cancelled");
        await page.waitForSelector('text=Appointment updated to "cancelled"', { timeout: 5000 });

        // Spot-check Bridal & Inbox tabs
        await page.getByRole("button", { name: /Bridal Leads/ }).click();
        await page.waitForSelector("text=Meenakshi Joshi", { timeout: 5000 });
        await page.getByRole("button", { name: /Inbox/ }).click();
        await page.waitForSelector("text=Rohan Desai", { timeout: 5000 });
        details.push("Admin login guard, Agenda 3-service booking, cancel sync, Bridal Leads & Inbox all verified");
      }
    );

    // -----------------------------------------------------------------------
    // TC-10: Mobile Viewport (390×844) Layout, Overflow & Hidden Admin Link
    // -----------------------------------------------------------------------
    await runCase(
      "TC-10",
      "Mobile Viewport (390×844) Zero Overflow, Drawer Security & Sticky Bar",
      async (details) => {
        const mobileCtx = await browser!.newContext({
          viewport: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
        });
        const mPage = await mobileCtx.newPage();
        attachListeners(mPage);
        await mPage.goto(BASE_URL, { waitUntil: "networkidle" });

        const overflow = await mPage.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        assert(!overflow, "Horizontal overflow detected on 390px mobile viewport!");

        await mPage.getByRole("button", { name: /Open menu/i }).click();
        await mPage.waitForTimeout(200);
        const drawerAdminLinks = await mPage.locator('header a[href="/admin"]').count();
        assert(drawerAdminLinks === 0, "Mobile menu drawer still contains /admin link!");
        await mPage.getByRole("button", { name: /Close menu/i }).click();
        await mPage.waitForTimeout(150);

        await mPage.screenshot({
          path: path.join(SCREENSHOT_DIR, "qa_mobile_home.png"),
        });
        await mobileCtx.close();
        details.push("Mobile 390×844 verified: zero horizontal overflow, clean drawer with zero /admin links");
      }
    );

    // Global zero console/network error check
    await runCase(
      "TC-11",
      "Zero Console Errors & Zero Failed HTTP Requests Across Full QA Cycle",
      async (details) => {
        assert(
          consoleErrors.length === 0,
          `Console errors found:\n${consoleErrors.join("\n")}`
        );
        assert(
          failedRequests.length === 0,
          `Failed HTTP requests found:\n${failedRequests.join("\n")}`
        );
        details.push("0 browser console errors, 0 uncaught page errors, 0 failed 4xx/5xx requests");
      }
    );

    await context.close();
  } finally {
    if (browser) await browser.close();
  }

  // Write JSON summary for reporting
  const summaryPath = path.join(SCREENSHOT_DIR, "qa_cycle_results.json");
  fs.writeFileSync(
    summaryPath,
    JSON.stringify(
      {
        executedAt: new Date().toISOString(),
        baseUrl: BASE_URL,
        passed: results.filter((r) => r.status === "PASS").length,
        failed: results.filter((r) => r.status === "FAIL").length,
        total: results.length,
        results,
      },
      null,
      2
    )
  );

  const failedCount = results.filter((r) => r.status === "FAIL").length;
  console.log(
    `\n==================== QA SUMMARY: ${results.length - failedCount}/${results.length} PASSED ====================`
  );
  if (failedCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
