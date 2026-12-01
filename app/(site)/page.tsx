import type { Metadata } from "next";
import { getContent, isEditing } from "@/lib/content";
import { SignalMotion } from "@/components/signal/SignalMotion";
import "@/components/signal/motion.css";
import {
  Ask,
  Audiences,
  Book,
  Calculator,
  Capabilities,
  Compare,
  Control,
  Deployment,
  How,
  Integrations,
  Problem,
  Proof,
  Questions,
  Top,
  Why,
  YourWay,
} from "@/components/signal/sections";

// Own title and description under new keys, so an older saved site title can't replace them.
export async function generateMetadata(): Promise<Metadata> {
  const { meta } = (await getContent()).home;
  return { title: { absolute: meta.title }, description: meta.description };
}

// Homepage 2.0, from Rahul's "Signal" design. Every word comes from content/defaults.json
// (home.*), so it stays editable in the editor and through the Claude connector.
export default async function Home() {
  const { home } = await getContent();
  const editing = await isEditing();
  return (
    <div className="sg">
      <Top top={home.top} />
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
      {editing ? null : <SignalMotion />}
    </div>
  );
}
