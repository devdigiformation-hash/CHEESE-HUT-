import crypto from "node:crypto";
import { hashPassword } from "../auth";
import type {
  BusinessSettingsDTO,
  DeliveryZoneDTO,
  FaqItem,
  InventoryItemDTO,
  OrderDTO,
  PromotionDTO,
  SessionUser,
  UserRole,
} from "../types";
import { getSnapshotDemoOrders } from "./demo-snapshot";
import { getDb, requireWritableDb } from "./index";
import { listOrders, recordAuditLog } from "./repository";

function toBool(v: unknown): boolean {
  return v === true || v === 1 || v === "1" || v === "true";
}

function toIso(v: unknown): string {
  if (v instanceof Date) return v.toISOString();
  return String(v ?? new Date().toISOString());
}

export async function getAdminOverviewStats() {
  const orders = await listOrders({ limit: 500 });
  const todayStr = new Date().toISOString().slice(0, 10);

  const nonCanceled = orders.filter((o) => o.status !== "canceled");
  const todayOrders = nonCanceled.filter((o) => o.createdAt.slice(0, 10) === todayStr);
  const openOrders = orders.filter((o) => !["completed", "canceled"].includes(o.status));
  const totalSalesPkr = nonCanceled.reduce((acc, o) => acc + o.totalPkr, 0);
  const todaySalesPkr = todayOrders.reduce((acc, o) => acc + o.totalPkr, 0);
  const avgOrderValuePkr = nonCanceled.length > 0 ? Math.round(totalSalesPkr / nonCanceled.length) : 0;

  const itemCounts = new Map<string, { name: string; count: number; revenuePkr: number }>();
  for (const o of nonCanceled) {
    for (const it of o.items) {
      const prev = itemCounts.get(it.productName) ?? { name: it.productName, count: 0, revenuePkr: 0 };
      prev.count += it.quantity;
      prev.revenuePkr += it.lineTotalPkr;
      itemCounts.set(it.productName, prev);
    }
  }
  const popularItems = [...itemCounts.values()].sort((a, b) => b.count - a.count).slice(0, 6);

  return {
    totalOrders: orders.length,
    todayOrdersCount: todayOrders.length,
    todaySalesPkr,
    openOrdersCount: openOrders.length,
    totalSalesPkr,
    avgOrderValuePkr,
    popularItems,
    recentOrders: orders.slice(0, 10),
  };
}

