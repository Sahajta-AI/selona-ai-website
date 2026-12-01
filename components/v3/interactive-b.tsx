"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Content } from "@/lib/content/paths";

type Home = Content["home"];
type YourWay = Home["yourWay"];
type Task = YourWay["tasks"][number];

// In the editor every text carries invisible markers. They are stripped only to
// compare values (who owns a task, which tone it has, which entity it is for),
// never for what is shown.
const plain = (t: string) => t.replace(/[​-‍⁠-⁤﻿]/g, "").trim();

/* ------------------------------------------------------------------ */
/* 07 Your close, your way: one close screen, four arrangements        */
/* ------------------------------------------------------------------ */

// A task's state: not started, drafted (under way), needs a person, done.
const TONES = ["wait", "draft", "break", "done"] as const;
type Tone = (typeof TONES)[number];
const toneOf = (t: string): Tone => ((TONES as readonly string[]).includes(t) ? (t as Tone) : "wait");

// Each tab arranges the same tasks its own way, in the order the views are
// named: the controller's table, one person's checklist, the tasks grouped by
// entity, and a board by sign-off step (the view a team would set up for itself).
const LAYOUTS = ["table", "mine", "entities", "board"] as const;

// The entity is what follows the "·" in a task ("Bank reconciliation · UK").
function entityOf(task: string) {
  const t = plain(task);
  const at = t.lastIndexOf("·");
  return at < 0 ? "" : t.slice(at + 1).trim();
}

// Initials, one neutral style everywhere: a hairline ring, no fill.
function Avatar({ who }: { who: string }) {
  return <span className="b-av">{who}</span>;
}

function Status({ t }: { t: Task }) {
  return (
    <span className="b-st" data-tone={toneOf(t.tone)}>
      <span className="b-dot" aria-hidden="true" />
      {t.status}
    </span>
  );
}

