"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 pt-24 text-center">
      <span className="text-xs font-bold uppercase tracking-widest text-red-400">
        Application Error
      </span>
      <h1 className="mt-2 text-3xl font-black text-white">Something went wrong</h1>
      <p className="mt-2 text-sm text-zinc-400">
        {error.message || "An unexpected error occurred."}
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="ch-gold-gradient rounded-xl px-5 py-2.5 text-sm font-extrabold text-black"
        >
          Try Again
        </button>
        <Link href="/" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white">
          Home
        </Link>
      </div>
    </div>
  );
}
