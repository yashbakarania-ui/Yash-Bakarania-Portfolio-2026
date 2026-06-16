"use client";
import { useEffect, useState } from "react";
import { Save, Eye, Plus, Trash2, GripVertical, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const STATUS_OPTIONS = ["live", "soon"];
const emptyItem = { order: 0, label: "", handle: "", url: "#", status: "live" };

export default function SocialsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/socials", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setItems(d?.items || []))
      .catch(() => toast.error("Couldn't load"))
      .finally(() => setLoading(false));
  }, []);

  const update = (idx, key, value) => {
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, [key]: value } : item));
  };

  const addItem = () => {
    setItems((prev) => [...prev, { ...emptyItem, order: prev.length + 1 }]);
  };

  const removeItem = (idx) => {
    if (!confirm("Remove this social handle?")) return;
    setItems((prev) => prev.filter((_, i) => i !== idx).map((item, i) => ({ ...item, order: i + 1 })));
  };

  const moveUp = (idx) => {
    if (idx === 0) return;
    setItems((prev) => {
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next.map((item, i) => ({ ...item, order: i + 1 }));
    });
  };

  const moveDown = (idx) => {
    setItems((prev) => {
      if (idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next.map((item, i) => ({ ...item, order: i + 1 }));
    });
  };

  const save = async (e) => {
    e.preventDefault();
    for (const item of items) {
      if (!item.label.trim()) { toast.error("Every social handle needs a label"); return; }
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/socials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ items })
      });
      if (res.ok) toast.success("Social handles updated");
      else toast.error("Save failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>;

  return (
    <div>
      <header className="mb-10">
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Profiles & Links</div>
        <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Social Handles</h1>
        <p className="mt-2 font-grotesk text-[14px] text-[var(--ink-muted)]">Manage your social media profiles shown on the public site — Contact section & Footer.</p>
      </header>

      <form onSubmit={save}>
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={idx} className="group relative border border-[var(--line)] hover:border-[var(--ink-muted)] rounded-md p-5 md:p-6 transition-colors">
              {/* Reorder buttons */}
              <div className="absolute top-3 right-3 flex items-center gap-1">
                <button type="button" onClick={() => moveUp(idx)} disabled={idx === 0} className="p-1.5 rounded hover:bg-white/10 text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors" title="Move up">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 15l-6-6-6 6" /></svg>
                </button>
                <button type="button" onClick={() => moveDown(idx)} disabled={idx === items.length - 1} className="p-1.5 rounded hover:bg-white/10 text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors" title="Move down">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                <button type="button" onClick={() => removeItem(idx)} className="p-1.5 rounded hover:bg-red-500/20 text-[var(--ink-muted)] hover:text-red-400 transition-colors" title="Remove">
                  <Trash2 size={12} />
                </button>
              </div>

              {/* Order badge */}
              <div className="flex items-center gap-3 mb-5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] font-mono text-[10px] tracking-[0.2em]">{String(idx + 1).padStart(2, "0")}</span>
                <span className="font-grotesk text-[13px] tracking-[0.1em] uppercase text-[var(--ink-muted)]">{item.label || "Untitled"}</span>
                {item.status === "live" && item.url && item.url !== "#" && (
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="ml-auto mr-20 text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors">
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <label className="block">
                  <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">Platform <span className="text-[var(--accent)]">*</span></span>
                  <div className="mt-2">
                    <input className="adm-input" value={item.label} onChange={(e) => update(idx, "label", e.target.value)} placeholder="Instagram" />
                  </div>
                </label>
                <label className="block">
                  <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">Handle</span>
                  <div className="mt-2">
                    <input className="adm-input" value={item.handle} onChange={(e) => update(idx, "handle", e.target.value)} placeholder="@yash_bakaraniya" />
                  </div>
                </label>
                <label className="block">
                  <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">URL</span>
                  <div className="mt-2">
                    <input className="adm-input" value={item.url} onChange={(e) => update(idx, "url", e.target.value)} placeholder="https://instagram.com/…" />
                  </div>
                </label>
                <label className="block">
                  <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">Status</span>
                  <div className="flex gap-2 pt-2">
                    {STATUS_OPTIONS.map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => update(idx, "status", s)}
                        className={`px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.22em] uppercase transition-all ${
                          item.status === s
                            ? s === "live"
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                              : "bg-[var(--accent)]/20 text-[var(--accent)] border-[var(--accent)]/40"
                            : "border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]"
                        }`}
                      >
                        {s === "live" ? "● Live" : "◌ Soon"}
                      </button>
                    ))}
                  </div>
                </label>
              </div>
            </div>
          ))}
        </div>

        {items.length === 0 && (
          <div className="py-10 px-6 border border-dashed border-[var(--line)] rounded-md text-center font-grotesk text-[var(--ink-muted)]">
            No social handles yet — click <strong>Add Platform</strong> below.
          </div>
        )}

        <div className="flex items-center gap-3 mt-8">
          <button type="button" onClick={addItem} className="btn-magnetic"><Plus size={14} /> Add Platform</button>
        </div>

        <div className="mt-10 pt-8 border-t border-[var(--line)] flex items-center justify-between gap-4 flex-wrap">
          <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] max-w-md leading-relaxed">
            Changes reflect on the public site immediately after saving.
          </p>
          <div className="flex items-center gap-3">
            <a href="/#contact" target="_blank" rel="noopener noreferrer" className="btn-magnetic"><Eye size={14} /> Preview</a>
            <button type="submit" disabled={busy} className={`btn-solid ${busy ? "opacity-70 cursor-wait" : ""}`}>
              {busy ? "Saving…" : <><Save size={14} /> Save All</>}
            </button>
          </div>
        </div>
      </form>

      {/* Live preview panel */}
      <div className="mt-14">
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-4">Live preview — Footer</div>
        <div className="border border-[var(--line)] rounded-md p-6">
          <ul className="space-y-1">
            {items.map((s, i) => {
              const soon = s.status === "soon";
              return (
                <li key={i} className="flex items-center justify-between gap-4 py-3 border-b border-[var(--line)]">
                  {soon ? (
                    <span className="opacity-70">{s.label}</span>
                  ) : (
                    <span className="hover:text-[var(--accent)] transition-colors">{s.label}</span>
                  )}
                  <span className={`font-mono text-[10px] tracking-[0.22em] uppercase truncate ${soon ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"}`}>
                    {s.handle || "—"}
                  </span>
                </li>
              );
            })}
          </ul>
          {items.length === 0 && (
            <div className="text-center font-grotesk text-[14px] text-[var(--ink-muted)] py-4">No handles to preview</div>
          )}
        </div>
      </div>
    </div>
  );
}
