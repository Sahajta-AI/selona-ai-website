import type { Content } from "@/lib/content/paths";
import { SectionHead } from "./parts";
import { CloseCalculator, CloseScreen } from "./interactive-b";
import "./sections-b.css";

type Home = Content["home"];

// In the editor every text carries invisible markers; strip them only to read a value's meaning.
const plain = (t: string) => t.replace(/[​-‍⁠-⁤﻿]/g, "").trim();

/* ------------------------------------------------------------------ */
/* 06 Capabilities: a bento of the six parts of the close              */
/* ------------------------------------------------------------------ */

// The two broad tiles are reconciliation and the close itself (the 2nd and 5th
// parts today). Found by title so a reorder in the editor keeps them broad.
// Each carries a small wordless picture: a field of matched lines with a few
// left for a person, and the close laid out over its working days.
type Pic = "match" | "plan";
function broadTiles(items: Home["capabilities"]["items"]) {
  const find = (re: RegExp) => items.findIndex((c) => re.test(plain(c.title)));
  const rec = find(/reconcil/i);
  const close = find(/close/i);
  return new Map<number, Pic>([
    [rec < 0 ? 1 : rec, "match"],
    [close < 0 ? 4 : close, "plan"],
  ]);
}

// The state dot of a record, read from its status text: amber when a person
// has to look at it, blue while work is under way, green when done, grey otherwise.
type Tone = "review" | "progress" | "done" | "info";
function recordTone(status: string): Tone {
  const t = plain(status);
  if (/\d+\s+of\s+\d+/i.test(t)) return "progress";
  if (/review|approv|break|timing|mismatch/i.test(t)) return "review";
  if (/\b(done|matched|posted|complete|reconciled)\b/i.test(t)) return "done";
  return "info";
}

const MX_COLS = 14;
const MX_CELLS = MX_COLS * 9;
const MX_FLAGS = new Set([31, 66, 103]);
function MatchField() {
  return (
    <div className="b-mx" aria-hidden="true">
      {Array.from({ length: MX_CELLS }, (_, k) => (
        <span key={k} data-flag={MX_FLAGS.has(k) || undefined} />
      ))}
    </div>
  );
}

// Start day, length in days, state. Five working days; today is the third.
const PLAN = [
  { s: 0, w: 1, st: "done" },
  { s: 0, w: 2, st: "done" },
  { s: 1, w: 1, st: "done" },
  { s: 1, w: 2, st: "done" },
  { s: 2, w: 1, st: "now" },
  { s: 2, w: 2, st: "now" },
  { s: 3, w: 1, st: "next" },
  { s: 3, w: 2, st: "next" },
  { s: 4, w: 1, st: "next" },
];
function ClosePlan() {
  return (
    <div className="b-plan" aria-hidden="true">
      {PLAN.map((b, k) => (
        <span key={k} className="b-plan-bar" data-st={b.st} style={{ gridColumn: `${b.s + 1} / span ${b.w}` }} />
      ))}
      <span className="b-plan-today" />
    </div>
  );
}

