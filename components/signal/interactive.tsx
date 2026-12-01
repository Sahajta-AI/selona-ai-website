"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Content } from "@/lib/content/paths";

type Home = Content["home"];
const ACCENT = "#6EB6FF";

/* Hero: pick a request, press run, and watch the four close steps complete. */
export function CloseRunDemo({ demo, autoPlay = false }: { demo: Home["top"]["demo"]; autoPlay?: boolean }) {
  const [chip, setChip] = useState(0);
  const [run, setRun] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const root = useRef<HTMLDivElement | null>(null);
  const touched = useRef(false);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  // Play the close once by itself, shortly after the panel is first on screen,
  // unless the visitor has already pressed something.
  useEffect(() => {
    if (!autoPlay || !root.current) return;
    let wait: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        wait = setTimeout(() => {
          if (!touched.current) startRun();
        }, 1600);
      },
      { threshold: 0.4 },
    );
    io.observe(root.current);
    return () => {
      io.disconnect();
      if (wait) clearTimeout(wait);
    };
  }, [autoPlay]);

  function startRun() {
    if (timer.current) clearInterval(timer.current);
    setRun(0);
    let current = 0;
    timer.current = setInterval(() => {
      current += 1;
      if (current >= 4 && timer.current) {
        clearInterval(timer.current);
        timer.current = null;
      }
      setRun(current);
    }, 1100);
  }

  function pick(i: number) {
    touched.current = true;
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setChip(i);
    setRun(-1);
  }

  const pct = run < 0 ? 0 : Math.min(100, Math.round(((run >= 4 ? 4 : run + 0.5) / 4) * 100));
  const runLabel = run === -1 ? demo.runLabel : run >= 4 ? demo.rerunLabel : demo.runningLabel;
  const dayLabel = run >= 4 ? demo.complete : run < 0 ? demo.ready : demo.inProgress;

  return (
    <div ref={root} className="sg-hero-in" style={{ ["--i" as string]: 2, flex: "1 1 480px", minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ background: "#FFFFFF", border: "1px solid #D9DEE6", borderRadius: 8, padding: "18px 20px" }}>
        <p className="sg-mono sg-upper" style={{ margin: 0, fontSize: 12, letterSpacing: "0.06em", color: "#6B7484" }}>
          {demo.promptLabel}
        </p>
        <p style={{ margin: "8px 0 14px", fontSize: 18, fontWeight: 500 }}>{demo.prompts[chip]?.text}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {demo.prompts.map((p, i) => (
              <button key={i} type="button" className="sg-toggle" aria-pressed={i === chip} onClick={() => pick(i)}>
                {p.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="sg-press"
            onClick={() => {
              touched.current = true;
              startRun();
            }}
            style={{
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 15,
              fontWeight: 600,
              border: 0,
              borderRadius: 4,
              padding: "11px 18px",
              minHeight: 44,
              background: "#0C1424",
              color: "#F9FAFC",
            }}
          >
            {runLabel}
          </button>
        </div>
      </div>
      <div className="sg-frame" style={{ background: "#0C1424", color: "#F9FAFC", padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <p className="sg-mono sg-upper" style={{ margin: 0, fontSize: 12, color: "#9AA0AA" }} aria-live="polite">
              {demo.period} · {dayLabel}
            </p>
            <p className="sg-display" style={{ margin: "4px 0 0", fontSize: 21, fontWeight: 600 }}>
              {demo.company}
            </p>
          </div>
          <span
            className="sg-mono sg-upper"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, color: "#0C1424", background: ACCENT, padding: "6px 12px", borderRadius: 4 }}
          >
            {demo.badge}
          </span>
        </div>
        <div style={{ height: 2, background: "#2A3242", margin: "18px 0 16px", overflow: "hidden" }}>
          <div style={{ height: 2, width: `${pct}%`, background: ACCENT, transition: "width .6s ease" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {demo.steps.map((s, i) => {
            const done = run > i || run >= 4;
            const active = run === i;
            const statusColor = done ? (i === 1 ? "#F5C76B" : ACCENT) : active ? "#F9FAFC" : "#7A8190";
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  background: "#1F2635",
                  border: `1px solid ${active ? ACCENT : "#2A3242"}`,
                  borderRadius: 6,
                  padding: "12px 15px",
                  transition: "border-color .3s ease",
                }}
              >
                <span
                  className={`sg-mono sg-dot${done ? " is-done" : ""}`}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: done ? ACCENT : active ? "#2D3546" : "#1A2130",
                    color: done ? "#0C1424" : active ? "#F9FAFC" : "#7A8190",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    flex: "none",
                  }}
                >
                  {"0" + (i + 1)}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontWeight: 600 }}>{s.name}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 14, color: "#9AA0AA" }}>{s.detail}</p>
                </div>
                <span className={`sg-mono sg-upper${active ? " sg-live" : ""}`} style={{ fontSize: 12, color: statusColor, transition: "color .3s ease" }}>
                  {done ? s.done : active ? demo.working : demo.queued}
                </span>
              </div>
            );
          })}
        </div>
        <p style={{ margin: "14px 0 0", fontSize: 12, color: "#7A8190" }}>{demo.note}</p>
      </div>
    </div>
  );
}

