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

    // Shows a section's product views at once, for in-page links that land
    // there (set below while reveals are on).
    let showNow: (section: Element) => void = () => {};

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
      showNow = (section) => {
        section.querySelectorAll<HTMLElement>(".v3-pre").forEach((el) => {
          io.unobserve(el);
          el.classList.remove("v3-pre");
        });
      };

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
      // Films load nothing up front (preload="none"), so the first screen
      // isn't competing with a film further down. Each starts buffering about
      // a screen before it comes into view.
      const warm = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const v = e.target as HTMLVideoElement;
            v.preload = "auto";
            warm.unobserve(v);
          }
        },
        { rootMargin: "100% 0px" },
      );
      videos.forEach((v) => warm.observe(v));
      cleanups.push(() => warm.disconnect());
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

    // In-page links (Book a walkthrough, Explore, the menu, the footer). The
    // browser's own smooth scroll spends a second and a half running the
    // whole page past the reader on the way to Book. Here a far section is
    // reached by jumping to half a screen short of it and settling the rest
    // in under half a second; a near one glides all the way. The section's
    // product views are shown at once, its film starts loading, the address
    // and Back button work as for any link, and focus moves to the section.
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    let glide = 0;
    const travel = (to: number) => {
      cancelAnimationFrame(glide);
      const from = window.scrollY;
      const d = to - from;
      if (reduced || still || Math.abs(d) < 2) {
        window.scrollTo(0, to);
        return 0;
      }
      const near = window.innerHeight * 0.5;
      const start = Math.abs(d) > near ? to - Math.sign(d) * near : from;
      const span = to - start;
      const ms = 240 + Math.min(1, Math.abs(span) / near) * 180;
      window.scrollTo(0, start);
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        window.scrollTo(0, Math.round(start + span * (1 - Math.pow(1 - p, 4))));
        if (p < 1) glide = requestAnimationFrame(step);
      };
      glide = requestAnimationFrame(step);
      return ms;
    };
    const stopGlide = () => cancelAnimationFrame(glide);
    const onLink = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || url.hash.length < 2) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      const section = target.closest("section") ?? target;
      showNow(section);
      section.querySelectorAll<HTMLVideoElement>("video[data-ambient]").forEach((v) => (v.preload = "auto"));
      if (url.hash !== window.location.hash) history.pushState(null, "", url.hash);
      // A link inside the open menu closes it first; start once the page
      // behind it can scroll again.
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ms = travel(Math.max(0, Math.min(max, target.getBoundingClientRect().top + window.scrollY)));
        window.setTimeout(() => {
          if (!target.matches("a, button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }, ms + 20);
      });
    };
    document.addEventListener("click", onLink);
    window.addEventListener("wheel", stopGlide, { passive: true });
    window.addEventListener("touchstart", stopGlide, { passive: true });
    cleanups.push(() => {
      document.removeEventListener("click", onLink);
      window.removeEventListener("wheel", stopGlide);
      window.removeEventListener("touchstart", stopGlide);
      cancelAnimationFrame(glide);
      html.style.scrollBehavior = prevBehavior;
    });

    root.classList.add("v3-motion");
    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}
