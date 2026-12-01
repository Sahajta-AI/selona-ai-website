import type { Content } from "@/lib/content/paths";
import { Heading, SectionHead } from "./parts";
import { BookForm } from "./interactive-c";
import "./sections-c.css";

type Home = Content["home"];

/** A drawn arrow after a link's words: it nudges forward on hover. */
function LinkArrow() {
  return (
    <svg className="c-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8h9.5M8.5 4l4 4-4 4" />
    </svg>
  );
}

/* ---------- 11 Who it's for ---------- */

// Two audiences side by side; the firm is the night card. Each card opens with
// a small drawing of its shape: a team's entities linked on one rail, a firm's
// clients kept apart.
export function Audiences({ s }: { s: Home["audiences"] }) {
  return (
    <section id="who" className="v3-section v3-tint c-who">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
        <div className="c-who-grid" data-rg>
          {s.items.map((a, i) => (
            <article key={i} className={`c-who-card${a.highlighted ? " is-night" : ""}`}>
              {i === 0 ? <EntitiesGlyph /> : <ClientsGlyph />}
              <h3 className="c-who-name">{a.name}</h3>
              <p className="c-who-body">{a.body}</p>
              <ul className="c-who-points">
                {a.points.map((p, j) => (
                  <li key={j}>{p}</li>
                ))}
              </ul>
              <p className="c-who-foot">
                <a href={a.link.href} className="c-textlink">
                  <span className="c-textlink-label">{a.link.label}</span>
                  {"\u00a0"}
                  <LinkArrow />
                </a>
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// One entity live, three more on the same rail: a group that grows.
function EntitiesGlyph() {
  return (
    <span className="c-glyph c-glyph-rail" aria-hidden="true">
      <i className="is-on" />
      <i />
      <i />
      <i />
    </span>
  );
}

// Clients side by side, each in its own box, rolled out one at a time.
function ClientsGlyph() {
  return (
    <span className="c-glyph c-glyph-apart" aria-hidden="true">
      <i className="is-on" />
      <i className="is-on" />
      <i className="is-on" />
      <i />
      <i />
      <i />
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
      <div className="v3-wrap">
        <div className="c-sec-head">
          <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
          <div className="c-sec-cta" data-r>
            <a href={s.link.href} className="v3-btn v3-btn--ghost c-sec-btn">
              {s.link.label}
              <LinkArrow />
            </a>
          </div>
        </div>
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
            <path d="M10.5 22.5h11a5 5 0 0 0 .6-9.96A6.75 6.75 0 0 0 9 14.1a4.25 4.25 0 0 0 1.5 8.4Z" />
          </svg>
        </span>
        <span className="c-run-seg is-on">
          <svg viewBox="0 0 32 32">
            <rect x="8" y="8.5" width="16" height="6.5" rx="1.5" />
            <rect x="8" y="17" width="16" height="6.5" rx="1.5" />
            <path d="M11.5 11.75h4.5M11.5 20.25h4.5" />
            <circle className="c-led" cx="20.5" cy="11.75" r="0.9" />
            <circle className="c-led" cx="20.5" cy="20.25" r="0.9" />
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

// A person approves: one item still waiting, one signed off.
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

// Two pull quotes set large in the display face, then a ledger band: two
// numbers and who built it.
export function Proof({ s }: { s: Home["proof"] }) {
  return (
    <section id="proof" className="v3-section c-proof">
      <div className="v3-wrap">
        <h2 className="v3-eyebrow c-proof-eyebrow" data-r>
          {s.eyebrow}
        </h2>
        <div className="c-proof-quotes" data-rg>
          {s.quotes.map((q, i) => (
            <figure key={i} className="c-quote">
              <blockquote className="c-quote-text">
                <p>{q.quote}</p>
              </blockquote>
              <figcaption className="c-quote-by">{q.attribution}</figcaption>
            </figure>
          ))}
        </div>
        <div className="c-proof-band" data-rg>
          {s.stats.map((st, i) => (
            <div key={i} className="c-proof-stat">
              <p className="c-proof-value">{st.value}</p>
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

// The closing moment, a bookend to the hero: the white glass ball comes back,
// resting under the words with its ripples running out beneath the form.
export function Book({ s }: { s: Home["book"] }) {
  return (
    <section id="book" className="v3-section v3-paper c-book">
      <div className="v3-wrap c-book-grid">
        <div className="c-book-copy">
          <Heading text={s.heading} accent={s.headingAccent} className="v3-h2 c-book-title" />
          <p className="v3-lead c-book-body" data-r>
            {s.body}
          </p>
          <p className="c-book-mail" data-r>
            {s.emailLead}{" "}
            <a href={`mailto:${s.email}`} className="c-textlink c-book-mail-link">
              <span className="c-textlink-label">{s.email}</span>
            </a>
          </p>
        </div>
        <div className="c-book-ball" aria-hidden="true">
          <video
            data-ambient
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/brand/selona-ball-white-poster.webp"
            aria-hidden
            tabIndex={-1}
          >
            <source media="(max-width: 767px)" src="/brand/selona-ball-white-mobile.mp4" type="video/mp4" />
            <source src="/brand/selona-ball-white-desktop.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="c-book-side" data-r>
          <div className="c-book-card">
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
    <section id="faq" className="v3-section v3-paper v3-rule-top c-faq">
      <div className="v3-wrap c-faq-grid">
        <div className="c-faq-side">
          <Heading text={s.heading} className="v3-h2 c-faq-title" />
        </div>
        <div className="c-faq-list" data-r>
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
