import { Eyebrow } from "./parts";
import type { Content } from "@/lib/content/paths";
import "./legal.css";

type Legal = Omit<Content["privacy"], "updated"> & {
  updated?: string;
  links?: { label: string; href: string }[];
};

// A reading page (privacy, terms, about), set in the homepage's type: a
// reading column on white. About has no date and ends on a row of links.
export function LegalPage({ t }: { t: Legal }) {
  return (
    <div className="v3">
      <article className="v3-legal">
        <div className="v3-legal-col">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="v3-h2 v3-legal-h">{t.heading}</h1>
          {t.updated ? <p className="v3-legal-date">{t.updated}</p> : null}
          <p className="v3-lead v3-legal-intro">{t.intro}</p>
          {t.sections.map((section, si) => (
            <section key={si} className="v3-legal-part">
              <h2 className="v3-legal-sub">{section.heading}</h2>
              {section.paragraphs.map((paragraph, pi) => (
                <p key={pi}>{paragraph}</p>
              ))}
              {section.list.length > 0 ? (
                <ul>
                  {section.list.map((item, li) => (
                    <li key={li}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
          {t.links && t.links.length > 0 ? (
            <p className="v3-legal-links">
              {t.links.map((l, i) => {
                const external = /^https?:/.test(l.href);
                return (
                  <a
                    key={i}
                    href={l.href}
                    className={i === 0 ? "v3-btn v3-btn--lg" : "v3-legal-link"}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {l.label}
                  </a>
                );
              })}
            </p>
          ) : null}
        </div>
      </article>
    </div>
  );
}
