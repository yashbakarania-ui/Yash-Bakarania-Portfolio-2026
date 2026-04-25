import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { artist, marqueeWords } from "../data/mock";

const Footer = () => {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => {
      const d = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
      setTime(d + " IST");
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  const items = [...marqueeWords, ...marqueeWords];

  return (
    <footer className="relative overflow-hidden">
      {/* Big marquee word */}
      <div className="py-10 border-y border-[var(--line)] overflow-hidden">
        <div className="marquee-track reverse slow">
          {items.map((w, i) => (
            <div key={i} className="flex items-center">
              <span className="font-display text-[14vw] md:text-[8vw] uppercase tracking-tight whitespace-nowrap px-8 outline-text">
                {w}
              </span>
              <span className="dot-sep" />
            </div>
          ))}
        </div>
      </div>

      <div className="container-x py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-6">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--accent)] text-black font-display text-xl leading-none">Y</span>
              <span className="font-grotesk text-sm tracking-[0.22em] uppercase">{artist.name}</span>
            </div>
            <h3 className="font-display text-4xl md:text-5xl uppercase leading-tight">
              From still ideas <br />
              <span className="outline-text">to moving stories.</span>
            </h3>
            <p className="mt-6 font-grotesk text-[14px] text-[var(--ink-muted)] max-w-md">
              Studio of one. Available for select brand films, title design and AI-driven shorts.
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4">
              Navigate
            </div>
            <ul className="space-y-2 font-grotesk text-[14px]">
              {[
                ["Showreel", "#showreel"],
                ["Works", "#works"],
                ["About", "#about"],
                ["Skills", "#skills"],
                ["Services", "#services"],
                ["Contact", "#contact"]
              ].map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="hover:text-[var(--accent)] transition-colors">{label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4">
              Elsewhere
            </div>
            <ul className="space-y-2 font-grotesk text-[14px]">
              {artist.socials.map((s) => (
                <li key={s.label} className="flex items-center justify-between">
                  <a href={s.url} className="hover:text-[var(--accent)] transition-colors">{s.label}</a>
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">{s.handle}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-6 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
              © {new Date().getFullYear()} {artist.name}
            </span>
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
              {time}
            </span>
          </div>
          <a
            href="#top"
            className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] uppercase hover:text-[var(--accent)] transition-colors"
            data-cursor-label="back to top"
          >
            Back to top <ArrowUp size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
