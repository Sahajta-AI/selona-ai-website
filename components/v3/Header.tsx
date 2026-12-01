"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Content } from "@/lib/content/paths";
import { MenuOverlay } from "./MenuOverlay";
import "./chrome.css";

// Labels the header needs beyond the link list. Until they exist in
// content/defaults.json (shared.header.menu / close / skip) the fallbacks show.
type HeaderContent = Content["shared"]["header"] & { menu?: string; close?: string; skip?: string; ctaShort?: string };

// Bands the bar floats over that are dark: the bar turns to dark glass there.
const DARK_BANDS = ".v3-night, .bg-ink-deep, [data-header-tone='dark']";
// White wordmark for dark glass (same mark as the official logo).
const LOGO_ON_DARK = "/brand/selona-logo-light.svg";

// A floating pill bar: logo, the walkthrough button (a compact "Book" pill on
// phones) and a Menu button that opens the full-screen menu. No inline links
// at any width; it never hides on scroll.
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
  const closeLabel = text.close ?? "Close";
  const skipLabel = text.skip ?? "Skip to content";

  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const menuId = useId();
  const skip = useRef<HTMLAnchorElement | null>(null);
  const banner = useRef<HTMLElement | null>(null);
  const bar = useRef<HTMLDivElement | null>(null);
  const menuButton = useRef<HTMLButtonElement | null>(null);
  const close = useCallback(() => setOpen(false), []);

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

  // While the menu is open: the page behind can't scroll or take focus.
  // On close, focus goes back to the Menu button.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.style.setProperty("--v3-sbw", `${Math.max(0, window.innerWidth - html.clientWidth)}px`);
    html.classList.add("v3-menu-open");
    const behind = [skip.current, banner.current, document.querySelector("main"), document.querySelector(".v3-footer")].filter(
      (n): n is HTMLElement => n instanceof HTMLElement,
    );
    behind.forEach((n) => n.setAttribute("inert", ""));
    const button = menuButton.current;
    return () => {
      behind.forEach((n) => n.removeAttribute("inert"));
      html.classList.remove("v3-menu-open");
      html.style.removeProperty("--v3-sbw");
      button?.focus({ preventScroll: true });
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
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen(true)}
            >
              <span className="v3-menu-word">{menuLabel}</span>
              <span className="v3-burger" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <MenuOverlay
        id={menuId}
        open={open}
        onClose={close}
        links={header.links}
        cta={header.cta}
        brand={brand}
        contact={contact}
        menuLabel={menuLabel}
        closeLabel={closeLabel}
      />
    </>
  );
}
