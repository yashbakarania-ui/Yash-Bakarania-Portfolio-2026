import React, { useEffect, useState } from "react";
import { Save, Eye } from "lucide-react";
import { adminApi } from "../../lib/api";
import { toast } from "sonner";
import { FieldStyles } from "./AdminShowreel";

const empty = {
  title: "", description: "", keywords: "",
  og_image: "", og_url: "", twitter_handle: "",
  theme_color: "#FF5F1F", favicon_url: ""
};

const AdminSEO = () => {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi.get("/admin/seo")
      .then((res) => setForm({ ...empty, ...(res.data || {}) }))
      .catch(() => toast.error("Couldn't load SEO"))
      .finally(() => setLoading(false));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminApi.put("/admin/seo", form);
      toast.success("SEO updated");
    } catch {
      toast.error("Save failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>;

  return (
    <div>
      <header className="mb-10">
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Discoverability</div>
        <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">SEO Settings</h1>
        <p className="mt-2 font-grotesk text-[14px] text-[var(--ink-muted)]">
          Meta title, description, OpenGraph & Twitter card. Reflects in browser tab + link previews.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <form onSubmit={save} className="lg:col-span-7 space-y-7">
          <Field label="Page title" hint="Shown in browser tab and Google. Keep under 60 chars.">
            <input className="adm-input" value={form.title} onChange={set("title")} maxLength={80}/>
          </Field>
          <Field label="Meta description" hint="~155 chars. Sells the page in search results.">
            <textarea className="adm-textarea" rows={3} value={form.description} onChange={set("description")} maxLength={300}/>
          </Field>
          <Field label="Keywords" hint="Comma-separated.">
            <input className="adm-input" value={form.keywords} onChange={set("keywords")}/>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="OG image URL" hint="1200×630 recommended.">
              <input className="adm-input" value={form.og_image} onChange={set("og_image")} placeholder="https://…"/>
            </Field>
            <Field label="Canonical URL">
              <input className="adm-input" value={form.og_url} onChange={set("og_url")} placeholder="https://yashbakarania.com"/>
            </Field>
            <Field label="Twitter handle">
              <input className="adm-input" value={form.twitter_handle} onChange={set("twitter_handle")} placeholder="@yash_bakaraniya"/>
            </Field>
            <Field label="Theme color">
              <input className="adm-input" value={form.theme_color} onChange={set("theme_color")} placeholder="#FF5F1F"/>
            </Field>
            <Field label="Favicon URL">
              <input className="adm-input" value={form.favicon_url} onChange={set("favicon_url")} placeholder="https://…/favicon.ico"/>
            </Field>
          </div>

          <div className="flex items-center gap-3 pt-3">
            <button type="submit" disabled={busy} className={`btn-solid ${busy ? "opacity-70 cursor-wait" : ""}`}>
              {busy ? "Saving…" : (<>Save <Save size={14}/></>)}
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn-magnetic">
              <Eye size={14}/> Preview site
            </a>
          </div>
        </form>

        {/* Preview card */}
        <div className="lg:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Search preview</div>
          <div className="border border-[var(--line)] rounded-md p-5">
            <div className="font-grotesk text-[12px] text-[var(--ink-muted)] truncate">{form.og_url || "yashbakarania.com"}</div>
            <div className="font-grotesk text-[18px] text-[var(--accent)] mt-1 truncate">{form.title}</div>
            <div className="font-grotesk text-[13px] text-[var(--ink-muted)] mt-1 line-clamp-3">{form.description}</div>
          </div>

          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mt-6 mb-3">OG card</div>
          <div className="border border-[var(--line)] rounded-md overflow-hidden">
            {form.og_image ? (
              <img src={form.og_image} alt="og" className="w-full aspect-[1200/630] object-cover"/>
            ) : (
              <div className="aspect-[1200/630] flex items-center justify-center bg-black font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">
                No OG image yet
              </div>
            )}
            <div className="p-4">
              <div className="font-grotesk text-[12px] text-[var(--ink-muted)]">{(form.og_url || "yashbakarania.com").replace(/^https?:\/\//,"")}</div>
              <div className="font-grotesk text-[15px] text-[var(--ink)] truncate">{form.title}</div>
              <div className="font-grotesk text-[13px] text-[var(--ink-muted)] line-clamp-2">{form.description}</div>
            </div>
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

export default AdminSEO;
