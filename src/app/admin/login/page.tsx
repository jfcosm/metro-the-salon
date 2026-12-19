"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@metrothesalon.net");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-page)] px-4 py-12 text-[var(--text-primary)]">
      <div className="swiss-panel-strong w-full max-w-md p-8">
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4">
          <span className="font-sans text-sm font-bold uppercase tracking-tight">
            METRO STUDIO · CMS
          </span>
          <Link
            href="/"
            className="swiss-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            ← WEBSITE
          </Link>
        </div>

        <h1 className="swiss-heading mt-6 text-3xl uppercase">
          Studio Admin Portal
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Manage appointments, bridal leads, rates, artists, and all site content.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="swiss-mono block text-[var(--text-muted)]"
            >
              STAFF EMAIL
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="swiss-mono block text-[var(--text-muted)]"
            >
              PASSWORD
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1.5 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rule-strong)]"
            />
          </div>

          {error && <p className="font-mono text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-botanical swiss-mono w-full py-3.5 disabled:opacity-60"
          >
            {loading ? "SIGNING IN..." : "SIGN IN TO STUDIO PORTAL →"}
          </button>
        </form>

        <div className="mt-6 border border-[var(--rule)] bg-[var(--bg-subtle)] p-3.5 font-mono text-[11px] text-[var(--text-secondary)]">
          <p className="font-semibold text-[var(--text-primary)]">
            DEV CREDENTIALS:
          </p>
          <p className="mt-1">admin@metrothesalon.net / Metro@1960!</p>
        </div>
      </div>
    </div>
  );
}
