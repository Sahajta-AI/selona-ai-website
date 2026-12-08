import { Eyebrow } from "./parts";
import type { Content } from "@/lib/content/paths";
import "./legal.css";

type Legal = Content["privacy"];

// A legal page (privacy, terms), set in the homepage's type: a reading column on white.
export function LegalPage({ t }: { t: Legal }) {
  return (
    <div className="v3">
      <article className="v3-legal">
        <div className="v3-legal-col">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="v3-h2 v3-legal-h">{t.heading}</h1>
          <p className="v3-legal-date">{t.updated}</p>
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
        </div>
      </article>
    </div>
  );
}
