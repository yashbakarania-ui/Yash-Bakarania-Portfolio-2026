"use client";
import { useEffect, useState, useCallback } from "react";
import { Plus, Save, Trash2, Pencil, X, Eye } from "lucide-react";
import { toast } from "sonner";

/**
 * Generic CRUD UI for content collections. Provide:
 *  - title, kicker, previewHref
 *  - resource: e.g. "works" — used to call /api/admin/{resource}
 *  - publicGet: e.g. "/api/content/works"
 *  - emptyForm: starting object for a new item
 *  - fields: array of { key, label, type?, hint?, full?, required?, options? }
 *  - renderItem: (item, { onEdit, onDelete }) => JSX
 */
export default function ResourceManager({
  title, kicker, previewHref, resource, publicGet,
  emptyForm, fields, renderItem, prepareNew
}) {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch(publicGet).then((r) => r.json()).then((d) => setList(d || [])).catch(() => toast.error("Couldn't load")).finally(() => setLoading(false));
  }, [publicGet]);
  useEffect(() => { load(); }, [load]);

  const startNew = () => setEditing(prepareNew ? prepareNew(list) : { ...emptyForm });
  const setField = (k, v) => setEditing((p) => ({ ...p, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    for (const f of fields) {
      if (f.required && !editing[f.key]) { toast.error(`${f.label} is required`); return; }
    }
    setBusy(true);
    const body = { ...editing };
    delete body.id; delete body.created_at; delete body.updated_at;
    try {
      const url = editing.id ? `/api/admin/${resource}/${editing.id}` : `/api/admin/${resource}`;
      const res = await fetch(url, { method: editing.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(body) });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(Array.isArray(err.detail) ? err.detail[0]?.msg : err.detail || "Save failed");
        return;
      }
      toast.success(editing.id ? "Updated" : "Created");
      setEditing(null); load();
    } finally { setBusy(false); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this item?")) return;
    const res = await fetch(`/api/admin/${resource}/${id}`, { method: "DELETE", credentials: "include" });
    if (res.ok) { toast.success("Deleted"); setList((l) => l.filter((x) => x.id !== id)); } else toast.error("Delete failed");
  };

  return (
    <div data-testid={`resource-${resource}-page`}>
      <header className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">{kicker}</div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">{title}</h1>
        </div>
        <div className="flex items-center gap-3">
          {previewHref && <a href={previewHref} target="_blank" rel="noopener noreferrer" className="btn-magnetic" data-testid={`resource-${resource}-preview-link`}><Eye size={14}/> Preview</a>}
          <button onClick={startNew} className="btn-solid" data-testid={`resource-${resource}-new-btn`}><Plus size={14}/> New</button>
        </div>
      </header>
      {loading ? <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]" data-testid={`resource-${resource}-loading`}>Loading…</div> :
        list.length === 0 ? <div className="py-10 px-6 border border-dashed border-[var(--line)] rounded-md text-center font-grotesk text-[var(--ink-muted)]" data-testid={`resource-${resource}-empty`}>Nothing yet — click <strong>New</strong> to add the first one.</div> :
        <div data-testid={`resource-${resource}-list`}>{list.map((item) => renderItem(item, {
          onEdit: () => setEditing(item),
          onDelete: () => remove(item.id),
          testid: { edit: `resource-${resource}-edit-${item.id}-btn`, delete: `resource-${resource}-delete-${item.id}-btn` }
        }))}</div>
      }
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center md:justify-center p-0 md:p-8 overflow-y-auto" data-testid={`resource-${resource}-editor-overlay`}>
          <form onSubmit={save} className="relative w-full max-w-3xl bg-[var(--bg-elevated)] border border-[var(--line)] rounded-t-md md:rounded-md p-7 md:p-10 my-0 md:my-10" data-testid={`resource-${resource}-editor-form`}>
            <button type="button" onClick={() => setEditing(null)} className="absolute top-5 right-5 p-2 hover:text-[var(--accent)]" data-testid={`resource-${resource}-editor-close-btn`}><X size={18}/></button>
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-2">{editing.id ? "Edit" : "New"}</div>
            <h2 className="font-display text-3xl md:text-4xl uppercase mb-7">{editing.title || editing.name || editing.year || "Untitled"}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {fields.map((f) => (
                <FieldRender key={f.key} resource={resource} field={f} value={editing[f.key]} onChange={(v) => setField(f.key, v)} />
              ))}
            </div>
            <div className="mt-9 flex items-center justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="btn-magnetic" data-testid={`resource-${resource}-editor-cancel-btn`}>Cancel</button>
              <button type="submit" disabled={busy} className={`btn-solid ${busy ? "opacity-70 cursor-wait" : ""}`} data-testid={`resource-${resource}-editor-save-btn`}>{busy ? "Saving…" : (<>Save <Save size={14}/></>)}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function FieldRender({ resource, field, value, onChange }) {
  const { key, label, type = "text", hint, full, required, options, min, max } = field;
  const cls = full ? "sm:col-span-2" : "";
  const tid = (suffix = "input") => `field-${resource}-${key}-${suffix}`;
  const head = (<span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">{label}{required && <span className="text-[var(--accent)]">*</span>}</span>);
  if (type === "textarea") return <label className={`block ${cls}`}>{head}<div className="mt-2"><textarea className="adm-textarea" rows={4} value={value || ""} onChange={(e) => onChange(e.target.value)} data-testid={tid("textarea")} /></div>{hint && <Hint hint={hint}/>}</label>;
  if (type === "options") return <label className={`block ${cls}`}>{head}<div className="flex flex-wrap gap-2 pt-2" data-testid={tid("options")}>{options.map((o) => (<button type="button" key={o} onClick={() => onChange(o)} className={`px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.22em] uppercase transition-all ${value === o ? "bg-[var(--ink)] text-black border-[var(--ink)]" : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"}`} data-testid={`${tid("option")}-${String(o).replace(/[^a-z0-9]/gi, "-").toLowerCase()}`}>{o}</button>))}</div></label>;
  if (type === "range") return <label className={`block ${cls}`}><span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{label} ({value || 0}%)</span><div className="mt-2"><input type="range" min={min || 0} max={max || 100} value={value || 0} onChange={(e) => onChange(e.target.value)} className="w-full accent-[var(--accent)]" data-testid={tid("range")} /></div></label>;
  if (type === "tags") return <TagsField cls={cls} head={head} hint={hint} value={value || []} onChange={onChange} testidPrefix={tid("tag")} />;
  if (type === "boolean") return (
    <label className={`block ${cls}`}>{head}
      <div className="flex flex-wrap gap-2 pt-2" data-testid={tid("boolean")}>
        {[{ v: true, l: "Yes" }, { v: false, l: "No" }].map(({ v, l }) => (
          <button type="button" key={l} onClick={() => onChange(v)} className={`px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.22em] uppercase transition-all ${Boolean(value) === v ? "bg-[var(--ink)] text-black border-[var(--ink)]" : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"}`} data-testid={`${tid("boolean")}-${l.toLowerCase()}`}>{l}</button>
        ))}
      </div>
      {hint && <Hint hint={hint}/>}
    </label>
  );
  return <label className={`block ${cls}`}>{head}<div className="mt-2"><input type={type} className="adm-input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} data-testid={tid("input")} /></div>{hint && <Hint hint={hint}/>}</label>;
}
function Hint({ hint }) { return <div className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] opacity-70">{hint}</div>; }
function TagsField({ cls, head, hint, value, onChange, testidPrefix }) {
  const [draft, setDraft] = useState("");
  const add = () => { const t = draft.trim(); if (!t) return; onChange([...(value || []), t]); setDraft(""); };
  return (<label className={`block ${cls}`}>{head}<div className="flex flex-wrap gap-2 pt-2" data-testid={testidPrefix ? `${testidPrefix}-list` : undefined}>{value.map((t, i) => (<span key={`${t}-${i}`} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--ink)] text-black font-mono text-[10px] tracking-[0.22em] uppercase">{t}<button type="button" onClick={() => onChange(value.filter((_, idx) => idx !== i))} data-testid={testidPrefix ? `${testidPrefix}-remove-${i}-btn` : undefined}><X size={10}/></button></span>))}</div><input className="adm-input mt-3" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} placeholder="Add a tag and press Enter" data-testid={testidPrefix ? `${testidPrefix}-input` : undefined} />{hint && <Hint hint={hint}/>}</label>);
}
ResourceManager.icons = { Pencil, Trash2 };
