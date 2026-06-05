"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, User, LogIn } from "lucide-react";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const from = params.get("from") || "/control-room";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!username || !password) return toast.error("Enter username and password");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.detail || "Invalid credentials");
        return;
      }
      toast.success("Welcome back, Yash.");
      router.replace(from);
      router.refresh();
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-6 grain">
      <div className="absolute -z-10 rounded-full blur-[140px] opacity-40 pointer-events-none" style={{ width: 600, height: 600, left: "-10%", top: "10%", background: "radial-gradient(closest-side, rgba(255,95,31,0.5), rgba(255,95,31,0) 70%)" }} />
      <div className="relative w-full max-w-md">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--accent)] text-black font-display text-2xl leading-none mb-6">Y</span>
          <div className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">Control Room</div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">Sign <span style={{ color: "var(--accent)" }}>in</span></h1>
        </div>
        <form onSubmit={submit} className="space-y-7" data-testid="admin-login-form">
          <label className="block">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2"><User size={12} /> Username</span>
            <input autoFocus value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Yash Bakarania" className="adm-input mt-2" data-cursor="text" data-testid="admin-login-username-input" />
          </label>
          <label className="block">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2 justify-between">
              <span className="flex items-center gap-2"><Lock size={12} /> Password</span>
              <button type="button" onClick={() => setShow((v) => !v)} className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] hover:text-[var(--ink)]" data-testid="admin-login-toggle-password-btn">{show ? "Hide" : "Show"}</button>
            </span>
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="adm-input mt-2" data-cursor="text" data-testid="admin-login-password-input" />
          </label>
          <button type="submit" disabled={busy} className={`btn-solid w-full justify-center ${busy ? "opacity-70 cursor-wait" : ""}`} data-cursor-label="sign in" data-testid="admin-login-submit-btn">{busy ? "Signing in…" : (<>Sign In <LogIn size={14} /></>)}</button>
          <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] text-center pt-3">Restricted area · admin access only</p>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
      <LoginForm />
    </Suspense>
  );
}
