"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { Content } from "@/lib/content/paths";
import "./chrome.css";

// Labels the header needs beyond the link list. Until they exist in
// content/defaults.json (shared.header.menu / close / skip) the fallbacks show.
type HeaderContent = Content["shared"]["header"] & { menu?: string; close?: string; skip?: string; ctaShort?: string };

// Bands the bar floats over that are dark: the bar turns to dark glass there.
const DARK_BANDS = ".v3-night, .bg-ink-deep, [data-header-tone='dark']";
// White wordmark for dark glass (same mark as the official logo).
const LOGO_ON_DARK = "/brand/selona-logo-light.svg";

// A floating pill bar: logo, the walkthrough button (a compact "Book" pill on
// phones) and a Menu button that drops the section links down from the bar
// (Rahul, 4 Dec: a dropdown, not a page of links). No inline links at any
// width; it never hides on scroll.
export function Header({
  header,
  brand,
  contact,
}: {
  header: Content["shared"]["header"];
  brand: Content["shared"]["brand"];
  contact: Content["shared"]["contact"];
}) {
  const text = header as HeaderContent;
  const menuLabel = text.menu ?? "Menu";
  const skipLabel = text.skip ?? "Skip to content";

  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const menuId = useId();
  const skip = useRef<HTMLAnchorElement | null>(null);
  const banner = useRef<HTMLElement | null>(null);
  const bar = useRef<HTMLDivElement | null>(null);
  const menuButton = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);

  // Watch a one-pixel line through the middle of the bar: when a dark band
  // crosses it, the bar switches to its dark glass.
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let io: IntersectionObserver | null = null;
    const under = new Set<Element>();
    const watch = () => {
      io?.disconnect();
      under.clear();
      const r = el.getBoundingClientRect();
      const line = Math.round(r.top + r.height / 2);
      const below = Math.max(0, window.innerHeight - line - 1);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) under.add(e.target);
            else under.delete(e.target);
          }
          setDark(under.size > 0);
        },
        { root: document, rootMargin: `-${line}px 0px -${below}px 0px`, threshold: 0 },
      );
      document.querySelectorAll(DARK_BANDS).forEach((band) => io?.observe(band));
    };
    watch();
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(watch, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
      io?.disconnect();
    };
  }, []);

  // While the menu is open it closes on Escape (focus back on the Menu
  // button), on a press anywhere outside the bar, and when focus moves out of
  // the bar. The page behind stays live: it can scroll and take clicks.
  // Arrow keys step through the links.
  useEffect(() => {
    if (!open) return;
    const el = bar.current;
    const links = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(".v3-dd-link") ?? []);
    const onDown = (e: PointerEvent) => {
      if (el && e.target instanceof Node && !el.contains(e.target)) setOpen(false);
    };
    const onFocus = (e: FocusEvent) => {
      if (el && e.target instanceof Node && !el.contains(e.target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        menuButton.current?.focus({ preventScroll: true });
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const items = links();
      if (!items.length) return;
      const at = items.indexOf(document.activeElement as HTMLElement);
      if (at < 0 && document.activeElement !== menuButton.current) return;
      e.preventDefault();
      const next = e.key === "ArrowDown" ? (at + 1) % items.length : at <= 0 ? items.length - 1 : at - 1;
      items[next].focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a ref={skip} className="v3-chrome v3-skip" href="#main">
        {skipLabel}
      </a>
      <header ref={banner} className="v3-chrome v3-header" data-tone={dark ? "dark" : "light"}>
        <div ref={bar} className="v3-bar">
          <Link href="/" aria-label={brand.homeLabel} className="v3-bar-logo">
            <Image className="v3-logo v3-logo--ink" src={brand.logoSrc} alt={brand.logoAlt} width={133} height={27} loading="eager" />
            <Image className="v3-logo v3-logo--light" src={LOGO_ON_DARK} alt="" aria-hidden="true" width={133} height={27} />
          </Link>
          <div className="v3-bar-end">
            <a href={header.cta.href} className="v3-bar-cta">
              {header.cta.label}
            </a>
            {/* Phones from 360px: the same walkthrough link as a compact pill,
                its short word from content, its full label as its name. */}
            {text.ctaShort ? (
              <a href={header.cta.href} className="v3-bar-book" aria-label={header.cta.label}>
                {text.ctaShort}
              </a>
            ) : null}
            <button
              ref={menuButton}
              type="button"
              className="v3-menu-btn"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="v3-menu-word">{menuLabel}</span>
              <span className="v3-burger" aria-hidden="true" />
            </button>
          </div>
          {/* The menu hangs from the bar: under the Menu button on wider
              screens, the bar's full width on phones. */}
          <div ref={panel} id={menuId} className="v3-dd" data-open={open ? "" : undefined} inert={!open}>
            <nav aria-label={menuLabel}>
              <ul className="v3-dd-links">
                {header.links.map((l, i) => (
                  <li key={i} style={{ "--i": i } as CSSProperties}>
                    <a className="v3-dd-link" href={l.href} onClick={() => setOpen(false)}>
                      {l.label}
                      <svg className="v3-dd-arrow" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
                        <path d="M1.5 7h10.5M8 3l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="v3-dd-foot" style={{ "--i": header.links.length } as CSSProperties}>
                <p className="v3-dd-contact">
                  <span>{contact.enquiriesLabel}</span>{" "}
                  <a className="v3-uline" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </p>
                <a className="v3-btn v3-dd-cta" href={header.cta.href} onClick={() => setOpen(false)}>
                  {header.cta.label}
                </a>
              </div>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
