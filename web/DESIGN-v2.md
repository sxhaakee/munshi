# Munshi landing v2: "Ek din, ek dukaan" (one day, one shop)

v1 (DESIGN.md) set the palette, fonts and the bahi-khata hero. v2 makes the whole page feel like walking into an Indian shop: objects you can almost touch, festive light, street craft, and many Indian languages, while staying premium and calm. Think *a museum-quality Indian craft brand* (Jaypore, Good Earth, Nicobar, Paper Boat) built by a top motion studio. Still never: purple gradients, glowing AI orbs, robots, stock 3D blobs, fake testimonials, fake logos, emojis.

## Cultural guardrails (non-negotiable)
- Secular and festive, not religious: diyas, rangoli, toran, kites, marigolds and brass are welcome; **no deities, idols, temples, religious scripts or symbols, no swastika, no Om**.
- **No drawn people or faces** (avoids caricature and stereotypes). Tell the story through objects, light and places.
- Use real scripts correctly. Devanagari via *Tiro Devanagari Hindi* or *Yatra One*; Kannada via *Noto Serif Kannada*; Tamil via *Noto Serif Tamil*; Bengali via *Noto Serif Bengali* (next/font/google, only the subsets needed).
- Regional nod to the founder's home, coastal Karnataka: **Mangalore terracotta roof tiles**, coconut palms, the sea at dusk.

## The objects (hand-built inline SVG components, reusable, in web/src/components/bharat/)
| Component | What it is | Motion |
|---|---|---|
| `Diya` | clay oil lamp with a flame | flame flickers (random scale/skew/opacity loop, each diya out of phase), warm glow |
| `Jharokha` | carved Rajasthani arched window frame (cusped arch, jaali lattice side panels) | frames the hero scene; light shafts through the jaali drift slowly |
| `Rangoli` | concentric petal mandala (8-fold symmetry) in haldi, sindoor, marigold, mor, white | draws itself stroke-by-stroke (DrawSVG), then the colours fill outward ring by ring |
| `Kolam` | (exists) dot-grid line kolam | draws on scroll |
| `Toran` | (exists) marigold and mango-leaf garland | gentle sway |
| `Patang` | Indian paper kite with tail and manja string | drifts on a MotionPath, slight tilt |
| `Taraazu` | brass balance scale | pans tilt with scroll (see Trust) |
| `Tala` | (exists) Aligarh brass padlock | shackle clicks shut in view |
| `ShopShutter` | rolling steel shutter of an Indian shop | rolls up to reveal the shop (scrubbed) |
| `KiranaCounter` | wooden counter, glass jars of dal/rice/spices, steel dabbas, brass scale, a UPI QR stand (blank QR pattern, no brand) | jars catch light; QR stand pulses once with a soft "ting" ring (visual only) |
| `ChaiGlass` | cutting-chai glass with steam | steam curls (MotionPath, looping, subtle) |
| `MangaloreTiles` | terracotta roof-tile repeating band | used as section edge and footer roofline |
| `Palms` | coconut palm silhouettes | parallax in footer |
| `TruckArtSign` | painted signboard card with truck-art borders (bright chevrons, scallops, little flowers), hand-lettered style headline | hover: slight swing on a nail |
| `MarigoldPetals` | 10–14 petals drifting across the viewport (ambient layer) | GSAP, slow fall + rotation, paused when tab hidden or off-screen; off under reduced motion |

