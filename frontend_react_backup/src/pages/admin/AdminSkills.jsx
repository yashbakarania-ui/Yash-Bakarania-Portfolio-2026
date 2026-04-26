import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Pencil, X, Eye } from "lucide-react";
import { adminApi } from "../../lib/api";
import { toast } from "sonner";
import { FieldStyles } from "./AdminShowreel";

const empty = { name: "", level: 80, family: "", years: 1, order: 0 };

const AdminSkills = () => {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.get("/content/skills")
      .then((r) => setList(r.data || []))
      .catch(() => toast.error("Couldn't load"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault();
    if (!editing.name) return toast.error("Name required");
    setBusy(true);
    const body = {
      ...editing,
      level: Math.max(0, Math.min(100, Number(editing.level) || 0)),
      years: Math.max(0, Number(editing.years) || 0),
      order: Number(editing.order) || 0
    };
    try {
      if (editing.id) {
        const { id, created_at, updated_at, ...rest } = body;
        await adminApi.put(`/admin/skills/${id}`, rest);
      } else {
        await adminApi.post("/admin/skills", body);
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
    if (!window.confirm("Delete this skill?")) return;
    try {
      await adminApi.delete(`/admin/skills/${id}`);
      setList((l) => l.filter((s) => s.id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <header className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Tools</div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Skills</h1>
        </div>
        <div className="flex items-center gap-3">
          <a href="/#skills" target="_blank" rel="noopener noreferrer" className="btn-magnetic"><Eye size={14}/> Preview</a>
          <button onClick={() => setEditing({ ...empty, order: list.length + 1 })} className="btn-solid"><Plus size={14}/> New Skill</button>
        </div>
      </header>

      {loading ? (
        <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>
      ) : (
        <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {list.map((s, i) => (
            <li key={s.id} className="py-6 flex items-center justify-between gap-6 flex-wrap">
              <div className="flex items-baseline gap-5 min-w-0">
                <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">/ {String(i+1).padStart(2,"0")}</span>
                <span className="font-display text-3xl md:text-4xl uppercase">{s.name}</span>
                <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">{s.family}</span>
              </div>
              <div className="flex items-center gap-6">
                <div className="w-44 hidden sm:block">
                  <div className="h-px bg-[var(--line)] relative overflow-hidden">
                    <div className="absolute inset-y-0 left-0 bg-[var(--accent)]" style={{ width: `${s.level}%` }}/>
                  </div>
                  <div className="mt-1 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">{s.level}% · {s.years} yrs</div>
                </div>
                <button onClick={() => setEditing(s)} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"><Pencil size={14}/></button>
                <button onClick={() => remove(s.id)} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center md:justify-center p-0 md:p-8 overflow-y-auto">
          <form onSubmit={save} className="relative w-full max-w-xl bg-[var(--bg-elevated)] border border-[var(--line)] rounded-t-md md:rounded-md p-7 md:p-10 my-0 md:my-10">
            <button type="button" onClick={() => setEditing(null)} className="absolute top-5 right-5 p-2 hover:text-[var(--accent)]"><X size={18}/></button>
            <h2 className="font-display text-3xl uppercase mb-7">{editing.id ? "Edit" : "New"} skill</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Field label="Name" required full>
                <input className="adm-input" value={editing.name} onChange={(e) => setEditing(p => ({...p, name: e.target.value}))}/>
              </Field>
              <Field label="Family">
                <input className="adm-input" value={editing.family} onChange={(e) => setEditing(p => ({...p, family: e.target.value}))} placeholder="Motion Graphics"/>
              </Field>
              <Field label="Years">
                <input className="adm-input" type="number" min="0" max="80" value={editing.years} onChange={(e) => setEditing(p => ({...p, years: e.target.value}))}/>
              </Field>
              <Field label={`Level (${editing.level}%)`} full>
                <input type="range" min="0" max="100" value={editing.level} onChange={(e) => setEditing(p => ({...p, level: e.target.value}))} className="w-full accent-[var(--accent)]"/>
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

export default AdminSkills;