/* "See it think": example requests on the left, Selona's answer on the right. */
const ROW_TONE: Record<string, string> = { good: "#007A55", warn: "#9A5B00", muted: "#6B7484", ink: "#0C1424" };

export function AskDemo({ ask }: { ask: Home["ask"] }) {
  const [current, setCurrent] = useState(0);
  const cur = ask.items[current] ?? ask.items[0];
  return (
    <div style={{ marginTop: 52, display: "flex", flexWrap: "wrap", gap: 24, alignItems: "stretch" }}>
      <div role="group" aria-label="Example requests" data-rg style={{ flex: "1 1 380px", minWidth: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        {ask.items.map((a, i) => {
          const on = i === current;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              onClick={() => setCurrent(i)}
              className="sg-ask"
              style={{
                textAlign: "left",
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: 17,
                fontWeight: 600,
                color: on ? "#F9FAFC" : "#0C1424",
                background: on ? "#0C1424" : "#FFFFFF",
                border: `1px solid ${on ? "#0C1424" : "#E4E8EF"}`,
                borderRadius: 6,
                padding: "18px 20px",
                minHeight: 44,
              }}
            >
              {a.q}
            </button>
          );
        })}
      </div>
      <div
        key={current}
        className="sg-in"
        aria-live="polite"
        style={{
          flex: "1 1 460px",
          minWidth: 0,
          background: "#FFFFFF",
          border: "1px solid #D9DEE6",
          borderRadius: 8,
          padding: 32,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            aria-hidden="true"
            style={{ width: 26, height: 26, borderRadius: "50%", background: "#0C1424", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
          >
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: ACCENT }} />
          </span>
          <span className="sg-mono sg-upper" style={{ fontSize: 12, letterSpacing: "0.06em", color: "#6B7484" }}>
            {ask.answerLabel}
          </span>
        </div>
        <p className="sg-display" style={{ margin: 0, fontSize: 27, fontWeight: 600, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
          {cur.title}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {cur.rows.map((r, i) => (
            <div
              key={i}
              className="sg-row-in"
              style={{ ["--i" as string]: i, display: "flex", justifyContent: "space-between", gap: 12, background: "#F9FAFC", borderRadius: 6, padding: "12px 14px", fontSize: 15 }}
            >
              <span>{r.label}</span>
              <span style={{ fontWeight: 600, color: ROW_TONE[r.tone] ?? "#0C1424" }}>{r.value}</span>
            </div>
          ))}
        </div>
        <p style={{ margin: "auto 0 0", fontSize: 13, color: "#6B7484" }}>{ask.note}</p>
      </div>
    </div>
  );
}

/* "Your close, your way": view tabs over an example close task table. */
const TASK_TONE: Record<string, { bg: string; fg: string }> = {
  done: { bg: "#ECFDF5", fg: "#007A55" },
  break: { bg: "#FCE9CF", fg: "#7A4508" },
  draft: { bg: "#EDF6FF", fg: "#5D6878" },
  wait: { bg: "#F3F5F9", fg: "#6B7484" },
};

export function CloseViews({ yourWay }: { yourWay: Home["yourWay"] }) {
  const [tab, setTab] = useState(0);
  const th = { padding: "10px 12px", fontWeight: 500 } as const;
  const td = { padding: "14px 12px" } as const;
  return (
    <div data-r style={{ flex: "1 1 560px", minWidth: 0, background: "#FFFFFF", border: "1px solid #D9DEE6", borderRadius: 8, padding: 22 }}>
      <div role="group" aria-label="Close views" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {yourWay.views.map((label, i) => (
          <button key={i} type="button" className="sg-toggle" aria-pressed={i === tab} onClick={() => setTab(i)} style={{ fontWeight: 600 }}>
            {label}
          </button>
        ))}
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", minWidth: 520, borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr className="sg-mono sg-upper" style={{ textAlign: "left", color: "#6B7484", fontSize: 12, letterSpacing: "0.05em" }}>
              <th scope="col" style={th}>{yourWay.columns.task}</th>
              <th scope="col" style={th}>{yourWay.columns.owner}</th>
              <th scope="col" style={th}>{yourWay.columns.step}</th>
              <th scope="col" style={th}>{yourWay.columns.status}</th>
            </tr>
          </thead>
          <tbody key={tab}>
            {yourWay.tasks.map((r, i) => {
              const tone = TASK_TONE[r.tone] ?? TASK_TONE.wait;
              return (
                <tr key={i} className="sg-row-in" style={{ ["--i" as string]: i, borderTop: "1px solid #E4E8EF" }}>
                  <td style={{ ...td, fontWeight: 600 }}>{r.task}</td>
                  <td style={td}>
                    <span
                      style={{
                        display: "inline-flex",
                        width: 30,
                        height: 30,
                        borderRadius: "50%",
                        background: "#EDF6FF",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {r.owner}
                    </span>
                  </td>
                  <td style={{ ...td, color: "#5D6878" }}>{r.step}</td>
                  <td style={td}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 4, background: tone.bg, color: tone.fg }}>{r.status}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={{ margin: "14px 0 0", fontSize: 12, color: "#6B7484" }}>{yourWay.note}</p>
    </div>
  );
}

/* "What a faster close is worth": three sliders and the person-days they give back. */
export function CloseCalculator({ calc, children }: { calc: Home["calculator"]; children: ReactNode }) {
  const [days, setDays] = useState(7);
  const [targetRaw, setTarget] = useState(2);
  const [people, setPeople] = useState(4);
  const target = Math.min(targetRaw, days);
  const monthDays = Math.max(0, (days - target) * people);

  const sliders = [
    { id: "sg-days", label: calc.daysLabel, value: days, min: 2, max: 15, set: setDays },
    { id: "sg-target", label: calc.targetLabel, value: target, min: 1, max: 10, set: setTarget },
    { id: "sg-people", label: calc.peopleLabel, value: people, min: 1, max: 25, set: setPeople },
  ];

  return (
    <div className="sg-wrap" style={{ display: "flex", flexWrap: "wrap", gap: 56, alignItems: "center" }}>
      <div style={{ flex: "1 1 420px", minWidth: 0 }}>
        {children}
        <div data-rg style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {sliders.map((s) => (
            <div key={s.id}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
                <label htmlFor={s.id} style={{ fontWeight: 600 }}>
                  {s.label}
                </label>
                <span className="sg-mono" style={{ fontSize: 18 }}>
                  {s.value}
                </span>
              </div>
              <input id={s.id} type="range" min={s.min} max={s.max} step={1} value={s.value} onChange={(e) => s.set(Number(e.target.value))} />
            </div>
          ))}
        </div>
      </div>
      <CalculatorResult calc={calc} monthDays={monthDays} daysSaved={Math.max(0, days - target)} />
    </div>
  );
}

function CalculatorResult({ calc, monthDays, daysSaved }: { calc: Home["calculator"]; monthDays: number; daysSaved: number }) {
  return (
    <div className="sg-panel" data-r aria-live="polite" style={{ flex: "1 1 440px", minWidth: 0, padding: 40 }}>
      <p style={{ margin: 0, fontSize: 15, color: "#A3A9B3" }}>{calc.resultIntro}</p>
      <p
        className="sg-display"
        style={{ margin: "10px 0 0", fontWeight: 700, fontSize: "clamp(72px, 9vw, 124px)", lineHeight: 1, letterSpacing: "-0.05em", color: ACCENT }}
      >
        <Tween value={monthDays * 12} />
      </p>
      <p style={{ margin: "6px 0 0", fontSize: 20, fontWeight: 600 }}>{calc.yearLabel}</p>
      <div style={{ marginTop: 28, paddingTop: 24, borderTop: "1px solid #2D3546", display: "flex", flexWrap: "wrap", gap: 32 }}>
        <div>
          <p className="sg-display" style={{ margin: 0, fontWeight: 700, fontSize: 34 }}>
            <Tween value={monthDays} />
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 14, color: "#A3A9B3" }}>{calc.monthLabel}</p>
        </div>
        <div>
          <p className="sg-display" style={{ margin: 0, fontWeight: 700, fontSize: 34 }}>
            <Tween value={daysSaved} />
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 14, color: "#A3A9B3" }}>{calc.soonerLabel}</p>
        </div>
      </div>
      <a href={calc.cta.href} className="sg-btn-accent sg-press" style={{ marginTop: 32 }}>
        {calc.cta.label}
      </a>
      <p style={{ margin: "18px 0 0", fontSize: 12, color: "#8B919C" }}>{calc.note}</p>
    </div>
  );
}

/* Walkthrough request form. Delivered by FormSubmit to the same inbox as the old contact form. */
// shortcut: kept in code on purpose, so a signed-in editor cannot redirect enquiries
const FORM_RECIPIENT = "rahul@selona.ai";

export function BookForm({ form, email }: { form: Home["book"]["form"]; email: string }) {
  const [status, setStatus] = useState<"idle" | "invalid" | "sending" | "error" | "sent">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    if (!el.checkValidity()) {
      setStatus("invalid");
      el.reportValidity();
      return;
    }
    const data = new FormData(el);
    const payload = {
      _subject: "Selona close walkthrough request",
      _template: "table",
      _captcha: "false",
      _replyto: String(data.get("email") || ""),
      Name: String(data.get("name") || ""),
      "Work email": String(data.get("email") || ""),
      Role: String(data.get("role") || ""),
      "Main ERP": String(data.get("erp") || ""),
    };
    setStatus("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${FORM_RECIPIENT}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="sg-in" style={{ background: "#F9FAFC", color: "#0C1424", borderRadius: 8, padding: 34 }}>
        <p className="sg-display" style={{ margin: "0 0 8px", fontSize: 26, fontWeight: 700 }}>
          {form.successTitle}
        </p>
        <p style={{ margin: 0, color: "#5D6878" }}>{form.successBody}</p>
      </div>
    );
  }

  const label = { fontSize: 14, fontWeight: 600 } as const;
  return (
    <form
      noValidate
      onSubmit={submit}
      style={{ background: "#F9FAFC", color: "#0C1424", borderRadius: 8, padding: 32, display: "flex", flexDirection: "column", gap: 8 }}
    >
      <label htmlFor="sg-name" style={label}>
        {form.name}
      </label>
      <input id="sg-name" name="name" type="text" autoComplete="name" required className="sg-field" />
      <label htmlFor="sg-email" style={label}>
        {form.email}
      </label>
      <input id="sg-email" name="email" type="email" autoComplete="email" required placeholder={form.emailPlaceholder} className="sg-field" />
      <label htmlFor="sg-role" style={label}>
        {form.role}
      </label>
      <select id="sg-role" name="role" className="sg-field">
        {form.roles.map((r, i) => (
          <option key={i}>{r}</option>
        ))}
      </select>
      <label htmlFor="sg-erp" style={label}>
        {form.erp}
      </label>
      <select id="sg-erp" name="erp" className="sg-field">
        {form.erps.map((r, i) => (
          <option key={i}>{r}</option>
        ))}
      </select>
      <button
        type="submit"
        disabled={status === "sending"}
        className="sg-press"
        style={{
          cursor: status === "sending" ? "wait" : "pointer",
          marginTop: 8,
          border: 0,
          borderRadius: 4,
          background: "#0C1424",
          color: "#F9FAFC",
          fontFamily: "inherit",
          fontWeight: 600,
          fontSize: 17,
          padding: "16px 24px",
          minHeight: 44,
        }}
      >
        {status === "sending" ? form.sending : form.submit}
      </button>
      {status === "invalid" ? (
        <p role="alert" style={{ margin: "4px 0 0", fontSize: 14, color: "#9A5B00" }}>
          {form.invalid}
        </p>
      ) : null}
      {status === "error" ? (
        <p role="alert" style={{ margin: "4px 0 0", fontSize: 14, color: "#9A5B00" }}>
          {form.error} {email}.
        </p>
      ) : null}
    </form>
  );
}

/* A number that glides to its new value (instant with reduced motion). */
function Tween({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = dur === 0 ? 1 : Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = Math.round(start + (value - start) * eased);
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown}</>;
}
