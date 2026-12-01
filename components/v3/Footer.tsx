import Image from "next/image";
import Link from "next/link";
import type { Content } from "@/lib/content/paths";

// Night footer: light logo, tagline, link columns, copyright.
export function Footer({ footer, brand }: { footer: Content["shared"]["siteFooter"]; brand: Content["shared"]["brand"] }) {
  return (
    <footer className="v3-chrome v3-footer">
      <div className="v3-footer-in">
        <div className="v3-footer-brand">
          <Link href="/" aria-label={brand.homeLabel}>
            <Image src="/brand/selona-logo-light.svg" alt={brand.logoAlt} width={137} height={28} />
          </Link>
          <p>{footer.tagline}</p>
        </div>
        <div className="v3-footer-cols">
          {footer.columns.map((col, i) => (
            <div key={i}>
              <p className="v3-footer-title">{col.title}</p>
              <ul>
                {col.links.map((l, j) => (
                  <li key={j}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="v3-footer-base">
        <p>{footer.copyright}</p>
      </div>
    </footer>
  );
}
