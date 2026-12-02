"use client";

import React, { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import type { CartItem, CartModifierSelection, SpiceLevel } from "@/lib/types";

interface AddToCartInput {
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl: string;
  variantId?: string;
  variantName?: string;
  spiceLevel?: SpiceLevel;
  modifiers: CartModifierSelection[];
  unitPricePkr: number;
  quantity?: number;
  notes?: string;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  totalCount: number;
  subtotalPkr: number;
  addItem: (input: AddToCartInput) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "cheese_hut_cart_v1";
const CART_EVENT = "cheese-hut-cart-updated";
const EMPTY_ITEMS: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedParsed: CartItem[] = EMPTY_ITEMS;

function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_ITEMS;
}

function subscribeCart(cb: () => void) {
  const onUpdate = () => cb();
  window.addEventListener("storage", onUpdate);
  window.addEventListener(CART_EVENT, onUpdate);
  return () => {
    window.removeEventListener("storage", onUpdate);
    window.removeEventListener(CART_EVENT, onUpdate);
  };
}

function writeCartStorage(next: CartItem[]) {
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedParsed = next;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

const CartContext = createContext<CartContextValue | null>(null);

function makeItemKey(input: AddToCartInput): string {
  const modKey = [...input.modifiers]
    .map((m) => m.id)
    .sort()
    .join(",");
  return `${input.productId}::${input.variantId ?? "base"}::${modKey}::${input.spiceLevel ?? ""}::${(input.notes ?? "").trim()}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  const addItem = useCallback((input: AddToCartInput) => {
    const qtyToAdd = Math.max(1, Math.min(50, input.quantity ?? 1));
    const key = makeItemKey(input);
    const prev = getCartSnapshot();
    const existing = prev.find((i) => i.key === key);
    const next = existing
      ? prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(50, i.quantity + qtyToAdd) } : i
        )
      : [
          ...prev,
          {
            key,
            productId: input.productId,
            productSlug: input.productSlug,
            productName: input.productName,
            imageUrl: input.imageUrl,
            variantId: input.variantId,
            variantName: input.variantName,
            spiceLevel: input.spiceLevel,
            modifiers: input.modifiers,
            unitPricePkr: input.unitPricePkr,
            quantity: qtyToAdd,
            notes: input.notes,
          },
        ];
    writeCartStorage(next);
    setDrawerOpen(true);
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    const prev = getCartSnapshot();
    if (quantity <= 0) {
      writeCartStorage(prev.filter((i) => i.key !== key));
      return;
    }
    const clamped = Math.min(50, quantity);
    writeCartStorage(prev.map((i) => (i.key === key ? { ...i, quantity: clamped } : i)));
  }, []);

  const removeItem = useCallback((key: string) => {
    const prev = getCartSnapshot();
    writeCartStorage(prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage([]);
  }, []);

  const totalCount = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const subtotalPkr = useMemo(
    () => items.reduce((s, i) => s + i.unitPricePkr * i.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      drawerOpen,
      setDrawerOpen,
      totalCount,
      subtotalPkr,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, hydrated, drawerOpen, totalCount, subtotalPkr, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