export async function upsertProduct(
  input: {
    id?: string;
    categoryId: string;
    slug: string;
    name: string;
    shortDesc: string;
    longDesc: string;
    ingredientsText: string;
    allergensText: string;
    dietaryTags: string;
    imageUrl: string;
    basePricePkr: number;
    spiceLevel: string;
    prepTimeMin?: number | null;
    isDemo: boolean;
    isVerified: boolean;
    isFeatured: boolean;
    active: boolean;
    available: boolean;
    sortOrder: number;
  },
  actor: SessionUser
) {
  const db = await requireWritableDb();
  const now = new Date().toISOString();
  const id = input.id || `prod-${crypto.randomUUID().slice(0, 8)}`;

  const existing = await db.query<Record<string, unknown>>(`SELECT id FROM products WHERE id = $1`, [id]);
  if (existing[0]) {
    await db.execute(
      `UPDATE products SET
        category_id=$1, slug=$2, name=$3, short_desc=$4, long_desc=$5,
        ingredients_text=$6, allergens_text=$7, dietary_tags=$8, image_url=$9,
        base_price_pkr=$10, spice_level=$11, prep_time_min=$12, is_demo=$13,
        is_verified=$14, is_featured=$15, active=$16, available=$17, sort_order=$18, updated_at=$19
       WHERE id=$20`,
      [
        input.categoryId,
        input.slug,
        input.name,
        input.shortDesc,
        input.longDesc,
        input.ingredientsText,
        input.allergensText,
        input.dietaryTags,
        input.imageUrl,
        input.basePricePkr,
        input.spiceLevel,
        input.prepTimeMin ?? null,
        input.isDemo,
        input.isVerified,
        input.isFeatured,
        input.active,
        input.available,
        input.sortOrder,
        now,
        id,
      ]
    );
    await recordAuditLog(actor, "product.updated", "product", id, { name: input.name, basePricePkr: input.basePricePkr });
  } else {
    await db.execute(
      `INSERT INTO products (
        id, category_id, slug, name, short_desc, long_desc, ingredients_text, allergens_text,
        dietary_tags, image_url, gallery_json, base_price_pkr, spice_level, prep_time_min,
        is_demo, is_verified, is_featured, active, available, sort_order, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
      [
        id,
        input.categoryId,
        input.slug,
        input.name,
        input.shortDesc,
        input.longDesc,
        input.ingredientsText,
        input.allergensText,
        input.dietaryTags,
        input.imageUrl,
        JSON.stringify([input.imageUrl]),
        input.basePricePkr,
        input.spiceLevel,
        input.prepTimeMin ?? null,
        input.isDemo,
        input.isVerified,
        input.isFeatured,
        input.active,
        input.available,
        input.sortOrder,
        now,
        now,
      ]
    );
    await recordAuditLog(actor, "product.created", "product", id, { name: input.name });
  }
  return id;
}

export async function toggleProductAvailability(productId: string, available: boolean, actor: SessionUser) {
  const db = await requireWritableDb();
  await db.execute(`UPDATE products SET available = $1, updated_at = $2 WHERE id = $3`, [
    available,
    new Date().toISOString(),
    productId,
  ]);
  await recordAuditLog(actor, "product.availability_toggled", "product", productId, { available });
}

export async function upsertInventoryItem(
  item: Omit<InventoryItemDTO, "id" | "updatedAt"> & { id?: string },
  actor: SessionUser
) {
  const db = await requireWritableDb();
  const now = new Date().toISOString();
  const id = item.id || `inv-${crypto.randomUUID().slice(0, 8)}`;
  const existing = await db.query<Record<string, unknown>>(`SELECT id FROM inventory_items WHERE id = $1`, [id]);
  if (existing[0]) {
    await db.execute(
      `UPDATE inventory_items SET sku=$1, name=$2, unit=$3, quantity_on_hand=$4, low_stock_level=$5, notes=$6, updated_at=$7 WHERE id=$8`,
      [item.sku, item.name, item.unit, item.quantityOnHand, item.lowStockLevel, item.notes || null, now, id]
    );
    await recordAuditLog(actor, "inventory.updated", "inventory", id, { quantityOnHand: item.quantityOnHand });
  } else {
    await db.execute(
      `INSERT INTO inventory_items (id, sku, name, unit, quantity_on_hand, low_stock_level, notes, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, item.sku, item.name, item.unit, item.quantityOnHand, item.lowStockLevel, item.notes || null, now]
    );
    await recordAuditLog(actor, "inventory.created", "inventory", id, { name: item.name });
  }
  return id;
}

