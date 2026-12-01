import type { Content } from "@/lib/content/paths";
import { SectionHead } from "./parts";
import { CloseCalculator, CloseScreen } from "./interactive-b";
import "./sections-b.css";

type Home = Content["home"];

// In the editor every text carries invisible markers; strip them only to read a value's meaning.
const plain = (t: string) => t.replace(/[​-‍⁠-⁤﻿]/g, "").trim();

/* ------------------------------------------------------------------ */
/* 06 Capabilities: the six parts of the close, set as an editorial grid */
/* ------------------------------------------------------------------ */

type Item = Home["capabilities"]["items"][number];

// A record's state, read from its words: amber when a person has to look at
// it, green when it is matched or done, grey otherwise.
type Tone = "review" | "done" | "wait";
function recordTone(status: string): Tone {
  const t = plain(status);
  if (/review|approv|break|timing|mismatch/i.test(t)) return "review";
  if (/\b(done|matched|posted|complete|reconciled)\b/i.test(t)) return "done";
  return "wait";
}

// "Bank · 1,248 lines matched" -> ["Bank", "1,248 lines matched"]. The editor's
// marker sits at the end of the text, so it stays with the second part.
function splitRecord(label: string): [string, string] {
  const at = label.lastIndexOf("·");
  return at < 0 ? ["", label] : [label.slice(0, at).trim(), label.slice(at + 1).trim()];
}

// Found by title so a reorder in the editor keeps the table on reconciliation.
function indexOf(items: Item[], re: RegExp, fallback: number) {
  const i = items.findIndex((c) => re.test(plain(c.title)));
  return i >= 0 ? i : fallback < items.length ? fallback : -1;
}

type ReconRow = { account: string; detail: string; why?: string; tone: Tone; cont?: boolean };

// The one picture in this section: three lines of a reconciliation as the
// product lists them, made only of the records the content already names
// (the bank match and its breaks, and the intercompany difference).
function reconRows(items: Item[], rec: number, ic: number): ReconRow[] {
  const rows: ReconRow[] = [];
  const r = items[rec];
  if (r) {
    const [account, detail] = splitRecord(r.chipLabel);
    rows.push({ account, detail, tone: recordTone(detail) });
    if (plain(r.chipStatus)) rows.push({ account, detail: r.chipStatus, tone: recordTone(r.chipStatus), cont: true });
  }
  const c = ic !== rec ? items[ic] : undefined;
  if (c) {
    const [account, detail] = splitRecord(c.chipLabel);
    rows.push({ account, detail, why: c.chipStatus, tone: recordTone(c.chipStatus || detail) });
  }
  return rows;
}

function ReconTable({ rows }: { rows: ReconRow[] }) {
  return (
    <div className="b-recon">
      {/* Explicit roles keep the table a table when narrow phones restack its rows. */}
      <table className="b-recon-table" role="table">
        <tbody role="rowgroup">
          {rows.map((r, i) => (
            <tr key={i} role="row" className={r.cont ? "is-cont" : undefined}>
              <th scope="row" role="rowheader">
                {r.cont ? <span className="v3-sr">{r.account}</span> : r.account}
              </th>
              <td role="cell" className="b-recon-detail">
                <span className="b-recon-st" data-tone={r.tone}>
                  <span className="b-dot" aria-hidden="true" />
                  {r.detail}
                </span>
              </td>
              <td role="cell" className="b-recon-why">
                {r.why}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Capabilities({ s }: { s: Home["capabilities"] }) {
  const rec = indexOf(s.items, /reconcil/i, 1);
  const rows = reconRows(s.items, rec, indexOf(s.items, /intercompany/i, 2));
  return (
    <section id="capabilities" className="v3-section b-caps">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} lead={s.sub} />
        <div className="b-caps-grid" data-r>
          {s.items.map((c, i) => (
            <article key={i} className="b-cap">
              <h3 className="b-cap-title">{c.title}</h3>
              <p className="b-cap-line">{c.line}</p>
              <ul className="b-cap-points">
                {c.points.map((p, j) => (
                  <li key={j}>{p}</li>
                ))}
              </ul>
              {i === rec && rows.length ? <ReconTable rows={rows} /> : null}
            </article>
          ))}
        </div>
        <p className="b-note" data-r>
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

// The first part of a tag ("On-prem · Hybrid" -> "On-prem"), and what follows
// a "+" in a name ("Platform + engineers" -> "engineers"). Used only as small
// labels on the figures; nothing new is written.
const firstPart = (t: string) => plain(t).split("·")[0]?.trim() ?? "";
const plusPart = (t: string) => {
  const m = /\+\s*(.+)$/.exec(plain(t));
  return m ? m[1] : "";
};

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

function DepFigure({ kind, id, label }: { kind: Kind; id: string; label?: string }) {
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

      {kind === "team" && label ? (
        <>
          <circle className="dg-end dg-end--solid" cx="130" cy="122" r="3" />
          <text className="dg-label" x="130" y="146" textAnchor="middle">
            {label}
          </text>
        </>
      ) : null}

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
                <DepFigure kind={k[i]} id={`dep-${i}`} label={k[i] === "team" ? plusPart(o.name) : undefined} />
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
