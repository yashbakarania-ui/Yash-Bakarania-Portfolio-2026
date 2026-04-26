import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Pencil, X, Eye } from "lucide-react";
import { adminApi } from "../../lib/api";
import { toast } from "sonner";
import { FieldStyles } from "./AdminShowreel";

const empty = { quote: "", name: "", role: "", order: 0 };

const AdminTestimonials = () => {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.get("/content/testimonials")
      .then((r) => setList(r.data || []))
      .catch(() => toast.error("Couldn't load testimonials"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault();
    if (!editing.quote || !editing.name) {
      toast.error("Quote and name are required");
      return;
    }
    setBusy(true);
    const body = { ...editing, order: Number(editing.order) || 0 };
    try {
      if (editing.id) {
        const { id, created_at, updated_at, ...rest } = body;
        await adminApi.put(`/admin/testimonials/${id}`, rest);
        toast.success("Updated");
      } else {
        await adminApi.post("/admin/testimonials", body);
        toast.success("Created");
      }
      setEditing(null);
      load();
    } catch {
      toast.error("Save failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this testimonial?")) return;
    try {
      await adminApi.delete(`/admin/testimonials/${id}`);
      toast.success("Deleted");
      setList((l) => l.filter((t) => t.id !== id));
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <header className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Words</div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Testimonials</h1>
        </div>
        <div className="flex items-center gap-3">
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn-magnetic"><Eye size={14}/> Preview</a>
          <button onClick={() => setEditing({ ...empty, order: list.length + 1 })} className="btn-solid"><Plus size={14}/> New Testimonial</button>
        </div>
      </header>

      {loading ? (
        <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>
      ) : (
        <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {list.map((t) => (
            <li key={t.id} className="py-7 flex items-start justify-between gap-6">
              <div className="min-w-0">
                <p className="font-display text-2xl md:text-3xl uppercase leading-[1.1]">“{t.quote}”</p>
                <div className="mt-3 font-grotesk text-[14px]">{t.name}</div>
                <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">{t.role}</div>
                <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">Order: {t.order}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => setEditing(t)} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"><Pencil size={14}/></button>
                <button onClick={() => remove(t.id)} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center md:justify-center p-0 md:p-8 overflow-y-auto">
          <form onSubmit={save} className="relative w-full max-w-2xl bg-[var(--bg-elevated)] border border-[var(--line)] rounded-t-md md:rounded-md p-7 md:p-10 my-0 md:my-10">
            <button type="button" onClick={() => setEditing(null)} className="absolute top-5 right-5 p-2 hover:text-[var(--accent)]"><X size={18}/></button>
            <h2 className="font-display text-3xl uppercase mb-7">{editing.id ? "Edit" : "New"} testimonial</h2>
            <Field label="Quote" required>
              <textarea className="adm-textarea" rows={4} value={editing.quote} onChange={(e) => setEditing(p => ({...p, quote: e.target.value}))}/>
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
              <Field label="Name" required>
                <input className="adm-input" value={editing.name} onChange={(e) => setEditing(p => ({...p, name: e.target.value}))}/>
              </Field>
              <Field label="Role / company">
                <input className="adm-input" value={editing.role} onChange={(e) => setEditing(p => ({...p, role: e.target.value}))}/>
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

const Field = ({ label, children, required }) => (
  <label className="block">
    <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">
      {label} {required && <span className="text-[var(--accent)]">*</span>}
    </span>
    <div className="mt-2">{children}</div>
  </label>
);

export default AdminTestimonials;
