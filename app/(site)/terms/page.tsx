import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { LegalPage } from "@/components/v3/LegalPage";

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getContent()).terms.meta, alternates: { canonical: "/terms" } };
}

export default async function TermsPage() {
  return <LegalPage t={(await getContent()).terms} />;
}
