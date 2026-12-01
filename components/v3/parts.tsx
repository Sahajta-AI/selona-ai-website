import type { CSSProperties, ReactNode } from "react";

/** "01 / Integrations": section number, the label, then a short rule. */
export function Eyebrow({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <p className="v3-eyebrow" data-r>
      {n ? <span className="v3-eyebrow-n">{n} /</span> : null}
      <span>{children}</span>
    </p>
  );
}

/**
 * A display heading: the plain part, then its continuation. The continuation is
 * a quieter grey by default; the serif italic accent is kept for four moments on
 * the page (hero, problem, calculator, closing call to action), pass `serif`.
 */
export function Heading({
  text,
  accent,
  serif = false,
  as: Tag = "h2",
  className = "v3-h2",
  style,
}: {
  text: string;
  accent?: string;
  serif?: boolean;
  as?: "h1" | "h2" | "h3";
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Tag className={className} data-r style={style}>
      {text}
      {accent ? (
        <>
          {" "}
          <span className={serif ? "v3-accent" : "v3-cont"}>{accent}</span>
        </>
      ) : null}
    </Tag>
  );
}

/** Eyebrow + heading + optional lead, the opening of every section. */
export function SectionHead({
  n,
  eyebrow,
  heading,
  accent,
  serif = false,
  lead,
  center = false,
  style,
}: {
  n?: string;
  eyebrow?: string;
  heading: string;
  accent?: string;
  serif?: boolean;
  lead?: ReactNode;
  center?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div className={center ? "v3-head v3-head--center" : "v3-head"} style={style}>
      <div>
        {eyebrow ? <Eyebrow n={n}>{eyebrow}</Eyebrow> : null}
        <Heading text={heading} accent={accent} serif={serif} />
      </div>
      {lead ? (
        <p className="v3-lead" data-r>
          {lead}
        </p>
      ) : null}
    </div>
  );
}

/** Crosshair marks at the corners of a framed object. Put inside a .v3-marks box. */
export function Marks({ corners = ["tl", "br"] }: { corners?: ("tl" | "tr" | "bl" | "br")[] }) {
  return (
    <>
      {corners.map((c) => (
        <span key={c} aria-hidden="true" className={`v3-mark v3-mark--${c}`} />
      ))}
    </>
  );
}

/** The arrow chip inside a primary button. */
export function Arrow() {
  return (
    <span aria-hidden="true" className="v3-btn-arrow">
      →
    </span>
  );
}
