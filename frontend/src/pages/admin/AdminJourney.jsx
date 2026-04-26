import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Pencil, X, Eye } from "lucide-react";
import { adminApi } from "../../lib/api";
import { toast } from "sonner";
import { FieldStyles } from "./AdminShowreel";

const empty = { year: "", chapter: "", title: "", body: "", tag: "", order: 0 };

const AdminJourney = () => {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.get("/content/journey")
      .then((r) => setList(r.data || []))
      .catch(() => toast.error("Couldn't load"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault();
    if (!editing.year || !editing.title) return toast.error("Year and title required");
    setBusy(true);
    const body = { ...editing, order: Number(editing.order) || 0 };
    try {
      if (editing.id) {
        const { id, created_at, updated_at, ...rest } = body;
        await adminApi.put(`/admin/journey/${id}`, rest);
      } else {
        await adminApi.post("/admin/journey", body);
      }
      toast.success(editing.id ? "Updated" : "Created");
      setEditing(null);
      load();
    } catch {
      toast.error("Save failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this chapter?")) return;
    try {
      await adminApi.delete(`/admin/journey/${id}`);
      setList((l) => l.filter((j) => j.id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <header className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">/journey page</div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Journey Chapters</h1>
        </div>
        <div className="flex items-center gap-3">
          <a href="/journey" target="_blank" rel="noopener noreferrer" className="btn-magnetic"><Eye size={14}/> Preview</a>
          <button onClick={() => setEditing({ ...empty, order: list.length + 1, chapter: `Chapter ${pad(list.length + 1)}` })} className="btn-solid"><Plus size={14}/> New Chapter</button>
        </div>
      </header>

      {loading ? (
        <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>
      ) : (
        <ul className="space-y-5">
          {list.map((j) => (
            <li key={j.id} className="border border-[var(--line)] rounded-md p-7">
              <div className="flex items-start justify-between gap-6 mb-4">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-display text-4xl md:text-5xl uppercase leading-none" style={{ color: "var(--accent)" }}>{j.year}</span>
                    <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{j.chapter}</span>
                    {j.tag && <span className="px-2 py-1 rounded-full border border-[var(--line)] font-mono text-[9px] tracking-[0.22em] uppercase">{j.tag}</span>}
                  </div>
                  <div className="font-display text-2xl md:text-3xl uppercase mt-3 leading-[1.05]">{j.title}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setEditing(j)} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"><Pencil size={14}/></button>
                  <button onClick={() => remove(j.id)} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
                </div>
              </div>
              {j.body && <p className="font-grotesk text-[14px] text-[var(--ink-muted)] line-clamp-3">{j.body}</p>}
              <div className="mt-3 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Order: {j.order}</div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center md:justify-center p-0 md:p-8 overflow-y-auto">
          <form onSubmit={save} className="relative w-full max-w-2xl bg-[var(--bg-elevated)] border border-[var(--line)] rounded-t-md md:rounded-md p-7 md:p-10 my-0 md:my-10">
            <button type="button" onClick={() => setEditing(null)} className="absolute top-5 right-5 p-2 hover:text-[var(--accent)]"><X size={18}/></button>
            <h2 className="font-display text-3xl uppercase mb-7">{editing.id ? "Edit" : "New"} chapter</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Field label="Year" required>
                <input className="adm-input" value={editing.year} onChange={(e) => setEditing(p => ({...p, year: e.target.value}))} placeholder="2024 or Now"/>
              </Field>
              <Field label="Chapter label">
                <input className="adm-input" value={editing.chapter} onChange={(e) => setEditing(p => ({...p, chapter: e.target.value}))} placeholder="Chapter 03"/>
              </Field>
              <Field label="Title" required full>
                <input className="adm-input" value={editing.title} onChange={(e) => setEditing(p => ({...p, title: e.target.value}))}/>
              </Field>
              <Field label="Body" full>
                <textarea className="adm-textarea" rows={5} value={editing.body} onChange={(e) => setEditing(p => ({...p, body: e.target.value}))}/>
              </Field>
              <Field label="Tag">
                <input className="adm-input" value={editing.tag} onChange={(e) => setEditing(p => ({...p, tag: e.target.value}))} placeholder="3D & Realtime"/>
              </Field>
              <Field label="Order">
                <input className="adm-input" type="number" value={editing.order} onChange={(e) => setEditing(p => ({...p, order: e.target.value}))}/>
              </Field>
            </div>
            <div className="mt-9 flex items-center justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="btn-magnetic">Cancel</button>
              <button type="submit" disabled={busy} className={`btn-solid ${busy ? "opacity-70 cursor-wait" : ""}`}>{busy ? "Saving…" : (<>Save <Save size={14}/></>)}</button>
            </div>
          </form>
        </div>
      )}
      <FieldStyles />
    </div>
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

const pad = (n) => String(n).padStart(2, "0");

export default AdminJourney;
