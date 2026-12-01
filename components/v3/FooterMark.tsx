"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

// The giant Selona logo at the foot of every page, with a soft light behind the
// globe mark. It rises into place once, the first time the footer comes into
// view (and simply stands there for visitors who ask for reduced motion).
export function FooterMark({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen when the page opens: leave it be, nothing should blink.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add("is-pre");
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        el.classList.add("is-in");
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="v3-footer-mark">
      <Image src={src} alt={alt} width={1100} height={224} sizes="(min-width: 1180px) 1100px, 100vw" />
    </div>
  );
}