## Page structure
1. **Intro** (first visit only, sessionStorage; max 1.0s; skipped under reduced motion): a small rangoli draws at the centre of a khadi screen, then the screen splits like doors to the hero. Must never delay hero text by more than 1.0s total.
2. **Nav**: brass-plate logo chip, a thin rangoli-dot border underline, sindoor "Start free".
3. **Hero (dusk)**: background is a dusk gradient (saffron → marigold → soft indigo), Toran across the top, two Patang kites drifting high on the right, a row of 5 Diyas along the bottom edge. The existing BahiKhataScene sits **inside a Jharokha** frame on the right. Left: eyebrow; the brand line **"Munshi"** that cycles through scripts every ~2.2s with a soft blur/mask crossfade: *Munshi · मुंशी · ಮುನ್ಷಿ · முன்ஷி · মুন্সি*; headline "Your munshi, now answers back."; "हिसाब अब सवाल से।"; sub; CTAs. Hero text visible within 1s (keep v1 polish rules).
4. **Made for** (replaces the plain strip): 4 **TruckArtSign** boards hanging on nails: *Kirana & retail*, *D2C brands*, *Distributors*, *CAs & accountants*, each with a one-line use case. Truck-art colour pops are allowed only here.
5. **Story** (exists): the bahi-khata photo section ("सौ साल का भरोसा"). Keep.
6. **Ek din, ek dukaan** (NEW signature section): horizontal scroll, pinned (ScrollTrigger, scrub), 4 full-height panels, a sky gradient that changes from morning to night across the scroll, and a progress kolam line along the bottom:
   - *Subah (morning)*: ShopShutter rolls up revealing KiranaCounter; ChaiGlass steaming. Copy: "Open shop. Upload last month's sheet."
   - *Dopahar (afternoon)*: the UPI stand pulses, ledger rows tick in. Copy: "Sales pour in, by UPI and cash."
   - *Shaam (evening)*: diyas light one by one, the counter glows. Copy: "Ask: 'Aaj sabse zyada kya bika?' (what sold most today?)"
   - *Raat (night)*: shutter half down, Munshi's answer card with a mini teal chart and the SQL chip. Copy: "Munshi answers, with the proof."
   Mobile (<768px): no horizontal scroll; the 4 panels stack vertically with simple reveals.
7. **How it works** (exists, pinned 3 steps): keep, restyle the step cards with a brass hairline and a small kolam bullet.
8. **Trust: "Do taale, ek chaabi nahi"** (exists): add the **Taraazu** centre stage: as you scroll, the left pan "Speed" and right pan "Safety" swing and settle level; the Tala and the 4 trust cards around it.
9. **Demo replay** (exists): place the chat replica on a **jute mat** texture card with a brass bezel.
10. **Pricing** (exists): ledger pages; add small haldi-kumkum dot pairs at the top; the Pro card gets a circular sindoor **"शुभ" rubber-stamp** that thumps in (scale 1.4→1 + slight rotation) when in view.
11. **Final CTA**: a large **Rangoli** draws itself and fills with colour as it scrolls into view, the headline "Hisaab-kitaab, bina sar-dard." sits in its centre, diyas flank the CTA button.
12. **Footer**: MangaloreTiles roofline at the top edge, Palms silhouettes with slow parallax over an indigo-to-night gradient with a thin sea horizon line, "Made in Mangaluru, India", links.

## Ambient polish
- Cursor glow (desktop, pointer:fine only): a soft warm diya-light radial following the cursor at low opacity (mix-blend soft-light), never on touch.
- Magnetic primary buttons; buttons press like rubber stamps (scale .97 + shadow).
- Section transitions use the Kolam or Mangalore tile bands, never plain lines.
- Paper grain overlay stays (v1).

## Engineering rules (same as v1, plus)
- GSAP only (ScrollTrigger, SplitText, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin, CustomEase); `useGSAP` with scope; kill everything on unmount; pause infinite loops with ScrollTrigger `toggleActions` or IntersectionObserver when off-screen; `document.visibilitychange` pause for the petals.
- Transform/opacity/stroke only; 60fps; no layout shift; server HTML shows final states; reduced motion → static final states, no loops, no pin/horizontal scroll.
- Client islands lazy-mounted below the fold (next/dynamic or a tiny in-view mount helper) so the hero JS stays small.
- Only reference image files that exist in web/public/landing/ (today: bahi-khata-desk.jpg).
- Accessibility: decorative SVG `aria-hidden`, real text for every message, colour contrast AA, focus rings in haldi.
