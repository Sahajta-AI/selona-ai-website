import type { MetadataRoute } from "next";

// The homepage carries the whole story; about, privacy and terms are the other pages.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://selona.ai/", changeFrequency: "monthly", priority: 1 },
    { url: "https://selona.ai/about", changeFrequency: "monthly", priority: 0.5 },
    { url: "https://selona.ai/privacy", changeFrequency: "yearly", priority: 0.3 },
    { url: "https://selona.ai/terms", changeFrequency: "yearly", priority: 0.3 },
  ];
}
