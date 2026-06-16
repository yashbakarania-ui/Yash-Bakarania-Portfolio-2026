"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, Mail, Phone } from "lucide-react";
import { ARTIST, MARQUEE_WORDS, SEED_SOCIALS } from "@/lib/seed";

export default function Footer() {
  const [time, setTime] = useState("");
  const [socials, setSocials] = useState(ARTIST.socials);
  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }) + " IST");
    update(); const id = setInterval(update, 30000); return () => clearInterval(id);
  }, []);
  useEffect(() => {
    fetch("/api/content/socials").then((r) => r.json()).then((d) => { if (Array.isArray(d) && d.length) setSocials(d); }).catch(() => {});
  }, []);
  const items = [...MARQUEE_WORDS, ...MARQUEE_WORDS];
  return (
    <footer className="relative overflow-hidden">
      <div className="py-8 sm:py-12 border-y border-[var(--line)] overflow-hidden">
        <div className="marquee-track reverse slow">
          {items.map((w, i) => (
            <div key={`${w}-${i}`} className="flex items-center"><span className="font-display text-[14vw] md:text-[8vw] uppercase tracking-tight whitespace-nowrap px-6 sm:px-10 outline-text">{w}</span><span className="dot-sep" /></div>
          ))}
        </div>
      </div>
      <div className="container-x pt-16 sm:pt-20 lg:pt-24 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-10 lg:gap-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-7">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--accent)] text-black font-display text-xl leading-none">Y</span>
              <div>
                <div className="font-grotesk text-[13px] tracking-[0.22em] uppercase">{ARTIST.name}</div>
                <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mt-1">Motion Artist</div>
              </div>
            </div>
            <h3 className="font-display text-[40px] sm:text-[48px] md:text-[44px] lg:text-[52px] uppercase leading-[0.95]">From still ideas <br /><span className="outline-text">to moving stories.</span></h3>
            <p className="mt-7 font-grotesk text-[14px] leading-relaxed text-[var(--ink-muted)] max-w-md">Studio of one. Available for select brand films, title design and AI-driven shorts.</p>
            <div className="mt-10 space-y-4">
              <a href={`mailto:${ARTIST.email}`} className="flex items-center gap-3 group hover:text-[var(--accent)] transition-colors">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--line)] group-hover:border-[var(--accent)] transition-colors"><Mail size={14} /></span>
                <span className="font-grotesk text-[14px] break-all">{ARTIST.email}</span>
              </a>
              <a href={`tel:${ARTIST.phone.replace(/\s/g,"")}`} className="flex items-center gap-3 group hover:text-[var(--accent)] transition-colors">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--line)] group-hover:border-[var(--accent)] transition-colors"><Phone size={14} /></span>
                <span className="font-grotesk text-[14px]">{ARTIST.phone}</span>
              </a>
            </div>
          </div>
          <div className="md:col-span-3">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-5">Navigate</div>
            <ul className="space-y-3 font-grotesk text-[14px]">
              {[["Showreel","/#showreel"],["Works","/#works"],["About","/#about"],["Experience","/#experience"],["Skills","/#skills"],["Services","/#services"],["Journey","/journey"],["Contact","/#contact"]].map(([label, href]) => (
                <li key={href}><Link href={href} className="inline-flex items-center gap-2 hover:text-[var(--accent)] transition-colors group"><span className="w-3 h-px bg-[var(--line)] group-hover:bg-[var(--accent)] transition-colors" />{label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-5">Elsewhere</div>
            <ul className="space-y-3 font-grotesk text-[14px]">
              {socials.map((s) => {
                const soon = s.status === "soon";
                return (
                  <li key={s.label} className="flex items-center justify-between gap-4 py-2 border-b border-[var(--line)]">
                    {soon ? (
                      <div className="opacity-70 cursor-not-allowed">{s.label}</div>
                    ) : (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent)] transition-colors">{s.label}</a>
                    )}
                    <span className={`font-mono text-[10px] tracking-[0.22em] uppercase truncate ${soon ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"}`}>{s.handle}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="mt-16 sm:mt-20 pt-7 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5 sm:gap-7 flex-wrap">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">© {new Date().getFullYear()} {ARTIST.name}</span>
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{time}</span>
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] hidden sm:inline">All rights reserved</span>
          </div>
          <Link href="/#top" className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] uppercase hover:text-[var(--accent)] transition-colors" data-cursor-label="back to top">Back to top <ArrowUp size={14} /></Link>
        </div>
      </div>
    </footer>
  );
}

