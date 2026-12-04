import type { Content } from "@/lib/content/paths";
import { Eyebrow, Heading, SectionHead } from "./parts";
import { AskDemo } from "./interactive-a";
import { ToolLogo } from "./ToolMark";
import "./sections-a.css";

type Home = Content["home"];

// 01 Integrations: a compact band. The heading sits in the left column, its
// cap height on the table's top rule; each system group is one hairline row
// on the right, its tools set as quiet monochrome marks or type, one tone.
// The main systems are named; a quiet "More" pill closes the ERP, CRM and
// Communication rows to say the list goes on. It is a label, not a control.
export function Integrations({ s }: { s: Home["integrations"] }) {
  return (
    <section id="integrations" className="v3-section v3-section--tight v3-paper v3-rule-top a-int">
      <div className="v3-wrap a-int-grid">
        <div className="a-int-copy">
          <Heading text={s.heading} className="v3-h2 v3-h2--compact a-int-h" />
          <p className="a-int-sub">{s.sub}</p>
        </div>
        <div className="a-int-matrix">
          <ul className="a-int-rows">
            {s.groups.map((g, i) => (
              <li key={i} className="a-int-row">
                <div className="a-int-group">
                  <h3 className="a-int-name">{g.name}</h3>
                  <p className="a-int-desc">{g.desc}</p>
                </div>
                <ul className="a-int-tools">
                  {g.tools.map((t, j) => (
                    <li key={j} className="a-int-tool">
                      <ToolLogo name={t} height={17} />
                    </li>
                  ))}
                  {g.more ? (
                    <li className="a-int-tool a-int-etc">
                      <span className="a-int-etc-pill">{s.moreLabel}</span>
                    </li>
                  ) : null}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// 02 Ask: example requests and Selona's answer, as working software.
export function Ask({ s }: { s: Home["ask"] }) {
  return (
    <section id="ask" className="v3-section a-ask">
      <div className="v3-wrap">
        <SectionHead heading={s.heading} accent={s.headingAccent} />
        <AskDemo s={s} />
      </div>
    </section>
  );
}

// 03 Why (night): the turn of the story. Where the AI runs is the buyer's call,
// then the three things Selona holds to, each named and said plainly.
export function Why({ s }: { s: Home["why"] }) {
  return (
    <section id="pov" className="v3-section v3-night a-why">
      <div className="v3-wrap a-why-grid">
        <div className="a-why-copy">
          <Eyebrow>{s.eyebrow}</Eyebrow>
          <Heading text={s.heading} accent={s.headingAccent} className="v3-h2 a-why-h" />
          <p className="v3-lead a-why-body">{s.body}</p>
        </div>
        <ul className="a-why-side a-why-points">
          {s.points.map((pt, i) => (
            <li key={i} className="a-why-point">
              <h3 className="a-why-name">{pt.name}</h3>
              <p className="a-why-text">{pt.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// 04 How: a compact heading beside its lead, then the close as one process
// strip: a single 1px rule with four stations on it, each a small square (a
// cell of the squared paper), the step and what happens in it beneath. On
// phones the strip turns upright, the rule running down the left.
export function How({ s }: { s: Home["how"] }) {
  return (
    <section id="how" className="v3-section v3-paper a-how">
      <div className="v3-wrap">
        <div className="a-how-top">
          <Heading text={s.lineOne} accent={s.lineTwo} className="v3-h2 v3-h2--compact a-how-h" />
          <p className="a-how-sub">{s.sub}</p>
        </div>
        <ol className="a-how-strip">
          {s.steps.map((st, i) => (
            <li key={i} className="a-how-stop">
              <span className="a-how-mark" aria-hidden="true" />
              <h3 className="a-how-name">{st.name}</h3>
              <p className="a-how-body">{st.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
