"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import type { Content } from "@/lib/content/paths";

type Item = { label: string; href: string };

const FOCUSABLE = "a[href], button:not([disabled])";

// The site menu: a full-screen panel over the page. It repeats the header bar
// (logo and a Close button in the same place as the Menu button), then the
// section links set large, then the contact email and the walkthrough button.
// A modal dialog: focus moves in and stays in, Escape or any link closes it.
export function MenuOverlay({
  id,
  open,
  onClose,
  links,
  cta,
  brand,
  contact,
  menuLabel,
  closeLabel,
}: {
  id: string;
  open: boolean;
  onClose: () => void;
  links: Item[];
  cta: Item;
  brand: Content["shared"]["brand"];
  contact: Content["shared"]["contact"];
  menuLabel: string;
  closeLabel: string;
}) {
  const dialog = useRef<HTMLDivElement | null>(null);
  const closeButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    closeButton.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !el.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !el.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={dialog}
      id={id}
      className="v3-chrome v3-ov"
      role="dialog"
      aria-modal="true"
      aria-label={menuLabel}
      data-open={open ? "" : undefined}
      inert={!open}
    >
      <div className="v3-ov-ball" aria-hidden="true" />
      <div className="v3-bar v3-ov-bar">
        <Link href="/" aria-label={brand.homeLabel} className="v3-bar-logo" onClick={onClose}>
          <Image className="v3-logo" src={brand.logoSrc} alt={brand.logoAlt} width={133} height={27} />
        </Link>
        <button ref={closeButton} type="button" className="v3-menu-btn" onClick={onClose}>
          <span className="v3-menu-word">{closeLabel}</span>
          <span className="v3-burger" aria-hidden="true" />
        </button>
      </div>
      <div className="v3-ov-scroll">
        <nav className="v3-ov-body">
          <ul className="v3-ov-links">
            {links.map((l, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <a className="v3-ov-link" href={l.href} onClick={onClose}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="v3-ov-foot" style={{ "--i": links.length } as CSSProperties}>
            <p className="v3-ov-contact">
              <span>{contact.enquiriesLabel}</span>{" "}
              <a className="v3-uline" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </p>
            <a className="v3-btn v3-btn--lg v3-ov-cta" href={cta.href} onClick={onClose}>
              {cta.label}
            </a>
          </div>
        </nav>
      </div>
    </div>
  );
}
