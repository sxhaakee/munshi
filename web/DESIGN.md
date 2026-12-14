# Munshi landing redesign: "From bahi-khata to AI"

A selling page that feels unmistakably Indian and premium, like a well-made Indian brand (think Jaypore, Good Earth, Paper Boat) crossed with a top SaaS launch page. **Not** generic AI-startup slop: no purple gradients, no glowing orbs, no floating 3D blobs, no stock robots, no fake testimonials or fake logos, no emojis. Every visual is hand-built SVG/CSS so it is crisp, light and fast.

## The idea
For a hundred years the Indian *munshi* kept a business's accounts in the red cloth **bahi-khata** ledger, opened with "शुभ लाभ" (shubh labh) on the first page. Munshi is that ledger, now one you can ask questions. The page's story: the ledger opens, its handwritten rows turn into live charts.

## Palette (CSS variables in globals.css; keep contrast AA)
| Token | Hex | Use |
|---|---|---|
| `--khadi` | `#F6EFE3` | page background (handmade paper) |
| `--khadi-deep` | `#EDE2CF` | alternate section bg, ledger page |
| `--ink` | `#1F1A17` | text |
| `--ink-soft` | `#5B5048` | secondary text |
| `--sindoor` | `#B3261E` | bahi-khata cloth, primary buttons |
| `--haldi` | `#E3A018` | turmeric highlight, underlines |
| `--marigold` | `#F28C28` | toran flowers, small accents |
| `--neel` | `#23395B` | indigo: headings on cards, footer |
| `--mor` | `#0F6E6E` | peacock teal: data/chart colour |
| `--zari` | `#C9A227` | gold thread, borders |
Primary button: sindoor bg, khadi text; hover deepens + subtle gold inner border. Links underline in haldi.

## Type (next/font/google)
- Display: **Fraunces** (variable, use soft/optical sizing) for big headlines.
- Body/UI: **Inter**.
- Devanagari accents: **Tiro Devanagari Hindi** (शुभ लाभ, मुंशी, हिसाब).
- Numbers/SQL: **JetBrains Mono** (already set up).

## Texture and ornament (SVG, subtle, never busy)
- **Paper grain**: tiny inline SVG noise filter over the body at ~4% opacity.
- **Block-print border** (Sanganeri/ajrakh-style repeating motif) as an SVG pattern strip between sections.
- **Kolam**: a dot-grid kolam drawn with one continuous line; animated with DrawSVGPlugin on scroll.
- **Toran**: a marigold and mango-leaf garland across the top of the hero, swaying gently (GSAP yoyo, 6–8s, sine.inOut).
- No swastika, religious idols or deities; keep it cultural, warm and secular. "शुभ लाभ" is fine.

## Sections (top to bottom)
1. **Nav**: BrandLogo (add a tiny ledger mark) + "मुंशी" in Devanagari beside "Munshi", links (How it works, Trust, Pricing), Sign in, "Start free" button.
2. **Hero** (full viewport): left: eyebrow "AI data analyst for Indian businesses"; headline in Fraunces, split by line with SplitText and revealed with a mask (yPercent 100 → 0, stagger 0.08, expo.out): **"Your munshi, now answers back."**; under it in Devanagari: **"हिसाब अब सवाल से।"** (accounts, now by asking); sub: "Upload your sales sheet. Ask in plain English, Hindi or Hinglish. Get the number, the chart and the SQL, with your customers' personal data never shown to the AI."; CTAs: "Start free · 50 questions" (magnetic hover) + "See how it works". Right: the **bahi-khata SVG scene**, a GSAP timeline on load:
   1. The red cloth ledger with the gold string slides up and settles (0.8s, expo.out).
   2. The string unties (stroke/path tween), the cover swings open (3D rotateY with perspective, transform-origin left).
   3. The ruled page shows "शुभ लाभ" at the top and 4 handwritten rows (city · ₹ amount) drawn in with DrawSVG like ink.
   4. The ₹ amounts lift off the page and become 4 teal bars that grow from the baseline (scaleY, stagger), with values counting up.
   5. A small chat pill types "Which city sold the most this Diwali?" then a reply "Mangaluru, ₹3.2 lakh." Loop idle micro-motion afterwards (bars breathe ±2%).
3. **Built for** strip: Kirana & retail · D2C brands · Distributors · CAs & accountants: simple line icons, block-print divider below.
4. **How it works** (pinned ScrollTrigger section, 3 steps, progress line drawn as kolam path): ① *Upload your sheet* (an Excel/CSV card drops into the ledger) ② *Ask in your words* (chat bubble, Hindi/English toggle) ③ *See the proof* (answer + chart + collapsible SQL + "Safety check passed" seal). Each step crossfades/slides; the pinned visual is one SVG/React composition whose parts animate on scroll scrub.
5. **Trust: "Do taale, ek chaabi nahi"** (two locks, no master key): a traditional brass padlock illustration (SVG), and 4 cards: Read-only by design · Personal data never reaches the AI · Every step logged · It fixes its own mistakes. Cards reveal with stagger on scroll.
6. **Live demo strip**: a non-interactive, auto-playing replica of the real chat UI (agent steps ticking with ms, a bar chart) to show the product honestly.
7. **Pricing**: cards styled as ledger pages (ruled lines, red margin line, torn top edge via SVG mask), prices in ₹ with Indian formatting (₹999, ₹4,999), data from the existing `LandingPricing` / GET /billing/plans. Pro card has a zari (gold) border and "Most popular".
8. **Final CTA**: big Fraunces line "Hisaab-kitaab, bina sar-dard." with the toran again and the sindoor button.
9. **Footer**: kolam border, neel background, "Made in Mangaluru, India", links.

## Motion rules (this is what makes it world class)
- GSAP only (`gsap`, `@gsap/react` `useGSAP`, plugins: ScrollTrigger, SplitText, DrawSVGPlugin, CustomEase, MotionPathPlugin). Register plugins once in `src/lib/gsap.ts` (client-only).
- Eases: `expo.out` for reveals, `power3.inOut` for transitions, a CustomEase "ink" for drawing. Durations 0.6–1.2s; stagger 0.05–0.1.
- Animate **transform and opacity only** (and stroke-dashoffset via DrawSVG). No layout-shifting properties. 60fps on a mid-range Android phone.
- Every animated element has a correct static final state in the HTML so the page reads fine with JS off.
- `prefers-reduced-motion: reduce` → no scroll scrub, no loops; show final states with simple fades.
- Mobile first: hero stacks (scene under text, smaller), pinned section becomes a simple vertical sequence under 768px.
- Clean up all timelines/ScrollTriggers on unmount (useGSAP scope).

## Also restyle (no logic changes)
Apply the palette and fonts to `/login`, `/signup`, `/app`, `/billing` and shared components (primary = sindoor, data/chart colour = mor teal, backgrounds khadi, cards white with zari hairline borders) so the product feels like the same brand. Do not change any data fetching, API calls, types or behaviour.
