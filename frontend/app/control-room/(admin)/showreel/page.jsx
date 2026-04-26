"use client";
import { useEffect, useState } from "react";
import { Save, Eye } from "lucide-react";
import { toast } from "sonner";

export default function ShowreelPage() {
  const [form, setForm] = useState({ title: "", duration: "", poster: "", youtube_id: "" });
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/admin/showreel", { credentials: "include" }).then((r) => r.json()).then((d) => setForm({ title: d.title || "", duration: d.duration || "", poster: d.poster || "", youtube_id: d.youtube_id || "" })).catch(() => toast.error("Couldn't load")).finally(() => setLoading(false));
  }, []);
  const u = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const res = await fetch("/api/admin/showreel", { method: "PUT", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(form) });
    if (res.ok) toast.success("Showreel updated"); else toast.error("Save failed");
    setBusy(false);
  };
  if (loading) return <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>;
  return (
    <div>
      <header className="mb-10">
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Hero reel</div>
        <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Showreel</h1>
        <p className="mt-2 font-grotesk text-[14px] text-[var(--ink-muted)]">Update title, duration, poster image, and YouTube embed ID.</p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <form onSubmit={save} className="lg:col-span-7 space-y-7">
          <Field label="Title"><input className="adm-input" value={form.title} onChange={u("title")} /></Field>
          <Field label="Duration"><input className="adm-input" value={form.duration} onChange={u("duration")} placeholder="01:48" /></Field>
          <Field label="Poster image URL"><input className="adm-input" value={form.poster} onChange={u("poster")} placeholder="https://…" /></Field>
          <Field label="YouTube video ID" hint="Paste only the ID (e.g. dQw4w9WgXcQ)."><input className="adm-input" value={form.youtube_id} onChange={u("youtube_id")} placeholder="dQw4w9WgXcQ" /></Field>
          <div className="flex items-center gap-3 pt-3">
            <button type="submit" disabled={busy} className={`btn-solid ${busy ? "opacity-70 cursor-wait" : ""}`}>{busy ? "Saving…" : (<>Save <Save size={14}/></>)}</button>
            <a href="/#showreel" target="_blank" rel="noopener noreferrer" className="btn-magnetic"><Eye size={14}/> Preview</a>
          </div>
        </form>
        <div className="lg:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Live preview</div>
          <div className="rounded-md overflow-hidden border border-[var(--line)]" style={{ aspectRatio: "16 / 9" }}>
            {form.youtube_id ? <iframe title="preview" src={`https://www.youtube.com/embed/${form.youtube_id}?rel=0&modestbranding=1`} className="w-full h-full" allowFullScreen /> : form.poster ? <img src={form.poster} alt="poster" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)] bg-black">No poster yet</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
function Field({ label, children, hint }) { return (<label className="block"><span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{label}</span><div className="mt-2">{children}</div>{hint && <div className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] opacity-70">{hint}</div>}</label>); }
