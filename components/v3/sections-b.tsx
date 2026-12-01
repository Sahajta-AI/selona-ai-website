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

// Tile size by position, in the order Rahul lists the six parts: two of
// different widths, then three thirds, then the board pack across the row.
const SHAPE = ["narrow", "wide", "third", "third", "third", "pano"] as const;
const FRAGMENTS: ((f: Frags) => ReactNode)[] = [
  (f) => <JournalView f={f.journal} />,
  (f) => <ReconView f={f.recon} />,
  (f) => <IntercompanyView f={f.intercompany} />,
  (f) => <FluxView f={f.flux} />,
  (f) => <SignOffView f={f.monthEnd} />,
  (f) => <BoardPackView f={f.report} />,
];

export function Capabilities({ s }: { s: Home["capabilities"] }) {
  return (
    <section id="capabilities" className="v3-section b-caps">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-caps-grid" data-r>
          {s.items.map((c, i) => {
            const view = FRAGMENTS[i];
            const shape = SHAPE[i] ?? "third";
            // In the thirds the crop shows what the points say, so the points
            // are kept for screen readers and the tile stays one line and a view.
            const quiet = shape === "third" && Boolean(view);
            return (
              <article key={i} className="b-cap" data-shape={shape}>
                <div className="b-cap-copy">
                  <h3 className="b-cap-title">{c.title}</h3>
                  <p className="b-cap-line">{c.line}</p>
                  <ul className={quiet ? "b-cap-points v3-sr" : "b-cap-points"}>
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
        <p className="b-note" data-r>
          {s.note}
        </p>
      </div>
    </section>
  );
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
    <div className="b-fx b-fx-jnl">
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
    <div className="b-fx b-fx-rec">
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
    <div className="b-fx b-fx-ic">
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
      <p className="b-fx-foot">
        <Status tone="draft">{f.elimination}</Status>
      </p>
    </div>
  );
}

function FluxView({ f }: { f: Frags["flux"] }) {
  return (
    <div className="b-fx b-fx-flux">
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
            <span className="b-sh-c b-sh-n b-sh-var">{r.variance}</span>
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

function SignOffView({ f }: { f: Frags["monthEnd"] }) {
  return (
    <div className="b-fx b-fx-sign">
      <div className="b-fx-bar">
        <span className="b-fx-strong">{f.title}</span>
        <span className="b-fx-meta b-fx-end">{f.progress}</span>
      </div>
      <div className="b-sh b-sh-sign">
        <div className="b-sh-row b-sh-head">
          <span className="b-sh-c">{f.roleLabel}</span>
          <span className="b-sh-c">{f.ownerLabel}</span>
          <span className="b-sh-c b-sh-n">{f.stateLabel}</span>
        </div>
        {f.steps.map((st, i) => (
          <div key={i} className="b-sh-row" data-tone={plain(st.tone)}>
            <span className="b-sh-c">
              <Status tone={st.tone}>{st.role}</Status>
            </span>
            <span className="b-sh-c">
              <span className="b-fx-who">{st.owner}</span>
            </span>
            <span className="b-sh-c b-sh-n b-sh-when">{st.state}</span>
          </div>
        ))}
      </div>
      <p className="b-fx-foot">
        <Status tone="review">{f.blocked}</Status>
      </p>
    </div>
  );
}

function BoardPackView({ f }: { f: Frags["report"] }) {
  return (
    <div className="b-fx b-fx-pack">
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
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-yw-grid">
          <ul className="b-yw-points" data-rg>
            {s.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          <div className="b-yw-screen" data-r>
            <CloseScreen s={s} />
            <p className="b-note b-yw-note">{s.note}</p>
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
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <CloseCalculator s={s} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 09 Deployment: where the AI runs, relative to your network          */
/* ------------------------------------------------------------------ */

type Kind = "cloud" | "box" | "team";
// The highlighted option is the box on premise; the others are the cloud
// platform and the platform with engineers, in the order the content gives them.
function kinds(options: Home["deployment"]["options"]): Kind[] {
  const rest: Kind[] = ["cloud", "team"];
  return options.map((o) => (o.highlighted ? "box" : (rest.shift() ?? "cloud")));
}

// The first part of a tag ("On-prem · Hybrid" -> "On-prem"), used only as the
// small labels either side of the network edge; nothing new is written.
const firstPart = (t: string) => plain(t).split("·")[0]?.trim() ?? "";

// Every figure is drawn 1:1 in a 260 x 170 box. The line at y = 80 is the edge
// of the customer's network: the shaded band below it (drawn in CSS across all
// three columns) is inside. The white ball is the AI, wherever it runs.
const EDGE = 80;
const FIG_H = 170;

/** The AI: a small white glass sphere, like the ball at the top of the page. */
function Sphere({ x, y, id, r = 11 }: { x: number; y: number; id: string; r?: number }) {
  return (
    <g>
      <ellipse className="dg-shadow" cx={x} cy={y + r + 3} rx={r * 0.8} ry="1.8" />
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} className="dg-sphere" />
      <ellipse cx={x - r * 0.32} cy={y - r * 0.4} rx={r * 0.38} ry={r * 0.24} fill="#ffffff" opacity="0.95" />
    </g>
  );
}
/** Where a line passes through the network edge. */
function Port({ x }: { x: number }) {
  return <circle className="dg-port" cx={x} cy={EDGE} r="2.75" />;
}

function DepFigure({ kind, id }: { kind: Kind; id: string }) {
  const g = `b-sph-${id}`;
  return (
    <svg className="dg" width="260" height={FIG_H} viewBox={`0 0 260 ${FIG_H}`} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={g} cx="0.4" cy="0.34" r="0.72">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f2f4f7" />
          <stop offset="1" stopColor="#c6ceda" />
        </radialGradient>
      </defs>

      {kind === "cloud" || kind === "team" ? (
        <>
          <rect className="dg-cloud" x="94.5" y="18.5" width="71" height="40" rx="20" />
          <path className="dg-link" d={`M130 59V${kind === "team" ? 118 : 116}`} />
          {kind === "cloud" ? <circle className="dg-end" cx="130" cy="118" r="2.5" /> : null}
          <Port x={130} />
          <Sphere x={130} y={38} id={g} r={10} />
        </>
      ) : null}

      {kind === "team" ? <circle className="dg-end dg-end--solid" cx="130" cy="122" r="3" /> : null}

      {kind === "box" ? (
        <>
          <circle className="dg-standby-node" cx="130" cy="36" r="9.5" />
          <path className="dg-standby" d={`M130 46V${EDGE + 21}`} />
          <Port x={130} />
          <rect className="dg-box" x="101.5" y={EDGE + 22.5} width="57" height="47" rx="10" />
          <Sphere x={130} y={EDGE + 45} id={g} r={10} />
        </>
      ) : null}
    </svg>
  );
}

export function Deployment({ s }: { s: Home["deployment"] }) {
  const k = kinds(s.options);
  // The two sides of the edge, named with the content's own tags: the cloud
  // option's ("Cloud") above, the on-premise option's ("On-prem") below.
  const outside = firstPart(s.options[k.indexOf("cloud")]?.tag ?? "");
  const inside = firstPart(s.options[k.indexOf("box")]?.tag ?? "");
  return (
    <section id="deploy" className="v3-section b-dep-sec">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-dep" data-r style={{ ["--edge" as string]: `${EDGE}px`, ["--fig-h" as string]: `${FIG_H}px` }}>
          {s.options.map((o, i) => (
            <article key={i} className="b-dep-col">
              <div className="b-dep-fig">
                {outside ? (
                  <span className="b-dep-zone b-dep-zone--out" aria-hidden="true">
                    {outside}
                  </span>
                ) : null}
                {inside ? (
                  <span className="b-dep-zone b-dep-zone--in" aria-hidden="true">
                    {inside}
                  </span>
                ) : null}
                <DepFigure kind={k[i]} id={`dep-${i}`} />
              </div>
              <div className="b-dep-body">
                <p className="b-dep-top">
                  <span className="b-dep-tag">{o.tag}</span>
                  {plain(o.badge) ? <span className="b-dep-badge">{o.badge}</span> : null}
                </p>
                <h3 className="b-dep-name">{o.name}</h3>
                <p className="b-dep-text">{o.body}</p>
                <p className="b-dep-best">
                  <span className="b-dep-best-label">{s.bestForLabel}</span> <span className="b-dep-best-text">{o.bestFor}</span>
                </p>
              </div>
            </article>
          ))}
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
    <section id="compare" className="v3-section v3-paper v3-rule-top b-cmp-sec">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
        <div className="b-cmp" data-r>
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
        </div>
        <p className="b-note" data-r>
          {s.note}
        </p>
      </div>
    </section>
  );
}
