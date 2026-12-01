import type { Content } from "@/lib/content/paths";
import { Marks, SectionHead } from "./parts";
import { CloseCalculator, CloseScreen } from "./interactive-b";
import "./sections-b.css";

type Home = Content["home"];

const pad = (i: number) => String(i + 1).padStart(2, "0");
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

const MX_COLS = 13;
const MX_CELLS = MX_COLS * 11;
const MX_FLAGS = new Set([30, 74, 115]);
function MatchField() {
  return (
    <div className="b-mx" aria-hidden="true">
      {Array.from({ length: MX_CELLS }, (_, k) => (
        <span
          key={k}
          data-flag={MX_FLAGS.has(k) || undefined}
          style={{ ["--k" as string]: (k % MX_COLS) + Math.floor(k / MX_COLS) }}
        />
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
        <span
          key={k}
          className="b-plan-bar"
          data-st={b.st}
          style={{ gridColumn: `${b.s + 1} / span ${b.w}`, ["--k" as string]: k }}
        />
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
        <SectionHead n="06" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-caps-grid" data-rg>
          {s.items.map((c, i) => {
            const pic = broad.get(i);
            return (
              <article key={i} className={`b-cap b-lift${pic ? " b-cap--wide" : ""}`}>
                <p className="b-cap-n" aria-hidden="true">
                  {pad(i)}
                </p>
                <h3 className="b-cap-title">{c.title}</h3>
                <p className="b-cap-line">{c.line}</p>
                <ul className="v3-ticks b-cap-points">
                  {c.points.map((p, j) => (
                    <li key={j}>{p}</li>
                  ))}
                </ul>
                <div className="b-cap-viz">
                  {pic ? <div className="b-cap-pic">{pic === "match" ? <MatchField /> : <ClosePlan />}</div> : null}
                  <p className="b-chip">
                    <span className="b-chip-label">{c.chipLabel}</span>
                    <span className="b-chip-status">
                      <span className="b-chip-dot" aria-hidden="true" />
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
        <SectionHead n="07" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-yw-grid">
          <ul className="v3-ticks b-yw-points" data-rg>
            {s.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          <div className="b-yw-screen">
            <CloseScreen s={s} />
            <p className="v3-small b-note" data-r>
              {s.note}
            </p>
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
      <div aria-hidden="true" className="b-calc-crosses v3-crosses v3-crosses--night" />
      <div className="v3-wrap">
        <SectionHead n="08" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} serif lead={s.sub} />
        <CloseCalculator s={s} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 09 Deployment: where the AI runs, relative to your network          */
/* ------------------------------------------------------------------ */

type Kind = "cloud" | "box" | "team";
// The night card is the box on premise; the others are the cloud platform and
// the platform with engineers, in the order the content gives them.
function kinds(options: Home["deployment"]["options"]): Kind[] {
  const rest: Kind[] = ["cloud", "team"];
  return options.map((o) => (o.highlighted ? "box" : (rest.shift() ?? "cloud")));
}

/** Small system glyphs: the ledger (ERP, drawn as a database) and a sheet (Excel). */
function Ledger({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x - 17} ${y - 18})`}>
      <path className="dg-node" d="M0.5 5.5v25c0 2.8 7.4 5 16.5 5s16.5-2.2 16.5-5v-25" />
      <ellipse className="dg-node dg-top" cx="17" cy="5.5" rx="16.5" ry="5" />
      <path className="dg-ink" d="M0.5 14c0 2.8 7.4 5 16.5 5s16.5-2.2 16.5-5M0.5 22.5c0 2.8 7.4 5 16.5 5s16.5-2.2 16.5-5" />
    </g>
  );
}
function Sheet({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x - 20} ${y - 16})`}>
      <rect className="dg-node" x="0.5" y="0.5" width="39" height="31" rx="5" />
      <path className="dg-top" d="M1 5.5a4.5 4.5 0 0 1 4.5-4.5h29a4.5 4.5 0 0 1 4.5 4.5V10H1z" />
      <path className="dg-ink" d="M1 10.5h38M1 20.5h38M13.5 10.5V31M26.5 10.5V31" />
    </g>
  );
}
/** The AI: a small Selona sphere with a soft halo. */
function Sphere({ x, y, id, r = 11 }: { x: number; y: number; id: string; r?: number }) {
  return (
    <g>
      <circle className="dg-halo" cx={x} cy={y} r={r + 10} />
      <circle className="dg-pulse" cx={x} cy={y} r={r + 10} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );
}
function Person({ x, y }: { x: number; y: number }) {
  return (
    <g className="dg-person">
      <circle cx={x} cy={y - 6} r="4.5" />
      <path d={`M${x - 8.5} ${y + 9}a8.5 8.5 0 0 1 17 0`} />
    </g>
  );
}

// One column of the map, drawn 1:1 in a 260 x 240 box. The network perimeter
// runs at y = 120; everything below it is inside the customer's network.
function DepFigure({ kind, id, closed }: { kind: Kind; id: string; closed: boolean }) {
  const g = `b-sph-${id}`;
  return (
    <svg className="dg" viewBox="0 0 260 240" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={g} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#eaf4ff" />
          <stop offset="0.35" stopColor="#8cc4ff" />
          <stop offset="0.75" stopColor="#1d6fe8" />
          <stop offset="1" stopColor="#0c3f96" />
        </radialGradient>
      </defs>
      {closed ? <rect className="dg-net" x="6.5" y="120.5" width="247" height="113" rx="14" /> : null}

      {kind === "cloud" ? (
        <>
          <rect className="dg-cloud" x="64" y="26" width="132" height="64" rx="32" />
          <path className="dg-link" d="M44 165C44 146 130 152 130 132V74" />
          <path className="dg-link" d="M216 167C216 146 130 152 130 132" />
          <path className="dg-flow" d="M44 165C44 146 130 152 130 132V74" />
          <path className="dg-flow dg-flow--2" d="M216 167C216 146 130 152 130 132V74" />
          <circle className="dg-port" cx="130" cy="120.5" r="3.5" />
          <Sphere x={130} y={58} id={g} />
        </>
      ) : null}

      {kind === "box" ? (
        <>
          <path className="dg-standby" d="M130 158V66" />
          <circle className="dg-port" cx="130" cy="120.5" r="3.5" />
          <circle className="dg-ghost" cx="130" cy="50" r="14" />
          <circle className="dg-ghost-core" cx="130" cy="50" r="4" />
          <path className="dg-link" d="M61 184H98M162 184H196" />
          <path className="dg-flow" d="M61 184H98" />
          <path className="dg-flow dg-flow--2" d="M196 184H162" />
          <rect className="dg-box" x="98.5" y="158.5" width="63" height="51" rx="11" />
          <Sphere x={130} y={184} id={g} r={10} />
          <g className="dg-lock" transform="translate(155 152)">
            <circle cx="6" cy="6" r="9" />
            <rect x="2.5" y="5" width="7" height="5.5" rx="1.2" />
            <path d="M4 5V3.6a2 2 0 0 1 4 0V5" />
          </g>
        </>
      ) : null}

      {kind === "team" ? (
        <>
          <path className="dg-link" d="M61 184H112M148 184H196" />
          <path className="dg-flow" d="M61 184H112" />
          <path className="dg-flow dg-flow--2" d="M196 184H148" />
          <path className="dg-tie" d="M98 156L117 172M162 156L143 172" />
          <Person x={92} y={146} />
          <Person x={168} y={146} />
          <Sphere x={130} y={184} id={g} />
        </>
      ) : null}

      <Ledger x={44} y={184} />
      <Sheet x={216} y={184} />
    </svg>
  );
}

export function Deployment({ s }: { s: Home["deployment"] }) {
  const k = kinds(s.options);
  return (
    <section id="deploy" className="v3-section b-dep-sec">
      <div className="v3-wrap">
        <SectionHead n="09" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />

        <div className="b-stage v3-marks" data-r aria-hidden="true">
          <Marks corners={["tl", "tr", "bl", "br"]} />
          <div className="b-stage-crosses v3-crosses" />
          <svg className="b-stage-net" aria-hidden="true" focusable="false">
            <rect x="0" y="0" width="100%" height="100%" rx="16" />
          </svg>
          <div className="b-stage-cols">
            {s.options.map((o, i) => (
              <div key={i} className={`b-stage-col${o.highlighted ? " is-hl" : ""}`}>
                <DepFigure kind={k[i]} id={`stage-${i}`} closed={false} />
              </div>
            ))}
          </div>
        </div>

        <div className="b-dep-grid" data-rg>
          {s.options.map((o, i) => (
            <article key={i} className={`b-dep b-lift${o.highlighted ? " b-dep--hl" : ""}`}>
              <div className="b-dep-fig">
                <div className="b-dep-fig-crosses v3-crosses" aria-hidden="true" />
                <DepFigure kind={k[i]} id={`card-${i}`} closed />
              </div>
              <div className="b-dep-body">
                <div className="b-dep-top">
                  <p className="b-dep-tag">{o.tag}</p>
                  {plain(o.badge) ? <span className="b-dep-badge">{o.badge}</span> : null}
                </div>
                <h3 className="b-dep-name">{o.name}</h3>
                <p className="b-dep-text">{o.body}</p>
                <p className="b-dep-best">
                  <span className="b-dep-best-label">{s.bestForLabel}</span>
                  <span className="b-dep-best-text">{o.bestFor}</span>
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
        <SectionHead n="10" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
        <div className="b-cmp" data-r>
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
                    {i === last ? <span className="b-cmp-mark" aria-hidden="true" /> : null}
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
                          {ci === last ? <span className="b-cmp-mark" /> : null}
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
