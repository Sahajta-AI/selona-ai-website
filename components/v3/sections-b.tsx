import type { CSSProperties, ReactNode } from "react";
import type { Content } from "@/lib/content/paths";
import { SectionHead } from "./parts";
import { CloseCalculator, CloseScreen } from "./interactive-b";
import "./sections-b.css";

type Home = Content["home"];

// In the editor every text carries invisible markers; strip them only to read a value's meaning.
const plain = (t: string) => t.replace(/[​-‍⁠-⁤﻿]/g, "").trim();

/* ------------------------------------------------------------------ */
/* 06 Capabilities: six parts of the close as a bento, each tile with  */
/* a small crop of the product doing that part                         */
/* ------------------------------------------------------------------ */

type Frags = Home["capabilities"]["fragments"];

// Cell shape by position, in the order Rahul lists the six parts, on one
// 12-column sheet: a narrow and a wide cell (5 + 7), three thirds, then the
// board pack across the row, its divider under the first third. "turn" is a
// third on a wide screen and a whole row on a tablet (words left, view right).
const SHAPE = ["narrow", "wide", "third", "third", "turn", "pano"] as const;
const FRAGMENTS: ((f: Frags) => ReactNode)[] = [
  (f) => <JournalView f={f.journal} />,
  (f) => <ReconView f={f.recon} />,
  (f) => <IntercompanyView f={f.intercompany} />,
  (f) => <FluxView f={f.flux} />,
  (f) => <CalendarView f={f.monthEnd} />,
  (f) => <BoardPackView f={f.report} />,
];

