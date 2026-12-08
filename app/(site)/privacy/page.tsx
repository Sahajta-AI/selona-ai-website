import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { LegalPage } from "@/components/v3/LegalPage";

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getContent()).privacy.meta, alternates: { canonical: "/privacy" } };
}

export default async function PrivacyPage() {
  return <LegalPage t={(await getContent()).privacy} />;
}
