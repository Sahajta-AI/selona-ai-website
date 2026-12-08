import type { Content } from "@/lib/content/paths";
import { Heading, SectionHead } from "./parts";
import { BookForm } from "./interactive-c";
import { BallKnockout } from "./BallKnockout";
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

// A compact band: the heading in a left column, and beside it the two
// audiences split by a single hairline: the name, a short paragraph, three
// points, a link. No label: the heading says who it is for.
export function Audiences({ s }: { s: Home["audiences"] }) {
  return (
    <section id="who" className="v3-section v3-section--tight v3-paper c-who">
      <div className="v3-wrap c-who-wrap">
        <SectionHead heading={s.heading} accent={s.headingAccent} size="compact" />
        <div className="c-who-grid">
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
                  {" "}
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
// on the night band, its name in the display face and what it means beside
// or under it, hairlines between. Only the audit-trail crop arrives.
export function Control({ s }: { s: Home["control"] }) {
  return (
    <section id="security" className="v3-section v3-night c-sec">
      <div className="v3-wrap">
        <div className="c-sec-head">
          <SectionHead eyebrow={s.eyebrow} heading={s.heading} accent={s.headingAccent} />
          <Trail t={s.trail} />
        </div>
        <ul className="c-sec-list">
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
    <div className="c-trail" aria-hidden="true" data-r="view">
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

// Two pull quotes at reading size, each under an ink rule with its opening
// mark hung outside the column, then a ledger band: two numbers and who built
// it. Quotes and band share one set of columns, so the second quote, the
// second number and the "built by" line start on the same lines. The section
// has no visible label; its words name the section for screen readers.
export function Proof({ s }: { s: Home["proof"] }) {
  return (
    <section id="proof" className="v3-section c-proof" aria-labelledby="proof-title">
      <div className="v3-wrap">
        <h2 id="proof-title" className="v3-sr">
          {s.eyebrow}
        </h2>
        <div className="c-proof-quotes">
          {s.quotes.map((q, i) => (
            <figure key={i} className="c-quote">
              <blockquote className="c-quote-text">
                <p>{q.quote}</p>
              </blockquote>
              <figcaption className="c-quote-by">{q.attribution}</figcaption>
            </figure>
          ))}
        </div>
        <div className="c-proof-band">
          {s.stats.map((st, i) => (
            <div key={i} className="c-proof-cell c-proof-stat">
              <p className="c-proof-value">{st.value}</p>
              <p className="c-proof-label">{st.label}</p>
            </div>
          ))}
          <p className="c-proof-cell c-proof-built">
            {s.builtBefore} <strong>{s.builtNames}</strong>
            {s.builtAfter}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 14 Book ---------- */

// The closing moment, a bookend to the hero: the words and the form, then
// the white glass ball on the page's axis in a stage under both columns, on
// the hero's squared paper. The paper is the stage's own: it starts on a grid
// line below the form and the words, and ends on the next section's hairline.
// The film's empty sky slides up under the form, never its ripples. On phones
// the film comes after the form.
export function Book({ s }: { s: Home["book"] }) {
  return (
    <section id="book" className="v3-section v3-paper c-book">
      <div className="v3-wrap c-book-grid">
        <div className="c-book-copy">
          <SectionHead heading={s.heading} accent={s.headingAccent} serif lead={s.body} size="display" />
          <p className="c-book-mail">
            {s.emailLead}{" "}
            <a href={`mailto:${s.email}`} className="c-textlink c-book-mail-link">
              <span className="c-textlink-label">{s.email}</span>
            </a>
          </p>
          {/* The calendar link waits for its URL; until then the line is left out. */}
          {s.calendar.href ? (
            <p className="c-book-mail c-book-cal">
              {s.calendar.lead}{" "}
              <a href={s.calendar.href} target="_blank" rel="noopener noreferrer" className="c-textlink c-book-mail-link">
                <span className="c-textlink-label">{s.calendar.label}</span>
              </a>
            </p>
          ) : null}
        </div>
        <div className="c-book-side">
          <div className="c-book-card">
            <BookForm
              form={s.form}
              email={s.email}
              note={
                <>
                  {s.privacyLine} {s.legalLead}{" "}
                  <a href={s.privacyLink.href} className="c-form-note-link">
                    {s.privacyLink.label}
                  </a>{" "}
                  {s.legalJoin}{" "}
                  <a href={s.termsLink.href} className="c-form-note-link">
                    {s.termsLink.label}
                  </a>
                  .
                </>
              }
            />
          </div>
        </div>
        <div className="c-book-stage">
          <div className="c-book-ball" aria-hidden="true">
            {/* Paper under the sphere only: the grid runs up to the glass and
                stops, the ripples stay printed on the squares. */}
            <BallKnockout film="white" className="c-book-knock" />
            <video
              data-ambient
              muted
              loop
              playsInline
              preload="none"
              poster="/brand/selona-ball-white-poster.webp"
              aria-hidden
              tabIndex={-1}
            >
              <source
                media="(min-width: 768px) and (min-resolution: 2dppx)"
                src="/brand/selona-ball-white-desktop-2x.mp4"
                type="video/mp4"
              />
              <source
                media="(max-width: 767px) and (min-resolution: 2dppx)"
                src="/brand/selona-ball-white-mobile-2x.mp4"
                type="video/mp4"
              />
              <source media="(max-width: 767px)" src="/brand/selona-ball-white-mobile.mp4" type="video/mp4" />
              <source src="/brand/selona-ball-white-desktop.mp4" type="video/mp4" />
            </video>
          </div>
          {/* WCAG 2.2.2: the ball loops, so it can be stopped here too. The
              hero's rule: centred in the paper's last square, bottom right on
              the content edge, clear of the sphere and its ripples. V3Motion
              keeps every [data-motion-toggle] in step. */}
          <button type="button" className="c-book-still" data-motion-toggle aria-pressed="false" aria-label="Pause motion">
            <span aria-hidden="true" className="c-book-still-icon" />
          </button>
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
        <div className="c-faq-list">
          {s.items.map((it, i) => (
            <details key={i} className="c-faq-item" open={i === 0}>
              <summary className="c-faq-q">
                <span className="c-faq-q-text">{it.q}</span>
                <svg className="c-faq-sign" viewBox="0 0 16 16" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
                  <path d="M0 8h16" />
                  <path className="c-faq-sign-v" d="M8 0v16" />
                </svg>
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
