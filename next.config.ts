import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Images replaced in the editor are served from the Vercel Blob store.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  // The earlier site's pages now live as sections of the homepage. Temporary
  // (307) so they can come back as pages without browsers holding on to it.
  async redirects() {
    return [
      { source: "/contact", destination: "/#book", permanent: false },
      { source: "/apply-now", destination: "/#book", permanent: false },
      { source: "/pricing", destination: "/#book", permanent: false },
      { source: "/security", destination: "/#security", permanent: false },
    ];
  },
  async headers() {
    // The editor and its API are private: never indexed or cached by browsers.
    const privateHeaders = [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Cache-Control", value: "no-store" },
    ];
    return [
      { source: "/editor/:path*", headers: privateHeaders },
      { source: "/editor", headers: privateHeaders },
      { source: "/api/:path*", headers: privateHeaders },
    ];
  },
};

export default nextConfig;
