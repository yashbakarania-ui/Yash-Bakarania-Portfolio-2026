import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Inbox,
  Film,
  Quote,
  Briefcase,
  Cpu,
  Compass,
  ArrowUpRight,
  Activity
} from "lucide-react";
import { adminApi } from "../../lib/api";
import { useAdminAuth } from "./AdminAuthContext";

const Stat = ({ label, value, icon: Icon, to }) => (
  <Link
    to={to}
    className="group relative overflow-hidden p-7 rounded-md border border-[var(--line)] hover:border-[var(--accent)] transition-colors"
  >
    <div
      className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-100 transition-opacity"
      style={{ background: "radial-gradient(600px 240px at 0% 0%, rgba(255,95,31,0.10), transparent 60%)" }}
    />
    <div className="flex items-center justify-between mb-6">
      <Icon size={18} className="text-[var(--ink-muted)] group-hover:text-[var(--accent)] transition-colors" />
      <ArrowUpRight size={16} className="text-[var(--ink-muted)] group-hover:text-[var(--ink)] transition-colors" />
    </div>
    <div className="font-display text-5xl md:text-6xl uppercase leading-none">{value}</div>
    <div className="mt-3 font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">
      {label}
    </div>
  </Link>
);

const AdminDashboard = () => {
  const { user } = useAdminAuth();
  const [counts, setCounts] = useState({
    inquiries: "—", works: "—", testimonials: "—", services: "—", skills: "—", journey: "—"
  });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      adminApi.get("/inquiries?limit=200"),
      adminApi.get("/content/works"),
      adminApi.get("/content/testimonials"),
      adminApi.get("/content/services"),
      adminApi.get("/content/skills"),
      adminApi.get("/content/journey")
    ])
      .then(([inq, w, t, s, sk, j]) => {
        if (!alive) return;
        const inqs = inq.status === "fulfilled" ? inq.value.data : [];
        setRecent(inqs.slice(0, 5));
        setCounts({
          inquiries: pad(inqs.length),
          works: pad(w.status === "fulfilled" ? w.value.data.length : 0),
          testimonials: pad(t.status === "fulfilled" ? t.value.data.length : 0),
          services: pad(s.status === "fulfilled" ? s.value.data.length : 0),
          skills: pad(sk.status === "fulfilled" ? sk.value.data.length : 0),
          journey: pad(j.status === "fulfilled" ? j.value.data.length : 0)
        });
      })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  return (
    <div>
      <header className="flex items-end justify-between flex-wrap gap-6 mb-12">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3 flex items-center gap-2">
            <Activity size={12} /> Overview
          </div>
          <h1 className="font-display text-5xl md:text-7xl uppercase leading-[0.95]">
            Hi, <span style={{ color: "var(--accent)" }}>{user?.username?.split(" ")[0] || "Yash"}.</span>
          </h1>
          <p className="mt-3 font-grotesk text-[15px] text-[var(--ink-muted)]">
            Manage everything that powers the public site — inquiries, films, content, and SEO.
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Stat label="Inquiries" value={counts.inquiries} icon={Inbox} to="/control-room/inquiries" />
        <Stat label="Selected Works" value={counts.works} icon={Film} to="/control-room/works" />
        <Stat label="Testimonials" value={counts.testimonials} icon={Quote} to="/control-room/testimonials" />
        <Stat label="Services" value={counts.services} icon={Briefcase} to="/control-room/services" />
        <Stat label="Skills" value={counts.skills} icon={Cpu} to="/control-room/skills" />
        <Stat label="Journey Chapters" value={counts.journey} icon={Compass} to="/control-room/journey" />
      </section>

      <section className="mt-14">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-3xl md:text-4xl uppercase">Recent inquiries</h2>
          <Link
            to="/control-room/inquiries"
            className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
          >
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="font-mono text-[11px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Loading…</div>
        ) : recent.length === 0 ? (
          <div className="py-10 px-6 border border-dashed border-[var(--line)] rounded-md text-center">
            <div className="font-grotesk text-[15px] text-[var(--ink-muted)]">No briefs yet. The inbox is quiet.</div>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {recent.map((r) => (
              <li key={r.id} className="py-5 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-grotesk text-[15px]">{r.name} · <span className="text-[var(--ink-muted)]">{r.company || "—"}</span></div>
                  <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">
                    {r.service} · {r.budget}
                  </div>
                  <div className="font-grotesk text-[14px] text-[var(--ink-muted)] mt-2 line-clamp-2 max-w-2xl">
                    {r.message}
                  </div>
                </div>
                <a
                  href={`mailto:${r.email}`}
                  className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  {r.email}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

const pad = (n) => String(n || 0).padStart(2, "0");

export default AdminDashboard;
