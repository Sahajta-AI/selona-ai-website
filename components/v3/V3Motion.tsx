"use client";

import { useEffect } from "react";

// Motion layer for Homepage 3.0. It only adds movement to what the page already
// shows: product views settle in as they scroll in ([data-r="view"] for one
// view, [data-rg="view"] for a group whose children stagger; plain [data-r]
// stays still), ambient
// videos pause off screen, and the header settles into glass once the page
// scrolls. No parallax and no cursor effects: motion shows the product working. Transform and opacity only. Nothing moves for visitors who ask
// for reduced motion. Not mounted inside the editor, so editable text is never
// rewritten there.
export function V3Motion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".v3");
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    // The page's width without a classic scrollbar, for the squared paper's
    // squares (--cell in v3.css). Held while the menu locks the scroll.
    const html = document.documentElement;
    const setWidth = () => {
      if (!html.classList.contains("v3-menu-open")) html.style.setProperty("--v3-vw", `${html.clientWidth}px`);
    };
    setWidth();
    const ro = new ResizeObserver(setWidth);
    ro.observe(html);
    cleanups.push(() => ro.disconnect());

    const header = document.querySelector<HTMLElement>(".v3-header");
    if (header) {
      const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    if (!reduced) {
      // Only what is still below the fold is hidden first, so nothing on screen blinks.
      const fold = window.innerHeight * 0.92;
      const items: HTMLElement[] = [];
      // Only product views arrive; headings, words and lists are simply there.
      root.querySelectorAll<HTMLElement>('section [data-r="view"]').forEach((el) => items.push(el));
      root.querySelectorAll<HTMLElement>('section [data-rg="view"]').forEach((g) => {
        Array.from(g.children).forEach((child, i) => {
          const el = child as HTMLElement;
          el.style.setProperty("--d", `${Math.min(i, 4) * 60}ms`);
          items.push(el);
        });
      });
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const el = e.target as HTMLElement;
            el.classList.add("v3-on");
            io.unobserve(el);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
      );
      for (const el of items) {
        if (el.getBoundingClientRect().top < fold) continue;
        el.classList.add("v3-pre");
        io.observe(el);
      }

      const sections = root.querySelectorAll<HTMLElement>("section");
      const so = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            e.target.classList.add("v3-seen");
            so.unobserve(e.target);
          }
        },
        { threshold: 0.15 },
      );
      sections.forEach((s) => so.observe(s));
      cleanups.push(() => {
        io.disconnect();
        so.disconnect();
      });
    }

    // Background videos: paused off screen, and paused everywhere while the
    // visitor has pressed a [data-motion-toggle] button ("Pause motion",
    // remembered on this device). Reduced motion keeps them still.
    const videos = Array.from(root.querySelectorAll<HTMLVideoElement>("video[data-ambient]"));
    const toggles = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-motion-toggle]"));
    let still = reduced;
    try {
      if (window.localStorage.getItem("selona-still") === "1") still = true;
    } catch {}
    const onScreen = new Set<HTMLVideoElement>();
    const applyStill = () => {
      root.toggleAttribute("data-still", still);
      toggles.forEach((b) => b.setAttribute("aria-pressed", String(still)));
      videos.forEach((v) => {
        if (still || !onScreen.has(v)) v.pause();
        else v.play().catch(() => {});
      });
    };
    if (videos.length) {
      const vo = new IntersectionObserver((entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) onScreen.add(v);
          else onScreen.delete(v);
        }
        applyStill();
      });
      videos.forEach((v) => vo.observe(v));
      cleanups.push(() => vo.disconnect());
    }
    const onToggle = () => {
      still = !still;
      try {
        window.localStorage.setItem("selona-still", still ? "1" : "0");
      } catch {}
      applyStill();
    };
    toggles.forEach((b) => b.addEventListener("click", onToggle));
    cleanups.push(() => toggles.forEach((b) => b.removeEventListener("click", onToggle)));
    applyStill();

    root.classList.add("v3-motion");
    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}
