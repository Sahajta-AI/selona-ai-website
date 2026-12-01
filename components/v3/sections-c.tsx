import type { Content } from "@/lib/content/paths";
import { Heading, Marks, SectionHead } from "./parts";
import { BookForm } from "./interactive-c";
import "./sections-c.css";

type Home = Content["home"];

const pad = (i: number) => String(i + 1).padStart(2, "0");

/* ---------- 11 Who it's for ---------- */

// Two audiences side by side; the highlighted one is the night card. A small
// drawing at the top of each card says the same thing as its copy: a team
// starts with one entity and grows, a firm runs many separate clients.
export function Audiences({ s }: { s: Home["audiences"] }) {
  return (
    <section id="who" className="v3-section v3-tint c-who">
      <div className="v3-wrap">
        <SectionHead n="11" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
        <div className="c-who-grid" data-rg>
          {s.items.map((a, i) => (
            <article key={i} className={`c-who-card${a.highlighted ? " is-night" : ""}`}>
              <div className="c-who-top">
                <span className="v3-label c-who-n">{pad(i)}</span>
                {i === 0 ? <EntitiesGlyph /> : <ClientsGlyph />}
              </div>
              <h3 className="c-who-name">{a.name}</h3>
              <p className="c-who-body">{a.body}</p>
              <ul className="v3-ticks c-who-points">
                {a.points.map((p, j) => (
                  <li key={j}>{p}</li>
                ))}
              </ul>
              <p className="c-who-foot">
                <a href={a.link.href} className="v3-link c-who-link">
                  {a.link.label}
                </a>
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// One entity live, three more waiting along the same rail.
function EntitiesGlyph() {
  return (
    <span className="c-glyph-entities" aria-hidden="true">
      <span className="is-on" />
      <span />
      <span />
      <span />
    </span>
  );
}

// Twenty-five client entities, each in its own cell.
function ClientsGlyph() {
  return (
    <span className="c-glyph-clients" aria-hidden="true">
      {Array.from({ length: 25 }, (_, i) => (
        <span key={i} className={[0, 6, 7, 12, 13, 18, 24].includes(i) ? "is-on" : undefined} />
      ))}
    </span>
  );
}

/* ---------- 12 Security and control ---------- */

// Four wordless drawings, one per control, in the order the content lists them:
// where it runs, where each number comes from, who approves, which rules applied.
const CONTROL_ART = [RunArt, SourceArt, ApproveArt, VersionArt];

// The turn back to trust: one framed panel split by night hairlines into the
// four controls, each with a small, exact drawing of the idea above its words.
export function Control({ s }: { s: Home["control"] }) {
  return (
    <section id="security" className="v3-section v3-night c-sec">
      <div aria-hidden="true" className="c-sec-glow" />
      <div className="v3-wrap">
        <div className="c-sec-head">
          <SectionHead n="12" eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
          <div className="c-sec-cta" data-r>
            <a href={s.link.href} className="v3-btn v3-btn--ghost">
              {s.link.label}
            </a>
          </div>
        </div>
        <div className="c-sec-frame v3-marks">
          <Marks corners={["tl", "tr", "bl", "br"]} />
          <ul className="c-sec-grid" data-rg>
            {s.items.map((it, i) => {
              const Art = CONTROL_ART[i % CONTROL_ART.length];
              return (
                <li key={i} className="c-sec-item">
                  <Art />
                  <h3 className="c-sec-name">{it.name}</h3>
                  <p className="c-sec-body">{it.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Cloud or on premise: a two-way switch, set to the box on your own hardware.
function RunArt() {
  return (
    <div className="c-art c-art-run" aria-hidden="true">
      <span className="c-run-switch">
        <span className="c-run-seg">
          <svg viewBox="0 0 32 32">
            <path d="M10.5 23.5h11.25a5.25 5.25 0 0 0 .6-10.47A7 7 0 0 0 8.9 14.6 4.5 4.5 0 0 0 10.5 23.5Z" />
          </svg>
        </span>
        <span className="c-run-seg is-on">
          <svg viewBox="0 0 32 32">
            <rect x="7" y="8" width="18" height="7" rx="1.75" />
            <rect x="7" y="17" width="18" height="7" rx="1.75" />
            <path d="M11 11.5h5M11 20.5h5" />
            <circle className="c-led" cx="21" cy="11.5" r="1.1" />
            <circle className="c-led" cx="21" cy="20.5" r="1.1" />
          </svg>
        </span>
      </span>
    </div>
  );
}

// Every number has a source: one figure, traced back to its row in the ledger.
function SourceArt() {
  return (
    <div className="c-art c-art-source" aria-hidden="true">
      <span className="c-src-fig">
        <i />
        <b />
      </span>
      <span className="c-src-link" />
      <span className="c-src-table">
        <span className="c-src-row">
          <i />
          <b />
        </span>
        <span className="c-src-row is-on">
          <i />
          <b />
        </span>
        <span className="c-src-row">
          <i />
          <b />
        </span>
      </span>
    </div>
  );
}

// A person approves: one item still waiting, one signed off with the stamp.
function ApproveArt() {
  return (
    <div className="c-art c-art-approve" aria-hidden="true">
      <span className="c-apv-row">
        <span className="c-apv-who" />
        <span className="c-apv-lines">
          <i />
          <b />
        </span>
        <span className="c-apv-wait" />
      </span>
      <span className="c-apv-row is-on">
        <span className="c-apv-who" />
        <span className="c-apv-lines">
          <i />
          <b />
        </span>
        <span className="c-apv-stamp" />
      </span>
    </div>
  );
}

// Your rules, versioned: a version line, and the diff that made the latest one.
function VersionArt() {
  return (
    <div className="c-art c-art-version" aria-hidden="true">
      <span className="c-ver-line">
        <i />
        <i />
        <i className="is-on" />
      </span>
      <span className="c-ver-diff">
        <span className="c-ver-row">
          <b style={{ width: "58%" }} />
        </span>
        <span className="c-ver-row is-del">
          <b style={{ width: "72%" }} />
        </span>
        <span className="c-ver-row is-add">
          <b style={{ width: "64%" }} />
        </span>
        <span className="c-ver-row">
          <b style={{ width: "40%" }} />
        </span>
      </span>
    </div>
  );
}

/* ---------- 13 Proof ---------- */

// Editorial pull quotes, then a ledger band: two numbers and who built it.
export function Proof({ s }: { s: Home["proof"] }) {
  return (
    <section id="proof" className="v3-section c-proof">
      <div className="v3-wrap">
        <h2 className="v3-eyebrow c-proof-eyebrow" data-r>
          <span className="v3-eyebrow-n">13 /</span>
          <span>{s.eyebrow}</span>
        </h2>
        <div className="c-proof-quotes" data-rg>
          {s.quotes.map((q, i) => (
            <figure key={i} className="c-quote">
              <blockquote className="c-quote-text">
                <p>{q.quote}</p>
              </blockquote>
              <figcaption className="v3-label c-quote-by">{q.attribution}</figcaption>
            </figure>
          ))}
        </div>
        <div className="c-proof-band" data-rg>
          {s.stats.map((st, i) => (
            <div key={i} className="c-proof-stat">
              <p className="c-proof-value" data-count>
                {st.value}
              </p>
              <p className="c-proof-label">{st.label}</p>
            </div>
          ))}
          <p className="c-proof-built">
            {s.builtBefore} <strong>{s.builtNames}</strong>
            {s.builtAfter}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 14 Book ---------- */

// The closing moment. The water ball from the hero comes back in its own
// colours, resting under the copy with its ripples running out beneath the form.
export function Book({ s }: { s: Home["book"] }) {
  return (
    <section id="book" className="v3-section v3-night c-book">
      <div className="v3-wrap c-book-grid">
        <div className="c-book-copy">
          <Heading text={s.heading} accent={s.headingAccent} serif className="v3-h2 c-book-title" />
          <p className="v3-lead c-book-body" data-r>
            {s.body}
          </p>
          <p className="c-book-mail" data-r>
            <span>{s.emailLead}</span> <a href={`mailto:${s.email}`}>{s.email}</a>
          </p>
        </div>
        <div className="c-book-ball" aria-hidden="true">
          <video data-ambient autoPlay muted loop playsInline preload="metadata" aria-hidden tabIndex={-1}>
            <source media="(max-width: 767px)" src="/brand/selona-loop-mobile.mp4" type="video/mp4" />
            <source src="/brand/selona-loop-desktop.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="c-book-side" data-r>
          <div className="c-book-card v3-marks">
            <Marks corners={["tl", "tr", "bl", "br"]} />
            <BookForm form={s.form} email={s.email} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 15 Questions ---------- */

// Heading on the left (it stays in view on wide screens), answers on the right
// as native disclosure widgets, so they work without script.
export function Questions({ s }: { s: Home["questions"] }) {
  return (
    <section id="faq" className="v3-section v3-paper c-faq">
      <div className="v3-wrap c-faq-grid">
        <div className="c-faq-side">
          <Heading text={s.heading} className="v3-h2 c-faq-title" />
        </div>
        <div className="c-faq-list" data-rg>
          {s.items.map((it, i) => (
            <details key={i} className="c-faq-item" open={i === 0}>
              <summary className="c-faq-q">
                <span className="c-faq-q-text">{it.q}</span>
                <span aria-hidden="true" className="c-faq-sign" />
              </summary>
              <div className="c-faq-a">
                <p>{it.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
