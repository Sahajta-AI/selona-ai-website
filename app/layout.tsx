import type { Metadata } from "next";
import { Inter, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { getContent, getContentVersion } from "@/lib/content";

// Inter and Satoshi are the older pages' type (globals.css). The homepage and the
// site chrome don't use them, so they are not preloaded: they load only on pages
// that draw text in them.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Homepage 3.0 type: an editorial display serif for headings, a quiet grotesk
// for reading and interface, and a mono kept for codes inside product views.
// Newsreader is self-hosted as one static cut (weight 400 at its 72pt display
// optical size, Latin): 22 KB instead of the 132 KB variable file, and every
// heading on the site uses exactly this cut.
const newsreader = localFont({
  variable: "--font-newsreader",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  src: [{ path: "../public/fonts/newsreader-400-display.woff2", weight: "400", style: "normal" }],
});
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  preload: false,
});

const satoshi = localFont({
  variable: "--font-satoshi",
  display: "swap",
  preload: false,
  src: [
    { path: "../public/fonts/satoshi-500.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/satoshi-700.woff2", weight: "700", style: "normal" },
  ],
});

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = (await getContent()).shared;
  return {
    metadataBase: new URL("https://selona.ai"),
    title: { default: meta.title, template: meta.titleTemplate },
    description: meta.description,
    // Link previews (WhatsApp, LinkedIn, Slack, X); the image is app/opengraph-image.png
    openGraph: { type: "website", siteName: "Selona", locale: "en_GB" },
    twitter: { card: "summary_large_image" },
    // which content version this page shows (the editor waits for it after Publish)
    other: { "content-version": await getContentVersion() },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${satoshi.variable} ${newsreader.variable} ${hanken.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
