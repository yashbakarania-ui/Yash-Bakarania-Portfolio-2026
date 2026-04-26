import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Lenis from "lenis";
import { ArrowLeft, ArrowDown } from "lucide-react";
import CustomCursor from "../components/CustomCursor";
import { artist } from "../data/mock";
import { useJourney } from "../lib/useContent";

/**
 * Journey page — full scroll-interaction reveal animations
 *  - Fixed progress bar (left rail) tracks scroll
 *  - Sticky chapter index (top-right) updates as sections come into view
 *  - Each chapter pins, year ticker scales up, headline reveals word-by-word,
 *    body fades in, image card scales in
 *  - Final closing block with CTA back to home
 */

const Journey = () => {
  const { data: journey } = useJourney();
  const list = Array.isArray(journey) ? journey : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const sectionsRef = useRef([]);

  // Lenis smooth scroll (matches main page ease-in-out feel)
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.2,
      lerp: 0.1
    });
    let raf;
    const tick = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Scroll progress + active section
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      setProgress(p);
      // Active by midpoint
      const mid = window.scrollY + window.innerHeight * 0.5;
      let idx = 0;
      sectionsRef.current.forEach((el, i) => {
        if (!el) return;
        const top = el.offsetTop;
        if (mid >= top) idx = i;
      });
      setActiveIdx(idx);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  // Word reveal observer — triggers per-chapter
  useEffect(() => {
    const els = document.querySelectorAll(".jword, .jreveal, .jscale, .jline");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("jin");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grain relative bg-[var(--bg)] text-[var(--ink)] min-h-screen">
      <CustomCursor />

      {/* Top mini-nav */}
      <header className="fixed top-0 left-0 right-0 z-40 backdrop-blur-md bg-black/30 border-b border-[var(--line)]">
        <div className="container-x flex items-center justify-between py-5">
          <Link to="/" className="flex items-center gap-3 group" data-cursor-label="home">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--accent)] text-black font-display text-xl leading-none">
              Y
            </span>
            <div className="leading-tight">
              <div className="font-grotesk text-[13px] tracking-[0.22em] uppercase">{artist.name}</div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
                Journey / 2022 — Now
              </div>
            </div>
          </Link>
          <Link
            to="/"
            className="hidden md:inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
            data-cursor-label="back"
          >
            <ArrowLeft size={14} /> Back to portfolio
          </Link>
        </div>
      </header>

      {/* Left progress rail */}
      <div className="hidden md:block fixed left-6 lg:left-8 top-0 bottom-0 z-30 pointer-events-none">
        <div className="relative h-full w-px bg-[var(--line)]">
          <div
            className="absolute left-0 top-0 w-px bg-[var(--accent)] transition-[height] duration-200"
            style={{ height: `${progress * 100}%` }}
          />
          <div
            className="absolute -left-[5px] w-[11px] h-[11px] rounded-full bg-[var(--accent)] shadow-[0_0_0_4px_rgba(255,95,31,0.18)] transition-[top] duration-150"
            style={{ top: `${progress * 100}%` }}
          />
          <span className="absolute -left-2 top-[88px] -rotate-90 origin-left font-mono text-[10px] tracking-[0.4em] uppercase text-[var(--ink-muted)] whitespace-nowrap">
            Scroll · Journey
          </span>
          <span className="absolute -left-2 bottom-6 font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            {String(Math.round(progress * 100)).padStart(2, "0")}%
          </span>
        </div>
      </div>

      {/* Right chapter index */}
      <aside className="hidden lg:flex fixed top-1/2 -translate-y-1/2 right-8 z-30 flex-col gap-4 pointer-events-none">
        {list.map((j, i) => (
          <div key={j.id || i} className="flex items-center gap-3 justify-end">
            <span
              className={`font-mono text-[10px] tracking-[0.3em] uppercase transition-all ${
                i === activeIdx ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"
              }`}
            >
              {j.chapter}
            </span>
            <span
              className={`block transition-all ${
                i === activeIdx
                  ? "w-10 h-[2px] bg-[var(--accent)]"
                  : "w-4 h-[2px] bg-[var(--line)]"
              }`}
            />
          </div>
        ))}
      </aside>

      {/* Hero opener */}
      <section className="relative min-h-screen flex flex-col justify-end pb-20 pt-40 overflow-hidden">
        <div
          className="absolute -z-10 rounded-full blur-[140px] opacity-40 pointer-events-none"
          style={{
            width: 720,
            height: 720,
            left: "-12%",
            top: "12%",
            background:
              "radial-gradient(closest-side, rgba(255,95,31,0.55), rgba(255,95,31,0) 70%)"
          }}
        />
        <div className="container-x">
          <div className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-8">
            — The Journey / 2022 — Now
          </div>
          <h1 className="h-display text-[18vw] sm:text-[14vw] md:text-[11vw] leading-[0.86]">
            <SplitWords text="The road" />
            <div>
              <SplitWords text="to" />
              <span className="word jword" style={{ transitionDelay: "260ms" }}>
                <span style={{ color: "var(--accent)" }}>motion.</span>
              </span>
            </div>
          </h1>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <p className="md:col-span-5 font-grotesk text-[15px] leading-relaxed text-[var(--ink-muted)] jreveal">
              A short, scroll-revealed story of how a kid in Rajkot fell into motion,
              built a craft, and started directing instead of just animating. Placeholder copy —
              swap in your real words anytime.
            </p>
            <div className="md:col-span-4 md:col-start-9 flex items-center gap-3 justify-start md:justify-end">
              <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
                Scroll
              </span>
              <ArrowDown size={16} className="text-[var(--ink-muted)] animate-bounce" />
            </div>
          </div>
        </div>
      </section>

      {/* Chapters */}
      {list.map((c, i) => (
        <Chapter
          key={c.id || i}
          chapter={c}
          index={i}
          last={i === list.length - 1}
          total={list.length}
          ref={(el) => (sectionsRef.current[i] = el)}
        />
      ))}

      {/* Closing */}
      <section className="section">
        <div className="container-x text-center">
          <div className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-8">
            — End / for now
          </div>
          <h2 className="h-display text-[16vw] md:text-[10vw] leading-[0.86] mb-12 jreveal">
            <span className="outline-text">To be</span> continued.
          </h2>
          <p className="max-w-xl mx-auto font-grotesk text-[15px] leading-relaxed text-[var(--ink-muted)] jreveal">
            New chapters are being rendered. Want to make one with me? Let's talk.
          </p>
          <div className="mt-10 flex items-center justify-center gap-3 flex-wrap">
            <Link to="/" className="btn-magnetic" data-cursor-label="home">
              <ArrowLeft size={14} /> Back to Portfolio
            </Link>
            <Link to="/#contact" className="btn-solid" data-cursor-label="say hi">
              Start a Project →
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--line)]">
        <div className="container-x py-8 flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            © {new Date().getFullYear()} {artist.name}
          </span>
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            Rajkot, IN
          </span>
        </div>
      </footer>

      {/* Local styles for word reveal */}
      <style>{`
        .jword { display: inline-block; overflow: hidden; vertical-align: top; }
        .jword > span {
          display: inline-block;
          transform: translateY(108%);
          transition: transform 1000ms cubic-bezier(.22,1,.36,1);
        }
        .jword.jin > span { transform: translateY(0); }

        .jreveal {
          opacity: 0;
          transform: translateY(36px);
          transition: opacity 1100ms cubic-bezier(.22,1,.36,1), transform 1100ms cubic-bezier(.22,1,.36,1);
        }
        .jreveal.jin { opacity: 1; transform: translateY(0); }

        .jscale {
          opacity: 0;
          transform: scale(0.92);
          transition: opacity 1200ms cubic-bezier(.22,1,.36,1), transform 1400ms cubic-bezier(.22,1,.36,1);
        }
        .jscale.jin { opacity: 1; transform: scale(1); }

        .jline {
          transform-origin: left center;
          transform: scaleX(0);
          transition: transform 1400ms cubic-bezier(.22,1,.36,1);
        }
        .jline.jin { transform: scaleX(1); }
      `}</style>
    </div>
  );
};