export function Capabilities({ s }: { s: Home["capabilities"] }) {
  return (
    <section id="capabilities" className="v3-section v3-section--loose b-caps">
      <div className="v3-wrap">
        <SectionHead heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-caps-grid">
          {s.items.map((c, i) => {
            const view = FRAGMENTS[i];
            const shape = SHAPE[i] ?? "third";
            // Where a cell is a third, the view shows what the points say: the
            // points stay for screen readers and the cell is a line and a view.
            return (
              <article key={i} className="b-cap" data-shape={shape}>
                <div className="b-cap-copy">
                  <h3 className="b-cap-title">{c.title}</h3>
                  <p className="b-cap-line">{c.line}</p>
                  <ul className="b-cap-points">
                    {c.points.map((p, j) => (
                      <li key={j}>{p}</li>
                    ))}
                  </ul>
                </div>
                {view ? (
                  <div className="b-cap-shot" aria-hidden="true">
                    {view(s.fragments)}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
        <p className="b-note">{s.note}</p>
      </div>
    </section>
  );
}

/** Initials, one neutral style everywhere: a hairline ring, no fill. */
function Initials({ who }: { who: string }) {
  return <span className="b-av b-av--sm">{who}</span>;
}

// The product crops, drawn as sheets: a column header row, hairlines between
// rows and columns, figures in mono. Decorative (the tile's own words carry
// the meaning), so they hold no buttons or links: the "buttons" are drawn.
function Status({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span className="b-fx-state" data-tone={plain(tone)}>
      <span className="b-dot" />
      <span className="b-fx-state-text">{children}</span>
    </span>
  );
}

function Clip() {
  return (
    <svg className="b-fx-clip" viewBox="0 0 16 16" width="14" height="14" fill="none">
      <path
        d="M10.5 5.5 6.3 9.7a1.2 1.2 0 0 0 1.7 1.7l4.6-4.6a2.6 2.6 0 0 0-3.7-3.7L4.2 7.8a4 4 0 0 0 5.7 5.7l3.6-3.6"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// A debit or credit cell. On a narrow crop the two columns fold into one, so
// the cell carries its own small "Debit"/"Credit" word, shown only then.
function Amount({ side, value }: { side: string; value: string }) {
  if (!plain(value)) return <span className="b-sh-c b-sh-n b-sh-blank" />;
  return (
    <span className="b-sh-c b-sh-n">
      <span className="b-fx-side">{side}</span>
      {value}
    </span>
  );
}

function JournalView({ f }: { f: Frags["journal"] }) {
  return (
    <div className="b-fx b-fx-jnl" data-r="view">
      <div className="b-fx-bar">
        <span className="b-fx-ref">{f.ref}</span>
        <span className="b-fx-meta">{f.entity}</span>
        <Status tone="review">{f.state}</Status>
      </div>
      <p className="b-fx-cap">{f.title}</p>
      <div className="b-sh b-sh-jnl">
        <div className="b-sh-row b-sh-head">
          <span className="b-sh-c">{f.accountLabel}</span>
          <span className="b-sh-c b-sh-n">{f.debitLabel}</span>
          <span className="b-sh-c b-sh-n">{f.creditLabel}</span>
        </div>
        {f.lines.map((l, i) => (
          <div key={i} className="b-sh-row">
            <span className="b-sh-c b-sh-strong">{l.account}</span>
            <Amount side={f.debitLabel} value={l.debit} />
            <Amount side={f.creditLabel} value={l.credit} />
          </div>
        ))}
        <div className="b-sh-row b-sh-total">
          <span className="b-sh-c">{f.totalLabel}</span>
          <span className="b-sh-c b-sh-n">{f.total}</span>
          <span className="b-sh-c b-sh-n">{f.total}</span>
        </div>
      </div>
      <div className="b-fx-pad">
        <div className="b-fx-file">
          <Clip />
          <span className="b-fx-file-name">{f.support}</span>
          <span className="b-fx-file-meta">{f.supportDetail}</span>
        </div>
      </div>
      <div className="b-fx-actions">
        <span className="b-fx-btn">{f.decline}</span>
        <span className="b-fx-btn b-fx-btn--ink">{f.approve}</span>
      </div>
    </div>
  );
}

// "214 of 217 matched" → 0.986, for the little meter; nothing readable, nothing shown.
function ratio(t: string) {
  const m = plain(t).match(/([\d,]+)\D+([\d,]+)/);
  if (!m) return 1;
  const a = Number(m[1].replace(/,/g, ""));
  const b = Number(m[2].replace(/,/g, ""));
  return b > 0 ? Math.min(1, a / b) : 1;
}

function ReconView({ f }: { f: Frags["recon"] }) {
  return (
    <div className="b-fx b-fx-rec" data-r="view">
      <div className="b-fx-bar">
        <span className="b-fx-strong">{f.account}</span>
        <span className="b-fx-meta b-fx-hide-s">{f.entity}</span>
        <span className="b-fx-end b-fx-match">
          <span className="b-fx-meter" style={{ ["--p" as string]: ratio(f.summary) } as CSSProperties} />
          <span className="b-fx-meta">{f.summary}</span>
        </span>
      </div>
      <div className="b-sh b-sh-rec">
        <div className="b-sh-row b-sh-head">
          <span className="b-sh-c b-sh-date">{f.dateLabel}</span>
          <span className="b-sh-c b-sh-text">{f.textLabel}</span>
          <span className="b-sh-c b-sh-ref">{f.refLabel}</span>
          <span className="b-sh-c b-sh-n">{f.amountLabel}</span>
          <span className="b-sh-c">{f.stateLabel}</span>
        </div>
        {f.rows.map((r, i) => (
          <div key={i} className="b-sh-row" data-tone={plain(r.tone)}>
            <span className="b-sh-c b-sh-date b-sh-mono">{r.date}</span>
            <span className="b-sh-c b-sh-text b-sh-strong" data-tone={plain(r.tone)}>
              <span className="b-dot b-sh-dotin" />
              {r.text}
            </span>
            <span className="b-sh-c b-sh-ref b-sh-mono">{r.ref}</span>
            <span className="b-sh-c b-sh-n">{r.amount}</span>
            <span className="b-sh-c">
              <Status tone={r.tone}>{r.state}</Status>
            </span>
          </div>
        ))}
      </div>
      <p className="b-fx-foot">{f.routed}</p>
    </div>
  );
}

function IntercompanyView({ f }: { f: Frags["intercompany"] }) {
  return (
    <div className="b-fx b-fx-ic" data-r="view">
      <div className="b-fx-bar">
        <span className="b-fx-strong">{f.title}</span>
        <Status tone="review">{f.state}</Status>
      </div>
      <div className="b-sh b-sh-ic">
        <div className="b-sh-row b-sh-head">
          <span className="b-sh-c">{f.entityLabel}</span>
          <span className="b-sh-c b-sh-n b-sh-booked">{f.bookedLabel}</span>
          <span className="b-sh-c b-sh-n">{f.gbpLabel}</span>
        </div>
        {f.rows.map((r, i) => (
          <div key={i} className="b-sh-row">
            <span className="b-sh-c b-sh-two">
              <span className="b-sh-strong">{r.entity}</span>
              <span className="b-fx-meta">{r.text}</span>
            </span>
            <span className="b-sh-c b-sh-n b-sh-booked">{r.amount}</span>
            <span className="b-sh-c b-sh-n b-sh-two">
              <span className="b-sh-strong">{r.gbp}</span>
              <span className="b-fx-meta b-sh-alt">{r.amount}</span>
            </span>
          </div>
        ))}
        <div className="b-sh-row b-sh-flag">
          <span className="b-sh-c b-sh-span2">{f.diffLabel}</span>
          <span className="b-sh-c b-sh-n">{f.diff}</span>
        </div>
      </div>
      <p className="b-fx-pad b-fx-cause">{f.cause}</p>
      <div className="b-fx-foot b-fx-trail">
        <Status tone="draft">{f.elimination}</Status>
        <p>{f.routed}</p>
      </div>
    </div>
  );
}

function FluxView({ f }: { f: Frags["flux"] }) {
  return (
    <div className="b-fx b-fx-flux" data-r="view">
      <div className="b-fx-bar">
        <span className="b-fx-strong">{f.title}</span>
      </div>
      <div className="b-sh b-sh-flux">
        <div className="b-sh-row b-sh-head">
          <span className="b-sh-c">{f.accountLabel}</span>
          <span className="b-sh-c b-sh-n">{f.actualLabel}</span>
          <span className="b-sh-c b-sh-n b-sh-budget">{f.budgetLabel}</span>
          <span className="b-sh-c b-sh-n">{f.varianceLabel}</span>
        </div>
        {f.rows.map((r, i) => (
          <div key={i} className="b-sh-row" data-tone={plain(r.tone)}>
            <span className="b-sh-c b-sh-strong">{r.account}</span>
            <span className="b-sh-c b-sh-n">{r.actual}</span>
            <span className="b-sh-c b-sh-n b-sh-budget">{r.budget}</span>
            <span className="b-sh-c b-sh-n b-sh-var">
              <span>{r.varianceAmount}</span>
              <span className="b-sh-pct">{r.variance}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="b-fx-pad b-fx-why">
        <Status tone="review">{f.threshold}</Status>
        <p className="b-fx-comment">{f.comment}</p>
        <p className="b-fx-linked">
          <Clip />
          {f.linked}
        </p>
      </div>
    </div>
  );
}

// A small tick for a day whose tasks are all done.
function Tick() {
  return (
    <svg className="b-cal-tick" viewBox="0 0 12 12" width="12" height="12" fill="none">
      <path d="M2.5 6.4 5 8.8l4.6-5.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The close calendar: six working days, the tasks due each day with their
// owners, today marked. Wide enough, it is a 3 x 2 calendar; narrow, 2 x 3. Text colour carries each task's state: done recedes, today's work
// is in ink, a break is amber, what is still to come is in the second ink.
function CalendarView({ f }: { f: Frags["monthEnd"] }) {
  return (
    <div className="b-fx b-fx-cal" data-r="view">
      <div className="b-fx-bar">
        <span className="b-fx-strong">{f.title}</span>
        <span className="b-fx-meta b-fx-end">{f.progress}</span>
      </div>
      <ol className="b-cal">
        {f.days.map((d, i) => {
          const done = d.tasks.length > 0 && d.tasks.every((t) => plain(t.tone) === "done");
          return (
            <li key={i} className="b-cal-day" data-today={d.highlighted ? "" : undefined}>
              <p className="b-cal-head">
                <span className="b-cal-label">{d.label}</span>
                {d.highlighted ? <span className="b-cal-today">{f.todayLabel}</span> : done ? <Tick /> : null}
              </p>
              <ul className="b-cal-tasks">
                {d.tasks.map((t, j) => (
                  <li key={j} className="b-cal-task" data-tone={plain(t.tone)}>
                    <Initials who={t.owner} />
                    <span className="b-cal-name">{t.task}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      <p className="b-fx-foot">
        <Status tone="review">{f.blocked}</Status>
      </p>
    </div>
  );
}

function BoardPackView({ f }: { f: Frags["report"] }) {
  return (
    <div className="b-fx b-fx-pack" data-r="view">
      <div className="b-fx-bar">
        <span className="b-fx-strong">{f.title}</span>
        <span className="b-fx-meta b-fx-end">{f.state}</span>
      </div>
      <div className="b-fx-pack-body">
        <div className="b-sh b-sh-pl">
          <div className="b-sh-row b-sh-head">
            <span className="b-sh-c">{f.lineLabel}</span>
            <span className="b-sh-c b-sh-n">{f.nowLabel}</span>
            <span className="b-sh-c b-sh-n b-sh-prev">{f.prevLabel}</span>
            <span className="b-sh-c b-sh-n">{f.changeLabel}</span>
          </div>
          {f.rows.map((r, i) => (
            <div key={i} className="b-sh-row">
              <span className="b-sh-c b-sh-strong">{r.label}</span>
              <span className="b-sh-c b-sh-n b-sh-strong">{r.now}</span>
              <span className="b-sh-c b-sh-n b-sh-prev b-sh-dim">{r.prev}</span>
              <span className="b-sh-c b-sh-n">{r.change}</span>
            </div>
          ))}
        </div>
        <div className="b-fx-note">
          <p className="b-fx-note-label">{f.commentaryLabel}</p>
          <p className="b-fx-note-text">{f.commentary}</p>
          <p className="b-fx-linked">
            <Clip />
            {f.source}
          </p>
        </div>
      </div>
    </div>
  );
}


/* ------------------------------------------------------------------ */
/* 07 Your close, your way                                             */
/* ------------------------------------------------------------------ */

export function YourWay({ s }: { s: Home["yourWay"] }) {
  return (
    <section id="yourway" className="v3-section v3-paper v3-rule-top b-yw">
      <div className="v3-wrap">
        <SectionHead heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-yw-grid">
          <ul className="b-yw-points">
            {s.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          <div className="b-yw-screen">
            <CloseScreen s={s} />
            <p className="b-note">{s.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 08 Calculator                                                       */
/* ------------------------------------------------------------------ */

export function Calculator({ s }: { s: Home["calculator"] }) {
  return (
    <section id="calc" className="v3-section v3-night b-calc-sec">
      <div className="v3-wrap">
        <SectionHead heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <CloseCalculator s={s} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 09 Deployment: where each part runs, for each way of running it     */
/* ------------------------------------------------------------------ */

type Kind = "cloud" | "box" | "team";
// The highlighted option is AI in a Box; the others are the platform and the
// platform with engineers, in the order the content gives them.
function kinds(options: Home["deployment"]["options"]): Kind[] {
  const rest: Kind[] = ["cloud", "team"];
  return options.map((o) => (o.highlighted ? "box" : (rest.shift() ?? "cloud")));
}

type DepMap = Home["deployment"]["map"];
type Chip = { label: string; standby?: boolean };

// Only what the copy says: where the AI runs. Platform: the model and the
// context library in the cloud. AI in a Box: both inside your network, a
// cloud model on standby as failover. Platform + engineers: the platform,
// plus engineers who embed with your finance team.
function lanes(kind: Kind, m: DepMap): { cloud: Chip[]; network: Chip[] } {
  if (kind === "box")
    return {
      cloud: [{ label: m.failoverChip, standby: true }],
      network: [{ label: m.modelChip }, { label: m.contextChip }],
    };
  return {
    cloud: [{ label: m.modelChip }, { label: m.contextChip }],
    network: kind === "team" ? [{ label: m.engineersChip }] : [],
  };
}

// A lane with nothing in it says so: a dash, read aloud as "None".
function Lane({ name, chips, side, none }: { name: string; chips: Chip[]; side: "cloud" | "network"; none: string }) {
  return (
    <div className="b-lane" data-side={side}>
      <p className="b-lane-name">{name}</p>
      {chips.length ? (
        <ul className="b-lane-chips">
          {chips.map((c, i) => (
            <li key={i} className="b-chip" data-standby={c.standby ? "" : undefined}>
              {c.label}
            </li>
          ))}
        </ul>
      ) : (
        <p className="b-lane-chips b-lane-none">
          <span className="b-lane-dash" aria-hidden="true" />
          <span className="v3-sr">{none}</span>
        </p>
      )}
    </div>
  );
}

export function Deployment({ s }: { s: Home["deployment"] }) {
  const k = kinds(s.options);
  return (
    <section id="deploy" className="v3-section b-dep-sec">
      <div className="v3-wrap b-split">
        <SectionHead size="compact" heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        {/* One table of where things run: two lanes drawn once across the
            three options (on phones, a strip inside each option). */}
        <div className="b-dep">
          {s.options.map((o, i) => {
            const l = lanes(k[i], s.map);
            return (
              <article key={i} className="b-dep-col">
                <Lane side="cloud" name={s.map.cloudLane} chips={l.cloud} none={s.map.emptyLane} />
                <Lane side="network" name={s.map.networkLane} chips={l.network} none={s.map.emptyLane} />
                <p className="b-dep-top">
                  <span className="b-dep-tag">{o.tag}</span>
                  {plain(o.badge) ? <span className="b-dep-badge">{o.badge}</span> : null}
                </p>
                <h3 className="b-dep-name">{o.name}</h3>
                <p className="b-dep-text">{o.body}</p>
                <p className="b-dep-best">
                  <span className="b-dep-best-label">{s.bestForLabel}</span> <span className="b-dep-best-text">{o.bestFor}</span>
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 10 Compare                                                          */
/* ------------------------------------------------------------------ */

// A glyph only where the text itself is a yes or a no.
function verdict(text: string): "yes" | "no" | null {
  const t = plain(text);
  if (/^yes\b/i.test(t)) return "yes";
  if (/^no\b/i.test(t)) return "no";
  return null;
}

export function Compare({ s }: { s: Home["compare"] }) {
  const last = s.columns.length - 1;
  return (
    <section id="compare" className="v3-section v3-section--tight v3-paper v3-rule-top b-cmp-sec">
      <div className="v3-wrap">
        <SectionHead size="compact" heading={s.heading} accent={s.headingAccent} />
        <div className="b-cmp">
          {/* Explicit roles keep the table a table when phones restack its rows. */}
          <table className="b-cmp-table" role="table">
            <colgroup>
              <col className="b-cmp-c0" />
              {s.columns.map((_, i) => (
                <col key={i} />
              ))}
            </colgroup>
            <thead role="rowgroup">
              <tr role="row">
                <td className="b-cmp-corner" aria-hidden="true" />
                {s.columns.map((c, i) => (
                  <th key={i} scope="col" role="columnheader" className={i === last ? "is-us" : undefined}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {s.rows.map((r, ri) => (
                <tr key={ri} role="row">
                  <th scope="row" role="rowheader" className="b-cmp-label">
                    {r.label}
                  </th>
                  {r.cells.map((v, ci) => {
                    const g = verdict(v);
                    return (
                      <td key={ci} role="cell" className={ci === last ? "is-us" : undefined}>
                        <span className="b-cmp-col" aria-hidden="true">
                          {s.columns[ci]}
                        </span>
                        <span className="b-cmp-val">
                          {g ? <span className={`b-cmp-g b-cmp-g--${g}`} aria-hidden="true" /> : null}
                          <span>{v}</span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="b-note">{s.note}</p>
        </div>
      </div>
    </section>
  );
}
