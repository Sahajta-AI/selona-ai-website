import type { ReactNode } from "react";
import { Header } from "@/components/v3/Header";
import { Footer } from "@/components/v3/Footer";
import { getContent, isEditing } from "@/lib/content";
import { EditOverlay } from "@/components/editor/EditOverlay";
import "@/components/v3/v3.css";

// The site's header and footer around a page. The editor's own screens don't use it.
export async function SiteChrome({ children }: { children: ReactNode }) {
  const c = await getContent();
  return (
    <>
      <Header header={c.shared.header} brand={c.shared.brand} />
      <main className="flex-1">{children}</main>
      <Footer footer={c.shared.siteFooter} brand={c.shared.brand} />
      {(await isEditing()) ? <EditOverlay /> : null}
    </>
  );
}
