import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Pencil, Eye, X } from "lucide-react";
import { adminApi } from "../../lib/api";
import { toast } from "sonner";
import { FieldStyles } from "./AdminShowreel";

const SPANS = ["small", "large"];
const empty = {
  index: "", title: "", client: "", year: "", category: "",
  span: "small", poster: "", video_url: "", desc: "", order: 0
};

const AdminWorks = () => {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null); // null | {} (new) | item (edit)
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.get("/content/works")
      .then((r) => setList(r.data || []))
      .catch(() => toast.error("Couldn't load works"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const startNew = () =>
    setEditing({ ...empty, order: (list[list.length - 1]?.order || list.length) + 1, index: pad(list.length + 1) });

  const save = async (e) => {
    e.preventDefault();
    if (!editing.title) {
      toast.error("Title is required");
      return;
    }
    setBusy(true);
    const body = { ...editing, order: Number(editing.order) || 0 };
    try {
      if (editing.id) {
        const { id, created_at, updated_at, ...rest } = body;
        await adminApi.put(`/admin/works/${id}`, rest);
        toast.success("Work updated");
      } else {
        await adminApi.post("/admin/works", body);
        toast.success("Work created");
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.detail?.[0]?.msg || "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await adminApi.delete(`/admin/works/${id}`);
      toast.success("Deleted");
      setList((l) => l.filter((w) => w.id !== id));
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <header className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Films & projects</div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Selected Works</h1>
          <p className="mt-2 font-grotesk text-[14px] text-[var(--ink-muted)]">
            {list.length} live · sorted by order
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a href="/#works" target="_blank" rel="noopener noreferrer" className="btn-magnetic"><Eye size={14}/> Preview</a>
          <button onClick={startNew} className="btn-solid"><Plus size={14}/> New Work</button>
        </div>
      </header>

      {loading ? (
        <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((w) => (
            <div key={w.id} className="border border-[var(--line)] rounded-md overflow-hidden flex flex-col group">
              <div className="aspect-[4/3] relative bg-black">
                {w.poster ? (
                  <img src={w.poster} alt={w.title} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase text-[var(--ink-muted)]">No poster</div>
                )}
                <span className="absolute top-3 left-3 px-2 py-1 rounded-full bg-black/70 font-mono text-[9px] tracking-[0.28em] uppercase">
                  {w.span} · #{w.order}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="font-display text-2xl uppercase leading-[1]">{w.title}</div>
                <div className="mt-1 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">
                  {w.client || "—"} · {w.year || "—"}
                </div>
                <div className="mt-1 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">
                  {w.category}
                </div>
                <div className="mt-auto pt-4 flex items-center gap-2">
                  <button onClick={() => setEditing(w)} className="flex-1 inline-flex justify-center items-center gap-2 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] font-mono text-[10px] tracking-[0.28em] uppercase transition-colors">
                    <Pencil size={12}/> Edit
                  </button>
                  <button onClick={() => remove(w.id)} className="inline-flex justify-center items-center gap-2 px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors">
                    <Trash2 size={12}/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center md:justify-center p-0 md:p-8 overflow-y-auto">
          <form onSubmit={save} className="relative w-full max-w-3xl bg-[var(--bg-elevated)] border border-[var(--line)] rounded-t-md md:rounded-md p-7 md:p-10 my-0 md:my-10">
            <button type="button" onClick={() => setEditing(null)} className="absolute top-5 right-5 p-2 hover:text-[var(--accent)]" aria-label="Close">
              <X size={18}/>
            </button>
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-2">{editing.id ? "Edit work" : "New work"}</div>
            <h2 className="font-display text-3xl md:text-4xl uppercase mb-7">{editing.title || "Untitled"}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Field label="Title" required>
                <input className="adm-input" value={editing.title} onChange={u(setEditing,"title")} placeholder="Echoes of Form" />
              </Field>
              <Field label="Index" hint="e.g. 01, 02">
                <input className="adm-input" value={editing.index} onChange={u(setEditing,"index")} placeholder="01"/>
              </Field>
              <Field label="Client">
                <input className="adm-input" value={editing.client} onChange={u(setEditing,"client")} placeholder="Aurora Labs"/>
              </Field>
              <Field label="Year">
                <input className="adm-input" value={editing.year} onChange={u(setEditing,"year")} placeholder="2025"/>
              </Field>
              <Field label="Category">
                <input className="adm-input" value={editing.category} onChange={u(setEditing,"category")} placeholder="3D / Brand Film"/>
              </Field>
              <Field label="Order">
                <input className="adm-input" type="number" value={editing.order} onChange={u(setEditing,"order")}/>
              </Field>
              <Field label="Card span">
                <div className="flex gap-2 pt-2">
                  {SPANS.map((s) => (
                    <button type="button" key={s} onClick={() => setEditing((p) => ({...p, span: s}))} className={`px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.22em] uppercase transition-all ${editing.span === s ? "bg-[var(--ink)] text-black border-[var(--ink)]" : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"}`}>{s}</button>
                  ))}
                </div>
              </Field>
              <Field label="Video URL (YouTube/Vimeo)" full>
                <input className="adm-input" value={editing.video_url} onChange={u(setEditing,"video_url")} placeholder="https://www.youtube.com/watch?v=…"/>
              </Field>
              <Field label="Poster image URL" full>
                <input className="adm-input" value={editing.poster} onChange={u(setEditing,"poster")} placeholder="https://….jpg"/>
              </Field>
              <Field label="Description" full>
                <textarea className="adm-textarea" rows={3} value={editing.desc} onChange={u(setEditing,"desc")} placeholder="One-liner about this project"/>
              </Field>
            </div>

            {editing.poster && (
              <div className="mt-7">
                <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-2">Poster preview</div>
                <img src={editing.poster} alt="poster" className="max-h-60 rounded-md border border-[var(--line)]"/>
              </div>
            )}

            <div className="mt-9 flex items-center justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="btn-magnetic">Cancel</button>
              <button type="submit" disabled={busy} className={`btn-solid ${busy ? "opacity-70 cursor-wait" : ""}`}>
                {busy ? "Saving…" : (<>Save <Save size={14}/></>)}
              </button>
            </div>
          </form>
        </div>
      )}

      <FieldStyles />
    </div>
  );
};

const Field = ({ label, children, hint, required, full }) => (
  <label className={`block ${full ? "sm:col-span-2" : ""}`}>
    <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">
      {label} {required && <span className="text-[var(--accent)]">*</span>}
    </span>
    <div className="mt-2">{children}</div>
    {hint && <div className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] opacity-70">{hint}</div>}
  </label>
);

const u = (setter, key) => (e) => setter((p) => ({ ...p, [key]: e.target.value }));
const pad = (n) => String(n).padStart(2, "0");

export default AdminWorks;
