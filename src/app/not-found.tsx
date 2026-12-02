import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 pt-24 text-center">
      <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
        404 • Not Found
      </span>
      <h1 className="mt-2 text-4xl font-black text-white">Page Not Found</h1>
      <p className="mt-3 text-sm text-zinc-400">
        The Cheese Hut page or menu item you requested could not be found.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="ch-gold-gradient rounded-xl px-5 py-2.5 text-sm font-extrabold text-black">
          Return Home
        </Link>
        <Link href="/menu" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white">
          Explore Menu
        </Link>
      </div>
    </div>
  );
}
