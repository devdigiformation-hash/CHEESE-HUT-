"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, User, X, ShieldCheck } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import type { SessionUser } from "@/lib/types";
import { isStaffRole } from "@/lib/config";

const NAV_LINKS = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "Our Story" },
  { href: "/order", label: "Order Online" },
  { href: "/gallery", label: "Gallery" },
  { href: "/track-order", label: "Track Order" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({
  user,
  isDemoMode,
}: {
  user: SessionUser | null;
  isDemoMode: boolean;
}) {
  const pathname = usePathname();
  const { totalCount, setDrawerOpen } = useCart();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/kitchen")) {
    return null;
  }

  return (
    <header className="no-print ch-glass fixed top-0 right-0 left-0 z-40 h-[68px] border-b border-white/10">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Single Top-Left Brand Mark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg py-1 pr-2 transition hover:opacity-90"
          aria-label="Cheese Hut Home"
        >
          <img
            src="/images/cheese-hut-logo.png"
            alt="Cheese Hut logo"
            className="h-11 w-auto object-contain"
          />
          <div className="hidden sm:block">
            <span className="block text-sm font-black tracking-wide text-white">
              CHEESE <span className="text-amber-400">HUT</span>
            </span>
            <span className="block text-[10px] font-medium tracking-wider text-zinc-400">
              PIZZA • BURGERS • SHAWARMA
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-amber-400/15 text-amber-300"
                    : "text-zinc-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {isDemoMode && (
            <span
              title="Preview catalog with illustrative PKR demo pricing pending owner verification"
              className="hidden rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 md:inline-flex"
            >
              Demo Preview
            </span>
          )}

          {user ? (
            <Link
              href={isStaffRole(user.role) ? "/admin" : "/account"}
              className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10 sm:inline-flex"
            >
              {isStaffRole(user.role) ? (
                <ShieldCheck className="h-4 w-4 text-amber-400" />
              ) : (
                <User className="h-4 w-4 text-amber-400" />
              )}
              <span>{isStaffRole(user.role) ? "Admin" : user.name.split(" ")[0]}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10 sm:inline-flex"
            >
              <User className="h-4 w-4 text-zinc-300" />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open cart (${totalCount} items)`}
            data-testid="navbar-cart-button"
            className="relative inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-400/15 px-3.5 py-2 text-sm font-bold text-amber-300 transition hover:bg-amber-400/25"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span
              data-testid="navbar-cart-count"
              className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1.5 text-xs font-black text-black"
            >
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOpenPath((cur) => (cur === pathname ? null : pathname))}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 p-2 text-zinc-200 hover:bg-white/10 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-white/10 bg-[#0D0D12] px-4 py-4 shadow-2xl lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
                  pathname === item.href
                    ? "bg-amber-400/15 text-amber-300"
                    : "text-zinc-200 hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="my-2 border-t border-white/10" />
            <Link
              href="/cart"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/5"
            >
              View Full Cart ({totalCount})
            </Link>
            <Link
              href={user ? (isStaffRole(user.role) ? "/admin" : "/account") : "/login"}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-amber-300 hover:bg-white/5"
            >
              {user
                ? isStaffRole(user.role)
                  ? "Staff Admin Dashboard"
                  : "My Account"
                : "Sign In / Register"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
