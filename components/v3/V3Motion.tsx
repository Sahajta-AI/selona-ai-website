"use client";

import { useEffect } from "react";

// Motion layer for Homepage 3.0. It only adds movement to what the page already
// shows: blocks fade up as they scroll in ([data-r] for one element, [data-rg]
// for a group whose children stagger), numbers count up ([data-count]), ambient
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
      root.querySelectorAll<HTMLElement>("section [data-r]").forEach((el) => items.push(el));
      root.querySelectorAll<HTMLElement>("section [data-rg]").forEach((g) => {
        Array.from(g.children).forEach((child, i) => {
          const el = child as HTMLElement;
          el.style.setProperty("--d", `${Math.min(i, 8) * 70}ms`);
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
            if (el.matches("[data-count]")) countUp(el);
            el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
      );
      for (const el of items) {
        if (el.getBoundingClientRect().top < fold) continue;
        el.classList.add("v3-pre");
        io.observe(el);
      }
      // Numbers already on screen at load still count once they are seen.
      const countIo = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            countIo.unobserve(e.target);
            countUp(e.target as HTMLElement);
          }
        },
        { threshold: 0.6 },
      );
      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        if (el.closest(".v3-pre")) return;
        countIo.observe(el);
      });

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
        countIo.disconnect();
        so.disconnect();
      });
    }

    // Pause background videos while they are off screen.
    const videos = Array.from(root.querySelectorAll<HTMLVideoElement>("video[data-ambient]"));
    if (videos.length) {
      if (reduced) {
        videos.forEach((v) => v.pause());
      } else {
        const vo = new IntersectionObserver((entries) => {
          for (const e of entries) {
            const v = e.target as HTMLVideoElement;
            if (e.isIntersecting) v.play().catch(() => {});
            else v.pause();
          }
        });
        videos.forEach((v) => vo.observe(v));
        cleanups.push(() => vo.disconnect());
      }
    }

    root.classList.add("v3-motion");
    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}

// "6.4" → 0.0…6.4, "300K+" → 0K+…300K+, "2,500+" → 0+…2,500+. Small whole numbers
// ("2 weeks") are left alone; they read better standing still.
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
  const dur = 1400;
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
