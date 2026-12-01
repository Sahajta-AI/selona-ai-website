import type { CSSProperties, ReactNode } from "react";

/** The section label above a heading. It arrives with its heading, not on its own. */
export function Eyebrow({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <p className="v3-eyebrow">
      {n ? <span className="v3-eyebrow-n">{n} /</span> : null}
      <span>{children}</span>
    </p>
  );
}

/**
 * A display heading: the plain part, then its continuation, in one colour.
 * `serif` marks the continuation as .v3-accent, which sets on its own line in
 * the Book section; it shares the heading's colour.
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

/**
 * Optional label + heading + optional lead, the opening of a section.
 * `size` picks the heading tier: "display" for the statements, "compact" for
 * bands that set the heading in a left column, the section tier otherwise.
 */
export function SectionHead({
  n,
  eyebrow,
  heading,
  accent,
  serif = false,
  lead,
  center = false,
  size,
  style,
}: {
  n?: string;
  eyebrow?: string;
  heading: string;
  accent?: string;
  serif?: boolean;
  lead?: ReactNode;
  center?: boolean;
  size?: "display" | "compact";
  style?: CSSProperties;
}) {
  return (
    <div className={center ? "v3-head v3-head--center" : "v3-head"} style={style}>
      <div>
        {eyebrow ? <Eyebrow n={n}>{eyebrow}</Eyebrow> : null}
        <Heading
          text={heading}
          accent={accent}
          serif={serif}
          className={size ? `v3-h2 v3-h2--${size}` : "v3-h2"}
        />
      </div>
      {lead ? <p className="v3-lead">{lead}</p> : null}
    </div>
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
