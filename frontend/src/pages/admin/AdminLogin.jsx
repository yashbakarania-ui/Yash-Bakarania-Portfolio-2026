import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Lock, User, LogIn } from "lucide-react";
import { useAdminAuth } from "./AdminAuthContext";
import { toast } from "sonner";

const AdminLogin = () => {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/control-room";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error("Enter username and password");
      return;
    }
    setBusy(true);
    try {
      await login(username, password);
      toast.success("Welcome back, Yash.");
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.detail || "Invalid credentials";
      toast.error(typeof msg === "string" ? msg : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-6 grain">
      <div
        className="absolute -z-10 rounded-full blur-[140px] opacity-40 pointer-events-none"
        style={{
          width: 600, height: 600, left: "-10%", top: "10%",
          background:
            "radial-gradient(closest-side, rgba(255,95,31,0.5), rgba(255,95,31,0) 70%)"
        }}
      />
      <div className="relative w-full max-w-md">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--accent)] text-black font-display text-2xl leading-none mb-6">
            Y
          </span>
          <div className="font-mono text-[11px] tracking-[0.3em] uppercase text-[var(--ink-muted)] mb-3">
            Control Room
          </div>
          <h1 className="font-display text-5xl md:text-6xl uppercase leading-[0.95]">
            Sign <span style={{ color: "var(--accent)" }}>in</span>
          </h1>
        </div>

        <form onSubmit={submit} className="space-y-7">
          <label className="block">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2">
              <User size={12} /> Username
            </span>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Yash Bakarania"
              className="adm-input"
              data-cursor="text"
            />
          </label>
          <label className="block">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-2 justify-between">
              <span className="flex items-center gap-2"><Lock size={12} /> Password</span>
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
              >
                {show ? "Hide" : "Show"}
              </button>
            </span>
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="adm-input"
              data-cursor="text"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className={`btn-solid w-full justify-center ${busy ? "opacity-70 cursor-wait" : ""}`}
            data-cursor-label="sign in"
          >
            {busy ? "Signing in…" : (<>Sign In <LogIn size={14} /></>)}
          </button>

          <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] text-center pt-3">
            Restricted area · admin access only
          </p>
        </form>
      </div>

      <style>{`
        .adm-input {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid var(--line);
          color: var(--ink);
          font-family: 'Space Grotesk', sans-serif;
          font-size: 18px;
          padding: 14px 0;
          outline: none;
          transition: border-color 280ms ease;
          margin-top: 8px;
        }
        .adm-input::placeholder { color: rgba(168,162,158,0.6); }
        .adm-input:focus { border-color: var(--accent); }
      `}</style>
    </div>
  );
};

export default AdminLogin;
