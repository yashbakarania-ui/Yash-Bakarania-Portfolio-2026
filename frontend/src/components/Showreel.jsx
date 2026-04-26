import React, { useState } from "react";
import { Play, Volume2 } from "lucide-react";
import { useShowreel } from "../lib/useContent";

const Showreel = () => {
  const { data: showreel } = useShowreel();
  const [playing, setPlaying] = useState(false);
  const ytId = showreel?.youtube_id;
  const showVideo = playing && !!ytId;

  return (
    <section id="showreel" className="section">
      <div className="container-x">
        <div className="flex items-end justify-between mb-12">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
              — 01 / Showreel
            </span>
          </div>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            {showreel?.duration || "—"}
          </span>
        </div>

        <h2 className="h-display text-[12vw] md:text-[8vw] mb-12 reveal">
          {showreel?.title || "Showreel"}
        </h2>

        <div
          className="relative group rounded-md overflow-hidden border border-[var(--line)]"
          style={{ aspectRatio: "16 / 9" }}
        >
          {showVideo ? (
            <iframe
              title="Showreel"
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <>
              <img
                src={showreel?.poster}
                alt="Showreel poster"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1400ms] group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/30" />

              <button
                onClick={() => setPlaying(true)}
                className="absolute inset-0 flex items-center justify-center"
                data-cursor-label={ytId ? "play reel" : "reel coming soon"}
                aria-label="Play showreel"
                disabled={!ytId}
              >
                <span className="relative inline-flex items-center justify-center w-28 h-28 md:w-36 md:h-36 rounded-full bg-[var(--accent)] text-black">
                  <span className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-60 animate-ping" />
                  <Play size={36} fill="currentColor" className="ml-1" />
                </span>
              </button>

              <div className="absolute left-0 right-0 bottom-0 p-5 md:p-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/80">
                    Reel · 4K · Stereo
                  </span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <Volume2 size={14} />
                  <span className="font-mono text-[10px] tracking-[0.3em] uppercase">Sound on</span>
                </div>
              </div>

              <span className="absolute top-4 left-4 w-3 h-3 border-l border-t border-white/40" />
              <span className="absolute top-4 right-4 w-3 h-3 border-r border-t border-white/40" />
              <span className="absolute bottom-4 left-4 w-3 h-3 border-l border-b border-white/40" />
              <span className="absolute bottom-4 right-4 w-3 h-3 border-r border-b border-white/40" />
            </>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
          <p className="font-grotesk text-[var(--ink-muted)] max-w-xl">
            A 90-second cut of selected work from the last 18 months — brand films, title design, and AI-driven shorts.
          </p>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            {ytId ? "// YouTube · live" : "// Reel embed coming soon"}
          </span>
        </div>
      </div>
    </section>
  );
};

export default Showreel;
