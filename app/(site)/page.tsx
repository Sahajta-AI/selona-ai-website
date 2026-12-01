import type { Metadata } from "next";
import { getContent, isEditing } from "@/lib/content";
import { V3Motion } from "@/components/v3/V3Motion";
import { Hero } from "@/components/v3/Hero";
import "@/components/v3/hero.css";
import { Ask, Integrations, Problem, Why, How } from "@/components/v3/sections-a";
import { Capabilities, YourWay, Calculator, Deployment, Compare } from "@/components/v3/sections-b";
import { Audiences, Control, Proof, Book, Questions } from "@/components/v3/sections-c";

// Own title and description under new keys, so an older saved site title can't replace them.
export async function generateMetadata(): Promise<Metadata> {
  const { meta } = (await getContent()).home;
  return { title: { absolute: meta.title }, description: meta.description };
}

// The questions section as FAQ structured data, for search and answer engines.
function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

// Homepage 3.0: Rahul's content and structure, Selona's colours, the water ball
// from the July site. Every word comes from content/defaults.json (home.*), so it
// stays editable in the editor and through the Claude connector.
export default async function Home() {
  const { home } = await getContent();
  const editing = await isEditing();
  return (
    <div className="v3">
      <Hero top={home.top} proof={home.proof} integrations={home.integrations} />
      <Integrations s={home.integrations} />
      <Ask s={home.ask} />
      <Problem s={home.problem} />
      <Why s={home.why} />
      <How s={home.how} />
      <Capabilities s={home.capabilities} />
      <YourWay s={home.yourWay} />
      <Calculator s={home.calculator} />
      <Deployment s={home.deployment} />
      <Compare s={home.compare} />
      <Audiences s={home.audiences} />
      <Control s={home.control} />
      <Proof s={home.proof} />
      <Book s={home.book} />
      <Questions s={home.questions} />
      {editing ? null : (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(home.questions.items)).replace(/</g, "\\u003c") }}
        />
      )}
      {editing ? null : <V3Motion />}
    </div>
  );
}
