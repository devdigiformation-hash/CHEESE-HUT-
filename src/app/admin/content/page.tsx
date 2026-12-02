import React from "react";
import { AdminContentClient } from "@/components/admin/AdminContentClient";
import { listInquiries } from "@/lib/db/admin-repository";
import { getContentBlock, getFaqs } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const [aboutBlock, standardsBlock, faqs, inquiries] = await Promise.all([
    getContentBlock("about_story"),
    getContentBlock("ingredient_standards"),
    getFaqs(),
    listInquiries(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
          CMS & Customer Messages
        </span>
        <h1 className="mt-1 text-3xl font-black text-white">Content & FAQs</h1>
      </div>
      <AdminContentClient
        aboutBlock={aboutBlock}
        standardsBlock={standardsBlock}
        initialFaqs={faqs}
        inquiries={inquiries}
      />
    </div>
  );
}
