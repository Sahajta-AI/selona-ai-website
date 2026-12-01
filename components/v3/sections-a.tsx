import type { Content } from "@/lib/content/paths";
import { Eyebrow, Heading, SectionHead } from "./parts";
import { AskDemo, HowSteps } from "./interactive-a";
import { ToolLogo } from "./ToolMark";
import "./sections-a.css";

type Home = Content["home"];

// 01 Integrations: a calm trust strip under the hero. The copy sits left; the
// four system groups read as a matrix on the right, each tool as a quiet
// monochrome mark or wordmark in a hairline chip (shared ToolLogo).
export function Integrations({ s }: { s: Home["integrations"] }) {
  return (
    <section id="integrations" className="v3-section v3-section--tight v3-paper v3-rule-top a-int">
      <div className="v3-wrap a-int-grid">
        <div className="a-int-copy">
          <Eyebrow n="01">{s.eyebrow}</Eyebrow>
          <Heading text={s.heading} className="a-int-h" />
          <p className="v3-body a-int-sub" data-r>
            {s.sub}
          </p>
        </div>
        <div className="a-int-matrix">
          <ul className="a-int-rows" data-rg>
            {s.groups.map((g, i) => (
              <li key={i} className="a-int-row">
                <div className="a-int-group">
                  <h3 className="a-int-name">{g.name}</h3>
                  <p className="a-int-desc">{g.desc}</p>
                </div>
                <ul className="a-int-tools">
                  {g.tools.map((t, j) => (
                    <li key={j} className="a-int-tool">
                      <ToolLogo name={t} height={20} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="a-int-more-row" data-r>
            <span className="a-int-more">{s.more}</span>
          </p>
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
        <SectionHead n="02" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
        <AskDemo s={s} />
      </div>
    </section>
  );
}

// 03 Problem: four numbers set like an analyst's exhibit. Rule, figure, line.
export function Problem({ s }: { s: Home["problem"] }) {
  return (
    <section id="problem" className="v3-section v3-tint a-prob">
      <div className="v3-wrap">
        <SectionHead n="03" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} serif />
        <ul className="a-prob-stats" data-rg>
          {s.stats.map((st, i) => (
            <li key={i} className="a-prob-stat" data-hi={st.highlighted || undefined}>
              <p className="v3-stat a-prob-value" data-count>
                {st.value}
              </p>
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
      <div aria-hidden="true" className="a-why-field v3-crosses v3-crosses--night" />
      <div className="v3-wrap a-why-grid">
        <div className="a-why-copy">
          <Eyebrow n="04">{s.eyebrow}</Eyebrow>
          <Heading text={s.heading} accent={s.headingAccent} className="v3-h2 a-why-h" />
          <p className="v3-lead a-why-body" data-r>
            {s.body}
          </p>
        </div>
        <ul className="a-why-stats" data-rg>
          {s.stats.map((st, i) => (
            <li key={i} className="a-why-stat" data-hi={st.highlighted || undefined}>
              <p className="a-why-value" data-count>
                {st.value}
              </p>
              <p className="a-why-text">{st.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// 05 How: one big two-tone statement, then the four steps of the hero's run
// panel, which play through queued, running and done once as they come into view.
export function How({ s }: { s: Home["how"] }) {
  return (
    <section id="how" className="v3-section v3-paper a-how">
      <div className="v3-wrap">
        <Eyebrow n="05">{s.eyebrow}</Eyebrow>
        <div className="a-how-top">
          <Heading text={s.lineOne} accent={s.lineTwo} className="a-how-h" />
          <p className="v3-lead a-how-sub" data-r>
            {s.sub}
          </p>
        </div>
        <HowSteps steps={s.steps} />
      </div>
    </section>
  );
}
