import type { MetadataRoute } from "next";

// The homepage carries the whole story; the privacy policy is the one other page.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://selona.ai/", changeFrequency: "monthly", priority: 1 },
    { url: "https://selona.ai/privacy", changeFrequency: "yearly", priority: 0.3 },
  ];
}
