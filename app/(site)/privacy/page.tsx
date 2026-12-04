import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { Eyebrow } from "@/components/v3/parts";
import "@/components/v3/legal.css";

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getContent()).privacy.meta, alternates: { canonical: "/privacy" } };
}

// The privacy policy, set in the homepage's type: a reading column on white.
export default async function PrivacyPage() {
  const t = (await getContent()).privacy;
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
