"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Content } from "@/lib/content/paths";
import { Arrow } from "./parts";

type Form = Content["home"]["book"]["form"];
type Status = "idle" | "sending" | "error" | "sent";
type Bad = { name: boolean; email: boolean };

// Same endpoint and recipient as the earlier site: formsubmit.co relays the
// request to the Selona inbox.
const FORM_RECIPIENT = "info@selona.ai";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function check(el: HTMLFormElement): Bad {
  const data = new FormData(el);
  return {
    name: String(data.get("name") || "").trim().length === 0,
    email: !EMAIL.test(String(data.get("email") || "").trim()),
  };
}

// The walkthrough request form for the closing section. Nothing is flagged
// while someone is still typing: fields are checked on submit, and after that
// first try each one clears as soon as it is fixed. The message is tied to the
// fields it is about, and sending, failure and success are announced politely.
export function BookForm({ form, email }: { form: Form; email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [bad, setBad] = useState<Bad>({ name: false, email: false });
  // The thank-you panel keeps the form's height, so nothing below it jumps.
  const [lockH, setLockH] = useState<number | undefined>(undefined);
  const tried = useRef(false);
  const doneRef = useRef<HTMLHeadingElement | null>(null);
  const uid = useId();
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    role: `${uid}-role`,
    erp: `${uid}-erp`,
    err: `${uid}-err`,
    done: `${uid}-done`,
  };
  const invalid = bad.name || bad.email;

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  function recheck(el: HTMLFormElement) {
    if (tried.current) setBad(check(el));
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const el = e.currentTarget;
    tried.current = true;
    const result = check(el);
    setBad(result);
    if (result.name || result.email) {
      const first = el.elements.namedItem(result.name ? "name" : "email");
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    const data = new FormData(el);
    const payload = {
      _subject: "Selona close walkthrough request",
      _template: "table",
      _captcha: "false",
      _replyto: String(data.get("email") || "").trim(),
      Name: String(data.get("name") || "").trim(),
      "Work email": String(data.get("email") || "").trim(),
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
      setLockH(el.offsetHeight);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const sending = status === "sending";
  const live = sending ? form.sending : status === "error" ? `${form.error} ${email}.` : "";

  return (
    <div className="c-form-shell" data-status={status}>
      {status === "sent" ? (
        <div className="c-form-done" style={lockH ? { minHeight: lockH } : undefined}>
          <span className="c-form-done-mark" aria-hidden="true">
            <span />
          </span>
          <h3 id={ids.done} ref={doneRef} tabIndex={-1} className="c-form-done-title">
            {form.successTitle}
          </h3>
          <p className="c-form-done-body">{form.successBody}</p>
        </div>
      ) : (
        <form
          className="c-form"
          noValidate
          onSubmit={submit}
          onChange={(e) => recheck(e.currentTarget)}
          aria-busy={sending}
        >
          <div className="c-field" data-bad={bad.name || undefined}>
            <label htmlFor={ids.name} className="c-field-label">
              {form.name}
            </label>
            <input
              id={ids.name}
              name="name"
              type="text"
              autoComplete="name"
              required
              aria-invalid={bad.name || undefined}
              aria-describedby={bad.name ? ids.err : undefined}
              className="c-input"
            />
          </div>
          <div className="c-field" data-bad={bad.email || undefined}>
            <label htmlFor={ids.email} className="c-field-label">
              {form.email}
            </label>
            <input
              id={ids.email}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder={form.emailPlaceholder}
              aria-invalid={bad.email || undefined}
              aria-describedby={bad.email ? ids.err : undefined}
              className="c-input"
            />
          </div>
          {invalid ? (
            <p id={ids.err} className="c-form-msg c-form-msg--bad">
              <span aria-hidden="true" className="c-form-msg-icon" />
              {form.invalid}
            </p>
          ) : null}
          <div className="c-field">
            <label htmlFor={ids.role} className="c-field-label">
              {form.role}
            </label>
            <span className="c-select">
              <select id={ids.role} name="role" className="c-input">
                {form.roles.map((r, i) => (
                  <option key={i}>{r}</option>
                ))}
              </select>
            </span>
          </div>
          <div className="c-field">
            <label htmlFor={ids.erp} className="c-field-label">
              {form.erp}
            </label>
            <span className="c-select">
              <select id={ids.erp} name="erp" className="c-input">
                {form.erps.map((r, i) => (
                  <option key={i}>{r}</option>
                ))}
              </select>
            </span>
          </div>
          <button type="submit" className="v3-btn v3-btn--lg c-form-submit" aria-disabled={sending || undefined}>
            {sending ? (
              <>
                <span aria-hidden="true" className="c-spin" />
                {form.sending}
              </>
            ) : (
              <>
                {form.submit}
                <Arrow />
              </>
            )}
          </button>
          {status === "error" ? (
            <p className="c-form-msg c-form-msg--bad c-form-msg--end">
              <span aria-hidden="true" className="c-form-msg-icon" />
              <span>
                {form.error} <a href={`mailto:${email}`}>{email}</a>.
              </span>
            </p>
          ) : null}
        </form>
      )}
      <p className="v3-sr" role="status" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
