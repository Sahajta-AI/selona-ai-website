import type { Content } from "@/lib/content/paths";
import { Eyebrow, Heading, SectionHead } from "./parts";
import { AskDemo } from "./interactive-a";
import { ToolLogo } from "./ToolMark";
import "./sections-a.css";

type Home = Content["home"];

// 01 Integrations: a compact band. The heading sits in the left column, its
// cap height on the table's top rule; each system group is one hairline row
// on the right, its tools set as quiet monochrome marks or type, one tone.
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

// 03 Problem: the four figures as a ruled ledger. One row per figure, the
// number right-aligned in the display serif's tabular figures, the line it
// stands for beside it on the same baseline. Numbers stand still.
export function Problem({ s }: { s: Home["problem"] }) {
  return (
    <section id="problem" className="v3-section v3-section--loose a-prob">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} size="display" />
        <ul className="a-prob-ledger">
          {s.stats.map((st, i) => (
            <li key={i} className="a-prob-row" data-hi={st.highlighted || undefined}>
              <p className="a-prob-value">{st.value}</p>
              <p className="a-prob-body">{st.body}</p>
            </li>
          ))}
        </ul>
        <p className="a-prob-sources">{s.sources}</p>
      </div>
    </section>
  );
}

// 04 Why (night): the turn of the story. Where the AI runs is the buyer's call.
export function Why({ s }: { s: Home["why"] }) {
  return (
    <section id="pov" className="v3-section v3-night a-why">
      <div className="v3-wrap a-why-grid">
        <div className="a-why-copy">
          <Eyebrow>{s.eyebrow}</Eyebrow>
          <Heading text={s.heading} accent={s.headingAccent} className="v3-h2 a-why-h" />
          <p className="v3-lead a-why-body">{s.body}</p>
        </div>
        <div className="a-why-side">
          <ul className="a-why-stats">
            {s.stats.map((st, i) => (
              <li key={i} className="a-why-stat" data-hi={st.highlighted || undefined}>
                <p className="a-why-value">{st.value}</p>
                <p className="a-why-text">{st.body}</p>
              </li>
            ))}
          </ul>
          {s.sources ? <p className="a-why-sources">{s.sources}</p> : null}
        </div>
      </div>
    </section>
  );
}

// 05 How: a compact heading beside its lead, then the close as one process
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
