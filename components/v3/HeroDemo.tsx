"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Content } from "@/lib/content/paths";

type Demo = Content["home"]["top"]["demo"];

const ALL = 99; // every step resolved: the server render, and the still page
const LEAD = 260; // a run's first step resolves this long after it starts
const STEP = 300; // then one step every 300ms, in order
const SETTLE = 1150; // the hero's entrance has settled (last block: 270ms delay + 800ms)

// Motion is off for reduced motion, and while the page's "Pause motion" is on
// (V3Motion marks .v3[data-still] and remembers it on this device).
function stillNow(el: Element | null) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  if (el?.closest("[data-still]")) return true;
  try {
    return window.localStorage.getItem("selona-still") === "1";
  } catch {
    return false;
  }
}

// The product window under the hero. Left: the instructions given this close,
// a record, not a chat. Right: the selected instruction's run, four steps that
// go from Queued to their own figures in order. It runs once, the first time
// it is on screen after the entrance settles; picking an instruction (or "Run
// again") runs it. Paused or reduced motion: the finished run, at once. The
// server renders the finished run, so screen readers and no-script visitors
// always get the figures; one polite announcement follows a visitor's run.
export function HeroDemo({ demo }: { demo: Demo }) {
  const [pick, setPick] = useState(0);
  const [shown, setShown] = useState(ALL);
  const [instant, setInstant] = useState(false);
  const [said, setSaid] = useState<number | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const engine = useRef<{ play: (i: number, byVisitor: boolean) => void } | null>(null);
  const listId = useId();

  useEffect(() => {
    const el = root.current;
    const target = panel.current;
    if (!el || !target) return;
    let timers: number[] = [];
    let current = 0;
    let started = false;
    const clear = () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
    };
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const announce = (i: number) => {
      setSaid(null);
      later(() => setSaid(i), 60);
    };
    // The end state at once: still page, or "Pause motion" pressed mid-run.
    const finish = (i: number, byVisitor: boolean) => {
      clear();
      setInstant(false);
      setShown(ALL);
      if (byVisitor) announce(i);
    };
    const play = (i: number, byVisitor: boolean) => {
      started = true;
      current = i;
      clear();
      setPick(i);
      if (byVisitor) {
        // On phones the run sits below the list: keep it in sight.
        const r = target.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 8 || r.top < 0) {
          target.scrollIntoView({ block: "nearest", behavior: stillNow(el) ? "auto" : "smooth" });
        }
      }
      if (stillNow(el)) {
        finish(i, byVisitor);
        return;
      }
      if (byVisitor) setSaid(null);
      setInstant(false);
      setShown(0);
      const n = demo.log[i]?.run.length ?? 0;
      for (let k = 1; k <= n; k++) {
        later(() => {
          if (stillNow(el)) {
            finish(i, byVisitor);
            return;
          }
          setShown(k);
          if (k === n && byVisitor) setSaid(i);
        }, LEAD + (k - 1) * STEP);
      }
    };
    engine.current = { play };

    if (stillNow(el)) return () => clear();

    // Queued until it first runs: set at once, with no fade (the window is
    // still below the fold, or arriving with the hero's entrance).
    const born = performance.now();
    let io: IntersectionObserver | null = null;
    const raf = window.requestAnimationFrame(() => {
      if (started) return;
      setInstant(true);
      setShown(0);
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          if (started) return;
          later(() => {
            if (!started) play(0, false);
          }, Math.max(0, SETTLE - (performance.now() - born)));
        },
        { threshold: 0.6 },
      );
      io.observe(target);
    });
    // "Pause motion" pressed while waiting or mid-run: the end state at once.
    const page = el.closest(".v3");
    const mo = new MutationObserver(() => {
      if (stillNow(el)) finish(current, false);
    });
    if (page) mo.observe(page, { attributes: true, attributeFilter: ["data-still"] });
    return () => {
      window.cancelAnimationFrame(raf);
      io?.disconnect();
      mo.disconnect();
      clear();
    };
  }, [demo]);

  const active = demo.log[pick] ?? demo.log[0];
  const steps = active?.run ?? [];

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
        <span className="v3-demo-tag">{demo.badge}</span>
      </div>

      <div className="v3-demo-body">
        <div className="v3-demo-log">
          <p className="v3-demo-label" id={listId}>
            {demo.listTitle}
          </p>
          <ul className="v3-demo-list" aria-labelledby={listId}>
            {demo.log.map((r, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="v3-demo-row"
                  aria-pressed={i === pick}
                  onClick={() => engine.current?.play(i, true)}
                >
                  <span className="v3-demo-when">{r.when}</span>
                  <span className="v3-demo-who">{r.who}</span>
                  <span className="v3-demo-req">{r.request}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div ref={panel} className="v3-demo-run" data-instant={instant ? "" : undefined}>
          {/* A new instruction is a new run: its rows start fresh, Queued */}
          <ol key={pick} className="v3-demo-steps">
            {steps.map((s, k) => (
              <li key={k} className="v3-demo-step" data-state={k < shown ? "done" : "queued"} data-tone={s.tone}>
                <span className="v3-demo-dot" aria-hidden="true" />
                <span className="v3-demo-name">{s.name}</span>
                <span className="v3-demo-res">
                  <span className="v3-demo-q" aria-hidden="true">
                    {demo.queued}
                  </span>
                  <span className="v3-demo-v">{s.result}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="v3-demo-foot">
            <p key={pick} className="v3-demo-sum" data-show={shown >= steps.length}>
              <span className="v3-demo-dot" aria-hidden="true" />
              <span>{active?.summary}</span>
            </p>
            <button type="button" className="v3-demo-again" onClick={() => engine.current?.play(pick, true)}>
              {demo.again}
            </button>
          </div>
        </div>
      </div>
      <p className="v3-sr" role="status" aria-live="polite">
        {said === null ? "" : demo.log[said]?.summary}
      </p>
    </div>
  );
}

// Where the sphere's top sits in each frame of the ball film (pixels of the
// 968px-tall master; the 1x and phone cuts share its timing). The ball rises
// and settles on the water once a loop. Measured from the frames.
const TOPS = [
  112, 112, 112, 112, 112, 112, 112, 111, 111, 111, 111, 110, 110, 109, 108, 108, 108, 107, 107, 105, 105, 104, 104,
  104, 103, 103, 102, 101, 100, 100, 99, 97, 96, 96, 95, 94, 92, 92, 92, 91, 90, 90, 88, 88, 88, 87, 86, 85, 84, 84,
  84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 85, 85, 86, 87, 88, 88, 88, 90, 91, 91, 92, 93, 94, 95, 96,
  96, 97, 98, 99, 100, 100, 101, 102, 103, 104, 104, 104, 105, 106, 107, 107, 108, 108, 108, 109, 110, 110, 111, 111,
  111, 111, 112, 112, 112, 112, 112, 112, 112, 112, 112, 112, 112, 113, 113, 113, 113, 113, 113, 113, 113,
];
const FILM_H = 968;
const RADIUS = 280; // the sphere is 560px across on the 2560px master
const FPS = 30000 / 1001;

// A disc of paper behind the glass sphere, so the squared paper runs up to the
// ball and stops there (the film multiplies onto the paper, so without it the
// grid would print through the glass). It follows the ball frame by frame.
export function BallKnockout() {
  const ref = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const disc = ref.current;
    const video = disc?.parentElement?.querySelector("video");
    if (!disc || !video) return;
    const place = (t: number) => {
      const f = Math.round(t * FPS) % TOPS.length;
      disc.style.setProperty("--ball-y", ((TOPS[f] + RADIUS) / FILM_H).toFixed(4));
    };
    if (typeof video.requestVideoFrameCallback === "function") {
      let handle = 0;
      const onFrame: VideoFrameRequestCallback = (_now, meta) => {
        place(meta.mediaTime);
        handle = video.requestVideoFrameCallback(onFrame);
      };
      handle = video.requestVideoFrameCallback(onFrame);
      return () => video.cancelVideoFrameCallback(handle);
    }
    // Older browsers: follow the clock while it plays.
    let raf = 0;
    const tick = () => {
      place(video.currentTime);
      raf = window.requestAnimationFrame(tick);
    };
    const on = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(tick);
    };
    const off = () => {
      window.cancelAnimationFrame(raf);
      place(video.currentTime);
    };
    video.addEventListener("play", on);
    video.addEventListener("pause", off);
    video.addEventListener("seeked", off);
    if (!video.paused) on();
    return () => {
      window.cancelAnimationFrame(raf);
      video.removeEventListener("play", on);
      video.removeEventListener("pause", off);
      video.removeEventListener("seeked", off);
    };
  }, []);
  return <span ref={ref} className="v3-hero-knock" aria-hidden="true" />;
}
