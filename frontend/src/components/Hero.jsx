import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, Play } from "lucide-react";
import { artist } from "../data/mock";

const splitWords = (line) =>
  line.split(" ").map((w, i) => (
    <span key={i} className="word reveal" style={{ transitionDelay: `${i * 70}ms` }}>
      <span>{w}&nbsp;</span>
    </span>
  ));

const Hero = () => {
  const heroRef = useRef(null);
  const [t, setT] = useState(0);

  // Subtle 3D parallax on mouse move (cinematic, not gimmicky)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, []);

  // Time-based subtle drift on layered text
  useEffect(() => {
    let raf;
    const tick = () => {
      setT((v) => v + 0.01);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative min-h-screen flex flex-col justify-end overflow-hidden"
      style={{ paddingTop: 140, paddingBottom: 60 }}
    >
      {/* Ambient gradient blob */}
      <div
        className="absolute -z-10 rounded-full blur-[120px] opacity-40"
        style={{
          width: 720,
          height: 720,
          left: "-10%",
          top: "10%",
          background:
            "radial-gradient(closest-side, rgba(255,95,31,0.55), rgba(255,95,31,0) 70%)",
          transform: `translate3d(calc(var(--mx,0) * 30px), calc(var(--my,0) * 30px), 0)`
        }}
      />
      <div
        className="absolute -z-10 rounded-full blur-[140px] opacity-30"
        style={{
          width: 640,
          height: 640,
          right: "-12%",
          bottom: "-8%",
          background:
            "radial-gradient(closest-side, rgba(245,240,232,0.18), rgba(245,240,232,0) 70%)",
          transform: `translate3d(calc(var(--mx,0) * -24px), calc(var(--my,0) * -24px), 0)`
        }}
      />

      {/* Top meta line */}
      <div className="container-x flex items-end justify-between mb-12 md:mb-20">
        <div className="flex items-center gap-4">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            — Portfolio / 2025
          </span>
        </div>
        <div className="hidden md:block max-w-[280px] text-right">
          <p className="font-grotesk text-sm text-[var(--ink-muted)] leading-relaxed">
            {artist.discipline}. Directing motion that holds a beat — then breaks it.
          </p>
        </div>
      </div>

      {/* Big display */}
      <div className="container-x">
        <h1 className="h-display text-[16vw] md:text-[12vw] leading-[0.88]">
          <div
            style={{
              transform: `translate3d(calc(var(--mx,0) * -14px), calc(var(--my,0) * -10px), 0)`
            }}
          >
            {splitWords("Ideas don't")}
          </div>
          <div
            className="flex items-baseline gap-[0.25em] flex-wrap"
            style={{
              transform: `translate3d(calc(var(--mx,0) * 18px), calc(var(--my,0) * 14px), 0)`
            }}
          >
            <span className="word reveal" style={{ transitionDelay: "180ms" }}>
              <span className="outline-text">stay&nbsp;</span>
            </span>
            <span className="word reveal" style={{ transitionDelay: "260ms" }}>
              <span style={{ color: "var(--accent)" }}>still</span>
            </span>
            <span
              className="inline-block ml-2 align-middle h-[0.55em] w-[0.55em] rounded-full bg-[var(--ink)]"
              style={{ transform: `translateY(${Math.sin(t) * 6}px)` }}
            />
          </div>
          <div style={{ transform: `translate3d(calc(var(--mx,0) * -8px), 0, 0)` }}>
            {splitWords("here.")}
          </div>
        </h1>

        {/* Bottom row */}
        <div className="mt-14 md:mt-20 grid grid-cols-1 md:grid-cols-12 gap-10 items-end">
          <div className="md:col-span-5">
            <div className="hairline mb-6" />
            <p className="font-grotesk text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-md">
              From still ideas to moving stories. {artist.name} — a {artist.discipline.toLowerCase()} artist building cinematic, AI-augmented work for ambitious brands and indie storytellers.
            </p>
          </div>

          <div className="md:col-span-4 md:col-start-8 flex flex-col items-start gap-4">
            <a href="#showreel" className="btn-solid" data-cursor-label="play reel">
              <Play size={14} fill="currentColor" /> Watch Reel
            </a>
            <a href="#works" className="btn-magnetic" data-cursor-label="see works">
              Selected Works
              <ArrowDown size={14} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
