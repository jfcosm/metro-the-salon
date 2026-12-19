# DESIGN.md — Metro Studio / Swiss Craft Constitution

This document is the binding art direction and visual quality contract for **Metro The Salon** (`METRO STUDIO`, Maninagar, Ahmedabad — Est. 1960). Every UI change, component, and page MUST adhere strictly to this specification.

## 1. Creative Direction
- **Aesthetic:** Contemporary Swiss Craft & Neo-Grooming Flagship (*Byredo × Jacquemus × Tokyo/Zurich Design Studio*).
- **Core Philosophy:** Confidence through restraint. Typography, 12-column Swiss geometry, razor-sharp `1px` rules, generous negative space (>35%), and uncropped editorial photography carry 100% of the visual authority.
- **Cultural Anchor:** Rooted in Maninagar, Ahmedabad since 1960 — transparent Indian Rupee (`₹`) rates, IST (`Asia/Kolkata`) scheduling, Gujarati bridal couture, and authentic salon formulations.

## 2. Strict Anti-AI-Slop Ban List (NEVER USE)
1. **NO rounded SaaS pills or bubbly cards:** Do NOT use `rounded-full` eyebrow chips, `rounded-3xl` / `rounded-2xl` cards, or drop-shadow card stacks. All containers, buttons, inputs, tabs, and image frames use sharp architectural **`0px` corners**.
2. **NO decorative icons on headings or cards:** Never place `<Sparkles>`, `<Crown>`, `<Award>`, or `<CheckCircle2>` badges next to section titles, brand rows, or marketing claims. Use typographic index numerals (`01 /`, `02 /`), `1px` hairlines, and crisp directional glyphs (`→`, `↗`, `+`, `×`).
3. **NO generic AI hero formulas:** No dark gradient overlays over full-bleed photos with 4 KPI stat boxes underneath.
4. **NO repetitive 3×3 symmetric card grids:** Services, partner brands, reviews, and studio artists MUST use asymmetric Swiss 12-column layouts or horizontal hairline-ruled index tables.
5. **NO cliché AI marketing copy:** Ban phrases such as *"Where Classic Artistry Meets Modern Luxury"*, *"Services Crafted Around You"*, *"Elevate Your Experience"*, or *"Unlock Your Glow"*. Use crisp, factual, studio-grade editorial copy.
6. **NO gaudy floating round bubbles blocking content/footer:** Concierge & WhatsApp controls sit in a disciplined, rectangular architectural dock with clear breathing room above the footer.

## 3. Color System (Adaptive Light & Dark via CSS `light-dark()`)
| Role | Light Mode (Gallery) | Dark Mode (Obsidian Atelier) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-page` | `#FAF9F6` | `#090A09` | Primary canvas |
| `--bg-elevated` | `#FFFFFF` | `#111312` | Interactive panels, drawers |
| `--bg-subtle` | `#F1EFEA` | `#161917` | Subtle hover rows & secondary blocks |
| `--text-primary` | `#0C0C0C` | `#F5F4F0` | Display headlines, primary ink |
| `--text-secondary` | `#4A4A46` | `#A6ABA6` | Body prose |
| `--text-muted` | `#5C5C56` | `#8F958F` | Mono captions, metadata (WCAG AA ≥ 5.5:1) |
| `--rule` | `rgba(12,12,12,0.14)` | `rgba(245,244,240,0.14)` | 1px structural hairlines |
| `--rule-strong` | `#0C0C0C` | `#F5F4F0` | Active borders & focused frames |
| `--accent-botanical` | `#16382E` | `#1E4D3F` | **Women Atelier primary CTA (Official 2027–28 Green)** |
| `--accent-oxblood` | `#781224` | `#961B31` | **Men's Grooming Experience CTA (Official 2027–28 Oxblood)** |
| `--accent-botanical-ink` | `#FAF9F6` | `#FAF9F6` | Text on primary CTA blocks |

## 4. Typography & Scale
- **Display & UI Sans (`--font-sans`):** `Space Grotesk` (weights 400, 500, 600, 700). Display titles use uppercase/tight tracking (`-0.04em` to `-0.05em`) and tight leading (`0.88`–`0.96`).
- **Technical Metadata & Numerals (`--font-mono`):** `IBM Plex Mono` (weights 400, 500) at `11px`–`12px` uppercase tracking `0.12em` for section indices (`01 /`), durations, coordinates, live IST status, and `tabular-nums` ₹ prices.
- **Scale Contrast:** Maintain at least a 5:1 visual scale ratio between flagship display titles and technical mono metadata.

## 5. Layout, Interaction & Accessibility
- **Grid:** Max width `1440px` (`max-w-[1440px]`), horizontal padding `px-4 sm:px-8 lg:px-12`, explicit `1px` hairline structural dividers separating macro bands.
- **Interactive Signature:** The Home hero includes a live inline service selector with an architectural booking summary box and solid botanical green `BOOK APPOINTMENT →` block.
- **Accessibility & Performance:** Maintain Lighthouse **100/100** across Accessibility, Best Practices, and SEO; native `<dialog>` and `color-scheme` + `light-dark()` per Modern Web Guidance; `fetchPriority="high"` strictly on the primary hero LCP image.
- **Attribution & i18n:** Preserve 4-language support (`EN`, `ગુજરાતી`, `हिन्दी`, `ES`), Light/Dark mode selector, and clean **OrangeVibe** footer attribution (`https://orangevibe.studio/`).
