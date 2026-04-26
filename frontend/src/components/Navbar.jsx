import React, { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { artist } from "../data/mock";

const LINKS = [
  { label: "Showreel", href: "#showreel" },
  { label: "Works", href: "#works" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Services", href: "#services" },
  { label: "Journey", href: "/journey", route: true },
  { label: "Contact", href: "#contact" }
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "backdrop-blur-md bg-black/45 border-b border-[var(--line)]" : "bg-transparent"
      }`}
    >
      <div className="container-x flex items-center justify-between py-5">
        <Link to="/" className="flex items-center gap-3 group" data-cursor-label="home">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--accent)] text-black font-display text-xl leading-none">Y</span>
          <div className="leading-tight">
            <div className="font-grotesk text-[13px] tracking-[0.22em] uppercase">Yash Bakarania</div>
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">Motion Artist</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 lg:gap-8">
          {LINKS.map((l) =>
            l.route ? (
              <Link
                key={l.href}
                to={l.href}
                className="font-grotesk text-[12px] tracking-[0.22em] uppercase text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
              >
                {l.label}
              </Link>
            ) : (
              <a
                key={l.href}
                href={l.href}
                className="font-grotesk text-[12px] tracking-[0.22em] uppercase text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
              >
                {l.label}
              </a>
            )
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">
            <span className="relative inline-flex w-2 h-2">
              <span className="absolute inset-0 rounded-full bg-[var(--accent)] animate-ping opacity-75"></span>
              <span className="relative inline-flex rounded-full w-2 h-2 bg-[var(--accent)]"></span>
            </span>
            Available {new Date().getFullYear()}
          </span>
          <a href="#contact" className="btn-magnetic" data-cursor-label="let's talk">
            Let's Talk <ArrowUpRight size={16} />
          </a>
        </div>

        <button
          aria-label="Toggle menu"
          className="md:hidden p-2 text-[var(--ink)]"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[var(--line)] bg-black">
          <div className="container-x py-6 flex flex-col gap-5">
            {LINKS.map((l) =>
              l.route ? (
                <Link
                  key={l.href}
                  to={l.href}
                  onClick={() => setOpen(false)}
                  className="font-grotesk text-sm tracking-[0.22em] uppercase"
                >
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="font-grotesk text-sm tracking-[0.22em] uppercase"
                >
                  {l.label}
                </a>
              )
            )}
            <a href="#contact" onClick={() => setOpen(false)} className="btn-solid w-fit">
              Let's Talk <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
