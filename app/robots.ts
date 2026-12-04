import type { MetadataRoute } from "next";

// Search engines may read the site; the editor and the API stay out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/editor", "/api/"] },
    sitemap: "https://selona.ai/sitemap.xml",
  };
}