export async function upsertDeliveryZone(zone: DeliveryZoneDTO, actor: SessionUser) {
  const db = await requireWritableDb();
  const id = zone.id || `zone-${crypto.randomUUID().slice(0, 8)}`;
  const existing = await db.query<Record<string, unknown>>(`SELECT id FROM delivery_zones WHERE id = $1`, [id]);
  if (existing[0]) {
    await db.execute(
      `UPDATE delivery_zones SET name=$1, city=$2, fee_pkr=$3, min_order_pkr=$4, est_minutes=$5, is_demo=$6, active=$7 WHERE id=$8`,
      [zone.name, zone.city, zone.feePkr, zone.minOrderPkr, zone.estMinutes, zone.isDemo, zone.active, id]
    );
  } else {
    await db.execute(
      `INSERT INTO delivery_zones (id, name, city, fee_pkr, min_order_pkr, est_minutes, is_demo, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, zone.name, zone.city, zone.feePkr, zone.minOrderPkr, zone.estMinutes, zone.isDemo, zone.active]
    );
  }
  await recordAuditLog(actor, "delivery_zone.saved", "delivery_zone", id, { name: zone.name, feePkr: zone.feePkr });
  return id;
}

export async function upsertPromotion(promo: PromotionDTO, actor: SessionUser) {
  const db = await requireWritableDb();
  const id = promo.id || `promo-${crypto.randomUUID().slice(0, 8)}`;
  const code = promo.code.trim().toUpperCase();
  const existing = await db.query<Record<string, unknown>>(`SELECT id FROM promotions WHERE id = $1`, [id]);
  if (existing[0]) {
    await db.execute(
      `UPDATE promotions SET code=$1, description=$2, discount_type=$3, discount_value=$4, min_subtotal_pkr=$5, max_uses=$6, starts_at=$7, ends_at=$8, is_demo=$9, active=$10 WHERE id=$11`,
      [
        code,
        promo.description,
        promo.discountType,
        promo.discountValue,
        promo.minSubtotalPkr,
        promo.maxUses,
        promo.startsAt || null,
        promo.endsAt || null,
        promo.isDemo,
        promo.active,
        id,
      ]
    );
  } else {
    await db.execute(
      `INSERT INTO promotions (id, code, description, discount_type, discount_value, min_subtotal_pkr, max_uses, used_count, starts_at, ends_at, is_demo, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,0,$8,$9,$10,$11)`,
      [
        id,
        code,
        promo.description,
        promo.discountType,
        promo.discountValue,
        promo.minSubtotalPkr,
        promo.maxUses,
        promo.startsAt || null,
        promo.endsAt || null,
        promo.isDemo,
        promo.active,
      ]
    );
  }
  await recordAuditLog(actor, "promotion.saved", "promotion", id, { code });
  return id;
}

export async function saveBusinessSettings(settings: BusinessSettingsDTO, actor: SessionUser) {
  const db = await requireWritableDb();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE content_blocks SET meta_json = $1, updated_at = $2 WHERE key = $3`,
    [JSON.stringify(settings), now, "business_settings"]
  );
  await recordAuditLog(actor, "settings.updated", "business_settings", "business_settings", {
    whatsappVerified: settings.whatsappVerified,
    addressVerified: settings.addressVerified,
  });
}

export async function saveContentBlock(
  key: string,
  title: string,
  body: string,
  metaJson: string,
  actor: SessionUser
) {
  const db = await requireWritableDb();
  const now = new Date().toISOString();
  const existing = await db.query<Record<string, unknown>>(`SELECT key FROM content_blocks WHERE key = $1`, [key]);
  if (existing[0]) {
    await db.execute(
      `UPDATE content_blocks SET title=$1, body=$2, meta_json=$3, updated_at=$4 WHERE key=$5`,
      [title, body, metaJson, now, key]
    );
  } else {
    await db.execute(
      `INSERT INTO content_blocks (key, title, body, meta_json, updated_at) VALUES ($1,$2,$3,$4,$5)`,
      [key, title, body, metaJson, now]
    );
  }
  await recordAuditLog(actor, "content.updated", "content_block", key, { title });
}

export async function saveFaqs(faqs: FaqItem[], actor: SessionUser) {
  await saveContentBlock(
    "faqs",
    "Frequently Asked Questions",
    "Editable public FAQ entries.",
    JSON.stringify(faqs),
    actor
  );
}

export async function listCustomersSummary() {
  const orders = await listOrders({ limit: 500 });
  const map = new Map<
    string,
    { phone: string; name: string; ordersCount: number; totalSpentPkr: number; lastOrderAt: string }
  >();
  for (const o of orders) {
    const key = o.customerPhone;
    const prev = map.get(key) ?? {
      phone: o.customerPhone,
      name: o.customerName,
      ordersCount: 0,
      totalSpentPkr: 0,
      lastOrderAt: o.createdAt,
    };
    prev.ordersCount += 1;
    if (o.status !== "canceled") prev.totalSpentPkr += o.totalPkr;
    if (o.createdAt > prev.lastOrderAt) prev.lastOrderAt = o.createdAt;
    map.set(key, prev);
  }
  return [...map.values()].sort((a, b) => b.totalSpentPkr - a.totalSpentPkr);
}

export async function listStaffAccounts() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.query<Record<string, unknown>>(
    `SELECT id, email, name, phone, role, active, created_at FROM users ORDER BY role ASC, created_at ASC`
  );
  return rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    name: String(r.name),
    phone: r.phone ? String(r.phone) : null,
    role: String(r.role) as UserRole,
    active: toBool(r.active),
    createdAt: toIso(r.created_at),
  }));
}

