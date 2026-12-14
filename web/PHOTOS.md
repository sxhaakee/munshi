# Photo integration (Part 3)

Real editorial photos now live in `web/public/landing/` (all generated to the DESIGN-v2 art direction, no people, no text). Use them with `next/image` (`fill` + `sizes`, quality 75–80, `placeholder` none, never `priority` except where noted), always with a gradient scrim so text stays AA-legible. The SVG objects stay: photos are the *stage*, SVG objects and UI cards are the *actors* on top.

| File | Size | Where | How |
|---|---|---|---|
| `chai-counter.webp` | 1536×1024 | Ek din panel 1 **Subah** | full-panel background; ShopShutter SVG rolls up over it at the start of the panel (the photo is revealed behind the shutter); ChaiGlass SVG steam can be dropped (the photo has real steam) |
| `ledger-open.webp` | 1536×1024 | Ek din panel 2 **Dopahar** | background; overlay a translucent ledger card where rows tick in + the UPI stand pulse |
| `diyas-dusk.webp` | 1672×941 | Ek din panel 3 **Shaam** | background; the question chip "Aaj sabse zyada kya bika?" floats in the empty sky; the SVG diyas row can be replaced by the photo's real diyas, add a subtle animated warm glow over the flames (radial gradient opacity flicker) |
| `kirana-dusk.webp` | 1672×941 | Ek din panel 4 **Raat** | background (shop interior under one bulb); Munshi's answer card (mini teal chart + SQL chip) sits in the empty left third; shutter half down from the top |
| `ledger-open-marigold.webp` | 1536×1024 | How it works | soft background behind the pinned visual at ~25% opacity with khadi scrim, or as the right panel's frame |
| `marigold-flatlay.webp` | 1672×941 | Final CTA | full-bleed background; the self-drawing Rangoli and the headline sit in the empty cream centre |
| `mangalore-rooftops.webp` | 1914×822 (ultra-wide) | Footer | top band of the footer (full width, ~45vh on desktop, cropped `object-position: center 60%`), slow parallax; fade into the indigo footer body; keep the MangaloreTiles SVG as the divider above it; Palms SVG no longer needed if it clashes |
| `khadi-tile.jpg` | 512×512, 92 KB | page background | tile as `background-image` on body (and pricing cards) at low contrast, replacing the noise filter if it looks better; must not reduce text contrast |
| `bahi-khata-desk.jpg` | 1248×832 | Story section | already used |

Rules: the day-to-night sky interpolation in Ek din now tints a full-panel overlay (multiply/soft-light) on top of the photos instead of drawing the sky. Parallax on photos is subtle (yPercent ±6). Below 768px, panels stack, each photo at 4:5 crop with text below. Respect prefers-reduced-motion. Keep Lighthouse-friendly: lazy load every photo below the fold, correct `sizes`, no layout shift (fixed aspect wrappers).
