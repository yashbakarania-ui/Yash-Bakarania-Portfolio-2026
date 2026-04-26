import React, { useEffect, useState } from "react";
import { Save, Eye } from "lucide-react";
import { adminApi } from "../../lib/api";
import { toast } from "sonner";

const AdminShowreel = () => {
  const [form, setForm] = useState({ title: "", duration: "", poster: "", youtube_id: "" });
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.get("/admin/showreel")
      .then((res) => {
        const d = res.data || {};
        setForm({
          title: d.title || "",
          duration: d.duration || "",
          poster: d.poster || "",
          youtube_id: d.youtube_id || ""
        });
      })
      .catch(() => toast.error("Couldn't load showreel"))
      .finally(() => setLoading(false));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminApi.put("/admin/showreel", form);
      toast.success("Showreel updated");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Save failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>;

  return (
    <div>
      <header className="mb-10">
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Hero reel</div>
        <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Showreel</h1>
        <p className="mt-2 font-grotesk text-[14px] text-[var(--ink-muted)]">
          The big play button on the home page. Update the title, duration, poster image, and YouTube embed ID.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <form onSubmit={save} className="lg:col-span-7 space-y-7">
          <Field label="Title">
            <input className="adm-input" value={form.title} onChange={set("title")} placeholder="Showreel — 2025" />
          </Field>
          <Field label="Duration">
            <input className="adm-input" value={form.duration} onChange={set("duration")} placeholder="01:48" />
          </Field>
          <Field label="Poster image URL">
            <input className="adm-input" value={form.poster} onChange={set("poster")} placeholder="https://…" />
          </Field>
          <Field label="YouTube video ID" hint="Paste only the ID (e.g., dQw4w9WgXcQ from youtu.be/dQw4w9WgXcQ).">
            <input className="adm-input" value={form.youtube_id} onChange={set("youtube_id")} placeholder="dQw4w9WgXcQ" />
          </Field>

          <div className="flex items-center gap-3 pt-3">
            <button type="submit" disabled={busy} className={`btn-solid ${busy ? "opacity-70 cursor-wait" : ""}`}>
              {busy ? "Saving…" : (<>Save <Save size={14}/></>)}
            </button>
            <a href="/#showreel" target="_blank" rel="noopener noreferrer" className="btn-magnetic">
              <Eye size={14}/> Preview
            </a>
          </div>
        </form>

        {/* Preview */}
        <div className="lg:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Live preview</div>
          <div className="rounded-md overflow-hidden border border-[var(--line)]" style={{ aspectRatio: "16 / 9" }}>
            {form.youtube_id ? (
              <iframe
                title="preview"
                src={`https://www.youtube.com/embed/${form.youtube_id}?rel=0&modestbranding=1`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : form.poster ? (
              <img src={form.poster} alt="poster" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)] bg-black">
                No poster yet
              </div>
            )}
          </div>
        </div>
      </div>
      <FieldStyles />
    </div>
  );
};

const Field = ({ label, children, hint }) => (
  <label className="block">
    <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{label}</span>
    <div className="mt-2">{children}</div>
    {hint && <div className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] opacity-70">{hint}</div>}
  </label>
);

export const FieldStyles = () => (
  <style>{`
    .adm-input, .adm-textarea {
      width: 100%;
      background: transparent;
      border: none;
      border-bottom: 1px solid var(--line);
      color: var(--ink);
      font-family: 'Space Grotesk', sans-serif;
      font-size: 16px;
      padding: 12px 0;
      outline: none;
      transition: border-color 280ms ease;
    }
    .adm-textarea { border: 1px solid var(--line); padding: 14px; border-radius: 6px; resize: vertical; min-height: 120px; }
    .adm-input::placeholder, .adm-textarea::placeholder { color: rgba(168,162,158,0.55); }
    .adm-input:focus, .adm-textarea:focus { border-color: var(--accent); }
  `}</style>
);

export default AdminShowreel;
