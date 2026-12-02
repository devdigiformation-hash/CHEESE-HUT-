"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { FaqItem, InquiryDTO } from "@/lib/types";

export function AdminContentClient({
  aboutBlock,
  standardsBlock,
  initialFaqs,
  inquiries,
}: {
  aboutBlock: { title: string; body: string } | null;
  standardsBlock: { title: string; body: string } | null;
  initialFaqs: FaqItem[];
  inquiries: InquiryDTO[];
}) {
  const router = useRouter();
  const [aboutTitle, setAboutTitle] = useState(aboutBlock?.title || "");
  const [aboutBody, setAboutBody] = useState(aboutBlock?.body || "");
  const [stdTitle, setStdTitle] = useState(standardsBlock?.title || "");
  const [stdBody, setStdBody] = useState(standardsBlock?.body || "");
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [msg, setMsg] = useState<string | null>(null);

  const saveBlock = async (key: string, title: string, body: string) => {
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "content", key, title, body }),
    });
    const data = await res.json();
    setMsg(res.ok ? `Saved "${key}"` : data.error || "Save failed");
    if (res.ok) router.refresh();
  };

  const saveAllFaqs = async () => {
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "faqs", faqs }),
    });
    const data = await res.json();
    setMsg(res.ok ? "Saved FAQs" : data.error || "Failed to save FAQs");
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-8">
      {msg && <p className="text-xs font-bold text-amber-300">{msg}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ch-card space-y-3 rounded-2xl p-5">
          <h2 className="text-base font-extrabold text-white">About Story Block</h2>
          <input
            value={aboutTitle}
            onChange={(e) => setAboutTitle(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
          />
          <textarea
            rows={4}
            value={aboutBody}
            onChange={(e) => setAboutBody(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => saveBlock("about_story", aboutTitle, aboutBody)}
            className="ch-gold-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-black"
          >
            <Save className="h-3.5 w-3.5" /> Save Story
          </button>
        </div>

        <div className="ch-card space-y-3 rounded-2xl p-5">
          <h2 className="text-base font-extrabold text-white">Kitchen Standards Block</h2>
          <input
            value={stdTitle}
            onChange={(e) => setStdTitle(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
          />
          <textarea
            rows={4}
            value={stdBody}
            onChange={(e) => setStdBody(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => saveBlock("ingredient_standards", stdTitle, stdBody)}
            className="ch-gold-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-black"
          >
            <Save className="h-3.5 w-3.5" /> Save Standards
          </button>
        </div>
      </div>

      {/* FAQs Editor */}
      <div className="ch-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-white">Editable FAQs</h2>
          <button
            type="button"
            onClick={saveAllFaqs}
            className="ch-gold-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-black"
          >
            <Save className="h-3.5 w-3.5" /> Save All FAQs
          </button>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={faq.id} className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3">
              <input
                value={faq.question}
                onChange={(e) =>
                  setFaqs((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, question: e.target.value } : x))
                  )
                }
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-1.5 text-xs font-bold text-white"
              />
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) =>
                  setFaqs((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, answer: e.target.value } : x))
                  )
                }
                className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-zinc-300"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Customer Inquiries */}
      <div className="ch-card rounded-2xl p-5">
        <h2 className="mb-4 text-base font-extrabold text-white">
          Contact Form Inquiries ({inquiries.length})
        </h2>
        {inquiries.length === 0 ? (
          <p className="text-xs text-zinc-400">No inquiries submitted yet.</p>
        ) : (
          <div className="divide-y divide-white/10 text-xs">
            {inquiries.map((inq) => (
              <div key={inq.id} className="py-3">
                <p className="font-bold text-white">
                  {inq.subject} — {inq.name} ({inq.phone})
                </p>
                <p className="mt-1 text-zinc-300">{inq.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
