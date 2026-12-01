import type { Content } from "@/lib/content/paths";
import { Eyebrow, Heading, SectionNote } from "./parts";
import { AskDemo, BookForm, CloseCalculator, CloseRunDemo, CloseViews } from "./interactive";

type Home = Content["home"];
const display = "sg-display";

const PULSES = [
  { dir: "h", at: 167, dur: 9, delay: 0.6 },
  { dir: "v", at: 783, dur: 11, delay: 2.4 },
  { dir: "h", at: 615, dur: 10, delay: 4.8 },
  { dir: "v", at: 279, dur: 12, delay: 6.5 },
  { dir: "v", at: 1231, dur: 10, delay: 8.2 },
];

function SignalPulses() {
  return (
    <div className="sg-signal" aria-hidden="true">
      {PULSES.map((p, i) => (
        <span
          key={i}
          className={p.dir === "h" ? "sg-pulse-h" : "sg-pulse-v"}
          style={{ [p.dir === "h" ? "top" : "left"]: p.at, ["--dur" as string]: `${p.dur}s`, ["--delay" as string]: `${p.delay}s` }}
        />
      ))}
    </div>
  );
}

export function Top({ top }: { top: Home["top"] }) {
  return (
    <section id="top" className="sg-grid" style={{ padding: "84px 24px 100px", borderBottom: "1px solid #E4E8EF", position: "relative", overflow: "hidden" }}>
      <SignalPulses />
      <div className="sg-wrap" style={{ display: "flex", flexWrap: "wrap", gap: 56, alignItems: "center", position: "relative" }}>
        <div style={{ flex: "1 1 520px", minWidth: 0 }}>
          <p
            className="sg-mono sg-upper sg-hero-in"
            style={{
              margin: "0 0 28px",
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              fontSize: 13,
              letterSpacing: "0.04em",
              color: "#5D6878",
              background: "#EDF6FF",
              border: "1px solid #D9DEE6",
              padding: "7px 14px",
              borderRadius: 4,
            }}
          >
            <span className="sg-live" style={{ width: 8, height: 8, borderRadius: "50%", background: "#007A55", display: "inline-block", flex: "none" }} />
            {top.eyebrow}
          </p>
          <h1 className={`${display} sg-hero-in`} style={{ ["--i" as string]: 1, margin: 0, fontWeight: 700, fontSize: "clamp(50px, 6.6vw, 88px)", lineHeight: 0.96, letterSpacing: "-0.045em" }}>
            {top.headline}
            <br />
            <span className="sg-serif" style={{ letterSpacing: "-0.02em", color: "#1D6FE8" }}>
              {top.headlineAccent}
            </span>
          </h1>
          <p className="sg-hero-in" style={{ ["--i" as string]: 2, margin: "28px 0 0", maxWidth: 560, fontSize: 20, color: "#5D6878" }}>{top.sub}</p>
          <div className="sg-hero-in" style={{ ["--i" as string]: 3, marginTop: 34, display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a href={top.primary.href} className="sg-btn sg-cta" style={{ fontSize: 17, padding: "16px 26px", gap: 10 }}>
              {top.primary.label}{" "}
              <span
                aria-hidden="true"
                className="sg-cta-arrow"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 3,
                  background: "#6EB6FF",
                  color: "#0C1424",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                }}
              >
                →
              </span>
            </a>
            <a href={top.secondary.href} className="sg-btn-outline" style={{ fontSize: 17, padding: "15px 24px" }}>
              {top.secondary.label}
            </a>
          </div>
          <div className="sg-hero-in" style={{ ["--i" as string]: 4, marginTop: 38, display: "flex", flexWrap: "wrap", gap: "10px 28px", fontSize: 14, color: "#5D6878" }}>
            {top.proofPoints.map((p, i) => (
              <span key={i}>{p}</span>
            ))}
          </div>
        </div>
        <CloseRunDemo demo={top.demo} autoPlay />
      </div>
    </section>
  );
}

