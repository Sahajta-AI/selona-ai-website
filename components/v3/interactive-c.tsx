"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Content } from "@/lib/content/paths";

// Per-field messages are read when the content has them (nameError, emailError);
// until then the one combined message is shown, only where a field is wrong.
type Form = Content["home"]["book"]["form"] & { nameError?: string; emailError?: string };
type Status = "idle" | "sending" | "error" | "sent";
type Bad = { name: boolean; email: boolean };

// Same endpoint and recipient as the live site's contact form, whose FormSubmit
// activation is already done: formsubmit.co relays the request to this inbox.
const FORM_RECIPIENT = "rahul@selona.ai";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function check(el: HTMLFormElement): Bad {
  const data = new FormData(el);
  return {
    name: String(data.get("name") || "").trim().length === 0,
    email: !EMAIL.test(String(data.get("email") || "").trim()),
  };
}

function ErrorLine({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="c-field-err">
      <span aria-hidden="true" className="c-field-err-icon" />
      {children}
    </p>
  );
}

// The walkthrough request form for the closing section. Nothing is flagged
// while someone is still typing: fields are checked on submit, and after that
// first try each one clears as soon as it is fixed. Each message sits under the
// field it is about, and sending, failure and success are announced politely.
// One quiet line under the button says what the details are used for.
export function BookForm({ form, email, note }: { form: Form; email: string; note?: string }) {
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
    nameErr: `${uid}-name-err`,
    emailErr: `${uid}-email-err`,
  };

  // Separate messages when the content has both; otherwise the combined one,
  // written once under the last wrong field when both are wrong.
  const split = Boolean(form.nameError && form.emailError);
  const nameMsg = split ? (form.nameError as string) : form.invalid;
  const emailMsg = split ? (form.emailError as string) : form.invalid;
  const shared = !split && bad.name && bad.email;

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
      // FormSubmit answers 200 even when it has not delivered (for example a
      // form whose inbox has not clicked "Activate Form" yet): only its
      // success flag means the email went out.
      const out = (await res.json().catch(() => null)) as { success?: string | boolean } | null;
      if (!res.ok || String(out?.success) !== "true") throw new Error(String(res.status));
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
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M7 12.5l3.2 3.2L17 9" />
            </svg>
          </span>
          <h3 ref={doneRef} tabIndex={-1} className="c-form-done-title">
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
              <span aria-hidden="true" className="c-req">
                *
              </span>
            </label>
            <input
              id={ids.name}
              name="name"
              type="text"
              autoComplete="name"
              required
              aria-invalid={bad.name || undefined}
              aria-describedby={bad.name ? (shared ? ids.emailErr : ids.nameErr) : undefined}
              className="c-input"
            />
            {bad.name && !shared ? <ErrorLine id={ids.nameErr}>{nameMsg}</ErrorLine> : null}
          </div>
          <div className="c-field" data-bad={bad.email || undefined}>
            <label htmlFor={ids.email} className="c-field-label">
              {form.email}
              <span aria-hidden="true" className="c-req">
                *
              </span>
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
              aria-describedby={bad.email ? ids.emailErr : undefined}
              className="c-input"
            />
            {bad.email ? <ErrorLine id={ids.emailErr}>{emailMsg}</ErrorLine> : null}
          </div>
          <div className="c-form-pair">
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
          </div>
          <button type="submit" className="v3-btn v3-btn--lg c-form-submit" aria-disabled={sending || undefined}>
            {sending ? <span aria-hidden="true" className="c-spin" /> : null}
            {sending ? form.sending : form.submit}
          </button>
          {note ? <p className="c-form-note">{note}</p> : null}
          {status === "error" ? (
            <p className="c-form-fail">
              <span aria-hidden="true" className="c-field-err-icon" />
              <span>
                {form.error}{" "}
                <a href={`mailto:${email}`} className="c-form-fail-link">
                  {email}
                </a>
                .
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
