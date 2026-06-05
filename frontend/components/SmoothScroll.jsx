"use client";
import { useEffect } from "react";
import Lenis from "lenis";

export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      smoothWheel: true,
      lerp: 0.1
    });
    let raf;
    const tick = (time) => { lenis.raf(time); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);

    const onClick = (e) => {
      const a = e.target.closest("a[href^='#']");
      if (!a) return;
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -40, duration: 1.6 });
    };
    document.addEventListener("click", onClick);

    // Reveal observer
    const els = document.querySelectorAll(".reveal, .word, .bar-fill");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.18 });
    els.forEach((el) => io.observe(el));

    return () => { cancelAnimationFrame(raf); document.removeEventListener("click", onClick); io.disconnect(); lenis.destroy(); };
    // Mount-only: initializes Lenis + global click handler + IntersectionObserver. No external deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