export function CloseScreen({ s }: { s: YourWay }) {
  const [view, setView] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tasks = s.tasks;
  const total = tasks.length;
  const done = tasks.filter((t) => toneOf(t.tone) === "done").length;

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
    <div className="b-app" data-r="view">
      <div className="b-app-bar">
        <div className="b-tabs" role="tablist" aria-label={s.eyebrow} onKeyDown={onKey}>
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
              aria-controls={`b-view-panel-${i}`}
              tabIndex={i === view ? 0 : -1}
              className="b-tab"
              onClick={() => setView(i)}
            >
              {v}
            </button>
          ))}
        </div>
        <p className="b-app-progress">
          <span className="b-app-meter" aria-hidden="true" style={{ ["--p" as string]: total ? done / total : 0 } as CSSProperties} />
          <span className="b-app-count">
            {done} {s.progressOf} {total} {s.progressDone}
          </span>
        </p>
      </div>

      {/* Every view is laid out in the same place and only the chosen one is
          shown, so the window is always as tall as its tallest view and
          switching views never moves the page. */}
      <div className="b-app-body">
        {s.views.map((_, i) => {
          const on = i === view;
          const layout = LAYOUTS[i % LAYOUTS.length];
          return (
            <div
              key={i}
              id={`b-view-panel-${i}`}
              role="tabpanel"
              tabIndex={on ? 0 : -1}
              aria-labelledby={`b-view-tab-${i}`}
              className="b-app-view"
              data-on={on ? "" : undefined}
              inert={!on}
            >
              {layout === "table" ? <TableView s={s} /> : null}
              {layout === "mine" ? <MineView tasks={tasks} others={s.othersLabel} /> : null}
              {layout === "entities" ? <EntitiesView tasks={tasks} /> : null}
              {layout === "board" ? <BoardView tasks={tasks} /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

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
          <tr key={i} role="row">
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

function Row({ t, check = false, owner = false }: { t: Task; check?: boolean; owner?: boolean }) {
  return (
    <li className={`b-li${check ? " b-li--check" : ""}`} data-tone={toneOf(t.tone)}>
      {check ? <span className="b-check" aria-hidden="true" /> : null}
      <span className="b-li-main">
        <span className="b-li-task">{t.task}</span>
        <span className="b-li-step">{t.step}</span>
      </span>
      {owner ? <Avatar who={t.owner} /> : null}
      <Status t={t} />
    </li>
  );
}

// One person's tasks first, then the rest of the close with its owners, so
// the preparer sees what their reviews wait on.
function MineView({ tasks, others }: { tasks: Task[]; others: string }) {
  const me = tasks[0]?.owner ?? "";
  const mine = tasks.filter((t) => plain(t.owner) === plain(me));
  const rest = tasks.filter((t) => plain(t.owner) !== plain(me));
  return (
    <div className="b-groups">
      <div className="b-group">
        <p className="b-group-head">
          <Avatar who={me} />
          <span className="b-count" aria-hidden="true">
            {mine.length}
          </span>
        </p>
        <ul className="b-list">
          {mine.map((t, i) => (
            <Row key={i} t={t} check />
          ))}
        </ul>
      </div>
      {rest.length && plain(others) ? (
        <div className="b-group">
          <p className="b-group-head">
            <span className="b-group-name">{others}</span>
            <span className="b-count" aria-hidden="true">
              {rest.length}
            </span>
          </p>
          <ul className="b-list">
            {rest.map((t, i) => (
              <Row key={i} t={t} owner />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function EntitiesView({ tasks }: { tasks: Task[] }) {
  const groups: { name: string; items: Task[] }[] = [];
  for (const t of tasks) {
    const name = entityOf(t.task);
    const g = groups.find((x) => x.name === name);
    if (g) g.items.push(t);
    else groups.push({ name, items: [t] });
  }
  return (
    <div className="b-groups">
      {groups.map((g, gi) => (
        <div key={gi} className="b-group">
          {g.name ? (
            <p className="b-group-head">
              <span className="b-group-name">{g.name}</span>
              <span className="b-count" aria-hidden="true">
                {g.items.length}
              </span>
            </p>
          ) : null}
          <ul className="b-list">
            {g.items.map((t, i) => (
              <Row key={i} t={t} owner />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// A board with one column per sign-off step, in the order the steps first
// appear: the close laid out along the team's own review chain. Each column
// is named by its step, never by the state of a card in it.
function BoardView({ tasks }: { tasks: Task[] }) {
  const cols: { step: string; items: Task[] }[] = [];
  for (const t of tasks) {
    const c = cols.find((x) => plain(x.step) === plain(t.step));
    if (c) c.items.push(t);
    else cols.push({ step: t.step, items: [t] });
  }
  return (
    <ul className="b-board">
      {cols.map((c, ci) => (
        <li key={ci} className="b-col">
          <p className="b-col-head">
            <span className="b-col-name">{c.step}</span>
            <span className="b-count" aria-hidden="true">
              {c.items.length}
            </span>
          </p>
          <ul className="b-col-cards">
            {c.items.map((t, i) => (
              <li key={i} className="b-tcard">
                <span className="b-tcard-task">{t.task}</span>
                <span className="b-tcard-foot">
                  <Status t={t} />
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

/* ------------------------------------------------------------------ */
/* 08 Calculator: three sliders and the person-days they give back     */
/* ------------------------------------------------------------------ */

const fmt = (n: number) => n.toLocaleString("en-GB");

const DAYS_MIN = 2;
const DAYS_MAX = 15;
const PEOPLE_MAX = 30;

function Slider({
  id,
  label,
  value,
  min,
  max,
  scaleMax = max,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  /** The highest value the visitor can pick now. */
  max: number;
  /** The end of the drawn scale; the input only covers min..max of it. */
  scaleMax?: number;
  onChange: (v: number) => void;
}) {
  const span = Math.max(1, scaleMax - min);
  const style = {
    ["--p" as string]: (value - min) / span,
    ["--f" as string]: (max - min) / span,
  } as CSSProperties;
  return (
    <div className="b-slider">
      <div className="b-slider-top">
        <label htmlFor={id} className="b-slider-label">
          {label}
        </label>
        <span className="b-slider-val" aria-hidden="true">
          {value}
        </span>
      </div>
      <div className="b-range" style={style}>
        <span className="b-range-track" aria-hidden="true" />
        <span className="b-range-open" aria-hidden="true" />
        <span className="b-range-fill" aria-hidden="true" />
        <input id={id} type="range" min={min} max={max} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
      <div className="b-range-scale" aria-hidden="true">
        <span>{min}</span>
        <span>{scaleMax}</span>
      </div>
    </div>
  );
}

type Calc = { days: number; target: number; people: number };

export function CloseCalculator({ s }: { s: Home["calculator"] }) {
  // One state: the target can never reach today's days, so the result is never 0.
  const [c, setC] = useState<Calc>({ days: 8, target: 4, people: 5 });
  const [said, setSaid] = useState("");
  const touched = useRef(false);

  const sooner = c.days - c.target;
  const month = sooner * c.people;
  const year = month * 12;
  const soonerLabel = sooner === 1 ? s.soonerLabelOne || s.soonerLabel : s.soonerLabel;

  // Screen readers hear one summary once the visitor stops moving a slider.
  useEffect(() => {
    if (!touched.current) return;
    const t = setTimeout(() => {
      setSaid(`${s.resultIntro} ${fmt(year)} ${s.yearLabel}. ${fmt(month)} ${s.monthLabel}. ${sooner} ${soonerLabel}.`);
    }, 700);
    return () => clearTimeout(t);
  }, [year, month, sooner, soonerLabel, s.resultIntro, s.yearLabel, s.monthLabel]);

  const update = (fn: (p: Calc, v: number) => Calc) => (v: number) => {
    touched.current = true;
    setC((p) => fn(p, v));
  };
  const setDays = update((p, v) => ({ ...p, days: v, target: Math.min(p.target, v - 1) }));
  const setTarget = update((p, v) => ({ ...p, target: Math.max(1, Math.min(v, p.days - 1)) }));
  const setPeople = update((p, v) => ({ ...p, people: v }));

  return (
    <div className="b-calc">
      <div className="b-calc-controls">
        <Slider id="b-calc-days" label={s.daysLabel} value={c.days} min={DAYS_MIN} max={DAYS_MAX} onChange={setDays} />
        <Slider
          id="b-calc-target"
          label={s.targetLabel}
          value={c.target}
          min={1}
          max={c.days - 1}
          scaleMax={DAYS_MAX - 1}
          onChange={setTarget}
        />
        <Slider id="b-calc-people" label={s.peopleLabel} value={c.people} min={1} max={PEOPLE_MAX} onChange={setPeople} />
      </div>

      <p className="b-calc-intro">{s.resultIntro}</p>
      {/* On phones this block stays in view under the header while the sliders move. */}
      <div className="b-calc-result">
        <p className="b-calc-big">
          <span className="b-calc-num">{fmt(year)}</span>
          <span className="b-calc-big-label">{s.yearLabel}</span>
        </p>
        <dl className="b-calc-sub">
          <div>
            <dt>{s.monthLabel}</dt>
            <dd>{fmt(month)}</dd>
          </div>
          <div>
            <dt>{soonerLabel}</dt>
            <dd>{sooner}</dd>
          </div>
        </dl>
      </div>

      <div className="b-calc-actions">
        <a href={s.cta.href} className="v3-btn">
          {s.cta.label}
        </a>
      </div>
      <p className="b-calc-note">{s.note}</p>
      <p className="v3-sr" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
