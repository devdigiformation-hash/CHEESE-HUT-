import React from "react";
import { getFaqs } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "FAQs",
  description: "Frequently asked questions about Cheese Hut ordering, delivery, pickup, allergens, and owner verification.",
};

export default async function FaqPage() {
  const faqs = await getFaqs();

  return (
    <div className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-white/10 pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Help & Disclosures
        </span>
        <h1 className="mt-1 text-3xl font-black text-white sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Editable in Admin → Content. Reflects current verified policies and pre-launch notices.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq) => (
          <details
            key={faq.id}
            open
            className="ch-card group rounded-2xl p-5"
          >
            <summary className="cursor-pointer list-none text-base font-extrabold text-white">
              <span className="mr-2 rounded bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                {faq.category}
              </span>
              {faq.question}
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
