"use client";

import dynamic from "next/dynamic";

export const DynamicAmbientLayer = dynamic(() =>
  import("./AmbientLayer").then((mod) => mod.AmbientLayer),
);

export const DynamicMadeForSection = dynamic(() =>
  import("./MadeForSection").then((mod) => mod.MadeForSection),
);

export const DynamicKolamPath = dynamic(() =>
  import("./KolamPath").then((mod) => mod.KolamPath),
);

export const DynamicStorySection = dynamic(() =>
  import("./StorySection").then((mod) => mod.StorySection),
);

export const DynamicEkDinEkDukaan = dynamic(() =>
  import("./EkDinEkDukaan").then((mod) => mod.EkDinEkDukaan),
);

export const DynamicHowItWorks = dynamic(() =>
  import("./HowItWorks").then((mod) => mod.HowItWorks),
);

export const DynamicTrustSection = dynamic(() =>
  import("./TrustSection").then((mod) => mod.TrustSection),
);

export const DynamicDemoReplay = dynamic(() =>
  import("./DemoReplay").then((mod) => mod.DemoReplay),
);

export const DynamicLandingPricing = dynamic(() =>
  import("../LandingPricing").then((mod) => mod.LandingPricing),
);

export const DynamicFinalCta = dynamic(() =>
  import("./FinalCta").then((mod) => mod.FinalCta),
);

export const DynamicLandingFooter = dynamic(() =>
  import("./LandingFooter").then((mod) => mod.LandingFooter),
);
