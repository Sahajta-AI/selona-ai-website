import { preload } from "react-dom";
import type { Content } from "@/lib/content/paths";
import { Arrow } from "./parts";
import { HeroDemo } from "./HeroDemo";
import { ToolLogo } from "./ToolMark";

type Top = Content["home"]["top"];
type Proof = Content["home"]["proof"];
type Integrations = Content["home"]["integrations"];

// Opening of the page, as on the July site: a centred headline over the white
// glass ball, its ripples running out to the edges of the screen. Under it one
// quiet strip (promises, the systems it runs on, the community), then the
// product itself, already in the first screen.
export function Hero({ top, proof, integrations }: { top: Top; proof: Proof; integrations: Integrations }) {
  const community = proof.stats[0];
  const erp = integrations.groups[0];
  // The ball's still frame is the largest thing in the first screen: fetch it
  // first. The film itself loads only when V3Motion starts it on screen.
  preload("/brand/selona-ball-white-poster.webp", { as: "image", fetchPriority: "high" });
  return (
    <section id="top" className="v3-hero" aria-labelledby="v3-hero-title">
      <div className="v3-wrap v3-hero-copy v3-in">
        <p className="v3-hero-eyebrow">{top.eyebrow}</p>
        <div className="v3-hero-head">
          <div className="v3-hero-ball" aria-hidden="true">
            <video
              data-ambient
              muted
              loop
              playsInline
              preload="none"
              poster="/brand/selona-ball-white-poster.webp"
              tabIndex={-1}
              aria-hidden="true"
            >
              <source media="(max-width: 767px)" src="/brand/selona-ball-white-mobile.mp4" type="video/mp4" />
              <source src="/brand/selona-ball-white-desktop.mp4" type="video/mp4" />
            </video>
          </div>
          <h1 id="v3-hero-title" className="v3-h1 v3-hero-title">
            <span className="v3-hero-line">{top.headline}</span>{" "}
            <span className="v3-accent v3-hero-line">{top.headlineAccent}</span>
          </h1>
        </div>
        <div className="v3-hero-more">
          <p className="v3-hero-sub">{top.sub}</p>
          <div className="v3-hero-ctas">
            <a href={top.primary.href} className="v3-btn v3-btn--lg">
              {top.primary.label}
              <Arrow />
            </a>
            <a href={top.secondary.href} className="v3-btn v3-btn--ghost v3-btn--lg v3-hero-second">
              {top.secondary.label}
            </a>
          </div>
        </div>
      </div>

      <div className="v3-wrap v3-hero-lower v3-in" style={{ ["--i" as string]: 3 }}>
        {/* WCAG 2.2.2: the ball loops, so it can be stopped (V3Motion wires it).
            Low in the film's right corner, on the container edge; after the
            buttons in tab order. */}
        <button type="button" className="v3-hero-still" data-motion-toggle aria-pressed="false" aria-label="Pause motion">
          <span aria-hidden="true" className="v3-hero-still-icon" />
        </button>
        {/* One quiet strip above the product: the promises, then what it runs
            on and who is already using it. */}
        <div className="v3-hero-strip">
          <ul className="v3-hero-points">
            {top.proofPoints.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          <div className="v3-hero-proof">
            {erp ? (
              <div className="v3-hero-runs">
                <p className="v3-hero-runs-label">{top.runsOn}</p>
                <ul className="v3-hero-tools">
                  {erp.tools.map((t, i) => (
                    <li key={i}>
                      <ToolLogo name={t} height={18} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {community ? (
              <p className="v3-hero-community">
                <strong className="v3-hero-num">{community.value}</strong> {community.label}
              </p>
            ) : null}
          </div>
        </div>
        <div className="v3-hero-product">
          <HeroDemo demo={top.demo} />
        </div>
      </div>
    </section>
  );
}
