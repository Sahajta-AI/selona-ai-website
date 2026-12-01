"use client";

import { useEffect, useId, useRef, useState } from "react";

type Link = { label: string; href: string };

// Small screens: the section links fold into a menu under one button.
export function MobileMenu({ links, cta }: { links: Link[]; cta: Link }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="v3-menu">
      <button
        ref={button}
        type="button"
        className="v3-menu-btn"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="v3-sr">Menu</span>
        <span aria-hidden="true" className="v3-menu-icon" data-open={open} />
      </button>
      <div id={id} className="v3-menu-panel" hidden={!open}>
        <ul>
          {links.map((l, i) => (
            <li key={i}>
              <a href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href={cta.href} className="v3-btn v3-menu-cta" onClick={() => setOpen(false)}>
          {cta.label}
        </a>
      </div>
    </div>
  );
}
