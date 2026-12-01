import Image from "next/image";
import Link from "next/link";
import type { Content } from "@/lib/content/paths";

// Top bar from the Homepage 2.0 design: logo, section links, webinar and walkthrough buttons.
export function SiteHeader({ header, brand }: { header: Content["shared"]["header"]; brand: Content["shared"]["brand"] }) {
  return (
    <header className="sg-chrome sg-header" style={{ padding: "0 24px", borderBottom: "1px solid #E4E8EF", background: "#F9FAFC", color: "#0C1424" }}>
      <nav
        aria-label="Main"
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          padding: "18px 0",
        }}
      >
        <Link href="/" aria-label={brand.homeLabel} style={{ display: "inline-flex", alignItems: "center" }}>
          <Image src={brand.logoSrc} alt={brand.logoAlt} width={147} height={30} priority style={{ height: 30, width: "auto", display: "block" }} />
        </Link>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 26, fontSize: 15, fontWeight: 500 }}>
          {header.links.map((l, i) => (
            <a key={i} href={l.href} style={{ color: "#5D6878", textDecoration: "none" }}>
              {l.label}
            </a>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a href={header.webinar.href} className="sg-btn-outline" style={{ fontSize: 15, padding: "11px 18px" }}>
            {header.webinar.label}
          </a>
          <a href={header.cta.href} className="sg-btn" style={{ fontSize: 15, padding: "11px 20px" }}>
            {header.cta.label}
          </a>
        </div>
      </nav>
    </header>
  );
}
