import { DEFAULT_BUSINESS_SETTINGS, normalizePakistanPhone } from "../config";
import type {
  BusinessSettingsDTO,
  CategoryDTO,
  DeliveryZoneDTO,
  FaqItem,
  InventoryItemDTO,
  ModifierGroupDTO,
  OrderDTO,
  ProductDTO,
  PromotionDTO,
  SpiceLevel,
} from "../types";
import {
  SEED_CATEGORIES,
  SEED_CONTENT_BLOCKS,
  SEED_DELIVERY_ZONES,
  SEED_FAQS,
  SEED_INVENTORY,
  SEED_MODIFIER_GROUPS,
  SEED_PRODUCTS,
  SEED_PROMOTIONS,
} from "./seed-data";

export function getSnapshotCategories(): CategoryDTO[] {
  return SEED_CATEGORIES.map((c) => ({ ...c }));
}

export function getSnapshotModifierGroups(): ModifierGroupDTO[] {
  return SEED_MODIFIER_GROUPS.map((g) => ({
    ...g,
    modifiers: g.modifiers.map((m) => ({
      ...m,
      groupId: g.id,
      active: true,
    })),
  }));
}

export function getSnapshotProducts(): ProductDTO[] {
  const catMap = new Map(SEED_CATEGORIES.map((c) => [c.id, c]));
  return SEED_PRODUCTS.map((p) => {
    const cat = catMap.get(p.categoryId);
    return {
      id: p.id,
      categoryId: p.categoryId,
      categorySlug: cat?.slug ?? "pizza",
      categoryName: cat?.name ?? "Pizza",
      slug: p.slug,
      name: p.name,
      shortDesc: p.shortDesc,
      longDesc: p.longDesc,
      ingredientsText: p.ingredientsText,
      allergensText: p.allergensText,
      dietaryTags: p.dietaryTags,
      imageUrl: p.imageUrl,
      gallery: [...p.gallery],
      basePricePkr: p.basePricePkr,
      spiceLevel: p.spiceLevel as SpiceLevel,
      prepTimeMin: p.prepTimeMin,
      isDemo: p.isDemo,
      isVerified: p.isVerified,
      isFeatured: p.isFeatured,
      active: p.active,
      available: p.available,
      sortOrder: p.sortOrder,
      variants: p.variants.map((v) => ({
        ...v,
        productId: p.id,
        active: true,
      })),
    };
  });
}

export function getSnapshotDeliveryZones(): DeliveryZoneDTO[] {
  return SEED_DELIVERY_ZONES.map((z) => ({ ...z }));
}

export function getSnapshotPromotions(): PromotionDTO[] {
  return SEED_PROMOTIONS.map((p) => ({ ...p }));
}

export function getSnapshotBusinessSettings(): BusinessSettingsDTO {
  return { ...DEFAULT_BUSINESS_SETTINGS };
}

export function getSnapshotFaqs(): FaqItem[] {
  return SEED_FAQS.map((f) => ({ ...f }));
}

export function getSnapshotInventory(): InventoryItemDTO[] {
  const now = new Date().toISOString();
  return SEED_INVENTORY.map((i) => ({ ...i, updatedAt: now }));
}

export function getSnapshotContentBlock(key: string): { key: string; title: string; body: string; metaJson: string } | null {
  const found = SEED_CONTENT_BLOCKS.find((b) => b.key === key);
  return found ? { ...found } : null;
}

export function getSnapshotDemoOrders(): OrderDTO[] {
  const now = new Date().toISOString();
  return [
    {
      id: "ord-demo-1",
      orderNumber: "CH-2026-0001",
      userId: "usr-customer",
      customerName: "Tariq Mahmood (Demo)",
      customerPhone: "03001234567",
      customerEmail: null,
      orderType: "delivery",
      deliveryZoneId: "zone-central",
      deliveryZoneName: "Central Commercial & Nearby Sectors [DEMO]",
      deliveryAddress: "House 14-B, Street 3, Demo Sector",
      notes: "Seeded demonstration order",
      status: "preparing",
      paymentMethod: "cod",
      paymentStatus: "pending",
      promoCode: null,
      subtotalPkr: 2240,
      deliveryFeePkr: 150,
      discountPkr: 0,
      taxPkr: 0,
      totalPkr: 2390,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
      items: [
        {
          id: "oi-demo-1a",
          productId: "prod-cheese-hut-supreme",
          productSlug: "cheese-hut-supreme-pizza",
          productName: "Cheese Hut Supreme Pizza",
          variantName: 'Medium (10")',
          modifiers: [{ id: "mod-extra-cheese", name: "Extra Mozzarella Melt [DEMO]", pricePkr: 220 }],
          unitPricePkr: 1870,
          quantity: 1,
          lineTotalPkr: 1870,
          notes: null,
        },
        {
          id: "oi-demo-1b",
          productId: "prod-golden-french-fries",
          productSlug: "golden-salted-french-fries",
          productName: "Golden Crispy French Fries",
          variantName: "Regular Bowl",
          modifiers: [],
          unitPricePkr: 370,
          quantity: 1,
          lineTotalPkr: 370,
          notes: null,
        },
      ],
      statusEvents: [
        { id: "evt-1", status: "preparing", note: "Seeded demo status", actorId: "usr-owner", createdAt: now },
      ],
    },
    {
      id: "ord-demo-2",
      orderNumber: "CH-2026-0002",
      userId: null,
      customerName: "Hamza Ali (Demo)",
      customerPhone: "03215099156",
      customerEmail: null,
      orderType: "pickup",
      deliveryZoneId: null,
      deliveryZoneName: null,
      deliveryAddress: null,
      notes: "Seeded demonstration pickup order",
      status: "confirmed",
      paymentMethod: "cop",
      paymentStatus: "pending",
      promoCode: null,
      subtotalPkr: 1210,
      deliveryFeePkr: 0,
      discountPkr: 0,
      taxPkr: 0,
      totalPkr: 1210,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
      items: [
        {
          id: "oi-demo-2a",
          productId: "prod-crispy-zinger-burger",
          productSlug: "golden-crispy-zinger-burger",
          productName: "Golden Crispy Zinger Burger",
          variantName: "Single Fillet",
          modifiers: [{ id: "mod-addon-cola", name: "Chilled Soft Drink 345ml [DEMO]", pricePkr: 150 }],
          unitPricePkr: 740,
          quantity: 1,
          lineTotalPkr: 740,
          notes: null,
        },
      ],
      statusEvents: [
        { id: "evt-2", status: "confirmed", note: "Seeded demo status", actorId: "usr-owner", createdAt: now },
      ],
    },
  ];
}

export function findSnapshotOrderForTracking(orderNumber: string, phone: string): OrderDTO | null {
  const norm = normalizePakistanPhone(phone);
  if (!norm) return null;
  const target = orderNumber.trim().toUpperCase();
  return (
    getSnapshotDemoOrders().find(
      (o) => o.orderNumber.toUpperCase() === target && normalizePakistanPhone(o.customerPhone) === norm
    ) ?? null
  );
}
