"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Content } from "@/lib/content/paths";

type AskContent = Content["home"]["ask"];

// "See it think": example requests on the left as a tablist, Selona's answer on
// the right as a light product panel. Every request and answer is rendered and
// stacked in one grid cell, so the panel keeps the height of the tallest one and
// nothing below it jumps; picking another request crossfades the answer.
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
    <div className="a-ask-grid" data-r>
      <div ref={list} role="tablist" aria-orientation="vertical" aria-label={s.eyebrow} className="a-ask-list">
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

      <div className="a-ask-side">
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${cur}`}
          tabIndex={0}
          className="a-ask-card"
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
                <div key={i} className="a-ask-layer" data-on={i === cur} aria-hidden={i !== cur}>
                  <h3 className="a-ask-title">{item.title}</h3>
                  <table className="a-ask-table">
                    <tbody>
                      {item.rows.map((r, j) => (
                        <tr key={j}>
                          <th scope="row">{r.label}</th>
                          <td>
                            <span className={`a-tone a-tone--${r.tone}`}>{r.value}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
    </div>
  );
}
