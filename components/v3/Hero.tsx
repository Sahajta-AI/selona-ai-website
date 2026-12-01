import { preload } from "react-dom";
import type { Content } from "@/lib/content/paths";
import { Arrow } from "./parts";
import { BallKnockout } from "./BallKnockout";
import { HeroDemo } from "./HeroDemo";

type Top = Content["home"]["top"];

// Opening of the page. The words come first; under them the white glass ball
// from the July site, the hero object in its own space, its ripples running out
// over Rahul's squared paper. The paper ends on the rule of one band (the three
// promises), and the product follows.
export function Hero({ top }: { top: Top }) {
  // The ball's still frame is the largest picture in the first screen: fetch
  // it first. The film itself loads only when V3Motion starts it on screen.
  preload("/brand/selona-ball-glass-poster.webp", {
    as: "image",
    fetchPriority: "high",
  });
  return (
    <section id="top" className="v3-hero" aria-labelledby="v3-hero-title">
      {/* The field: squared paper, the ledger grid of maths and accounts.
          Its last line is the band's top rule. */}
      <div className="v3-hero-field">
        <div className="v3-wrap v3-hero-copy v3-in">
          <p className="v3-hero-eyebrow">{top.eyebrow}</p>
          <h1 id="v3-hero-title" className="v3-h1 v3-hero-title">
            <span className="v3-hero-line">{top.headline}</span>{" "}
            <span className="v3-hero-line">{top.headlineAccent}</span>
          </h1>
          <p className="v3-hero-sub">{top.sub}</p>
          <div className="v3-hero-ctas">
            <a href={top.primary.href} className="v3-btn v3-btn--lg">
              {top.primary.label}
              <Arrow />
            </a>
            <a href={top.secondary.href} className="v3-hero-link">
              {top.secondary.label}
            </a>
          </div>
        </div>

        <div className="v3-hero-stage v3-in" style={{ ["--i" as string]: 2 }}>
          {/* Paper under the sphere only: the grid runs up to the glass and
              stops, the ripples stay printed on the paper. */}
          <BallKnockout film="glass" className="v3-hero-knock" />
          <div className="v3-hero-ball" aria-hidden="true">
            <video
              data-ambient
              muted
              loop
              playsInline
              preload="none"
              poster="/brand/selona-ball-glass-poster.webp"
              tabIndex={-1}
              aria-hidden="true"
            >
              <source
                media="(min-width: 768px) and (min-resolution: 2dppx)"
                src="/brand/selona-ball-glass-desktop-2x.mp4"
                type="video/mp4"
              />
              <source
                media="(max-width: 767px) and (min-resolution: 2dppx)"
                src="/brand/selona-ball-glass-mobile-2x.mp4"
                type="video/mp4"
              />
              <source
                media="(max-width: 767px)"
                src="/brand/selona-ball-glass-mobile.mp4"
                type="video/mp4"
              />
              <source
                src="/brand/selona-ball-glass-desktop.mp4"
                type="video/mp4"
              />
            </video>
          </div>
          {/* WCAG 2.2.2: the ball loops, so it can be stopped (V3Motion wires
              it). It sits in the stage's last square, bottom right, away from
              the sphere, after the buttons in tab order. */}
          <div className="v3-wrap v3-hero-stage-ui">
            <button
              type="button"
              className="v3-hero-still"
              data-motion-toggle
              aria-pressed="false"
              aria-label="Pause motion"
            >
              <span aria-hidden="true" className="v3-hero-still-icon" />
            </button>
          </div>
        </div>
      </div>

      <div
        className="v3-wrap v3-hero-lower v3-in"
        style={{ ["--i" as string]: 3 }}
      >
        <ul className="v3-hero-points">
          {top.proofPoints.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
        <div className="v3-hero-product">
          <HeroDemo demo={top.demo} />
          <p className="v3-hero-note">{top.demo.note}</p>
        </div>
      </div>
    </section>
  );
}
