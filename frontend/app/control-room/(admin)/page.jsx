import Link from "next/link";
import { Inbox, Film, Quote, Briefcase, Cpu, Compass, ArrowUpRight, Activity, History } from "lucide-react";
import { getDb } from "@/lib/mongo";
import { ensureSeed } from "@/lib/ensureSeed";
import { getCurrentAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function loadStats() {
  await ensureSeed();
  const db = await getDb();
  const [inq, w, t, s, sk, j, ex] = await Promise.all([
    db.collection("inquiries").find({}, { projection: { _id: 0, id: 1, name: 1, email: 1, company: 1, service: 1, budget: 1, message: 1, created_at: 1 } }).sort({ created_at: -1 }).limit(50).toArray(),
    db.collection("works").countDocuments(),
    db.collection("testimonials").countDocuments(),
    db.collection("services").countDocuments(),
    db.collection("skills").countDocuments(),
    db.collection("journey").countDocuments(),
    db.collection("experience").countDocuments()
  ]);
  return { recent: inq.slice(0, 5), counts: { inquiries: inq.length, works: w, testimonials: t, services: s, skills: sk, journey: j, experience: ex } };
}

function Stat({ label, value, icon: Icon, to }) {
  return (
    <Link href={to} className="group relative overflow-hidden p-7 rounded-md border border-[var(--line)] hover:border-[var(--accent)] transition-colors">
      <div className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "radial-gradient(600px 240px at 0% 0%, rgba(255,95,31,0.10), transparent 60%)" }} />
      <div className="flex items-center justify-between mb-6"><Icon size={18} className="text-[var(--ink-muted)] group-hover:text-[var(--accent)] transition-colors" /><ArrowUpRight size={16} className="text-[var(--ink-muted)] group-hover:text-[var(--ink)] transition-colors" /></div>
      <div className="font-display text-5xl md:text-6xl uppercase leading-none">{String(value || 0).padStart(2, "0")}</div>
      <div className="mt-3 font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{label}</div>
    </Link>
  );
}

export default async function Dashboard() {
  const admin = await getCurrentAdmin();
  const { recent, counts } = await loadStats();
  return (
    <div>
      <header className="flex items-end justify-between flex-wrap gap-6 mb-12">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3 flex items-center gap-2"><Activity size={12} /> Overview</div>
          <h1 className="font-display text-5xl md:text-7xl uppercase leading-[0.95]">Hi, <span style={{ color: "var(--accent)" }}>{admin?.username?.split(" ")[0] || "Yash"}.</span></h1>
          <p className="mt-3 font-grotesk text-[15px] text-[var(--ink-muted)]">Manage everything that powers the public site — inquiries, films, content, and SEO.</p>
        </div>
      </header>
      <section className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Stat label="Inquiries" value={counts.inquiries} icon={Inbox} to="/control-room/inquiries" />
        <Stat label="Selected Works" value={counts.works} icon={Film} to="/control-room/works" />
        <Stat label="Testimonials" value={counts.testimonials} icon={Quote} to="/control-room/testimonials" />
        <Stat label="Experience" value={counts.experience} icon={History} to="/control-room/experience" />
        <Stat label="Services" value={counts.services} icon={Briefcase} to="/control-room/services" />
        <Stat label="Skills" value={counts.skills} icon={Cpu} to="/control-room/skills" />
        <Stat label="Journey Chapters" value={counts.journey} icon={Compass} to="/control-room/journey" />
      </section>
      <section className="mt-14">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-3xl md:text-4xl uppercase">Recent inquiries</h2>
          <Link href="/control-room/inquiries" className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors">View all →</Link>
        </div>
        {recent.length === 0 ? (
          <div className="py-10 px-6 border border-dashed border-[var(--line)] rounded-md text-center"><div className="font-grotesk text-[15px] text-[var(--ink-muted)]">No briefs yet. The inbox is quiet.</div></div>
        ) : (
          <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {recent.map((r) => (
              <li key={r.id} className="py-5 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-grotesk text-[15px]">{r.name} · <span className="text-[var(--ink-muted)]">{r.company || "—"}</span></div>
                  <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">{r.service} · {r.budget}</div>
                  <div className="font-grotesk text-[14px] text-[var(--ink-muted)] mt-2 line-clamp-2 max-w-2xl">{r.message}</div>
                </div>
                <a href={`mailto:${r.email}`} className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors">{r.email}</a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
