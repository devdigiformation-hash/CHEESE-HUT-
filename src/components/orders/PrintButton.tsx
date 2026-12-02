"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintButton({ label = "Print Receipt" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
    >
      <Printer className="h-4 w-4" />
      {label}
    </button>
  );
}
