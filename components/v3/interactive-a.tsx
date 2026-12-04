"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Content } from "@/lib/content/paths";
import { ToolLogo } from "./ToolMark";

type AskContent = Content["home"]["ask"];

// Ask: example requests on the left as a tablist, Selona's answer on the right
// as a light product panel. Every answer is a short ledger: a title, three
// rows (label, detail, amount) and the line Selona would act on. All answers
// are rendered and stacked in one grid cell, so the panel keeps the height of
// the tallest and nothing below it jumps; picking another request crossfades
// the answer. The list stretches to the panel, so both end on one line.
// No auto-advance: people read at their own pace.
export function AskDemo({ s }: { s: AskContent }) {
  const [cur, setCur] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLDivElement | null>(null);
  const uid = useId();
  const total = s.items.length;
  const current = s.items[cur] ?? s.items[0];

  // On phones the requests are a sideways strip: bring the picked one fully
  // into view without moving the page.
  function reveal(i: number) {
    const strip = list.current;
    const tab = tabs.current[i];
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    const pad = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left: tab.offsetLeft - pad, behavior: reduced ? "auto" : "smooth" });
  }

  function select(i: number) {
    setCur(i);
    reveal(i);
  }

  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    let next: number;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight":
        next = (i + 1) % total;
        break;
      case "ArrowUp":
      case "ArrowLeft":
        next = (i - 1 + total) % total;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = total - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    select(next);
    tabs.current[next]?.focus({ preventScroll: true });
  }

  return (
    <div className="a-ask-grid">
      <div ref={list} role="tablist" aria-orientation="vertical" aria-label={s.heading} className="a-ask-list">
        {s.items.map((item, i) => (
          <button
            key={i}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${i}`}
            aria-selected={i === cur}
            aria-controls={`${uid}-panel`}
            tabIndex={i === cur ? 0 : -1}
            className="a-ask-q"
            onClick={() => select(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {item.q}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${uid}-panel`}
        aria-labelledby={`${uid}-tab-${cur}`}
        tabIndex={0}
        className="a-ask-card"
        data-r="view"
      >
        <div className="a-ask-req">
          <div className="a-ask-stack">
            {s.items.map((item, i) => (
              <p key={i} className="a-ask-layer a-ask-req-text" data-on={i === cur} aria-hidden={i !== cur}>
                {item.q}
              </p>
            ))}
          </div>
        </div>
        <div className="a-ask-res">
          <p className="a-ask-label">{s.answerLabel}</p>
          <div className="a-ask-stack">
            {s.items.map((item, i) => (
              <div key={i} className="a-ask-layer a-ask-answer" data-on={i === cur} aria-hidden={i !== cur}>
                <h3 className="a-ask-title">{item.title}</h3>
                <table className="a-ask-table">
                  <colgroup>
                    <col className="a-ask-col-l" />
                    <col />
                    <col className="a-ask-col-v" />
                  </colgroup>
                  <tbody>
                    {item.rows.map((r, j) => (
                      <tr key={j} data-tone={r.tone}>
                        <th scope="row" className="a-ask-l">
                          {r.label}
                        </th>
                        <td className="a-ask-d">
                          <span className="a-ask-detail">{r.detail}</span>
                        </td>
                        <td className="a-ask-v">{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="a-ask-foot">{item.foot}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="v3-sr" aria-live="polite">
        {current.title}
      </p>
      <p className="a-ask-note">{s.note}</p>
    </div>
  );
}

// Integrations: one group's tools. When the group has more systems than the
// row shows, a "More" button at the end of the row adds them in place, in the
// same marks and tone, and turns into "Less". With nothing more to show there
// is no button.
export function IntTools({
  group,
  tools,
  more,
  expand,
  labels,
}: {
  group: string;
  tools: string[];
  more: string[];
  expand: boolean;
  labels: { more: string; less: string; other: string; otherLink: string; otherHref: string };
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const extra = more.filter((t) => t.trim());
  // A group shows "More" when it is marked expandable or has extra systems.
  // Opening it lists the extra systems, if any, then one line that sends
  // anyone on a system not shown to the walkthrough form.
  const hasMore = expand || extra.length > 0;
  return (
    <ul className="a-int-tools" id={id}>
      {tools.map((t, j) => (
        <li key={j} className="a-int-tool">
          <ToolLogo name={t} height={17} />
        </li>
      ))}
      {open
        ? extra.map((t, j) => (
            <li key={`m${j}`} className="a-int-tool a-int-tool--more" style={{ ["--j" as string]: j }}>
              <ToolLogo name={t} height={17} />
            </li>
          ))
        : null}
      {hasMore ? (
        <li className="a-int-tool a-int-tool--btn">
          <button type="button" className="a-int-more" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
            <span className="a-int-more-icon" aria-hidden="true" />
            {open ? labels.less : labels.more}
            <span className="v3-sr"> {group}</span>
          </button>
        </li>
      ) : null}
      {open && labels.other ? (
        <li className="a-int-ask" style={{ ["--j" as string]: extra.length }}>
          {labels.other}{" "}
          <a className="v3-link" href={labels.otherHref}>
            {labels.otherLink}
          </a>
        </li>
      ) : null}
    </ul>
  );
}
