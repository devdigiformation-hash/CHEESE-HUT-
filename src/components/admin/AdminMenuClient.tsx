"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CheckCircle2, XCircle } from "lucide-react";
import { formatPkr } from "@/lib/config";
import type { CategoryDTO, ProductDTO, SpiceLevel } from "@/lib/types";

export function AdminMenuClient({
  categories,
  initialProducts,
}: {
  categories: CategoryDTO[];
  initialProducts: ProductDTO[];
}) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [shortDesc, setShortDesc] = useState("");
  const [longDesc, setLongDesc] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [allergensText, setAllergensText] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/menu/pizza-signature.webp");
  const [basePricePkr, setBasePricePkr] = useState(950);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>("mild");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadForEdit = (p: ProductDTO) => {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setCategoryId(p.categoryId);
    setShortDesc(p.shortDesc);
    setLongDesc(p.longDesc);
    setIngredientsText(p.ingredientsText);
    setAllergensText(p.allergensText);
    setImageUrl(p.imageUrl);
    setBasePricePkr(p.basePricePkr);
    setSpiceLevel(p.spiceLevel);
    setIsFeatured(p.isFeatured);
    setIsVerified(p.isVerified);
    setMsg(null);
  };

  const resetForm = () => {
    setEditingId(undefined);
    setName("");
    setSlug("");
    setShortDesc("");
    setLongDesc("");
    setIngredientsText("");
    setAllergensText("");
    setBasePricePkr(950);
    setIsFeatured(false);
    setIsVerified(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingId,
        categoryId,
        slug:
          slug ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        name,
        shortDesc,
        longDesc: longDesc || shortDesc,
        ingredientsText,
        allergensText,
        imageUrl,
        basePricePkr: Number(basePricePkr),
        spiceLevel,
        isDemo: !isVerified,
        isVerified,
        isFeatured,
        active: true,
        available: true,
        sortOrder: 20,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setMsg(data.error || "Save failed");
    } else {
      setMsg("Saved product to database.");
      resetForm();
      router.refresh();
    }
  };

  const toggleAvail = async (p: ProductDTO) => {
    const res = await fetch("/api/admin/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: p.id, available: !p.available }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, available: !p.available } : x))
      );
      router.refresh();
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Product Editor Form */}
      <form onSubmit={handleSave} className="ch-card space-y-4 rounded-2xl p-5 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white">
            {editingId ? "Edit Product" : "Add Menu Item"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs text-amber-300 underline">
              New Item
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#121217] px-3 py-2 text-sm text-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Base Price (PKR) *</label>
            <input
              type="number"
              required
              min={0}
              value={basePricePkr}
              onChange={(e) => setBasePricePkr(Number(e.target.value))}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Spice Level</label>
            <select
              value={spiceLevel}
              onChange={(e) => setSpiceLevel(e.target.value as SpiceLevel)}
              className="w-full rounded-xl border border-white/15 bg-[#121217] px-3 py-2 text-sm text-white"
            >
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="medium">Medium</option>
              <option value="hot">Hot</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-300">Slug (lowercase-hyphens)</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="auto-generated if empty"
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-300">Image Path *</label>
          <input
            required
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-300">Short Description *</label>
          <input
            required
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-300">Ingredients & Allergens</label>
          <input
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            placeholder="Ingredients..."
            className="mb-2 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
          />
          <input
            value={allergensText}
            onChange={(e) => setAllergensText(e.target.value)}
            placeholder="Allergens (gluten, dairy, etc.)"
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
          />
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-zinc-300">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Featured on Home
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={isVerified}
              onChange={(e) => setIsVerified(e.target.checked)}
            />
            Owner Verified (Clears DEMO badge)
          </label>
        </div>

        {msg && <p className="text-xs font-bold text-amber-300">{msg}</p>}

        <button
          type="submit"
          disabled={saving}
          className="ch-gold-gradient inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold text-black"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Saving..." : editingId ? "Update Item" : "Save Menu Item"}
        </button>
      </form>

      {/* Existing Menu Table */}
      <div className="space-y-3 lg:col-span-7">
        {products.map((p) => (
          <div
            key={p.id}
            className="ch-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
          >
            <div className="flex items-center gap-3">
              <img src={p.imageUrl} alt={p.name} className="h-14 w-16 rounded-lg object-cover" />
              <div>
                <p className="text-sm font-extrabold text-white">{p.name}</p>
                <p className="text-xs text-zinc-400">
                  {p.categoryName} • {formatPkr(p.basePricePkr)} •{" "}
                  {p.isVerified ? "Verified" : "DEMO"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleAvail(p)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  p.available
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-red-500/15 text-red-300"
                }`}
              >
                {p.available ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Available
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" /> Out
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => loadForEdit(p)}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/10"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
