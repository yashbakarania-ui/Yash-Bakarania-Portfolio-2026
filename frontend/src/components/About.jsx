import React from "react";
import { artist, recognition } from "../data/mock";

const About = () => {
  return (
    <section id="about" className="section">
      <div className="container-x">
        <div className="flex items-end justify-between mb-12">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            — 03 / About
          </span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            {artist.location}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-start">
          {/* Portrait */}
          <div className="md:col-span-5">
            <div className="relative overflow-hidden rounded-md border border-[var(--line)]" style={{ aspectRatio: "4 / 5" }}>
              <img
                src="https://images.unsplash.com/photo-1693159682618-074078ed271e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTF8MHwxfHNlYXJjaHwzfHxjcmVhdGl2ZSUyMHdvcmtzcGFjZXxlbnwwfHx8fDE3NzcwMjg5MzB8MA&ixlib=rb-4.1.0&q=85"
                alt="Yash at his studio"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/80">
                    Studio / Mumbai
                  </div>
                  <div className="font-display text-2xl md:text-3xl uppercase mt-1">{artist.name}</div>
                </div>
                <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/80">
                  Est. 2019
                </span>
              </div>
            </div>
          </div>

          {/* Copy */}
          <div className="md:col-span-7">
            <h2 className="h-display text-[12vw] md:text-[7vw] reveal">
              A motion artist <span className="outline-text">obsessed</span> with the beat between frames.
            </h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {artist.bio.split("\n\n").map((p, i) => (
                <p key={i} className="font-grotesk text-[15px] leading-relaxed text-[var(--ink-muted)] reveal" style={{ transitionDelay: `${i * 120}ms` }}>
                  {p}
                </p>
              ))}
            </div>

            {/* KPIs */}
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
              {artist.stats.map((s) => (
                <div key={s.label} className="reveal">
                  <div className="hairline mb-3" />
                  <div className="kpi-num">{s.value}</div>
                  <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mt-2">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Recognition */}
            <div className="mt-14">
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4">
                Recognition
              </div>
              <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {recognition.map((r, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between py-4 hover:pl-2 transition-all"
                  >
                    <span className="font-grotesk text-[15px]">{r}</span>
                    <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">
                      0{i + 1}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
