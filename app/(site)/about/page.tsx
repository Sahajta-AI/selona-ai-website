import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { LegalPage } from "@/components/v3/LegalPage";

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getContent()).about.meta, alternates: { canonical: "/about" } };
}

export default async function AboutPage() {
  return <LegalPage t={(await getContent()).about} />;
}
