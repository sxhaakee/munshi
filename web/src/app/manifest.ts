import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Munshi: AI data analyst for Indian shops",
    short_name: "Munshi",
    description: "Ask your sales sheet questions in Hindi or English.",
    start_url: "/app",
    display: "standalone",
    background_color: "#F3E9D7",
    theme_color: "#B3261E",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
