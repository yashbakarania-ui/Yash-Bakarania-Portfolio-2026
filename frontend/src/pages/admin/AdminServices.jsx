import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Pencil, X, Eye } from "lucide-react";
import { adminApi } from "../../lib/api";
import { toast } from "sonner";
import { FieldStyles } from "./AdminShowreel";

const empty = { number: "", title: "", blurb: "", tags: [], order: 0 };

const AdminServices = () => {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [tagInput, setTagInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.get("/content/services")
      .then((r) => setList(r.data || []))
      .catch(() => toast.error("Couldn't load"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault();
    if (!editing.title) return toast.error("Title required");
    setBusy(true);
    const body = { ...editing, order: Number(editing.order) || 0, tags: editing.tags || [] };
    try {
      if (editing.id) {
        const { id, created_at, updated_at, ...rest } = body;
        await adminApi.put(`/admin/services/${id}`, rest);
      } else {
        await adminApi.post("/admin/services", body);
      }
      toast.success(editing.id ? "Updated" : "Created");
      setEditing(null);
      setTagInput("");
      load();
    } catch {
      toast.error("Save failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    try {
      await adminApi.delete(`/admin/services/${id}`);
      setList((l) => l.filter((s) => s.id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    setEditing((p) => ({ ...p, tags: [...(p.tags || []), t] }));
    setTagInput("");
  };
  const removeTag = (i) => setEditing((p) => ({ ...p, tags: p.tags.filter((_, idx) => idx !== i) }));

  return (
    <div>
      <header className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">What you make</div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Services</h1>
        </div>
        <div className="flex items-center gap-3">
          <a href="/#services" target="_blank" rel="noopener noreferrer" className="btn-magnetic"><Eye size={14}/> Preview</a>
          <button onClick={() => setEditing({ ...empty, order: list.length + 1, number: `/ ${pad(list.length + 1)}` })} className="btn-solid"><Plus size={14}/> New Service</button>
        </div>
      </header>

      {loading ? (
        <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {list.map((s) => (
            <div key={s.id} className="border border-[var(--line)] rounded-md p-7">
              <div className="flex items-start justify-between mb-4">
                <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{s.number}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setEditing(s)} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"><Pencil size={14}/></button>
                  <button onClick={() => remove(s.id)} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
                </div>
              </div>
              <div className="font-display text-3xl md:text-4xl uppercase leading-[1.05]">{s.title}</div>
              <p className="mt-3 font-grotesk text-[14px] text-[var(--ink-muted)]">{s.blurb}</p>
              {s.tags?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <span key={t} className="px-3 py-1.5 rounded-full border border-[var(--line)] font-mono text-[9px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">{t}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center md:justify-center p-0 md:p-8 overflow-y-auto">
          <form onSubmit={save} className="relative w-full max-w-2xl bg-[var(--bg-elevated)] border border-[var(--line)] rounded-t-md md:rounded-md p-7 md:p-10 my-0 md:my-10">
            <button type="button" onClick={() => { setEditing(null); setTagInput(""); }} className="absolute top-5 right-5 p-2 hover:text-[var(--accent)]"><X size={18}/></button>
            <h2 className="font-display text-3xl uppercase mb-7">{editing.id ? "Edit" : "New"} service</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Field label="Number badge" hint="e.g. / 01">
                <input className="adm-input" value={editing.number} onChange={(e) => setEditing(p => ({...p, number: e.target.value}))}/>
              </Field>
              <Field label="Title" required>
                <input className="adm-input" value={editing.title} onChange={(e) => setEditing(p => ({...p, title: e.target.value}))}/>
              </Field>
              <Field label="Blurb" full>
                <textarea className="adm-textarea" rows={3} value={editing.blurb} onChange={(e) => setEditing(p => ({...p, blurb: e.target.value}))}/>
              </Field>
              <Field label="Order">
                <input className="adm-input" type="number" value={editing.order} onChange={(e) => setEditing(p => ({...p, order: e.target.value}))}/>
              </Field>
              <Field label="Tags" full hint="Press Enter to add">
                <div className="flex flex-wrap gap-2 pt-2">
                  {(editing.tags || []).map((t, i) => (
                    <span key={i} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--ink)] text-black font-mono text-[10px] tracking-[0.22em] uppercase">
                      {t}
                      <button type="button" onClick={() => removeTag(i)}><X size={10}/></button>
                    </span>
                  ))}
                </div>
                <input
                  className="adm-input mt-3"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                  placeholder="Add a tag and press Enter"
                />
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

const Field = ({ label, children, hint, required, full }) => (
  <label className={`block ${full ? "sm:col-span-2" : ""}`}>
    <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">
      {label} {required && <span className="text-[var(--accent)]">*</span>}
    </span>
    <div className="mt-2">{children}</div>
    {hint && <div className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] opacity-70">{hint}</div>}
  </label>
);

const pad = (n) => String(n).padStart(2, "0");

export default AdminServices;
