import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { testimonials } from "../data/mock";

const Testimonials = () => {
  const [i, setI] = useState(0);
  const next = () => setI((v) => (v + 1) % testimonials.length);
  const prev = () => setI((v) => (v - 1 + testimonials.length) % testimonials.length);

  useEffect(() => {
    const id = setInterval(next, 7000);
    return () => clearInterval(id);
  }, []);

  const t = testimonials[i];

  return (
    <section className="section bg-[var(--bg-elevated)] border-y border-[var(--line)]">
      <div className="container-x">
        <div className="flex items-end justify-between mb-12">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            — 06 / Words
          </span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            {String(i + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-3">
            <Quote className="text-[var(--accent)]" size={56} strokeWidth={1.4} />
          </div>
          <div className="md:col-span-9">
            <p
              key={t.id}
              className="font-display text-[7vw] md:text-[3.6vw] uppercase leading-[1.05] tracking-tight"
              style={{ animation: "fadeUp 700ms cubic-bezier(.22,1,.36,1)" }}
            >
              “{t.quote}”
            </p>
            <div className="mt-10 flex items-center justify-between flex-wrap gap-6">
              <div>
                <div className="font-grotesk text-[15px]">{t.name}</div>
                <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">
                  {t.role}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={prev}
                  className="w-12 h-12 rounded-full border border-[var(--line)] hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-black transition-all inline-flex items-center justify-center"
                  data-cursor-label="prev"
                  aria-label="Previous"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={next}
                  className="w-12 h-12 rounded-full border border-[var(--line)] hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-black transition-all inline-flex items-center justify-center"
                  data-cursor-label="next"
                  aria-label="Next"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="mt-10 flex gap-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setI(idx)}
                  aria-label={`Go to testimonial ${idx + 1}`}
                  className={`h-[3px] transition-all ${
                    idx === i ? "w-12 bg-[var(--accent)]" : "w-6 bg-[var(--line)]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes fadeUp { from { opacity:0; transform: translateY(18px);} to {opacity:1; transform: translateY(0);} }`}</style>
    </section>
  );
};

export default Testimonials;
