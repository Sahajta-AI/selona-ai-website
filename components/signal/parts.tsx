import type { CSSProperties, ReactNode } from "react";

/** "01 / Integrations": section number, then the label, then a rule. */
export function Eyebrow({ n, children, style }: { n: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <p className="sg-eye" data-r style={style}>
      <span className="sg-eye-num">{n} /</span> {children}
    </p>
  );
}

/** Section heading: the plain part, then the serif italic accent. */
export function Heading({
  text,
  accent,
  size,
  maxWidth,
  style,
}: {
  text: string;
  accent?: string;
  size?: string;
  maxWidth?: number;
  style?: CSSProperties;
}) {
  return (
    <h2 className="sg-h2" data-r style={{ fontSize: size, maxWidth, ...style }}>
      {text}
      {accent ? (
        <>
          {" "}
          <span className="sg-accent">{accent}</span>
        </>
      ) : null}
    </h2>
  );
}

export function SectionNote({ children, style, ...rest }: { children: ReactNode; style?: CSSProperties; "data-r"?: boolean }) {
  return (
    <p className="sg-note" style={style} {...rest}>
      {children}
    </p>
  );
}
