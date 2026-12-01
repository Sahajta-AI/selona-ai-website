"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Content } from "@/lib/content/paths";

type Demo = Content["home"]["top"]["demo"];
type Phase = "idle" | "running" | "done";

// The close step each example request is about, by position: the bank request
// is a reconciliation, the accruals request is an adjustment, the board pack is
// the report at the end of the close.
const FOCUS = [1, 2, 3];
// The step whose result goes to a person (amber, "3 to review").
const REVIEW = 1;

// Timing: statuses fade back to queued, then each step works for FILL (a thin
// line fills under it), settles, and the next one begins.
const RESET = 380;
const FILL = 900;
const SETTLE = 340;

// The product window under the hero: a request on the left, the close on the
// right. Choosing a request runs it; the close also runs once by itself when it
// first comes into view, unless the visitor has already chosen something.
export function HeroDemo({ demo }: { demo: Demo }) {
  const total = demo.steps.length;
  const [pick, setPick] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [active, setActive] = useState(-1);
  const [settled, setSettled] = useState(0);
  const [said, setSaid] = useState("");
  const [mine, setMine] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const list = useRef<HTMLOListElement | null>(null);
  const timers = useRef<number[]>([]);
  const phaseRef = useRef<Phase>("idle");
  const byVisitor = useRef(false);
  const touched = useRef(false);
  const labelId = useId();

  const summary = demo.steps.map((s) => `${s.name}: ${s.done}`).join(". ");

  function clear() {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }
  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }
  function holdStill() {
    return (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(root.current?.closest("[data-still]"))
    );
  }
  // Polite announcements, only for runs the visitor started: one when it
  // starts, one when it completes. Cleared first so a repeat is read again.
  function say(text: string) {
    setSaid("");
    later(() => setSaid(text), 60);
  }
  function finish(visitor: boolean) {
    phaseRef.current = "done";
    setPhase("done");
    setActive(-1);
    setSettled(total);
    if (visitor) say(`${demo.period}: ${demo.complete}. ${summary}.`);
  }

  function start(visitor: boolean) {
    clear();
    byVisitor.current = visitor;
    setMine(visitor);
    // Reduced motion, or motion paused on the page: show the finished close.
    if (holdStill()) {
      finish(visitor);
      return;
    }
    phaseRef.current = "running";
    setPhase("running");
    setActive(-1);
    setSettled(0);
    if (visitor) say(`${demo.period}: ${demo.inProgress}`);
    let t = RESET;
    for (let i = 0; i < total; i++) {
      later(() => setActive(i), t);
      t += FILL;
      later(() => {
        setActive(-1);
        setSettled(i + 1);
      }, t);
      t += SETTLE;
    }
    later(() => finish(visitor), t - SETTLE + 60);
  }

  // Keep the steps in sight when a run starts (on phones they sit below the request).
  function reveal() {
    const el = list.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 8 || r.top < 0) {
      el.scrollIntoView({ block: "nearest", behavior: holdStill() ? "auto" : "smooth" });
    }
  }

  // A run the visitor started can't be restarted until it has finished.
  const locked = phase === "running" && mine;

  function choose(i: number) {
    if (phaseRef.current === "running" && (byVisitor.current || i === pick)) return;
    touched.current = true;
    setPick(i);
    start(true);
    reveal();
  }
  function runAgain() {
    if (phaseRef.current === "running") return;
    touched.current = true;
    start(true);
    reveal();
  }

  useEffect(() => () => clear(), []);

  // Play once by itself when the close first comes into view. With reduced
  // motion the close is shown finished from the start.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let wait: number | undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wait = window.setTimeout(() => finish(false), 0);
      return () => window.clearTimeout(wait);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        wait = window.setTimeout(() => {
          if (!touched.current) start(false);
        }, 500);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (wait) window.clearTimeout(wait);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const focus = FOCUS[pick] ?? Math.min(pick + 1, total - 1);
  const runLabel = phase === "running" ? demo.runningLabel : phase === "done" ? demo.rerunLabel : demo.runLabel;
  const stateLabel = phase === "running" ? demo.inProgress : phase === "done" ? demo.complete : demo.ready;

  return (
    <div ref={root} className="v3-demo" data-phase={phase}>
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
            {stateLabel}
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
              <button type="button" className="v3-demo-run" aria-disabled={phase === "running"} onClick={runAgain}>
                {runLabel}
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
                  aria-disabled={locked || (phase === "running" && i === pick)}
                  onClick={() => choose(i)}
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
            {demo.steps.map((s, i) => {
              const state = i < settled ? "done" : i === active ? "active" : "queued";
              return (
                <li key={i} className="v3-demo-step" data-state={state} data-focus={i === focus}>
                  <span className="v3-demo-name">{s.name}</span>
                  <span className="v3-demo-detail">{s.detail}</span>
                  <span className="v3-demo-status" data-tone={i === REVIEW ? "review" : "done"}>
                    <span data-show={state === "queued"} aria-hidden={state !== "queued"}>
                      <span className="v3-demo-dot" aria-hidden="true" />
                      {demo.queued}
                    </span>
                    <span data-show={state === "active"} aria-hidden={state !== "active"}>
                      <span className="v3-demo-dot" aria-hidden="true" />
                      {demo.working}
                    </span>
                    <span data-show={state === "done"} aria-hidden={state !== "done"}>
                      <span className="v3-demo-dot" aria-hidden="true" />
                      {s.done}
                    </span>
                  </span>
                  <span className="v3-demo-line" aria-hidden="true" />
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <p className="v3-sr" role="status" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
