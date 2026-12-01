"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Content } from "@/lib/content/paths";

type Demo = Content["home"]["top"]["demo"];

// The close step each example request is about, by position: the bank request
// is a reconciliation, the accruals request is an adjustment, the board pack is
// the report at the end of the close.
const FOCUS = [1, 2, 3];
// How each step's result reads: Pull is done, Reconcile goes to a person
// ("3 to review"), Adjust and Report are drafts waiting for sign-off.
const TONE = ["done", "review", "active", "active"] as const;

// The product window under the hero: a request on the left, the finished close
// on the right. Nothing runs by itself: it is a still view of the software.
// When the visitor picks a request (or presses the button), the one change is
// the highlight moving to the step that request is about.
export function HeroDemo({ demo }: { demo: Demo }) {
  const [pick, setPick] = useState(0);
  const [said, setSaid] = useState("");
  const root = useRef<HTMLDivElement | null>(null);
  const list = useRef<HTMLOListElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const labelId = useId();

  const summary = demo.steps.map((s) => `${s.name}: ${s.done}`).join(". ");

  function stop() {
    window.clearTimeout(timer.current);
  }
  useEffect(() => () => stop(), []);

  function holdStill() {
    return (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(root.current?.closest("[data-still]"))
    );
  }

  // One polite announcement per run the visitor starts. Cleared first so a
  // repeat is read again; the live region itself is never remounted.
  function say(text: string) {
    stop();
    setSaid("");
    timer.current = window.setTimeout(() => setSaid(text), 60);
  }

  function run(i: number) {
    setPick(i);
    say(`${demo.period}: ${demo.complete}. ${summary}.`);
    const el = list.current;
    if (!el) return;
    const still = holdStill();
    // Even when the highlight stays on the same step, the row answers the
    // press with one soft fade of its tint. Nothing else moves.
    const row = el.children[FOCUS[i] ?? Math.min(i + 1, demo.steps.length - 1)] as HTMLElement | undefined;
    if (row && !still) {
      row.getAnimations().forEach((a) => a.cancel());
      row.animate([{ backgroundColor: "#ffffff" }, { backgroundColor: "#f3f7fd" }], {
        duration: 420,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
    }
    // On phones the steps sit below the request: keep the result in sight.
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 8 || r.top < 0) {
      el.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
    }
  }

  const focus = FOCUS[pick] ?? Math.min(pick + 1, demo.steps.length - 1);

  return (
    <div ref={root} className="v3-demo">
      <div className="v3-demo-top">
        <p className="v3-demo-title">
          <span className="v3-demo-period">{demo.period}</span>
          <span className="v3-demo-sep" aria-hidden="true">
            ·
          </span>
          <span className="v3-demo-company">{demo.company}</span>
        </p>
        <div className="v3-demo-meta">
          <span className="v3-demo-state">
            <span className="v3-demo-dot" aria-hidden="true" />
            {demo.complete}
          </span>
          <span className="v3-demo-tag">{demo.badge}</span>
        </div>
      </div>

      <div className="v3-demo-body">
        <div className="v3-demo-ask">
          <p className="v3-demo-label" id={labelId}>
            {demo.promptLabel}
          </p>
          <div className="v3-demo-box">
            <p className="v3-demo-request">
              {demo.prompts.map((p, i) => (
                <span key={i} data-show={i === pick} aria-hidden={i !== pick}>
                  {p.text}
                </span>
              ))}
            </p>
            <div className="v3-demo-box-foot">
              <button type="button" className="v3-demo-run" onClick={() => run(pick)}>
                {demo.runLabel}
                <span aria-hidden="true" className="v3-demo-key">
                  ↵
                </span>
              </button>
            </div>
          </div>
          <div className="v3-demo-options-scroll">
            <div className="v3-demo-options" role="group" aria-labelledby={labelId}>
              {demo.prompts.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  className="v3-demo-option"
                  aria-pressed={i === pick}
                  onClick={() => run(i)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <p className="v3-demo-note">{demo.note}</p>
        </div>

        <div className="v3-demo-close">
          <ol ref={list} className="v3-demo-steps">
            {demo.steps.map((s, i) => (
              <li key={i} className="v3-demo-step" data-focus={i === focus}>
                <span className="v3-demo-name">{s.name}</span>
                <span className="v3-demo-detail">{s.detail}</span>
                <span className="v3-demo-status" data-tone={TONE[i] ?? "done"}>
                  <span className="v3-demo-dot" aria-hidden="true" />
                  {s.done}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="v3-sr" role="status" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
