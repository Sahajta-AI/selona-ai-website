import Image from "next/image";
import Link from "next/link";
import type { Content } from "@/lib/content/paths";
import { MobileMenu } from "./MobileMenu";
import "./chrome.css";

// Sticky top bar: logo, section links and one call to action. It turns to frosted
// glass once the page scrolls (the class is set by the motion layer).
export function Header({ header, brand }: { header: Content["shared"]["header"]; brand: Content["shared"]["brand"] }) {
  return (
    <header className="v3-chrome v3-header">
      <nav aria-label="Main" className="v3-header-in">
        <Link href="/" aria-label={brand.homeLabel} className="v3-header-logo">
          <Image src={brand.logoSrc} alt={brand.logoAlt} width={147} height={30} priority />
        </Link>
        <ul className="v3-header-links">
          {header.links.map((l, i) => (
            <li key={i}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
        <div className="v3-header-end">
          <a href={header.cta.href} className="v3-btn v3-btn--sm v3-header-cta">
            {header.cta.label}
          </a>
          <MobileMenu links={header.links} cta={header.cta} />
        </div>
      </nav>
    </header>
  );
}
