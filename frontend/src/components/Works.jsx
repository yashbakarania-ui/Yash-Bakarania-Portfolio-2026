import React, { useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { useWorks } from "../lib/useContent";

const Works = () => {
  const { data: works } = useWorks();
  const list = Array.isArray(works) ? works : [];
  const [filter, setFilter] = useState("All");
  const cats = ["All", ...Array.from(new Set(list.map((w) => w.category).filter(Boolean)))];
  const visible = filter === "All" ? list : list.filter((w) => w.category === filter);

  return (
    <section id="works" className="section">
      <div className="container-x">
        <div className="flex items-end justify-between mb-12">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
              — 02 / Selected Works
            </span>
          </div>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            {String(visible.length).padStart(2, "0")} films
          </span>
        </div>

        <h2 className="h-display text-[14vw] md:text-[9vw] mb-10 reveal">
          Recent <span className="outline-text">Films.</span>
        </h2>

        <div className="flex flex-wrap gap-2 mb-12">
          {cats.map((c) => {
            const active = filter === c;
            return (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`px-4 py-2 rounded-full border font-grotesk text-[11px] tracking-[0.22em] uppercase transition-all ${
                  active
                    ? "bg-[var(--ink)] text-black border-[var(--ink)]"
                    : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6">
          {visible.map((w, i) => {
            const span =
              w.span === "large"
                ? "md:col-span-8"
                : i % 3 === 1
                ? "md:col-span-4"
                : "md:col-span-6";
            const ratio = w.span === "large" ? "16 / 9" : "4 / 5";
            const href = w.video_url || "#";
            const isExternal = !!w.video_url && /^https?:/i.test(w.video_url);
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                key={w.id || i}
                className={`work-card reveal ${span}`}
                data-cursor-label="watch"
                style={{ transitionDelay: `${(i % 6) * 60}ms` }}
              >
                <div className="relative w-full" style={{ aspectRatio: ratio }}>
                  <img
                    src={w.poster}
                    alt={w.title}
                    className="poster absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/0" />
                  <div className="play">
                    <span className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--accent)] text-black">
                      <Play size={20} fill="currentColor" className="ml-0.5" />
                    </span>
                  </div>
                  <span className="absolute top-4 left-4 font-mono text-[10px] tracking-[0.3em] uppercase text-white/80">
                    {(w.index || String(i + 1).padStart(2, "0"))} / {w.year}
                  </span>
                  <span className="absolute top-4 right-4 font-mono text-[10px] tracking-[0.3em] uppercase text-white/80">
                    {w.category}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 px-5 py-5 border-t border-[var(--line)]">
                  <div>
                    <div className="font-display text-3xl md:text-4xl uppercase tracking-tight">
                      {w.title}
                    </div>
                    <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">
                      {w.client}
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full border border-[var(--line)] text-[var(--ink-muted)]">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        <div className="mt-14 flex justify-center">
          <a href="#contact" className="btn-magnetic" data-cursor-label="more work">
            View Full Archive
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Works;
