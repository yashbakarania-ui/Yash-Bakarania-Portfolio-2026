"use client";
import { useEffect, useState } from "react";
import { Save, Eye } from "lucide-react";
import { toast } from "sonner";

const empty = { title: "", description: "", keywords: "", og_image: "", og_url: "", twitter_handle: "", theme_color: "#FF5F1F", favicon_url: "" };

export default function SEOPage() {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch("/api/admin/seo", { credentials: "include" }).then((r) => r.json()).then((d) => setForm({ ...empty, ...(d || {}) })).catch(() => toast.error("Couldn't load")).finally(() => setLoading(false)); }, []);
  const u = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const res = await fetch("/api/admin/seo", { method: "PUT", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(form) });
    if (res.ok) toast.success("SEO updated"); else toast.error("Save failed");
    setBusy(false);
  };
  if (loading) return <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>;
  return (
    <div>
      <header className="mb-10">
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Discoverability</div>
        <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">SEO Settings</h1>
        <p className="mt-2 font-grotesk text-[14px] text-[var(--ink-muted)]">Meta title, description, OpenGraph & Twitter card.</p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <form onSubmit={save} className="lg:col-span-7 space-y-7">
          <Field label="Page title" hint="Keep under 60 chars."><input className="adm-input" value={form.title} onChange={u("title")} maxLength={80} /></Field>
          <Field label="Meta description" hint="~155 chars."><textarea className="adm-textarea" rows={3} value={form.description} onChange={u("description")} maxLength={300} /></Field>
          <Field label="Keywords"><input className="adm-input" value={form.keywords} onChange={u("keywords")} /></Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="OG image URL"><input className="adm-input" value={form.og_image} onChange={u("og_image")} placeholder="https://…" /></Field>
            <Field label="Canonical URL"><input className="adm-input" value={form.og_url} onChange={u("og_url")} placeholder="https://yashbakarania.com" /></Field>
            <Field label="Twitter handle"><input className="adm-input" value={form.twitter_handle} onChange={u("twitter_handle")} placeholder="@yash_bakaraniya" /></Field>
            <Field label="Theme color"><input className="adm-input" value={form.theme_color} onChange={u("theme_color")} /></Field>
            <Field label="Favicon URL"><input className="adm-input" value={form.favicon_url} onChange={u("favicon_url")} /></Field>
          </div>
          <div className="flex items-center gap-3 pt-3">
            <button type="submit" disabled={busy} className={`btn-solid ${busy ? "opacity-70 cursor-wait" : ""}`}>{busy ? "Saving…" : (<>Save <Save size={14}/></>)}</button>
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn-magnetic"><Eye size={14}/> Preview site</a>
          </div>
        </form>
        <div className="lg:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Search preview</div>
          <div className="border border-[var(--line)] rounded-md p-5">
            <div className="font-grotesk text-[12px] text-[var(--ink-muted)] truncate">{form.og_url || "yashbakarania.com"}</div>
            <div className="font-grotesk text-[18px] text-[var(--accent)] mt-1 truncate">{form.title}</div>
            <div className="font-grotesk text-[13px] text-[var(--ink-muted)] mt-1 line-clamp-3">{form.description}</div>
          </div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mt-6 mb-3">OG card</div>
          <div className="border border-[var(--line)] rounded-md overflow-hidden">
            {form.og_image ? <img src={form.og_image} alt="og" className="w-full aspect-[1200/630] object-cover" /> : <div className="aspect-[1200/630] flex items-center justify-center bg-black font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">No OG image yet</div>}
            <div className="p-4"><div className="font-grotesk text-[12px] text-[var(--ink-muted)]">{(form.og_url || "yashbakarania.com").replace(/^https?:\/\//,"")}</div><div className="font-grotesk text-[15px] truncate">{form.title}</div><div className="font-grotesk text-[13px] text-[var(--ink-muted)] line-clamp-2">{form.description}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}
function Field({ label, children, hint }) { return (<label className="block"><span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{label}</span><div className="mt-2">{children}</div>{hint && <div className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] opacity-70">{hint}</div>}</label>); }
