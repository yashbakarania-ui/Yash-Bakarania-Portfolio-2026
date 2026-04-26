import React from "react";
import { ArrowUpRight } from "lucide-react";
import { useServices } from "../lib/useContent";

const Services = () => {
  const { data: services } = useServices();
  const list = Array.isArray(services) ? services : [];
  return (
    <section id="services" className="section">
      <div className="container-x">
        <div className="flex items-end justify-between mb-12">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            — 05 / Services
          </span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            What I make
          </span>
        </div>

        <h2 className="h-display text-[14vw] md:text-[8.8vw] mb-14 reveal">
          Things I <span className="outline-text">build</span> in motion.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-t border-[var(--line)]">
          {list.map((s, i) => (
            <div
              key={s.id || i}
              className={`relative p-8 md:p-12 border-b border-[var(--line)] ${
                i % 2 === 0 ? "md:border-r" : ""
              } group overflow-hidden`}
            >
              <div
                className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background:
                    "radial-gradient(800px 400px at 0% 0%, rgba(255,95,31,0.10), transparent 60%)"
                }}
              />
              <div className="flex items-start justify-between mb-8">
                <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
                  {s.number}
                </span>
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[var(--line)] text-[var(--ink-muted)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] transition-all">
                  <ArrowUpRight size={18} />
                </span>
              </div>

              <h3 className="font-display text-[10vw] md:text-[5vw] uppercase leading-[0.95] mb-6">
                {s.title}
              </h3>
              <p className="font-grotesk text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-md">
                {s.blurb}
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {(s.tags || []).map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1.5 rounded-full border border-[var(--line)] font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
