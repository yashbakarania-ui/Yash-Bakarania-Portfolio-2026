import React, { useState } from "react";
import { ArrowUpRight, Send, Check } from "lucide-react";
import { artist } from "../data/mock";
import { toast } from "sonner";

const BUDGETS = ["< $5k", "$5k–$15k", "$15k–$40k", "$40k+"];
const SERVICES = ["3D Animation", "Motion Graphics", "AI Storytelling", "Editing", "Other"];

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    service: SERVICES[0],
    budget: BUDGETS[1],
    message: ""
  });
  const [sent, setSent] = useState(false);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in your name, email, and a short message.");
      return;
    }
    // Save to localStorage so the form feels alive (frontend-only mock)
    const all = JSON.parse(localStorage.getItem("yash_inquiries") || "[]");
    all.push({ ...form, at: new Date().toISOString() });
    localStorage.setItem("yash_inquiries", JSON.stringify(all));
    setSent(true);
    toast.success("Brief received. I'll be in touch within 48 hours.");
    setTimeout(() => {
      setSent(false);
      setForm({ name: "", email: "", company: "", service: SERVICES[0], budget: BUDGETS[1], message: "" });
    }, 2400);
  };

  return (
    <section id="contact" className="section">
      <div className="container-x">
        <div className="flex items-end justify-between mb-12">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            — 07 / Contact
          </span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            Currently booking Q4 2025
          </span>
        </div>

        <h2 className="h-display text-[16vw] md:text-[12vw] leading-[0.86]">
          <div className="reveal">Let's make</div>
          <div className="reveal" style={{ transitionDelay: "100ms" }}>
            it <span style={{ color: "var(--accent)" }}>move.</span>
          </div>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mt-16">
          {/* Left: meta */}
          <div className="md:col-span-4 space-y-10">
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">
                Direct
              </div>
              <a
                href={`mailto:${artist.email}`}
                className="font-display text-3xl md:text-4xl uppercase leading-tight hover:text-[var(--accent)] transition-colors"
              >
                {artist.email}
              </a>
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">
                Studio
              </div>
              <div className="font-grotesk text-[15px] text-[var(--ink)]">{artist.location}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">
                Elsewhere
              </div>
              <ul className="space-y-2">
                {artist.socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.url}
                      className="group flex items-center justify-between gap-4 py-2 border-b border-[var(--line)] hover:border-[var(--ink)] transition-colors"
                    >
                      <span className="font-grotesk text-[14px]">{s.label}</span>
                      <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[var(--ink-muted)] group-hover:text-[var(--ink)] transition-colors flex items-center gap-2">
                        {s.handle} <ArrowUpRight size={12} />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: form */}
          <form onSubmit={submit} className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
            <Field label="Your name" required>
              <input
                value={form.name}
                onChange={update("name")}
                placeholder="Jane Director"
                className="input"
                data-cursor="text"
              />
            </Field>
            <Field label="Email" required>
              <input
                type="email"
                value={form.email}
                onChange={update("email")}
                placeholder="jane@studio.com"
                className="input"
                data-cursor="text"
              />
            </Field>
            <Field label="Company / Studio">
              <input
                value={form.company}
                onChange={update("company")}
                placeholder="Aurora Labs"
                className="input"
                data-cursor="text"
              />
            </Field>
            <Field label="Service">
              <div className="flex flex-wrap gap-2">
                {SERVICES.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setForm((f) => ({ ...f, service: s }))}
                    className={`px-3 py-2 rounded-full border font-mono text-[10px] tracking-[0.22em] uppercase transition-all ${
                      form.service === s
                        ? "bg-[var(--ink)] text-black border-[var(--ink)]"
                        : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Budget" full>
              <div className="flex flex-wrap gap-2">
                {BUDGETS.map((b) => (
                  <button
                    type="button"
                    key={b}
                    onClick={() => setForm((f) => ({ ...f, budget: b }))}
                    className={`px-4 py-2 rounded-full border font-mono text-[11px] tracking-[0.22em] uppercase transition-all ${
                      form.budget === b
                        ? "bg-[var(--accent)] text-black border-[var(--accent)]"
                        : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Project brief" full required>
              <textarea
                value={form.message}
                onChange={update("message")}
                rows={5}
                placeholder="Tell me about the idea, timeline, deliverables…"
                className="input resize-none"
                data-cursor="text"
              />
            </Field>

            <div className="md:col-span-2 flex items-center justify-between gap-6 pt-2">
              <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] max-w-md">
                By sending you agree this brief is for project scoping only — nothing more.
              </p>
              <button type="submit" className={`btn-solid ${sent ? "!bg-[var(--accent)] !border-[var(--accent)]" : ""}`} data-cursor-label="send">
                {sent ? (<><Check size={14} /> Sent</>) : (<>Send Brief <Send size={14} /></>)}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .input {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid var(--line);
          color: var(--ink);
          font-family: 'Space Grotesk', sans-serif;
          font-size: 16px;
          padding: 14px 0;
          outline: none;
          transition: border-color 280ms ease;
        }
        .input::placeholder { color: rgba(168,162,158,0.6); }
        .input:focus { border-color: var(--accent); }
      `}</style>
    </section>
  );
};

const Field = ({ label, children, required, full }) => (
  <label className={`block ${full ? "md:col-span-2" : ""}`}>
    <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">
      {label} {required && <span className="text-[var(--accent)]">*</span>}
    </span>
    <div className="mt-2">{children}</div>
  </label>
);

export default Contact;
