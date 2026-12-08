import type { Content } from "@/lib/content/paths";
import { FooterMark } from "./FooterMark";
import "./chrome.css";

// Light footer: the contact email and the link columns, then the giant
// official logo across the page, then the company line and tagline on one
// quiet line. A link whose address is still empty (waiting on a URL) is left
// out, so nothing points nowhere.
export function Footer({
  footer,
  brand,
  contact,
}: {
  footer: Content["shared"]["siteFooter"];
  brand: Content["shared"]["brand"];
  contact: Content["shared"]["contact"];
}) {
  return (
    <footer className="v3-chrome v3-footer">
      <div className="v3-footer-wrap">
        <div className="v3-footer-top">
          <p className="v3-footer-contact">
            <span className="v3-footer-label">{contact.enquiriesLabel}</span>
            <a className="v3-footer-email v3-uline" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </p>
          <nav className="v3-footer-cols">
            {footer.columns.map((col, i) => (
              <div key={i}>
                <h2 className="v3-footer-title">{col.title}</h2>
                <ul>
                  {col.links.filter((l) => l.href).map((l, j) => (
                    <li key={j}>
                      <a
                        className="v3-uline"
                        href={l.href}
                        {...(/^https?:/.test(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <FooterMark src={brand.logoSrc} alt={brand.logoAlt} />
        <div className="v3-footer-base">
          <p>
            {footer.copyright}
            {footer.address ? <span className="v3-footer-addr">{footer.address}</span> : null}
          </p>
          <p>{footer.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
