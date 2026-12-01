import { preload } from "react-dom";
import type { Content } from "@/lib/content/paths";
import { Arrow } from "./parts";
import { HeroDemo } from "./HeroDemo";
import { ToolLogo } from "./ToolMark";

type Top = Content["home"]["top"];
type Proof = Content["home"]["proof"];
type Integrations = Content["home"]["integrations"];

// Opening of the page. The words come first, on clear paper; under them the
// white glass ball from the July site, the hero object in its own space, its
// ripples running out to the edges. Then one composed band (the community,
// the promises, the systems it runs on) and the product.
export function Hero({
  top,
  proof,
  integrations,
}: {
  top: Top;
  proof: Proof;
  integrations: Integrations;
}) {
  const community = proof.stats[0];
  const erp = integrations.groups[0];
  // The ball's still frame is the largest picture in the first screen: fetch
  // it first. The film itself loads only when V3Motion starts it on screen.
  preload("/brand/selona-ball-glass-poster.webp", {
    as: "image",
    fetchPriority: "high",
  });
  return (
    <section id="top" className="v3-hero" aria-labelledby="v3-hero-title">
      {/* The field: the words and the ball on Rahul's squared paper, the
          ledger grid of maths and accounts. It ends at the band's rule. */}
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
            <a
              href={top.secondary.href}
              className="v3-btn v3-btn--ghost v3-btn--lg v3-hero-second"
            >
              {top.secondary.label}
            </a>
          </div>
        </div>

        <div className="v3-hero-stage v3-in" style={{ ["--i" as string]: 2 }}>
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
          {/* WCAG 2.2.2: the ball loops, so it can be stopped (V3Motion wires it).
            It sits on the film itself, in its lower right corner, after the
            buttons in tab order. */}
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
        {/* One band on one grid: the community figure holds the left, the
            promises and the systems it runs on share the rest. */}
        <div className="v3-hero-band">
          {community ? (
            <p className="v3-hero-stat">
              <strong className="v3-hero-num">{community.value}</strong>
              <span className="v3-hero-stat-label">{community.label}</span>
            </p>
          ) : null}
          <ul className="v3-hero-points">
            {top.proofPoints.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          {erp ? (
            <div className="v3-hero-runs">
              <p className="v3-hero-runs-label">{top.runsOn}</p>
              <ul className="v3-hero-tools">
                {erp.tools.map((t, i) => (
                  <li key={i}>
                    <ToolLogo name={t} height={19} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <div className="v3-hero-product">
          <HeroDemo demo={top.demo} />
        </div>
      </div>
    </section>
  );
}