export async function createOrUpdateStaffMember(
  input: { id?: string; email: string; name: string; phone?: string; role: UserRole; password?: string; active: boolean },
  actor: SessionUser
) {
  const db = await requireWritableDb();
  const now = new Date().toISOString();
  const id = input.id || `usr-${crypto.randomUUID().slice(0, 8)}`;
  const existing = await db.query<Record<string, unknown>>(`SELECT id FROM users WHERE id = $1`, [id]);

  if (existing[0]) {
    if (input.password && input.password.length >= 8) {
      await db.execute(
        `UPDATE users SET name=$1, phone=$2, role=$3, active=$4, password_hash=$5, updated_at=$6 WHERE id=$7`,
        [input.name, input.phone || null, input.role, input.active, hashPassword(input.password), now, id]
      );
    } else {
      await db.execute(
        `UPDATE users SET name=$1, phone=$2, role=$3, active=$4, updated_at=$5 WHERE id=$6`,
        [input.name, input.phone || null, input.role, input.active, now, id]
      );
    }
    await recordAuditLog(actor, "staff.updated", "user", id, { role: input.role, active: input.active });
  } else {
    if (!input.password || input.password.length < 8) {
      throw new Error("Password (min 8 chars) is required for new staff accounts.");
    }
    await db.execute(
      `INSERT INTO users (id, email, name, phone, password_hash, role, active, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        id,
        input.email.trim().toLowerCase(),
        input.name.trim(),
        input.phone || null,
        hashPassword(input.password),
        input.role,
        input.active,
        now,
        now,
      ]
    );
    await recordAuditLog(actor, "staff.created", "user", id, { email: input.email, role: input.role });
  }
  return id;
}

export async function listInquiries() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 100`
  );
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    phone: String(r.phone),
    email: r.email ? String(r.email) : null,
    subject: String(r.subject),
    message: String(r.message),
    status: String(r.status),
    createdAt: toIso(r.created_at),
  }));
}

export interface SalesReportResult {
  fromDate: string;
  toDate: string;
  totalOrders: number;
  completedOrders: number;
  canceledOrders: number;
  grossSubtotalPkr: number;
  discountsPkr: number;
  deliveryFeesPkr: number;
  taxPkr: number;
  netSalesPkr: number;
  orders: OrderDTO[];
  dailyBreakdown: Array<{ date: string; orders: number; salesPkr: number }>;
  itemBreakdown: Array<{ productName: string; quantity: number; revenuePkr: number }>;
}

export async function buildSalesReport(fromDate?: string, toDate?: string): Promise<SalesReportResult> {
  const all = (await getDb()) ? await listOrders({ limit: 500 }) : getSnapshotDemoOrders();
  const from = fromDate && /^\d{4}-\d{2}-\d{2}$/.test(fromDate) ? fromDate : "2020-01-01";
  const to = toDate && /^\d{4}-\d{2}-\d{2}$/.test(toDate) ? toDate : "2099-12-31";

  const filtered = all.filter((o) => {
    const day = o.createdAt.slice(0, 10);
    return day >= from && day <= to;
  });

  const activeOrders = filtered.filter((o) => o.status !== "canceled");
  const dailyMap = new Map<string, { date: string; orders: number; salesPkr: number }>();
  const itemMap = new Map<string, { productName: string; quantity: number; revenuePkr: number }>();

  let grossSubtotalPkr = 0;
  let discountsPkr = 0;
  let deliveryFeesPkr = 0;
  let taxPkr = 0;
  let netSalesPkr = 0;

  for (const o of activeOrders) {
    grossSubtotalPkr += o.subtotalPkr;
    discountsPkr += o.discountPkr;
    deliveryFeesPkr += o.deliveryFeePkr;
    taxPkr += o.taxPkr;
    netSalesPkr += o.totalPkr;

    const dKey = o.createdAt.slice(0, 10);
    const dPrev = dailyMap.get(dKey) ?? { date: dKey, orders: 0, salesPkr: 0 };
    dPrev.orders += 1;
    dPrev.salesPkr += o.totalPkr;
    dailyMap.set(dKey, dPrev);

    for (const it of o.items) {
      const iPrev = itemMap.get(it.productName) ?? { productName: it.productName, quantity: 0, revenuePkr: 0 };
      iPrev.quantity += it.quantity;
      iPrev.revenuePkr += it.lineTotalPkr;
      itemMap.set(it.productName, iPrev);
    }
  }

  return {
    fromDate: from,
    toDate: to,
    totalOrders: filtered.length,
    completedOrders: filtered.filter((o) => o.status === "completed").length,
    canceledOrders: filtered.filter((o) => o.status === "canceled").length,
    grossSubtotalPkr,
    discountsPkr,
    deliveryFeesPkr,
    taxPkr,
    netSalesPkr,
    orders: filtered,
    dailyBreakdown: [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
    itemBreakdown: [...itemMap.values()].sort((a, b) => b.revenuePkr - a.revenuePkr),
  };
}
