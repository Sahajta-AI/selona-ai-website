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

// Two audiences side by side on one light ground, split by a single hairline:
// the name set in the display face, a short paragraph, three points, a link.
export function Audiences({ s }: { s: Home["audiences"] }) {
  return (
    <section id="who" className="v3-section v3-tint c-who">
      <div className="v3-wrap">
        <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
        <div className="c-who-grid" data-rg>
          {s.items.map((a, i) => (
            <article key={i} className="c-who-col">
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

/* ---------- 12 Security and control ---------- */

// The turn back to trust, set like a page of terms: each control is one row
// on the night band, its name in the display face on the left and what it
// means on the right, hairlines between. One reveal for the whole list.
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
          <Trail t={s.trail} />
        </div>
        <ul className="c-sec-list" data-r>
          {s.items.map((it, i) => (
            <li key={i} className="c-sec-row">
              <h3 className="c-sec-name">{it.name}</h3>
              <p className="c-sec-body">{it.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// A reference that looks like a ledger ID ("JE-2611-0417") is set in mono.
const ID = /^[A-Z]{2,4}-[\d-]+$/;

// A crop of the close pack: one line, its amount, and where it came from
// (ledger entry, source file, the rule that produced it), then who signed it
// off. The words below the heading say the same thing, so it is hidden from
// screen readers.
function Trail({ t }: { t: Home["control"]["trail"] }) {
  return (
    <div className="c-trail" aria-hidden="true" data-r>
      <div className="c-trail-top">
        <span>{t.pack}</span>
        <span className="c-trail-pos">{t.position}</span>
      </div>
      <div className="c-trail-line">
        <div className="c-trail-what">
          <p className="c-trail-name">{t.name}</p>
          <p className="c-trail-account">{t.account}</p>
        </div>
        <p className="c-trail-amount">{t.amount}</p>
      </div>
      <div className="c-trail-src">
        <p className="c-trail-label">{t.sourceLabel}</p>
        <dl className="c-trail-chain">
          {t.chain.map((c, i) => (
            <div key={i} className="c-trail-row">
              <dt>{c.name}</dt>
              <dd>
                <span className="c-trail-ref" data-id={ID.test(c.detail) || undefined}>
                  {c.detail}
                </span>
                <svg className="c-trail-go" viewBox="0 0 12 12" focusable="false">
                  <path d="M3.5 8.5l5-5M4.5 3.5h4v4" />
                </svg>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="c-trail-foot">
        <span className="c-trail-ok">
          <span className="c-trail-dot" />
          {t.approval}
        </span>
        <span className="c-trail-time">{t.time}</span>
      </div>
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
        <h2 className="v3-eyebrow c-proof-eyebrow">{s.eyebrow}</h2>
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
        <div className="c-proof-band" data-r>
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
          <Heading text={s.heading} accent={s.headingAccent} serif className="v3-h2 c-book-title" />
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
        {/* WCAG 2.2.2: the ball loops, so it can be stopped here too, not only
            in the hero. Outside the hidden ball, resting at its lower right;
            V3Motion wires every [data-motion-toggle] and keeps them in step. */}
        <button type="button" className="c-book-still" data-motion-toggle aria-pressed="false" aria-label="Pause motion">
          <span aria-hidden="true" className="c-book-still-icon" />
        </button>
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
