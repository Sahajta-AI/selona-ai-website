"use client";

import { useEffect, useRef, useState } from "react";
import type { Content } from "@/lib/content/paths";
import { Marks } from "./parts";

type Demo = Content["home"]["top"]["demo"];

// The product window under the hero: pick a request, press run, and watch the
// four close steps complete. Plays once by itself when it first comes into view,
// unless the visitor has already pressed something.
export function HeroDemo({ demo }: { demo: Demo }) {
  const [chip, setChip] = useState(0);
  const [run, setRun] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const touched = useRef(false);
  const total = demo.steps.length;

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let wait: ReturnType<typeof setTimeout> | undefined;
    // Reduced motion: show the finished close straight away, nothing ticking.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wait = setTimeout(() => setRun(total), 0);
      return () => clearTimeout(wait);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        wait = setTimeout(() => {
          if (!touched.current) startRun();
        }, 900);
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (wait) clearTimeout(wait);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startRun() {
    if (timer.current) clearInterval(timer.current);
    setRun(0);
    let current = 0;
    timer.current = setInterval(() => {
      current += 1;
      if (current >= total && timer.current) {
        clearInterval(timer.current);
        timer.current = null;
      }
      setRun(current);
    }, 1050);
  }

  function pick(i: number) {
    touched.current = true;
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setChip(i);
    setRun(-1);
  }

  const finished = run >= total;
  const pct = run < 0 ? 0 : Math.min(100, ((finished ? total : run + 0.5) / total) * 100);
  const runLabel = run === -1 ? demo.runLabel : finished ? demo.rerunLabel : demo.runningLabel;
  const stateLabel = finished ? demo.complete : run < 0 ? demo.ready : demo.inProgress;

  return (
    <div ref={root} className="v3-demo v3-marks" data-state={finished ? "done" : run < 0 ? "ready" : "running"}>
      <Marks corners={["tl", "tr", "bl", "br"]} />
      <div className="v3-demo-ask">
        <p className="v3-label">{demo.promptLabel}</p>
        <p className="v3-demo-prompt" key={chip} aria-live="polite">
          <span className="v3-demo-caret" aria-hidden="true">
            ›
          </span>
          {demo.prompts[chip]?.text}
        </p>
        <div className="v3-demo-chips" role="group" aria-label={demo.promptLabel}>
          {demo.prompts.map((p, i) => (
            <button key={i} type="button" className="v3-demo-chip" aria-pressed={i === chip} onClick={() => pick(i)}>
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="v3-btn v3-btn--blue v3-demo-run"
          onClick={() => {
            touched.current = true;
            startRun();
          }}
          aria-disabled={run >= 0 && !finished}
        >
          {runLabel}
          <span aria-hidden="true" className="v3-demo-run-icon">
            {finished ? "↻" : "▶"}
          </span>
        </button>
        <p className="v3-small v3-demo-note">{demo.note}</p>
      </div>

      <div className="v3-demo-run-panel">
        <div className="v3-demo-head">
          <div>
            <p className="v3-label" aria-live="polite">
              {demo.period} · <span className="v3-demo-state">{stateLabel}</span>
            </p>
            <p className="v3-demo-company">{demo.company}</p>
          </div>
          <span className="v3-demo-badge">
            <span aria-hidden="true" className="v3-demo-lock" />
            {demo.badge}
          </span>
        </div>
        <div className="v3-demo-bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
        <ol className="v3-demo-steps">
          {demo.steps.map((s, i) => {
            const done = run > i || finished;
            const active = run === i;
            const review = done && i === 1;
            return (
              <li key={i} className="v3-demo-step" data-done={done} data-active={active}>
                <span className="v3-demo-num" aria-hidden="true">
                  {done ? <span className="v3-demo-check" /> : `0${i + 1}`}
                </span>
                <span className="v3-demo-step-text">
                  <span className="v3-demo-step-name">{s.name}</span>
                  <span className="v3-demo-step-detail">{s.detail}</span>
                </span>
                <span className={`v3-demo-status${review ? " is-review" : ""}${active ? " v3-live" : ""}`}>
                  {done ? s.done : active ? demo.working : demo.queued}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