export function Integrations({ s }: { s: Home["integrations"] }) {
  return (
    <section aria-label="Integrations" className="sg-dark" style={{ padding: "96px 24px" }}>
      <div className="sg-wrap" style={{ display: "flex", flexWrap: "wrap", gap: "48px 72px", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 340px", minWidth: 0 }}>
          <Eyebrow n="01">{s.eyebrow}</Eyebrow>
          <Heading text={s.heading} size="clamp(34px, 4vw, 48px)" style={{ lineHeight: 1.02, letterSpacing: "-0.035em" }} />
          <p data-r style={{ margin: "20px 0 0", fontSize: 18, color: "#B6B8BC" }}>{s.sub}</p>
        </div>
        <div data-rg style={{ flex: "2 1 600px", minWidth: 0, borderTop: "1px solid #2D3546" }}>
          {s.groups.map((g, i) => (
            <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: "14px 32px", alignItems: "center", padding: "24px 0", borderBottom: "1px solid #2D3546" }}>
              <div style={{ flex: "0 1 260px", minWidth: 200 }}>
                <p className="sg-mono sg-upper" style={{ margin: 0, fontSize: 13, letterSpacing: "0.08em", color: "#6EB6FF" }}>
                  {g.name}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: 15, color: "#A3A9B3" }}>{g.desc}</p>
              </div>
              <div style={{ flex: "1 1 300px", display: "flex", flexWrap: "wrap", gap: 8 }}>
                {g.tools.map((t, j) => (
                  <span key={j} style={{ background: "#1F2635", border: "1px solid #2D3546", borderRadius: 6, padding: "8px 14px", fontSize: 15, fontWeight: 600 }}>
                    {t}
                  </span>
                ))}
                <span style={{ border: "1px dashed #3A404E", borderRadius: 6, padding: "8px 14px", fontSize: 15, color: "#8B919C" }}>{s.more}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Ask({ s }: { s: Home["ask"] }) {
  return (
    <section id="ask" className="sg-section">
      <div className="sg-wrap">
        <Eyebrow n="02">{s.eyebrow}</Eyebrow>
        <Heading text={s.heading} accent={s.headingAccent} maxWidth={900} />
        <AskDemo ask={s} />
      </div>
    </section>
  );
}

export function Problem({ s }: { s: Home["problem"] }) {
  return (
    <section id="problem" className="sg-section sg-tint">
      <div className="sg-wrap">
        <Eyebrow n="03">{s.eyebrow}</Eyebrow>
        <Heading text={s.heading} accent={s.headingAccent} size="clamp(38px, 5vw, 64px)" maxWidth={940} />
        <div data-rg style={{ marginTop: 72, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 40 }}>
          {s.stats.map((st, i) => (
            <div key={i} style={{ borderTop: `2px solid ${st.highlighted ? "#1D6FE8" : "#0C1424"}`, paddingTop: 24 }}>
              <p
                className={display}
                data-count
                style={{ margin: 0, fontWeight: 700, fontSize: 72, letterSpacing: "-0.04em", lineHeight: 1, color: st.highlighted ? "#1D6FE8" : undefined }}
              >
                {st.value}
              </p>
              <p style={{ margin: "14px 0 0", color: "#5D6878" }}>{st.body}</p>
            </div>
          ))}
        </div>
        <SectionNote data-r style={{ margin: "44px 0 0" }}>{s.sources}</SectionNote>
      </div>
    </section>
  );
}

export function Why({ s }: { s: Home["why"] }) {
  return (
    <section id="pov" className="sg-section sg-dark">
      <div className="sg-wrap" style={{ display: "flex", flexWrap: "wrap", gap: 64, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 520px", minWidth: 0 }}>
          <Eyebrow n="04">{s.eyebrow}</Eyebrow>
          <Heading text={s.heading} accent={s.headingAccent} />
          <p data-r style={{ margin: "30px 0 0", fontSize: 19, color: "#B6B8BC" }}>{s.body}</p>
        </div>
        <div data-rg style={{ flex: "1 1 400px", minWidth: 0, display: "flex", flexDirection: "column", gap: 26 }}>
          {s.stats.map((st, i) => (
            <div key={i} style={{ borderTop: "1px solid #2D3546", paddingTop: 22, display: "flex", gap: 24, alignItems: "baseline", flexWrap: "wrap" }}>
              <p
                className={display}
                data-count
                style={{ margin: 0, minWidth: 120, fontWeight: 700, fontSize: 54, letterSpacing: "-0.03em", color: st.highlighted ? "#6EB6FF" : undefined }}
              >
                {st.value}
              </p>
              <p style={{ margin: 0, flex: "1 1 220px", color: "#B6B8BC" }}>{st.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function How({ s }: { s: Home["how"] }) {
  const big = { margin: 0, fontSize: "clamp(56px, 7.5vw, 104px)" } as const;
  return (
    <section id="how" className="sg-section">
      <div className="sg-wrap" style={{ display: "flex", flexWrap: "wrap", gap: 64 }}>
        <div style={{ flex: "1 1 380px", minWidth: 0 }}>
          <Eyebrow n="05">{s.eyebrow}</Eyebrow>
          <p data-r className={display} style={{ ...big, fontWeight: 700, lineHeight: 0.94, letterSpacing: "-0.05em", color: "#AEB6C2" }}>
            {s.lineOne}
          </p>
          <p data-r className="sg-serif" style={{ ...big, lineHeight: 1, letterSpacing: "-0.03em", color: "#1D6FE8" }}>
            {s.lineTwo}
          </p>
          <h2 data-r style={{ margin: "32px 0 0", fontSize: 22, lineHeight: 1.45, fontWeight: 500, color: "#5D6878" }}>{s.sub}</h2>
        </div>
        <ol data-rg className="sg-steps" style={{ flex: "1 1 520px", minWidth: 0, listStyle: "none", margin: 0, padding: 0, borderTop: "2px solid #0C1424" }}>
          {s.steps.map((st, i) => (
            <li key={i} style={{ display: "flex", gap: 28, padding: "28px 0", borderBottom: "1px solid #D9DEE6" }}>
              <span className="sg-mono" style={{ fontSize: 15, color: "#1D6FE8", minWidth: 40, paddingTop: 8 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className={display} style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>
                  {st.name}
                </h3>
                <p style={{ margin: "8px 0 0", color: "#5D6878" }}>{st.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Capabilities({ s }: { s: Home["capabilities"] }) {
  return (
    <section id="capabilities" className="sg-section sg-tint">
      <div className="sg-wrap">
        <Eyebrow n="06">{s.eyebrow}</Eyebrow>
        <Heading text={s.heading} accent={s.headingAccent} maxWidth={900} />
        <p className="sg-lead">{s.sub}</p>
        <div data-rg style={{ marginTop: 56, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: 20 }}>
          {s.items.map((c, i) => (
            <article key={i} className="sg-card sg-lift" style={{ padding: 30, display: "flex", flexDirection: "column", gap: 14 }}>
              <p className="sg-mono" style={{ margin: 0, fontSize: 13, color: "#1D6FE8" }}>
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className={display} style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>
                {c.title}
              </h3>
              <p className="sg-serif" style={{ margin: 0, fontSize: 21, color: "#5D6878" }}>
                {c.line}
              </p>
              <ul className="sg-list" style={{ fontSize: 15, lineHeight: 1.75, color: "#5D6878" }}>
                {c.points.map((p, j) => (
                  <li key={j}>{p}</li>
                ))}
              </ul>
              <div
                style={{
                  marginTop: "auto",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  background: "#0C1424",
                  color: "#F9FAFC",
                  borderRadius: 6,
                  padding: "12px 14px",
                  fontSize: 14,
                }}
              >
                <span>{c.chipLabel}</span>
                <span className="sg-mono sg-upper sg-status" style={{ fontSize: 12, color: "#6EB6FF" }}>
                  {c.chipStatus}
                </span>
              </div>
            </article>
          ))}
        </div>
        <SectionNote data-r style={{ margin: "18px 0 0" }}>{s.note}</SectionNote>
      </div>
    </section>
  );
}

export function YourWay({ s }: { s: Home["yourWay"] }) {
  return (
    <section id="yourway" className="sg-section">
      <div className="sg-wrap" style={{ display: "flex", flexWrap: "wrap", gap: 56, alignItems: "center" }}>
        <div style={{ flex: "1 1 400px", minWidth: 0 }}>
          <Eyebrow n="07">{s.eyebrow}</Eyebrow>
          <Heading text={s.heading} accent={s.headingAccent} size="clamp(36px, 4.5vw, 54px)" style={{ lineHeight: 1.02 }} />
          <p data-r style={{ margin: "22px 0 0", fontSize: 18, color: "#5D6878" }}>{s.sub}</p>
          <ul data-rg style={{ margin: "24px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12, color: "#5D6878" }}>
            {s.points.map((p, i) => (
              <li key={i} style={{ display: "flex", gap: 12 }}>
                <span aria-hidden="true" style={{ color: "#1D6FE8", fontWeight: 700 }}>
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <CloseViews yourWay={s} />
      </div>
    </section>
  );
}

export function Calculator({ s }: { s: Home["calculator"] }) {
  return (
    <section id="calc" className="sg-section sg-dark">
      <CloseCalculator calc={s}>
        <Eyebrow n="08">{s.eyebrow}</Eyebrow>
        <Heading text={s.heading} accent={s.headingAccent} size="clamp(36px, 4.5vw, 56px)" style={{ margin: "0 0 20px" }} />
        <p data-r style={{ margin: "0 0 36px", color: "#B6B8BC", fontSize: 18 }}>{s.sub}</p>
      </CloseCalculator>
    </section>
  );
}

export function Deployment({ s }: { s: Home["deployment"] }) {
  return (
    <section id="deploy" className="sg-section">
      <div className="sg-wrap">
        <Eyebrow n="09">{s.eyebrow}</Eyebrow>
        <Heading text={s.heading} accent={s.headingAccent} maxWidth={900} />
        <p className="sg-lead">{s.sub}</p>
        <div data-rg style={{ marginTop: 56, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 20 }}>
          {s.options.map((o, i) => {
            const dark = o.highlighted;
            return (
              <article key={i} className={`${dark ? "sg-card-dark" : "sg-card"} sg-lift`} style={{ padding: 36, display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <p className="sg-mono sg-upper" style={{ margin: 0, fontSize: 12, letterSpacing: "0.08em", color: dark ? "#6EB6FF" : "#1D6FE8" }}>
                    {o.tag}
                  </p>
                  {o.badge ? (
                    <span style={{ background: "#6EB6FF", color: "#0C1424", fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 4 }}>{o.badge}</span>
                  ) : null}
                </div>
                <h3 className={display} style={{ margin: 0, fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}>
                  {o.name}
                </h3>
                <p style={{ margin: 0, color: dark ? "#B6B8BC" : "#5D6878" }}>{o.body}</p>
                <p style={{ margin: "auto 0 0", paddingTop: 18, borderTop: `1px solid ${dark ? "#2D3546" : "#E4E8EF"}`, fontSize: 15 }}>
                  <strong>{s.bestForLabel}</strong> {o.bestFor}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Compare({ s }: { s: Home["compare"] }) {
  const cell = { padding: "20px 28px" } as const;
  const last = s.columns.length - 1;
  return (
    <section id="compare" style={{ padding: "0 24px 120px" }}>
      <div className="sg-wrap">
        <Eyebrow n="10">{s.eyebrow}</Eyebrow>
        <Heading text={s.heading} accent={s.headingAccent} size="clamp(36px, 4.5vw, 54px)" maxWidth={900} style={{ lineHeight: 1.02 }} />
        <div data-r style={{ marginTop: 44, overflowX: "auto", borderRadius: 8, border: "1px solid #D9DEE6", background: "#FFFFFF" }}>
          <table style={{ width: "100%", minWidth: 720, borderCollapse: "collapse", fontSize: 16 }}>
            <thead>
              <tr>
                <th scope="col" style={{ textAlign: "left", padding: "22px 28px", width: "28%" }} />
                {s.columns.map((col, i) => (
                  <th
                    key={i}
                    scope="col"
                    style={
                      i === last
                        ? { textAlign: "left", padding: "22px 28px", fontWeight: 700, color: "#F9FAFC", background: "#0C1424" }
                        : { textAlign: "left", padding: "22px 28px", fontWeight: 600, color: "#6B7484" }
                    }
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.rows.map((r, i) => (
                <tr key={i} style={{ borderTop: "1px solid #E4E8EF" }}>
                  <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 600 }}>
                    {r.label}
                  </th>
                  {r.cells.map((v, j) => (
                    <td
                      key={j}
                      className={j === last ? "sg-sweep" : undefined}
                      style={j === last ? { ...cell, fontWeight: 600, background: "#E8F0FD", ["--row" as string]: i } : { ...cell, color: "#6B7484" }}
                    >
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SectionNote data-r style={{ margin: "16px 0 0" }}>{s.note}</SectionNote>
      </div>
    </section>
  );
}

export function Audiences({ s }: { s: Home["audiences"] }) {
  return (
    <section id="who" className="sg-section sg-tint">
      <div className="sg-wrap">
        <Eyebrow n="11">{s.eyebrow}</Eyebrow>
        <Heading text={s.heading} accent={s.headingAccent} size="clamp(36px, 5vw, 58px)" maxWidth={940} />
        <div data-rg style={{ marginTop: 52, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: 20 }}>
          {s.items.map((a, i) => {
            const dark = a.highlighted;
            return (
              <article key={i} className={`${dark ? "sg-card-dark" : "sg-card"} sg-lift`} style={{ padding: 40, display: "flex", flexDirection: "column", gap: 16 }}>
                <h3 className={display} style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>
                  {a.name}
                </h3>
                <p style={{ margin: 0, color: dark ? "#B6B8BC" : "#5D6878" }}>{a.body}</p>
                <ul className="sg-list" style={{ margin: "4px 0 0", lineHeight: 1.9, color: dark ? "#B6B8BC" : "#5D6878" }}>
                  {a.points.map((p, j) => (
                    <li key={j}>{p}</li>
                  ))}
                </ul>
                <a
                  href={a.link.href}
                  className={dark ? undefined : "sg-link"}
                  style={{ marginTop: "auto", fontWeight: 600, textDecoration: "none", color: dark ? "#6EB6FF" : undefined }}
                >
                  {a.link.label}
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Control({ s }: { s: Home["control"] }) {
  return (
    <section id="security" className="sg-section sg-dark">
      <div className="sg-wrap">
        <Eyebrow n="12">{s.eyebrow}</Eyebrow>
        <Heading text={s.heading} accent={s.headingAccent} size="clamp(36px, 5vw, 58px)" maxWidth={900} />
        <div data-rg style={{ marginTop: 52, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 20 }}>
          {s.items.map((it, i) => (
            <div key={i} className="sg-panel sg-lift" style={{ padding: 28 }}>
              <h3 style={{ margin: 0, fontSize: 19, fontWeight: 600 }}>{it.name}</h3>
              <p style={{ margin: "10px 0 0", fontSize: 16, color: "#B6B8BC" }}>{it.body}</p>
            </div>
          ))}
        </div>
        <div
          data-r
          style={{
            marginTop: 20,
            border: "1px dashed #3A404E",
            borderRadius: 8,
            padding: "22px 28px",
            display: "flex",
            flexWrap: "wrap",
            gap: "12px 24px",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <p style={{ margin: 0, fontSize: 16, color: "#B6B8BC" }}>{s.certifications}</p>
          <a href={s.link.href} style={{ fontWeight: 600, textDecoration: "none", color: "#6EB6FF" }}>
            {s.link.label}
          </a>
        </div>
      </div>
    </section>
  );
}

export function Proof({ s }: { s: Home["proof"] }) {
  return (
    <section id="proof" className="sg-section">
      <div className="sg-wrap">
        <Eyebrow n="13" style={{ margin: "0 0 28px" }}>
          {s.eyebrow}
        </Eyebrow>
        <div data-rg style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: 40 }}>
          {s.quotes.map((q, i) => (
            <figure key={i} style={{ margin: 0, borderTop: "2px solid #0C1424", paddingTop: 32, display: "flex", flexDirection: "column", gap: 22 }}>
              <blockquote style={{ margin: 0, fontFamily: "var(--font-instrument-serif), Georgia, serif", fontSize: 42, lineHeight: 1.12 }}>{q.quote}</blockquote>
              <figcaption style={{ fontSize: 15, color: "#6B7484" }}>{q.attribution}</figcaption>
            </figure>
          ))}
        </div>
        <div
          className="sg-card"
          data-r
          style={{
            marginTop: 64,
            padding: "36px 40px",
            display: "flex",
            flexWrap: "wrap",
            gap: "32px 56px",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
            {s.stats.map((st, i) => (
              <div key={i}>
                <p className={display} data-count style={{ margin: 0, fontWeight: 700, fontSize: 48, letterSpacing: "-0.03em", lineHeight: 1 }}>
                  {st.value}
                </p>
                <p style={{ margin: "8px 0 0", fontSize: 15, color: "#6B7484" }}>{st.label}</p>
              </div>
            ))}
          </div>
          <p style={{ margin: 0, maxWidth: 460, fontSize: 16, color: "#5D6878" }}>
            {s.builtBefore} <strong style={{ color: "#0C1424" }}>{s.builtNames}</strong>
            {s.builtAfter}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Book({ s }: { s: Home["book"] }) {
  return (
    <section id="book" className="sg-section sg-dark">
      <div className="sg-wrap" style={{ display: "flex", flexWrap: "wrap", gap: 56, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 440px", minWidth: 0 }}>
          <Heading text={s.heading} accent={s.headingAccent} size="clamp(42px, 6vw, 76px)" style={{ lineHeight: 0.96, letterSpacing: "-0.045em" }} />
          <p data-r style={{ margin: "26px 0 0", fontSize: 19, color: "#B6B8BC" }}>{s.body}</p>
          <p data-r style={{ margin: "26px 0 0", fontSize: 15, color: "#A3A9B3" }}>
            {s.altLead}{" "}
            <a href={s.webinar.href} style={{ color: "#6EB6FF", textDecoration: "underline" }}>
              {s.webinar.label}
            </a>{" "}
            {s.emailLead}{" "}
            <a href={`mailto:${s.email}`} style={{ color: "#6EB6FF", textDecoration: "underline" }}>
              {s.email}
            </a>
          </p>
        </div>
        <div data-r style={{ flex: "1 1 400px", minWidth: 0 }}>
          <BookForm form={s.form} email={s.email} />
        </div>
      </div>
    </section>
  );
}

export function Questions({ s }: { s: Home["questions"] }) {
  return (
    <section id="faq" className="sg-section">
      <div data-rg style={{ maxWidth: 860, margin: "0 auto" }}>
        <h2 className={display} style={{ margin: "0 0 28px", fontWeight: 700, fontSize: 46, letterSpacing: "-0.04em" }}>
          {s.heading}
        </h2>
        {s.items.map((it, i) => (
          <details
            key={i}
            style={{ borderTop: "1px solid #D9DEE6", borderBottom: i === s.items.length - 1 ? "1px solid #D9DEE6" : undefined, padding: "22px 0" }}
          >
            <summary style={{ fontSize: 19, fontWeight: 600 }}>{it.q}</summary>
            <p style={{ margin: "14px 0 0", color: "#5D6878" }}>{it.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
