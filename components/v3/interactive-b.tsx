"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Content } from "@/lib/content/paths";
import { Arrow, Marks } from "./parts";

type Home = Content["home"];
type YourWay = Home["yourWay"];
type Task = YourWay["tasks"][number];

// In the editor every text carries invisible markers. They are stripped only to
// compare values (who owns a task, which tone it has), never for what is shown.
const plain = (t: string) => t.replace(/[​-‍⁠-⁤﻿]/g, "").trim();

/* ------------------------------------------------------------------ */
/* 07 Your close, your way: one close screen, four arrangements        */
/* ------------------------------------------------------------------ */

// Board order: not started, in progress, needs a person, done.
const TONES = ["wait", "draft", "break", "done"] as const;
type Tone = (typeof TONES)[number];
const toneOf = (t: string): Tone => ((TONES as readonly string[]).includes(t) ? (t as Tone) : "wait");

// Each view arranges the same tasks differently: the controller's table, one
// person's checklist, a board by status, and a list grouped by owner.
const LAYOUTS = ["table", "mine", "board", "owners"] as const;

function Avatar({ who }: { who: string }) {
  let h = 0;
  for (const ch of plain(who)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return <span className={`b-av b-av--${h % 3}`}>{who}</span>;
}

function Status({ t }: { t: Task }) {
  return (
    <span className="b-st" data-tone={toneOf(t.tone)}>
      <span className="b-st-dot" aria-hidden="true" />
      {t.status}
    </span>
  );
}

export function CloseScreen({ s }: { s: YourWay }) {
  const [view, setView] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const layout = LAYOUTS[view % LAYOUTS.length];
  const tasks = s.tasks;
  const total = tasks.length;
  const done = tasks.filter((t) => toneOf(t.tone) === "done").length;
  const order = (t: Task) => TONES.indexOf(toneOf(t.tone));
  const progress = [...tasks].sort((a, b) => order(b) - order(a));

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const n = s.views.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (view + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (view - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    setView(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="b-screen v3-marks" data-r>
      <Marks corners={["tl", "tr", "bl", "br"]} />
      <div className="b-screen-bar">
        <div className="b-seg" role="tablist" aria-label={s.eyebrow} onKeyDown={onKey}>
          {s.views.map((v, i) => (
            <button
              key={i}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`b-view-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === view}
              aria-controls="b-view-panel"
              tabIndex={i === view ? 0 : -1}
              className={`b-seg-btn${i === s.views.length - 1 && s.views.length > 2 ? " is-add" : ""}`}
              onClick={() => setView(i)}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="b-screen-progress" aria-hidden="true">
          <span className="b-prog">
            {progress.map((t, i) => (
              <span key={i} data-tone={toneOf(t.tone)} />
            ))}
          </span>
          <span className="b-prog-n">
            {done}/{total}
          </span>
        </div>
      </div>

      <div id="b-view-panel" role="tabpanel" aria-labelledby={`b-view-tab-${view}`} className="b-screen-body" data-layout={layout}>
        <div key={view} className="b-screen-view">
          {layout === "table" ? <TableView s={s} /> : null}
          {layout === "mine" ? <MineView tasks={tasks} /> : null}
          {layout === "board" ? <BoardView tasks={tasks} /> : null}
          {layout === "owners" ? <OwnersView tasks={tasks} /> : null}
        </div>
      </div>
    </div>
  );
}

const rowStyle = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;

function TableView({ s }: { s: YourWay }) {
  // Explicit roles keep the table a table when narrow screens restack its rows.
  return (
    <table className="b-tbl" role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">
            {s.columns.task}
          </th>
          <th scope="col" role="columnheader">
            {s.columns.owner}
          </th>
          <th scope="col" role="columnheader">
            {s.columns.step}
          </th>
          <th scope="col" role="columnheader">
            {s.columns.status}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {s.tasks.map((t, i) => (
          <tr key={i} role="row" className="b-in" style={rowStyle(i)}>
            <th scope="row" role="rowheader" className="b-tbl-task">
              {t.task}
            </th>
            <td role="cell" className="b-tbl-owner">
              <Avatar who={t.owner} />
            </td>
            <td role="cell" className="b-tbl-step">
              {t.step}
            </td>
            <td role="cell" className="b-tbl-status">
              <Status t={t} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function MineView({ tasks }: { tasks: Task[] }) {
  const me = tasks[0]?.owner ?? "";
  const mine = tasks.filter((t) => plain(t.owner) === plain(me));
  return (
    <div className="b-mine">
      <p className="b-group-head b-in" style={rowStyle(0)}>
        <Avatar who={me} />
        <span className="b-count" aria-hidden="true">
          {mine.length}/{tasks.length}
        </span>
      </p>
      <ul className="b-list">
        {mine.map((t, i) => (
          <li key={i} className="b-li b-in" data-tone={toneOf(t.tone)} style={rowStyle(i + 1)}>
            <span className="b-check" aria-hidden="true" />
            <span className="b-li-main">
              <span className="b-li-task">{t.task}</span>
              <span className="b-li-step">{t.step}</span>
            </span>
            <Status t={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function BoardView({ tasks }: { tasks: Task[] }) {
  const cols = TONES.map((tone) => ({ tone, items: tasks.filter((t) => toneOf(t.tone) === tone) })).filter((c) => c.items.length);
  return (
    <ul className="b-board">
      {cols.map((c, ci) => (
        <li key={c.tone} className="b-col b-in" style={rowStyle(ci)}>
          <p className="b-col-head">
            <Status t={c.items[0]} />
            <span className="b-count" aria-hidden="true">
              {c.items.length}
            </span>
          </p>
          <ul className="b-col-cards">
            {c.items.map((t, i) => (
              <li key={i} className="b-tcard">
                <span className="b-tcard-task">{t.task}</span>
                {i > 0 && plain(t.status) !== plain(c.items[0].status) ? <Status t={t} /> : null}
                <span className="b-tcard-foot">
                  <span className="b-tcard-step">{t.step}</span>
                  <Avatar who={t.owner} />
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function OwnersView({ tasks }: { tasks: Task[] }) {
  const groups: { who: string; items: Task[] }[] = [];
  for (const t of tasks) {
    const g = groups.find((x) => plain(x.who) === plain(t.owner));
    if (g) g.items.push(t);
    else groups.push({ who: t.owner, items: [t] });
  }
  let n = 0;
  return (
    <div className="b-owners">
      {groups.map((g, gi) => (
        <div key={gi} className="b-group">
          <p className="b-group-head b-in" style={rowStyle(n++)}>
            <Avatar who={g.who} />
            <span className="b-count" aria-hidden="true">
              {g.items.length}
            </span>
          </p>
          <ul className="b-list">
            {g.items.map((t, i) => (
              <li key={i} className="b-li b-in" data-tone={toneOf(t.tone)} style={rowStyle(n++)}>
                <span className="b-li-main">
                  <span className="b-li-task">{t.task}</span>
                  <span className="b-li-step">{t.step}</span>
                </span>
                <Status t={t} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 08 Calculator: three sliders and the person-days they give back     */
/* ------------------------------------------------------------------ */

const fmt = (n: number) => n.toLocaleString("en-GB");

/** A number that glides to its new value (instant with reduced motion). */
function Tween({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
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
  return <>{fmt(shown)}</>;
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const p = (value - min) / (max - min);
  const ticks = max - min + 1;
  return (
    <div className="b-slider">
      <div className="b-slider-top">
        <label htmlFor={id} className="b-slider-label">
          {label}
        </label>
        <output htmlFor={id} className="b-slider-val">
          {value}
        </output>
      </div>
      <div className="b-range" style={{ ["--p" as string]: p } as CSSProperties}>
        <div className="b-range-track" aria-hidden="true">
          <span className="b-range-fill" />
        </div>
        <div className="b-range-ticks" aria-hidden="true">
          {Array.from({ length: ticks }, (_, i) => (
            <span key={i} data-on={min + i <= value} />
          ))}
        </div>
        <input id={id} type="range" min={min} max={max} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
      <div className="b-range-scale" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export function CloseCalculator({ s }: { s: Home["calculator"] }) {
  const [days, setDays] = useState(7);
  const [targetRaw, setTarget] = useState(2);
  const [people, setPeople] = useState(4);
  const [said, setSaid] = useState("");
  const touched = useRef(false);

  const target = Math.min(targetRaw, days);
  const sooner = Math.max(0, days - target);
  const month = sooner * people;
  const year = month * 12;

  // Screen readers hear the result once the visitor stops moving a slider.
  useEffect(() => {
    if (!touched.current) return;
    const t = setTimeout(() => {
      setSaid(`${s.resultIntro} ${fmt(year)} ${s.yearLabel}. ${fmt(month)} ${s.monthLabel}. ${sooner} ${s.soonerLabel}.`);
    }, 650);
    return () => clearTimeout(t);
  }, [year, month, sooner, s.resultIntro, s.yearLabel, s.monthLabel, s.soonerLabel]);

  const set = (fn: (v: number) => void) => (v: number) => {
    touched.current = true;
    fn(v);
  };

  return (
    <div className="b-calc v3-marks" data-r>
      <Marks corners={["tl", "tr", "bl", "br"]} />
      <div className="b-calc-controls">
        <Slider id="b-calc-days" label={s.daysLabel} value={days} min={2} max={15} onChange={set(setDays)} />
        <Slider id="b-calc-target" label={s.targetLabel} value={target} min={1} max={10} onChange={set(setTarget)} />
        <Slider id="b-calc-people" label={s.peopleLabel} value={people} min={1} max={25} onChange={set(setPeople)} />
      </div>

      <div className="b-calc-result">
        <p className="b-calc-intro">{s.resultIntro}</p>
        <p className="b-calc-big">
          <span aria-hidden="true">
            <Tween value={year} />
          </span>
          <span className="v3-sr">{fmt(year)}</span>
        </p>
        <p className="b-calc-big-label">{s.yearLabel}</p>
        <dl className="b-calc-sub">
          <div>
            <dt>{s.monthLabel}</dt>
            <dd>
              <span aria-hidden="true">
                <Tween value={month} />
              </span>
              <span className="v3-sr">{fmt(month)}</span>
            </dd>
          </div>
          <div>
            <dt>{s.soonerLabel}</dt>
            <dd>
              <span aria-hidden="true">
                <Tween value={sooner} />
              </span>
              <span className="v3-sr">{sooner}</span>
            </dd>
          </div>
        </dl>
        <div className="b-calc-cta">
          <a href={s.cta.href} className="v3-btn v3-btn--lg">
            {s.cta.label}
            <Arrow />
          </a>
        </div>
        <p className="b-calc-note">{s.note}</p>
        <p className="v3-sr" aria-live="polite">
          {said}
        </p>
      </div>
    </div>
  );
}
