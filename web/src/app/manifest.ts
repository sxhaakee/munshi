import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Munshi: AI data analyst for Indian shops",
    short_name: "Munshi",
    description: "Ask your sales sheets and bills questions in your own language. Every number checked.",
    start_url: "/app?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F3E9D7",
    theme_color: "#F3E9D7",
    categories: ["business", "finance", "productivity"],
    lang: "en-IN",
    icons: [
      { src: "/icons/munshi-face-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/munshi-face-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/munshi-face-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Ask a question", short_name: "Ask", url: "/app?source=shortcut", icons: [{ src: "/icons/munshi-face-192.png", sizes: "192x192" }] },
      { name: "Upload a sheet or bill photo", short_name: "Upload", url: "/app?upload=1", icons: [{ src: "/icons/munshi-face-192.png", sizes: "192x192" }] },
    ],
  };
}
