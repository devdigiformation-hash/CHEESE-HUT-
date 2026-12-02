"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  ChefHat,
  ClipboardList,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Settings,
  Tag,
  Truck,
  Users,
  UserCog,
  UtensilsCrossed,
} from "lucide-react";
import type { SessionUser } from "@/lib/types";

const ADMIN_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/delivery", label: "Delivery", icon: Truck },
  { href: "/admin/promotions", label: "Promotions", icon: Tag },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/content", label: "Content & FAQs", icon: FileText },
  { href: "/admin/staff", label: "Staff & Audit", icon: UserCog },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/kitchen", label: "Kitchen Display", icon: ChefHat },
];

export function AdminNav({
  user,
  dbDriver,
}: {
  user: SessionUser;
  dbDriver: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="no-print w-full shrink-0 border-b border-white/10 bg-[#0D0D12] lg:min-h-screen lg:w-64 lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <img
            src="/images/cheese-hut-logo.png"
            alt="Cheese Hut"
            className="h-9 w-auto"
          />
          <div>
            <p className="text-sm font-black text-white">Cheese Hut</p>
            <p className="text-[10px] font-bold uppercase text-amber-400">
              {user.role} Portal
            </p>
          </div>
        </Link>
        <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] uppercase text-zinc-300">
          {dbDriver}
        </span>
      </div>

      <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:p-3">
        {ADMIN_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-amber-400/15 text-amber-300"
                  : "text-zinc-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden space-y-2 border-t border-white/10 p-4 lg:block">
        <p className="truncate text-xs font-semibold text-white">{user.name}</p>
        <p className="truncate text-[11px] text-zinc-400">{user.email}</p>
        <div className="flex gap-2 pt-2">
          <Link
            href="/"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <Home className="h-3.5 w-3.5" />
            Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-red-500/35 bg-red-500/10 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Exit
          </button>
        </div>
      </div>
    </aside>
  );
}