export function Capabilities({ s }: { s: Home["capabilities"] }) {
  const broad = broadTiles(s.items);
  return (
    <section id="capabilities" className="v3-section b-caps">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-caps-grid" data-r>
          {s.items.map((c, i) => {
            const pic = broad.get(i);
            return (
              <article key={i} className={`b-cap${pic ? " b-cap--wide" : ""}`}>
                <h3 className="b-cap-title">{c.title}</h3>
                <p className="b-cap-line">{c.line}</p>
                <ul className="b-cap-points">
                  {c.points.map((p, j) => (
                    <li key={j}>{p}</li>
                  ))}
                </ul>
                <div className="b-cap-foot">
                  {pic ? <div className="b-cap-pic">{pic === "match" ? <MatchField /> : <ClosePlan />}</div> : null}
                  <p className="b-rec">
                    <span className="b-rec-label">{c.chipLabel}</span>
                    <span className="b-rec-status" data-tone={recordTone(c.chipStatus)}>
                      <span className="b-dot" aria-hidden="true" />
                      {c.chipStatus}
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
        <p className="v3-small b-note" data-r>
          {s.note}
        </p>
      </div>
    </section>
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

// Every figure is drawn 1:1 in a 260 x 196 box. The line at y = 92 is the edge
// of the customer's network: the shaded band below it (drawn in CSS across all
// three columns) is inside. Your ledger and your workbooks always sit inside.
const EDGE = 92;
const SYS_Y = 146;

/** The ledger (ERP), drawn as a database. */
function Ledger({ x, y }: { x: number; y: number }) {
  return (
    <g className="dg-sys" transform={`translate(${x - 15} ${y - 17})`}>
      <path d="M0.5 5v24c0 2.6 6.5 4.5 14.5 4.5S29.5 31.6 29.5 29V5" />
      <ellipse cx="15" cy="5" rx="14.5" ry="4.5" />
      <path className="dg-sys-in" d="M0.5 13c0 2.6 6.5 4.5 14.5 4.5S29.5 15.6 29.5 13M0.5 21c0 2.6 6.5 4.5 14.5 4.5S29.5 23.6 29.5 21" />
    </g>
  );
}
/** A workbook (Excel). */
function Sheet({ x, y }: { x: number; y: number }) {
  return (
    <g className="dg-sys" transform={`translate(${x - 18} ${y - 14})`}>
      <rect x="0.5" y="0.5" width="35" height="27" rx="4" />
      <path className="dg-sys-in" d="M0.5 9h35M0.5 18h35M12.5 9v18.5M24 9v18.5" />
    </g>
  );
}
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
function Person({ x, y }: { x: number; y: number }) {
  return (
    <g className="dg-person">
      <circle cx={x} cy={y - 7} r="4.25" />
      <path d={`M${x - 8} ${y + 8.5}a8 8 0 0 1 16 0`} />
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
    <svg className="dg" width="260" height="196" viewBox="0 0 260 196" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={g} cx="0.4" cy="0.34" r="0.72">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f2f4f7" />
          <stop offset="1" stopColor="#c6ceda" />
        </radialGradient>
      </defs>

      {kind === "cloud" || kind === "team" ? (
        <>
          <rect className="dg-cloud" x="88.5" y="22.5" width="83" height="46" rx="23" />
          <path className="dg-link" d={`M${kind === "team" ? 48 : 60} ${SYS_Y - 18}V116a8 8 0 0 1 8 -8H122a8 8 0 0 0 8 -8V69`} />
          <path className="dg-link" d={`M${kind === "team" ? 212 : 200} ${SYS_Y - 15}V116a8 8 0 0 0 -8 -8H138a8 8 0 0 1 -8 -8`} />
          <Port x={130} />
          <Sphere x={130} y={45} id={g} />
        </>
      ) : null}

      {kind === "cloud" ? (
        <>
          <Ledger x={60} y={SYS_Y} />
          <Sheet x={200} y={SYS_Y} />
        </>
      ) : null}

      {kind === "team" ? (
        <>
          <Ledger x={48} y={SYS_Y} />
          <Sheet x={212} y={SYS_Y} />
          <Person x={113} y={SYS_Y + 2} />
          <Person x={147} y={SYS_Y + 2} />
        </>
      ) : null}

      {kind === "box" ? (
        <>
          <circle className="dg-standby-node" cx="130" cy="45" r="9.5" />
          <path className="dg-standby" d={`M130 55.5V${SYS_Y - 26}`} />
          <Port x={130} />
          <path className="dg-link" d={`M75 ${SYS_Y}H98M162 ${SYS_Y}H182`} />
          <rect className="dg-box" x="98.5" y={SYS_Y - 25.5} width="63" height="51" rx="10" />
          <Sphere x={130} y={SYS_Y - 1} id={g} r={10} />
          <Ledger x={60} y={SYS_Y} />
          <Sheet x={200} y={SYS_Y} />
        </>
      ) : null}
    </svg>
  );
}

export function Deployment({ s }: { s: Home["deployment"] }) {
  const k = kinds(s.options);
  return (
    <section id="deploy" className="v3-section b-dep-sec">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-dep" data-r>
          {s.options.map((o, i) => (
            <article key={i} className={`b-dep-col${o.highlighted ? " is-hl" : ""}`} style={{ ["--edge" as string]: `${EDGE}px` }}>
              <div className="b-dep-fig">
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
        <p className="v3-small b-note" data-r>
          {s.note}
        </p>
      </div>
    </section>
  );
}
