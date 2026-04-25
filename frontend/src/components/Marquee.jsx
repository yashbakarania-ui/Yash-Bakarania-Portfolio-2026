import React from "react";
import { marqueeWords } from "../data/mock";

const Marquee = () => {
  const items = [...marqueeWords, ...marqueeWords, ...marqueeWords];
  return (
    <section className="relative py-10 border-y border-[var(--line)] bg-black overflow-hidden">
      <div className="marquee-track">
        {items.map((w, i) => (
          <div key={i} className="flex items-center">
            <span className="font-display text-[6vw] md:text-[4.4vw] uppercase tracking-tight whitespace-nowrap px-8">
              {w}
            </span>
            <span className="dot-sep" />
          </div>
        ))}
      </div>
    </section>
  );
};

export default Marquee;
