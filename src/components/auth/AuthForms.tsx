"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, LogIn, UserPlus } from "lucide-react";

export function LoginForm({
  canPersistWrites,
  isDemoMode,
  nextUrl = "/",
}: {
  canPersistWrites: boolean;
  isDemoMode: boolean;
  nextUrl?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        setLoading(false);
        return;
      }
      const role = data.user?.role;
      if (nextUrl && nextUrl !== "/") {
        router.push(nextUrl);
      } else if (role === "kitchen") {
        router.push("/kitchen");
      } else if (["owner", "manager", "cashier", "delivery"].includes(role)) {
        router.push("/admin");
      } else {
        router.push("/account");
      }
      router.refresh();
    } catch {
      setError("Network error during sign in");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ch-card space-y-5 rounded-3xl p-6 sm:p-8">
      <div>
        <h1 className="text-2xl font-black text-white">Sign In</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Customer accounts, staff admin portal, and kitchen display login.
        </p>
      </div>

      {!canPersistWrites && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-200">
          <p className="flex items-center gap-1.5 font-bold text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Database Not Configured
          </p>
          <p className="mt-1">
            Connect PostgreSQL (<code>DATABASE_URL</code>) in Vercel Environment Variables to enable customer & staff sign-in.
          </p>
        </div>
      )}

      {canPersistWrites && isDemoMode && (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] text-zinc-300">
          Local Demo DB active. Staff & customer seed accounts are documented in{" "}
          <code>README.md</code> and <code>DEPLOYMENT_CHECKLIST.md</code>.
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="mb-1 block text-xs font-semibold text-zinc-300">
          Email Address
        </label>
        <input
          id="login-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="mb-1 block text-xs font-semibold text-zinc-300">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !canPersistWrites}
        data-testid="login-submit"
        className="ch-gold-gradient flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold text-black disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
        Sign In
      </button>

      <p className="text-center text-xs text-zinc-400">
        New customer?{" "}
        <Link href="/register" className="font-bold text-amber-300 hover:underline">
          Create an Account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ canPersistWrites }: { canPersistWrites: boolean }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Network error during registration");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ch-card space-y-4 rounded-3xl p-6 sm:p-8">
      <div>
        <h1 className="text-2xl font-black text-white">Create Customer Account</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Save your Pakistan mobile number and view all your orders in one place.
        </p>
      </div>

      {!canPersistWrites && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-200">
          Customer registration is disabled in Preview Demo Mode until PostgreSQL (<code>DATABASE_URL</code>) is configured.
        </div>
      )}

      <div>
        <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-zinc-300">
          Full Name
        </label>
        <input
          id="reg-name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div>
        <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-zinc-300">
          Email Address
        </label>
        <input
          id="reg-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div>
        <label htmlFor="reg-phone" className="mb-1 block text-xs font-semibold text-zinc-300">
          Pakistan Mobile
        </label>
        <input
          id="reg-phone"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="03XX-XXXXXXX"
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div>
        <label htmlFor="reg-password" className="mb-1 block text-xs font-semibold text-zinc-300">
          Password (min 8 chars)
        </label>
        <input
          id="reg-password"
          type="password"
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !canPersistWrites}
        className="ch-gold-gradient flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold text-black disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
        Register Account
      </button>

      <p className="text-center text-xs text-zinc-400">
        Already registered?{" "}
        <Link href="/login" className="font-bold text-amber-300 hover:underline">
          Sign In
        </Link>
      </p>
    </form>
  );
}
