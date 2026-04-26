import React, { useState } from "react";
import axios from "axios";
import { ArrowUpRight, Send, Check, Mail, Phone, MapPin } from "lucide-react";
import { artist } from "../data/mock";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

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
  const [submitting, setSubmitting] = useState(false);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in your name, email, and a short message.");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/inquiries`, form, {
        headers: { "Content-Type": "application/json" },
        timeout: 15000
      });
      setSent(true);
      toast.success("Brief received. I'll be in touch within 48 hours.");
      setTimeout(() => {
        setSent(false);
        setForm({
          name: "",
          email: "",
          company: "",
          service: SERVICES[0],
          budget: BUDGETS[1],
          message: ""
        });
      }, 2400);
    } catch (err) {
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail;
      if (status === 422) {
        const first = Array.isArray(detail) ? detail[0]?.msg : detail;
        toast.error(first || "Please check the form and try again.");
      } else if (status === 429) {
        toast.error(
          typeof detail === "string"
            ? detail
            : "Too many submissions — give it a moment."
        );
      } else {
        toast.error("Couldn't send the brief. Please email me directly at " + artist.email);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container-x">
        <div className="flex items-end justify-between mb-10 sm:mb-14 gap-4 flex-wrap">
          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            — 07 / Contact
          </span>
          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
            Currently booking Q4 2025
          </span>
        </div>

        <h2 className="h-display text-[18vw] sm:text-[14vw] md:text-[11vw] leading-[0.86]">
          <div className="reveal">Let's make</div>
          <div className="reveal" style={{ transitionDelay: "100ms" }}>
            it <span style={{ color: "var(--accent)" }}>move.</span>
          </div>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mt-14 lg:mt-20">
          {/* Left: contact info */}
          <div className="lg:col-span-4 space-y-10 lg:space-y-12">
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4 flex items-center gap-2">
                <Mail size={12} /> Email
              </div>
              <a
                href={`mailto:${artist.email}`}
                className="block font-display text-[24px] sm:text-[28px] md:text-[24px] xl:text-[28px] uppercase leading-[1.05] hover:text-[var(--accent)] transition-colors break-all"
              >
                {artist.email}
              </a>
            </div>

            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4 flex items-center gap-2">
                <Phone size={12} /> Phone
              </div>
              <a
                href={`tel:${artist.phone.replace(/\s/g, "")}`}
                className="block font-display text-[28px] sm:text-[32px] md:text-[28px] xl:text-[34px] uppercase leading-[1.05] hover:text-[var(--accent)] transition-colors"
              >
                {artist.phone}
              </a>
            </div>

            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4 flex items-center gap-2">
                <MapPin size={12} /> Studio
              </div>
              <div className="font-grotesk text-[15px] leading-relaxed text-[var(--ink)]">
                {artist.location}
              </div>
            </div>

            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-5">
                Elsewhere
              </div>
              <ul className="space-y-1">
                {artist.socials.map((s) => {
                  const soon = s.status === "soon";
                  const Tag = soon ? "div" : "a";
                  const props = soon
                    ? {}
                    : { href: s.url, target: "_blank", rel: "noopener noreferrer" };
                  return (
                    <li key={s.label}>
                      <Tag
                        {...props}
                        className={`group flex items-center justify-between gap-4 py-3 border-b border-[var(--line)] transition-colors ${
                          soon ? "opacity-70 cursor-not-allowed" : "hover:border-[var(--ink)]"
                        }`}
                      >
                        <span className="font-grotesk text-[14px]">{s.label}</span>
                        <span
                          className={`font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase flex items-center gap-2 transition-colors ${
                            soon
                              ? "text-[var(--accent)]"
                              : "text-[var(--ink-muted)] group-hover:text-[var(--ink)]"
                          }`}
                        >
                          <span className="hidden sm:inline">{s.handle}</span>
                          {!soon && <ArrowUpRight size={12} />}
                        </span>
                      </Tag>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right: form */}
          <form
            onSubmit={submit}
            className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-9"
          >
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
              <div className="flex flex-wrap gap-2 pt-2">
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
              <div className="flex flex-wrap gap-2 pt-2">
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

            <div className="sm:col-span-2 flex items-center justify-between gap-6 flex-wrap pt-4">
              <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] max-w-md leading-relaxed">
                By sending you agree this brief is for project scoping only — nothing more.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className={`btn-solid ${sent ? "!bg-[var(--accent)] !border-[var(--accent)]" : ""} ${submitting ? "opacity-70 cursor-wait" : ""}`}
                data-cursor-label="send"
              >
                {sent ? (
                  <>
                    <Check size={14} /> Sent
                  </>
                ) : submitting ? (
                  <>Sending…</>
                ) : (
                  <>
                    Send Brief <Send size={14} />
                  </>
                )}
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
  <label className={`block ${full ? "sm:col-span-2" : ""}`}>
    <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">
      {label} {required && <span className="text-[var(--accent)]">*</span>}
    </span>
    <div className="mt-2">{children}</div>
  </label>
);

export default Contact;
