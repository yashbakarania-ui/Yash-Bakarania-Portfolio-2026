"use client";
import { useState, useEffect } from "react";
import { ArrowUpRight, Send, Check, Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";
import { ARTIST } from "@/lib/seed";

const BUDGETS = ["< $5k", "$5k–$15k", "$15k–$40k", "$40k+"];
const SERVICES = ["3D Animation", "Motion Graphics", "AI Storytelling", "Editing", "Other"];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", company: "", service: SERVICES[0], budget: BUDGETS[1], message: "" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [socials, setSocials] = useState(ARTIST.socials);
  const u = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    fetch("/api/content/socials").then((r) => r.json()).then((d) => { if (Array.isArray(d) && d.length) setSocials(d); }).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return toast.error("Please fill in your name, email, and a short message.");
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 422) toast.error(Array.isArray(err.detail) ? err.detail[0]?.msg : err.detail || "Validation failed");
        else if (res.status === 429) toast.error(typeof err.detail === "string" ? err.detail : "Too many submissions");
        else toast.error(`Couldn't send. Please email me at ${ARTIST.email}`);
        return;
      }
      setSent(true);
      toast.success("Brief received. I'll be in touch within 48 hours.");
      setTimeout(() => { setSent(false); setForm({ name: "", email: "", company: "", service: SERVICES[0], budget: BUDGETS[1], message: "" }); }, 2400);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container-x">
        <div className="flex items-end justify-between mb-10 sm:mb-14 gap-4 flex-wrap">
          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">— 07 / Contact</span>
          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">Currently booking Q4 2025</span>
        </div>
        <h2 className="h-display text-[18vw] sm:text-[14vw] md:text-[11vw] leading-[0.86]">
          <div className="reveal">Let&apos;s make</div>
          <div className="reveal" style={{ transitionDelay: "100ms" }}>it <span style={{ color: "var(--accent)" }}>move.</span></div>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mt-14 lg:mt-20">
          <div className="lg:col-span-4 space-y-10 lg:space-y-12">
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4 flex items-center gap-2"><Mail size={12} /> Email</div>
              <a href={`mailto:${ARTIST.email}`} className="block font-display text-[24px] sm:text-[28px] md:text-[24px] xl:text-[28px] uppercase leading-[1.05] hover:text-[var(--accent)] transition-colors break-all">{ARTIST.email}</a>
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4 flex items-center gap-2"><Phone size={12} /> Phone</div>
              <a href={`tel:${ARTIST.phone.replace(/\s/g,"")}`} className="block font-display text-[28px] sm:text-[32px] md:text-[28px] xl:text-[34px] uppercase leading-[1.05] hover:text-[var(--accent)] transition-colors">{ARTIST.phone}</a>
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4 flex items-center gap-2"><MapPin size={12} /> Studio</div>
              <div className="font-grotesk text-[15px] leading-relaxed">{ARTIST.location}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-5">Elsewhere</div>
              <ul className="space-y-1">
                {socials.map((s) => {
                  const soon = s.status === "soon";
                  return (
                    <li key={s.label}>
                      {soon ? (
                        <div className="group flex items-center justify-between gap-4 py-3 border-b border-[var(--line)] opacity-70 cursor-not-allowed">
                          <span className="font-grotesk text-[14px]">{s.label}</span>
                          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[var(--accent)]"><span className="hidden sm:inline">{s.handle}</span></span>
                        </div>
                      ) : (
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-4 py-3 border-b border-[var(--line)] hover:border-[var(--ink)] transition-colors">
                          <span className="font-grotesk text-[14px]">{s.label}</span>
                          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[var(--ink-muted)] group-hover:text-[var(--ink)] transition-colors flex items-center gap-2"><span className="hidden sm:inline">{s.handle}</span><ArrowUpRight size={12} /></span>
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <form onSubmit={submit} className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-9" data-testid="contact-form">
            <Field label="Your name" required><input className="adm-input" value={form.name} onChange={u("name")} placeholder="Jane Director" data-cursor="text" data-testid="contact-name-input" /></Field>
            <Field label="Email" required><input type="email" className="adm-input" value={form.email} onChange={u("email")} placeholder="jane@studio.com" data-cursor="text" data-testid="contact-email-input" /></Field>
            <Field label="Company / Studio"><input className="adm-input" value={form.company} onChange={u("company")} placeholder="Aurora Labs" data-cursor="text" data-testid="contact-company-input" /></Field>
            <Field label="Service">
              <div className="flex flex-wrap gap-2 pt-2" data-testid="contact-service-group">
                {SERVICES.map((s) => (<button type="button" key={s} onClick={() => setForm((f) => ({ ...f, service: s }))} className={`px-3 py-2 rounded-full border font-mono text-[10px] tracking-[0.22em] uppercase transition-all ${form.service === s ? "bg-[var(--ink)] text-black border-[var(--ink)]" : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"}`} data-testid={`contact-service-${s.toLowerCase().replace(/\s+/g, "-")}-btn`}>{s}</button>))}
              </div>
            </Field>
            <Field label="Budget" full>
              <div className="flex flex-wrap gap-2 pt-2" data-testid="contact-budget-group">
                {BUDGETS.map((b) => (<button type="button" key={b} onClick={() => setForm((f) => ({ ...f, budget: b }))} className={`px-4 py-2 rounded-full border font-mono text-[11px] tracking-[0.22em] uppercase transition-all ${form.budget === b ? "bg-[var(--accent)] text-black border-[var(--accent)]" : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"}`} data-testid={`contact-budget-${b.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-btn`}>{b}</button>))}
              </div>
            </Field>
            <Field label="Project brief" full required><textarea className="adm-textarea" rows={5} value={form.message} onChange={u("message")} placeholder="Tell me about the idea, timeline, deliverables…" data-cursor="text" data-testid="contact-message-input" /></Field>
            <div className="sm:col-span-2 flex items-center justify-between gap-6 flex-wrap pt-4">
              <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] max-w-md leading-relaxed">By sending you agree this brief is for project scoping only — nothing more.</p>
              <button type="submit" disabled={submitting} className={`btn-solid ${sent ? "!bg-[var(--accent)] !border-[var(--accent)]" : ""} ${submitting ? "opacity-70 cursor-wait" : ""}`} data-cursor-label="send" data-testid="contact-submit-btn">
                {sent ? (<><Check size={14} /> Sent</>) : submitting ? <>Sending…</> : (<>Send Brief <Send size={14} /></>)}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({ label, children, required, full }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">{label} {required && <span className="text-[var(--accent)]">*</span>}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}
