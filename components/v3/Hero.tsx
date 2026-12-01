import type { Content } from "@/lib/content/paths";
import { Arrow } from "./parts";
import { HeroDemo } from "./HeroDemo";
import { ToolLogo } from "./ToolMark";

type Top = Content["home"]["top"];
type Proof = Content["home"]["proof"];
type Integrations = Content["home"]["integrations"];

// Opening of the page. The water ball from the July site sits on the right in
// Selona blue, its ripples running out under the ledger crosses. The product
// window rises out of the water below it.
export function Hero({ top, proof, integrations }: { top: Top; proof: Proof; integrations: Integrations }) {
  const community = proof.stats[0];
  const erp = integrations.groups[0];
  return (
    <section id="top" className="v3-hero" aria-labelledby="v3-hero-title">
      <div aria-hidden="true" className="v3-hero-crosses v3-crosses" />
      <div className="v3-wrap v3-hero-grid">
        <div className="v3-hero-copy">
          <p className="v3-pill v3-in" style={{ ["--i" as string]: 0 }}>
            <span className="v3-dot v3-live" aria-hidden="true" />
            {top.eyebrow}
          </p>
          <h1 id="v3-hero-title" className="v3-h1 v3-hero-title v3-in" style={{ ["--i" as string]: 1 }}>
            <span className="v3-hero-line">{top.headline}</span>{" "}
            <span className="v3-accent v3-hero-line">{top.headlineAccent}</span>
          </h1>
          <p className="v3-lead v3-hero-sub v3-in" style={{ ["--i" as string]: 2 }}>
            {top.sub}
          </p>
          <div className="v3-hero-ctas v3-in" style={{ ["--i" as string]: 3 }}>
            <a href={top.primary.href} className="v3-btn v3-btn--lg">
              {top.primary.label}
              <Arrow />
            </a>
            <a href={top.secondary.href} className="v3-btn v3-btn--ghost v3-btn--lg">
              {top.secondary.label}
            </a>
          </div>
          <ul className="v3-hero-proof v3-in" style={{ ["--i" as string]: 4 }}>
            {top.proofPoints.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>

        <div className="v3-hero-ball" aria-hidden="true">
          <div className="v3-hero-ball-layer">
            <video
              data-ambient
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster="/brand/selona-ball-light-poster.webp"
              tabIndex={-1}
            >
              <source media="(max-width: 767px)" src="/brand/selona-ball-light-mobile.mp4" type="video/mp4" />
              <source src="/brand/selona-ball-light-desktop.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </div>

      <div className="v3-wrap v3-in" style={{ ["--i" as string]: 5 }}>
        <div className="v3-hero-strip">
          {erp ? (
            <div className="v3-hero-runs">
              <p className="v3-label">{top.runsOn}</p>
              <ul className="v3-hero-tools">
                {erp.tools.map((t, i) => (
                  <li key={i}>
                    <ToolLogo name={t} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <span className="v3-hero-strip-rule" aria-hidden="true" />
          {community ? (
            <p className="v3-hero-community">
              <strong className="v3-hero-strip-num" data-count>
                {community.value}
              </strong>{" "}
              {community.label}
            </p>
          ) : null}
        </div>
      </div>

      <div className="v3-wrap v3-hero-product v3-in" style={{ ["--i" as string]: 6 }}>
        <HeroDemo demo={top.demo} />
      </div>
    </section>
  );
}
