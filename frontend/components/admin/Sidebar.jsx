"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Inbox, Film, Clapperboard, Quote, Briefcase, Cpu, Compass, Search, LogOut, Menu, X, ExternalLink, History, Share2 } from "lucide-react";

const NAV = [
  { to: "/control-room", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/control-room/inquiries", label: "Inquiries", icon: Inbox },
  { to: "/control-room/works", label: "Selected Works", icon: Film },
  { to: "/control-room/showreel", label: "Showreel", icon: Clapperboard },
  { to: "/control-room/testimonials", label: "Testimonials", icon: Quote },
  { to: "/control-room/experience", label: "Experience", icon: History },
  { to: "/control-room/services", label: "Services", icon: Briefcase },
  { to: "/control-room/skills", label: "Skills", icon: Cpu },
  { to: "/control-room/journey", label: "Journey", icon: Compass },
  { to: "/control-room/seo", label: "SEO Settings", icon: Search },
  { to: "/control-room/socials", label: "Social Handles", icon: Share2 }
];

export default function AdminSidebar({ user }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/control-room/login");
    router.refresh();
  };

  return (<>
    <div className="md:hidden fixed top-0 left-0 right-0 z-40 backdrop-blur-md bg-black/50 border-b border-[var(--line)]">
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--accent)] text-black font-display text-base leading-none">Y</span>
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase">Control Room</span>
        </div>
        <button onClick={() => setOpen((o) => !o)} aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div>
    <aside className={`fixed md:sticky top-0 left-0 z-30 h-screen w-72 bg-black border-r border-[var(--line)] transform transition-transform md:translate-x-0 flex flex-col ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="px-7 py-7 hidden md:flex items-center gap-3 border-b border-[var(--line)] shrink-0">
        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--accent)] text-black font-display text-xl leading-none">Y</span>
        <div className="leading-tight">
          <div className="font-grotesk text-[12px] tracking-[0.22em] uppercase">Control Room</div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{user?.username}</div>
        </div>
      </div>
      <nav className="px-4 py-6 flex flex-col gap-1 flex-1 overflow-y-auto md:pt-6 pt-20">
        {NAV.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");
          return (
            <Link key={to} href={to} onClick={() => setOpen(false)} className={`group flex items-center gap-3 px-4 py-3 rounded-md font-grotesk text-[13px] tracking-[0.06em] transition-all ${active ? "bg-[var(--accent)]/15 text-[var(--ink)] border-l-2 border-[var(--accent)] pl-[14px]" : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-white/5"}`}>
              <Icon size={16} /><span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="px-5 py-5 border-t border-[var(--line)] flex flex-col gap-3 shrink-0 bg-black">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 px-3 py-2 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] font-mono text-[10px] tracking-[0.28em] uppercase transition-colors">View Site <ExternalLink size={12} /></a>
        <button onClick={logout} className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] font-mono text-[10px] tracking-[0.28em] uppercase transition-colors">Sign out <LogOut size={12} /></button>
      </div>
    </aside>
    {open && <div className="md:hidden fixed inset-0 bg-black/60 z-20" onClick={() => setOpen(false)} />}
  </>);
}
