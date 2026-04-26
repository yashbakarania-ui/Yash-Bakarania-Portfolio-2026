import React, { useEffect, useRef, useState } from "react";
import { useSkills } from "../lib/useContent";

const Skills = () => {
  const { data: skills } = useSkills();
  const list = Array.isArray(skills) ? skills : [];
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onMove = (e) => {
      const items = track.querySelectorAll("[data-skill]");
      let closest = 0;
      let closestDist = Infinity;
      items.forEach((el, idx) => {
        const r = el.getBoundingClientRect();
        const cy = r.top + r.height / 2;
        const d = Math.abs(e.clientY - cy);
        if (d < closestDist) { closestDist = d; closest = idx; }
      });
      setActive(closest);
    };
    track.addEventListener("mousemove", onMove);
    return () => track.removeEventListener("mousemove", onMove);
  }, [list.length]);

  return (
    <section id="skills" className="section bg-[var(--bg-elevated)] border-y border-[var(--line)]">
      <div className="container-x">
        <div className="flex items-end justify-between mb-12">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            — 04 / Software Skills
          </span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            Tools of the craft
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <h2 className="h-display text-[12vw] md:text-[6.6vw] reveal">
              The tools <br />
              <span className="outline-text">behind</span> the<br />
              motion.
            </h2>
            <p className="mt-8 font-grotesk text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-md">
              Years living inside these tools — used as instruments, not crutches. Hover any skill to focus the beat.
            </p>
          </div>

          <div className="md:col-span-7" ref={trackRef}>
            <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {list.map((s, i) => {
                const isActive = active === i;
                return (
                  <li
                    key={s.id || s.name}
                    data-skill
                    className="py-7 md:py-9 group transition-all"
                    style={{
                      paddingLeft: isActive ? 16 : 0,
                      background: isActive
                        ? "linear-gradient(90deg, rgba(255,95,31,0.08), rgba(255,95,31,0))"
                        : "transparent"
                    }}
                  >
                    <div className="flex items-center justify-between gap-6">
                      <div className="flex items-baseline gap-5">
                        <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
                          / {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-display uppercase leading-none transition-all ${
                            isActive ? "text-[44px] md:text-[64px]" : "text-[36px] md:text-[52px]"
                          }`}
                          style={{ color: isActive ? "var(--accent)" : "var(--ink)" }}
                        >
                          {s.name}
                        </span>
                      </div>
                      <div className="hidden md:flex items-center gap-6">
                        <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">
                          {s.family}
                        </span>
                        <span className="font-mono text-[12px] tracking-[0.18em] text-[var(--ink)] w-12 text-right">
                          {String(s.level).padStart(2, "0")}%
                        </span>
                      </div>
                    </div>
                    <div className="mt-5 bar-track">
                      <div className="bar-fill" style={{ "--w": (s.level || 0) / 100 }} />
                    </div>
                    <div className="mt-3 flex md:hidden items-center justify-between">
                      <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">
                        {s.family}
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.18em] text-[var(--ink)]">
                        {s.level}% · {s.years} yrs
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
