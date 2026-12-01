import type { Content } from "@/lib/content/paths";
import { Eyebrow, Heading, SectionHead } from "./parts";
import { AskDemo } from "./interactive-a";
import { ToolLogo } from "./ToolMark";
import "./sections-a.css";

type Home = Content["home"];

// 01 Integrations: a calm "works with" list under the hero. The copy sits left;
// each system group is one hairline row on the right, its tools set as quiet
// monochrome marks or type, with no frames around them.
export function Integrations({ s }: { s: Home["integrations"] }) {
  return (
    <section id="integrations" className="v3-section v3-section--tight v3-paper v3-rule-top a-int">
      <div className="v3-wrap a-int-grid">
        <div className="a-int-copy">
          <Eyebrow>{s.eyebrow}</Eyebrow>
          <Heading text={s.heading} className="v3-h2 a-int-h" />
          <p className="v3-body a-int-sub" data-r>
            {s.sub}
          </p>
        </div>
        <div className="a-int-matrix" data-r>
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
                      <ToolLogo name={t} height={19} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="a-int-more">{s.more}</p>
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
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
        <AskDemo s={s} />
      </div>
    </section>
  );
}

// 03 Problem: four figures set like an editorial exhibit. A quiet rule, the
// figure in the display serif, one line under it. Numbers stand still.
export function Problem({ s }: { s: Home["problem"] }) {
  return (
    <section id="problem" className="v3-section v3-tint a-prob">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
        <ul className="a-prob-stats" data-rg>
          {s.stats.map((st, i) => (
            <li key={i} className="a-prob-stat" data-hi={st.highlighted || undefined}>
              <p className="a-prob-value">{st.value}</p>
              <p className="a-prob-body">{st.body}</p>
            </li>
          ))}
        </ul>
        <p className="a-prob-sources" data-r>
          {s.sources}
        </p>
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
          <p className="v3-lead a-why-body" data-r>
            {s.body}
          </p>
        </div>
        <ul className="a-why-stats" data-r>
          {s.stats.map((st, i) => (
            <li key={i} className="a-why-stat" data-hi={st.highlighted || undefined}>
              <p className="a-why-value">{st.value}</p>
              <p className="a-why-text">{st.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// 05 How: a two-sentence statement, then the four steps of the close on a
// single hairline with a small dot where each starts. The line draws once as
// the section arrives; nothing ticks.
export function How({ s }: { s: Home["how"] }) {
  return (
    <section id="how" className="v3-section v3-paper a-how">
      <div className="v3-wrap">
        <Eyebrow>{s.eyebrow}</Eyebrow>
        <div className="a-how-top">
          <Heading text={s.lineOne} accent={s.lineTwo} className="a-how-h" />
          <p className="v3-lead a-how-sub" data-r>
            {s.sub}
          </p>
        </div>
        <ol className="a-how-steps" data-r>
          {s.steps.map((st, i) => (
            <li key={i} className="a-how-step">
              <span className="a-how-node" aria-hidden="true" />
              <h3 className="v3-h3 a-how-name">
                <span className="a-how-n" aria-hidden="true">
                  {i + 1}
                </span>
                {st.name}
              </h3>
              <p className="v3-body a-how-body">{st.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
