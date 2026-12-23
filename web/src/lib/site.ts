/** Single source for public site facts used by metadata, sitemap, JSON-LD and the blog. */
export const SITE = {
  url: "https://munshi.shop",
  name: "Munshi",
  title: "Munshi: AI data analyst for Indian shops, in Hindi and English",
  description:
    "Upload your sales sheet and ask questions in Hindi, English or Hinglish. Munshi gives the exact number, a chart and the SQL behind it, and never shows your customers' personal data to the AI. Free to start.",
  ogImage: { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Munshi, the AI data analyst for Indian shops" },
  author: { name: "Mohammed Shakeeb", url: "https://shakeebportfolio.vercel.app" },
  keywords: [
    "AI data analyst India",
    "kirana sales analysis",
    "Excel sales report in Hindi",
    "ask questions to Excel",
    "AI for small business India",
    "sales data analysis tool",
    "Hinglish AI",
    "bahi khata AI",
    "CSV to chart",
    "text to SQL",
  ],
} as const;
