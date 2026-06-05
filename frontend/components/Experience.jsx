import { Briefcase, Sparkles } from "lucide-react";

export default function Experience({ list = [] }) {
  if (!list || list.length === 0) return null;
  return (
    <section id="experience" className="section">
      <div className="container-x">
        <div className="flex items-end justify-between mb-12">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">— 04 / Experience</span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{String(list.length).padStart(2, "0")} roles</span>
        </div>
        <h2 className="h-display text-[14vw] md:text-[8.8vw] mb-14 reveal">
          Where I&apos;ve <span className="outline-text">worked.</span>
        </h2>

        <ol className="relative border-l border-[var(--line)] ml-3 md:ml-5">
          {list.map((exp, i) => (
            <li
              key={exp.id || `${exp.company}-${exp.role}-${i}`}
              className="relative pl-8 md:pl-12 pb-14 md:pb-20 last:pb-0 reveal"
              style={{ transitionDelay: `${i * 110}ms` }}
            >
              {/* Node */}
              <span
                className={`absolute -left-[7px] md:-left-[9px] top-1 inline-flex items-center justify-center w-[13px] h-[13px] md:w-[17px] md:h-[17px] rounded-full ${
                  exp.current
                    ? "bg-[var(--accent)] shadow-[0_0_0_5px_rgba(255,95,31,0.18)]"
                    : "bg-[var(--ink-muted)]"
                }`}
                aria-hidden
              >
                {exp.current && (
                  <span className="absolute inset-0 rounded-full bg-[var(--accent)] animate-ping opacity-60" />
                )}
              </span>

              <div className="flex items-start justify-between gap-6 flex-wrap mb-3">
                <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-3 flex-wrap">
                  <span>{exp.period}</span>
                  {exp.duration && (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--line)]" />
                      <span>{exp.duration}</span>
                    </>
                  )}
                  {exp.current && (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--line)]" />
                      <span className="text-[var(--accent)]">Currently here</span>
                    </>
                  )}
                </div>
                <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
                  / {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              <h3 className="font-display text-[8vw] sm:text-[6vw] md:text-[3.4vw] uppercase leading-[1.02] tracking-tight">
                {exp.role}
              </h3>
              <div className="mt-2 flex items-center gap-2 font-grotesk text-[15px] md:text-[16px] text-[var(--ink)]">
                <Briefcase size={14} className="text-[var(--accent)] shrink-0" />
                <span>{exp.company}</span>
              </div>

              {exp.summary && (
                <p className="mt-5 font-grotesk text-[14px] md:text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-2xl">
                  {exp.summary}
                </p>
              )}

              {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">
                    <Sparkles size={11} className="text-[var(--accent)]" />
                    Highlights
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {exp.highlights.map((h, hi) => (
                      <li
                        key={`${exp.id || exp.company}-h-${hi}-${h}`}
                        className="px-3 py-1.5 rounded-full border border-[var(--line)] font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
                      >
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
