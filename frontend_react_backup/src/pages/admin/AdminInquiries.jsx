import React, { useEffect, useState } from "react";
import { Trash2, Mail, Phone, RefreshCw, Search } from "lucide-react";
import { adminApi } from "../../lib/api";
import { toast } from "sonner";

const AdminInquiries = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);

  const load = () => {
    setLoading(true);
    adminApi.get("/inquiries?limit=200")
      .then((res) => setList(res.data || []))
      .catch(() => toast.error("Couldn't load inquiries"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this inquiry permanently?")) return;
    try {
      await adminApi.delete(`/inquiries/${id}`);
      toast.success("Deleted");
      setList((l) => l.filter((i) => i.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch {
      toast.error("Delete failed");
    }
  };

  const filtered = list.filter((i) => {
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return [i.name, i.email, i.company, i.service, i.message].some((v) =>
      (v || "").toLowerCase().includes(s)
    );
  });

  return (
    <div>
      <header className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Mailbox</div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Inquiries</h1>
          <p className="mt-2 font-grotesk text-[14px] text-[var(--ink-muted)]">
            {list.length} total · sorted newest first
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              className="pl-9 pr-4 py-2 rounded-full border border-[var(--line)] bg-transparent font-grotesk text-[13px] focus:border-[var(--accent)] outline-none"
            />
          </div>
          <button
            onClick={load}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] font-mono text-[10px] tracking-[0.28em] uppercase transition-colors"
          >
            <RefreshCw size={12} /> Refresh
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* List */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="py-10 px-6 border border-dashed border-[var(--line)] rounded-md text-center font-grotesk text-[var(--ink-muted)]">
              No matches.
            </div>
          ) : (
            <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {filtered.map((i) => {
                const active = selected?.id === i.id;
                return (
                  <li key={i.id}>
                    <button
                      onClick={() => setSelected(i)}
                      className={`w-full text-left py-5 px-3 -mx-3 transition-all flex flex-wrap items-start justify-between gap-3 ${
                        active ? "bg-[var(--accent)]/8" : "hover:bg-white/5"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-grotesk text-[15px]">{i.name}</div>
                        <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">
                          {i.service} · {i.budget}
                        </div>
                        <div className="font-grotesk text-[13px] text-[var(--ink-muted)] mt-2 line-clamp-1 max-w-md">
                          {i.message}
                        </div>
                      </div>
                      <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] text-right shrink-0">
                        {new Date(i.created_at).toLocaleString()}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 border border-[var(--line)] rounded-md p-7 min-h-[300px]">
            {!selected ? (
              <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">
                Select an inquiry to read it.
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <div className="font-display text-3xl uppercase">{selected.name}</div>
                    <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mt-1">
                      {new Date(selected.created_at).toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={() => remove(selected.id)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 font-mono text-[10px] tracking-[0.28em] uppercase transition-colors"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
                <dl className="space-y-3 mb-7">
                  <Row k="Email" v={
                    <a href={`mailto:${selected.email}`} className="hover:text-[var(--accent)] inline-flex items-center gap-2 transition-colors">
                      <Mail size={12} /> {selected.email}
                    </a>
                  } />
                  {selected.company && <Row k="Company" v={selected.company} />}
                  <Row k="Service" v={selected.service} />
                  <Row k="Budget" v={selected.budget} />
                </dl>
                <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-2">Brief</div>
                <p className="font-grotesk text-[15px] leading-relaxed whitespace-pre-wrap">
                  {selected.message}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={`mailto:${selected.email}`} className="btn-solid"><Mail size={14}/> Reply</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Row = ({ k, v }) => (
  <div className="flex items-baseline gap-4">
    <dt className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] w-24 shrink-0">{k}</dt>
    <dd className="font-grotesk text-[14px]">{v}</dd>
  </div>
);

export default AdminInquiries;
