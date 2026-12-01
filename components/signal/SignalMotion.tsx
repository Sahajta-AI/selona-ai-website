"use client";

import { useEffect } from "react";

// The motion layer for Homepage 2.0. It only adds movement to what the page
// already shows: sections fade up as they scroll in, numbers count up, cards
// follow the pointer, the comparison column gets a light sweep, and the header
// gains a shadow once the page scrolls. Everything uses transform and opacity,
// and nothing moves when the visitor asks for reduced motion.
// Not mounted inside the editor, so editable text is never rewritten.
export function SignalMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".sg");
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    // Header shadow once the page has scrolled (the header is sticky on wide screens).
    const header = document.querySelector<HTMLElement>(".sg-header");
    if (header) {
      const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    if (!reduced) {
      // Scroll reveals. Only things still below the fold are hidden first, so
      // nothing already on screen ever blinks.
      const fold = window.innerHeight * 0.92;
      const singles = Array.from(root.querySelectorAll<HTMLElement>("section [data-r]"));
      const groups = Array.from(root.querySelectorAll<HTMLElement>("section [data-rg]"));
      const items: HTMLElement[] = [];
      for (const el of singles) items.push(el);
      for (const g of groups) {
        Array.from(g.children).forEach((child, i) => {
          const el = child as HTMLElement;
          el.style.setProperty("--d", `${Math.min(i, 8) * 70}ms`);
          items.push(el);
        });
      }
      const observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const el = e.target as HTMLElement;
            el.classList.add("sg-on");
            observer.unobserve(el);
            if (el.matches("[data-count]")) countUp(el);
            el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
      );
      for (const el of items) {
        if (el.getBoundingClientRect().top < fold) continue;
        el.classList.add("sg-pre");
        observer.observe(el);
      }
      // Section rules and the comparison sweep start when their section arrives.
      const sections = Array.from(root.querySelectorAll<HTMLElement>("section"));
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            e.target.classList.add("sg-seen");
            sectionObserver.unobserve(e.target);
          }
        },
        { threshold: 0.2 },
      );
      sections.forEach((s) => sectionObserver.observe(s));
      cleanups.push(() => {
        observer.disconnect();
        sectionObserver.disconnect();
      });

      // Cards: a soft light that follows the pointer (pointer devices only).
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const onMove = (ev: PointerEvent) => {
          const card = (ev.target as HTMLElement).closest<HTMLElement>(".sg-lift");
          if (!card) return;
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${ev.clientX - r.left}px`);
          card.style.setProperty("--my", `${ev.clientY - r.top}px`);
        };
        root.addEventListener("pointermove", onMove, { passive: true });
        cleanups.push(() => root.removeEventListener("pointermove", onMove));
      }
    }
    root.classList.add("sg-motion");
    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}

// "6.4" → 0.0…6.4, "300K+" → 0K+…300K+, "2,500+" → 0+…2,500+. Small whole numbers
// ("#1", "2 weeks") are left alone, they read better standing still.
function countUp(el: HTMLElement) {
  if (el.dataset.counted) return;
  el.dataset.counted = "1";
  const text = el.textContent ?? "";
  const m = text.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
  if (!m) return;
  const [, prefix, numText, suffix] = m;
  const decimals = numText.includes(".") ? numText.split(".")[1].length : 0;
  const target = Number(numText.replace(/,/g, ""));
  if (!Number.isFinite(target) || (decimals === 0 && target < 10)) return;
  const commas = numText.includes(",");
  const format = (v: number) => {
    const fixed = v.toFixed(decimals);
    return commas ? Number(fixed).toLocaleString("en-GB", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : fixed;
  };
  el.setAttribute("aria-label", text);
  const t0 = performance.now();
  const dur = 1300;
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - k, 4);
    el.textContent = prefix + format(target * eased) + suffix;
    if (k < 1) requestAnimationFrame(step);
    else {
      el.textContent = text;
      el.removeAttribute("aria-label");
    }
  };
  el.textContent = prefix + format(0) + suffix;
  requestAnimationFrame(step);
}
