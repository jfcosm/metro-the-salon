"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2, ArrowLeft } from "lucide-react";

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
    <div className="flex min-h-dvh items-center justify-center bg-[#091814] px-4 py-12 text-[#f5f0e6]">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#10241e] p-8 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d4a672] bg-[#0a1f19] font-serif text-xl font-semibold text-[#d4a672]">
            M
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#b7c4be] hover:text-[#d4a672]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>
        </div>

        <h1 className="mt-6 font-serif text-3xl font-semibold">
          Metro Admin &amp; CMS
        </h1>
        <p className="mt-1 text-xs text-[#b7c4be]">
          Manage appointments, bridal enquiries, rates, team, and website content.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#c8d3ce]">
              Staff Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#091814] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4a672]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#c8d3ce]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#091814] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4a672]"
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-copper flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Sign In to Studio Portal
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-[#d4a672]/25 bg-[#091814]/70 p-3.5 text-[11px] text-[#b7c4be]">
          <p className="font-semibold text-[#d4a672]">Default Dev Credentials:</p>
          <p className="mt-1 font-mono">admin@metrothesalon.net / Metro@1960!</p>
        </div>
      </div>
    </div>
  );
}
