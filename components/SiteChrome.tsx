import type { ReactNode } from "react";
import { SiteHeader } from "@/components/signal/SiteHeader";
import { SiteFooter } from "@/components/signal/SiteFooter";
import { getContent, isEditing } from "@/lib/content";
import { EditOverlay } from "@/components/editor/EditOverlay";
import "@/components/signal/signal.css";

// The site's header and footer around a page. The editor's own screens don't use it.
export async function SiteChrome({ children }: { children: ReactNode }) {
  const c = await getContent();
  return (
    <>
      <SiteHeader header={c.shared.header} brand={c.shared.brand} />
      <main className="flex-1">{children}</main>
      <SiteFooter footer={c.shared.siteFooter} brand={c.shared.brand} />
      {(await isEditing()) ? <EditOverlay /> : null}
    </>
  );
}