const SplitWords = ({ text }) => (
  <span>
    {text.split(" ").map((w, i) => (
      <span key={i} className="jword" style={{ transitionDelay: `${i * 80}ms` }}>
        <span>{w}&nbsp;</span>
      </span>
    ))}
  </span>
);

// Each chapter: pinned year on left, big headline + body on right, with image card
const Chapter = React.forwardRef(({ chapter, index, last, total }, ref) => {
  const isEven = index % 2 === 0;
  return (
    <section
      ref={ref}
      className="relative min-h-[110vh] flex items-center py-24 md:py-36 border-t border-[var(--line)]"
    >
      <div className="container-x w-full">
        <div className="flex items-center justify-between mb-8 md:mb-14">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            {chapter.chapter}
          </span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--accent)]">
            {chapter.tag}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-start">
          {/* Year mega number */}
          <div className={`md:col-span-4 ${isEven ? "" : "md:order-2"}`}>
            <div className="sticky top-32">
              <div
                className="h-display jword text-[28vw] md:text-[14vw] leading-[0.85]"
                style={{ transitionDelay: "80ms" }}
              >
                <span style={{ color: "var(--accent)" }}>{chapter.year}</span>
              </div>
              <div className="jline mt-6 h-px bg-[var(--ink-muted)]" />
              <div className="mt-4 font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
                / {String(index + 1).padStart(2, "0")} of {String(total || 0).padStart(2, "0")}
              </div>
            </div>
          </div>

          {/* Headline + body */}
          <div className={`md:col-span-8 ${isEven ? "" : "md:order-1"}`}>
            <h2 className="h-display text-[12vw] md:text-[6vw] leading-[0.92] mb-10">
              <SplitWords text={chapter.title} />
            </h2>
            <p className="font-grotesk text-[16px] md:text-[18px] leading-relaxed text-[var(--ink-muted)] max-w-2xl jreveal">
              {chapter.body}
            </p>

            {/* Decorative meta */}
            <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 gap-6 jreveal">
              {[
                ["Year", chapter.year],
                ["Theme", chapter.tag],
                ["Status", last ? "In progress" : "Shipped"]
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
                    {k}
                  </div>
                  <div className="font-display text-2xl md:text-3xl uppercase mt-2">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

export default Journey;
