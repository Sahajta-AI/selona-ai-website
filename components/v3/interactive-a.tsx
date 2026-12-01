"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Content } from "@/lib/content/paths";
import { Marks } from "./parts";

type AskContent = Content["home"]["ask"];
type Steps = Content["home"]["how"]["steps"];

const pad = (n: number) => String(n).padStart(2, "0");
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// "See it think": example requests on the left as a tablist, Selona's answer on
// the right as a product card. Every answer is rendered and stacked in one grid
// cell, so the card keeps the height of the tallest answer and nothing below it
// jumps. Picking a request shows a short skeleton while Selona "thinks", then
// the answer fills in row by row. No auto-advance: people read at their pace.
export function AskDemo({ s }: { s: AskContent }) {
  const [cur, setCur] = useState(0);
  const [thinking, setThinking] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const wait = useRef<ReturnType<typeof setTimeout> | null>(null);
  const uid = useId();
  const total = s.items.length;
  const current = s.items[cur] ?? s.items[0];

  useEffect(
    () => () => {
      if (wait.current) clearTimeout(wait.current);
    },
    [],
  );

  function select(i: number) {
    if (i === cur) return;
    setCur(i);
    if (wait.current) clearTimeout(wait.current);
    if (reducedMotion()) {
      setThinking(false);
      return;
    }
    setThinking(true);
    wait.current = setTimeout(() => setThinking(false), 520);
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
    tabs.current[next]?.focus();
  }

  return (
    <div className="a-ask-grid">
      <div role="tablist" aria-orientation="vertical" aria-label={s.eyebrow} className="a-ask-list" data-rg>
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
            <span className="a-ask-qn" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <span className="a-ask-qt">{item.q}</span>
            <span className="a-ask-qa" aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="a-ask-side" data-r>
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${cur}`}
          aria-busy={thinking}
          tabIndex={0}
          className="a-ask-card v3-marks"
        >
          <Marks corners={["tl", "br"]} />
          <div className="a-ask-stack">
            {s.items.map((item, i) => {
              const on = i === cur;
              return (
                <div
                  key={i}
                  className="a-ask-answer"
                  data-on={on}
                  data-thinking={on && thinking}
                  aria-hidden={!on}
                >
                  <div className="a-ask-req">
                    <span className="a-ask-caret" aria-hidden="true">
                      ›
                    </span>
                    <p>{item.q}</p>
                  </div>
                  <div className="a-ask-res">
                    <div className="a-ask-meta">
                      <span className="a-ask-orb" aria-hidden="true" />
                      <span className="v3-label">{s.answerLabel}</span>
                      <span className="a-ask-count" aria-hidden="true">
                        {pad(i + 1)} / {pad(total)}
                      </span>
                    </div>
                    <div className="a-ask-out">
                      <div className="a-ask-filled">
                        <h3 className="a-ask-title">{item.title}</h3>
                        <table className="a-ask-table">
                          <tbody>
                            {item.rows.map((r, j) => (
                              <tr key={j} style={{ ["--i" as string]: j }}>
                                <th scope="row">{r.label}</th>
                                <td>
                                  <span className={`a-tone a-tone--${r.tone}`}>{r.value}</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {on && thinking ? (
                        <div className="a-ask-skel" aria-hidden="true">
                          <span className="a-skel a-skel--title" />
                          <span className="a-skel a-skel--title a-skel--short" />
                          <span className="a-ask-skel-rows">
                            {item.rows.map((_, j) => (
                              <span key={j} className="a-ask-skel-row">
                                <span className="a-skel a-skel--label" />
                                <span className="a-skel a-skel--value" />
                              </span>
                            ))}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <p className="v3-sr" aria-live="polite">
          {thinking ? "" : current.title}
        </p>
        <p className="a-ask-note">
          <span className="a-ask-note-i" aria-hidden="true" />
          {s.note}
        </p>
      </div>
    </div>
  );
}

// The four close steps, drawn like the hero's run panel. Rendered finished on the
// server; if the list is still below the fold when the page loads, it resets to
// queued and plays queued, running, done once when it scrolls into view.
// Reduced motion, or a list already on screen, keeps the finished state.
export function HowSteps({ steps }: { steps: Steps }) {
  const total = steps.length;
  const [run, setRun] = useState(total);
  const list = useRef<HTMLOListElement | null>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || reducedMotion()) return;
    let first = true;
    let wait: ReturnType<typeof setTimeout> | undefined;
    let tick: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        const box = e.boundingClientRect;
        if (first) {
          first = false;
          if (box.top > window.innerHeight) setRun(-1);
          else io.disconnect();
          return;
        }
        // Scrolled straight past it: show the finished state.
        if (!e.isIntersecting && box.bottom < 0) {
          io.disconnect();
          setRun(total);
          return;
        }
        if (e.intersectionRatio < 0.5 && box.bottom > window.innerHeight * 0.75) return;
        io.disconnect();
        wait = setTimeout(() => {
          let k = 0;
          setRun(0);
          tick = setInterval(() => {
            k += 1;
            setRun(k);
            if (k >= total && tick) clearInterval(tick);
          }, 720);
        }, 280);
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (wait) clearTimeout(wait);
      if (tick) clearInterval(tick);
    };
  }, [total]);

  return (
    <ol ref={list} className="a-how-steps" data-rg>
      {steps.map((st, i) => {
        const state = run > i ? "done" : run === i ? "running" : "queued";
        return (
          <li key={i} className="a-how-step" data-state={state} style={{ ["--k" as string]: i }}>
            <span className="a-how-node" aria-hidden="true">
              <span className="a-how-num">{pad(i + 1)}</span>
            </span>
            <h3 className="v3-h3 a-how-name">{st.name}</h3>
            <p className="v3-body a-how-body">{st.body}</p>
          </li>
        );
      })}
    </ol>
  );
}
