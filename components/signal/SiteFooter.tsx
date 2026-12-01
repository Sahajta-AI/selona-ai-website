import Image from "next/image";
import type { Content } from "@/lib/content/paths";

// Footer from the Homepage 2.0 design.
export function SiteFooter({ footer, brand }: { footer: Content["shared"]["siteFooter"]; brand: Content["shared"]["brand"] }) {
  return (
    <footer className="sg-chrome" style={{ background: "#0C1424", color: "#A3A9B3", padding: "64px 24px 40px", fontSize: 17 }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between" }}>
        <div style={{ flex: "1 1 280px" }}>
          <p style={{ margin: 0 }}>
            <span style={{ display: "inline-flex", background: "#FFFFFF", borderRadius: 12, padding: "10px 14px" }}>
              <Image src={brand.logoSrc} alt={brand.logoAlt} width={128} height={26} style={{ height: 26, width: "auto", display: "block" }} />
            </span>
          </p>
          <p style={{ margin: "12px 0 0", maxWidth: 300, fontSize: 15 }}>{footer.tagline}</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 56, fontSize: 15 }}>
          {footer.columns.map((col, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <p style={{ margin: 0, fontWeight: 600, color: "#F9FAFC" }}>{col.title}</p>
              {col.links.map((l, j) => (
                <a key={j} href={l.href} style={{ color: "#A3A9B3", textDecoration: "none" }}>
                  {l.label}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p style={{ maxWidth: 1240, margin: "48px auto 0", paddingTop: 24, borderTop: "1px solid #2D3546", fontSize: 13, color: "#8B919C" }}>
        {footer.copyright}
      </p>
    </footer>
  );
}
