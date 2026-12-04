import Link from "next/link";
import { getContent } from "@/lib/content";
import { SiteChrome } from "@/components/SiteChrome";
import "@/components/v3/legal.css";

export default async function NotFound() {
  const t = (await getContent()).notFound;
  return (
    <SiteChrome>
      <div className="v3">
        <section className="v3-legal v3-missing">
          <p className="v3-missing-code">{t.code}</p>
          <h1 className="v3-h2 v3-missing-h">{t.heading}</h1>
          <p className="v3-lead v3-missing-body">{t.body}</p>
          <div className="v3-missing-actions">
            <Link href="/" className="v3-btn">
              {t.home}
            </Link>
            <Link href="/#book" className="v3-link">
              {t.contact}
            </Link>
          </div>
        </section>
      </div>
    </SiteChrome>
  );
}
