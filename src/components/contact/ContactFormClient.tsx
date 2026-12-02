"use client";

import React, { useState } from "react";
import { CheckCircle2, Send, ExternalLink } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/config";

export function ContactFormClient({
  whatsappNumber,
  canPersistWrites,
}: {
  whatsappNumber: string;
  canPersistWrites: boolean;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit inquiry");
      } else {
        setSubmitted(true);
        setName("");
        setPhone("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error while sending message");
    } finally {
      setLoading(false);
    }
  };

  const waFallbackUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Assalam-o-Alaikum Cheese Hut! Inquiry (${subject || "General"}): ${message || "Please assist me."}`
  );

  if (submitted) {
    return (
      <div className="ch-card rounded-2xl p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
        <h3 className="mt-3 text-xl font-extrabold text-white">Inquiry Received</h3>
        <p className="mt-2 text-sm text-zinc-300">
          Thank you for reaching out. Your inquiry has been recorded in our admin queue.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="ch-gold-gradient mt-5 rounded-xl px-5 py-2.5 text-xs font-extrabold text-black"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="ch-card space-y-4 rounded-2xl p-6">
      <h2 className="text-xl font-extrabold text-white">Send an Inquiry</h2>

      {!canPersistWrites && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 p-3 text-xs text-amber-200">
          Preview Demo Mode: database storage is offline until PostgreSQL is connected. Use the WhatsApp button below for direct communication.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cnt-name" className="mb-1 block text-xs font-semibold text-zinc-300">
            Name *
          </label>
          <input
            id="cnt-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label htmlFor="cnt-phone" className="mb-1 block text-xs font-semibold text-zinc-300">
            Pakistan Mobile *
          </label>
          <input
            id="cnt-phone"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cnt-email" className="mb-1 block text-xs font-semibold text-zinc-300">
            Email (Optional)
          </label>
          <input
            id="cnt-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label htmlFor="cnt-subject" className="mb-1 block text-xs font-semibold text-zinc-300">
            Subject *
          </label>
          <input
            id="cnt-subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Catering, order question, feedback..."
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cnt-msg" className="mb-1 block text-xs font-semibold text-zinc-300">
          Message *
        </label>
        <textarea
          id="cnt-msg"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        {canPersistWrites && (
          <button
            type="submit"
            disabled={loading}
            className="ch-gold-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-extrabold text-black"
          >
            <Send className="h-4 w-4" />
            {loading ? "Sending..." : "Submit Inquiry"}
          </button>
        )}
        <a
          href={waFallbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-xs font-black text-[#052E16]"
        >
          Message via WhatsApp
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </form>
  );
}
