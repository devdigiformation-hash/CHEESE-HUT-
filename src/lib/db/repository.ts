import crypto from "node:crypto";
import {
  DEFAULT_BUSINESS_SETTINGS,
  VALID_ORDER_TRANSITIONS,
  normalizePakistanPhone,
} from "../config";
import { hashPassword, verifyPassword } from "../auth";
import type {
  AuditLogDTO,
  BusinessSettingsDTO,
  CartModifierSelection,
  CategoryDTO,
  DeliveryZoneDTO,
  FaqItem,
  InquiryDTO,
  InventoryItemDTO,
  ModifierGroupDTO,
  OrderDTO,
  OrderItemDTO,
  OrderStatus,
  OrderStatusEventDTO,
  OrderType,
  ProductDTO,
  ProductVariantDTO,
  PromotionDTO,
  SessionUser,
  SpiceLevel,
  UserRole,
} from "../types";
import {
  findSnapshotOrderForTracking,
  getSnapshotBusinessSettings,
  getSnapshotCategories,
  getSnapshotContentBlock,
  getSnapshotDeliveryZones,
  getSnapshotDemoOrders,
  getSnapshotFaqs,
  getSnapshotInventory,
  getSnapshotModifierGroups,
  getSnapshotProducts,
  getSnapshotPromotions,
} from "./demo-snapshot";
import { getDb, requireWritableDb, type DbDriver } from "./index";

function toBool(v: unknown): boolean {
  return v === true || v === 1 || v === "1" || v === "true";
}

function toIso(v: unknown): string {
  if (v instanceof Date) return v.toISOString();
  return String(v ?? new Date().toISOString());
}

export async function getCategories(includeInactive = false): Promise<CategoryDTO[]> {
  const db = await getDb();
  if (!db) {
    return getSnapshotCategories().filter((c) => includeInactive || c.active);
  }
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM categories ${includeInactive ? "" : "WHERE active = TRUE"} ORDER BY sort_order ASC, name ASC`
  );
  return rows.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    description: r.description ? String(r.description) : null,
    imageUrl: r.image_url ? String(r.image_url) : null,
    sortOrder: Number(r.sort_order ?? 0),
    active: toBool(r.active),
  }));
}

export async function getModifierGroups(includeInactive = false): Promise<ModifierGroupDTO[]> {
  const db = await getDb();
  if (!db) {
    return getSnapshotModifierGroups().filter((g) => includeInactive || g.active);
  }
  const groups = await db.query<Record<string, unknown>>(
    `SELECT * FROM modifier_groups ${includeInactive ? "" : "WHERE active = TRUE"} ORDER BY id ASC`
  );
  const mods = await db.query<Record<string, unknown>>(
    `SELECT * FROM modifiers ${includeInactive ? "" : "WHERE active = TRUE"} ORDER BY sort_order ASC, name ASC`
  );
  const byGroup = new Map<string, ModifierGroupDTO["modifiers"]>();
  for (const m of mods) {
    const gid = String(m.group_id);
    const list = byGroup.get(gid) ?? [];
    list.push({
      id: String(m.id),
      groupId: gid,
      name: String(m.name),
      pricePkr: Number(m.price_pkr ?? 0),
      active: toBool(m.active),
      sortOrder: Number(m.sort_order ?? 0),
    });
    byGroup.set(gid, list);
  }
  return groups.map((g) => ({
    id: String(g.id),
    name: String(g.name),
    appliesTo: String(g.applies_to),
    minSelect: Number(g.min_select ?? 0),
    maxSelect: Number(g.max_select ?? 5),
    active: toBool(g.active),
    modifiers: byGroup.get(String(g.id)) ?? [],
  }));
}

export async function getProducts(options?: {
  includeInactive?: boolean;
  categorySlug?: string;
  featuredOnly?: boolean;
}): Promise<ProductDTO[]> {
  const db = await getDb();
  if (!db) {
    let items = getSnapshotProducts();
    if (!options?.includeInactive) items = items.filter((p) => p.active);
    if (options?.categorySlug) items = items.filter((p) => p.categorySlug === options.categorySlug);
    if (options?.featuredOnly) items = items.filter((p) => p.isFeatured);
    return items;
  }

  const rows = await db.query<Record<string, unknown>>(
    `SELECT p.*, c.slug AS cat_slug, c.name AS cat_name
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE 1=1
     ${options?.includeInactive ? "" : "AND p.active = TRUE"}
     ${options?.featuredOnly ? "AND p.is_featured = TRUE" : ""}
     ORDER BY p.sort_order ASC, p.name ASC`
  );
  const variantRows = await db.query<Record<string, unknown>>(
    `SELECT * FROM product_variants ${options?.includeInactive ? "" : "WHERE active = TRUE"} ORDER BY sort_order ASC`
  );

  const varByProduct = new Map<string, ProductVariantDTO[]>();
  for (const v of variantRows) {
    const pid = String(v.product_id);
    const arr = varByProduct.get(pid) ?? [];
    arr.push({
      id: String(v.id),
      productId: pid,
      name: String(v.name),
      groupLabel: String(v.group_label ?? "Size"),
      priceDeltaPkr: Number(v.price_delta_pkr ?? 0),
      isDefault: toBool(v.is_default),
      active: toBool(v.active),
      sortOrder: Number(v.sort_order ?? 0),
    });
    varByProduct.set(pid, arr);
  }

  let list: ProductDTO[] = rows.map((r) => {
    let gallery: string[] = [];
    try {
      gallery = JSON.parse(String(r.gallery_json ?? "[]"));
    } catch {
      gallery = [];
    }
    return {
      id: String(r.id),
      categoryId: String(r.category_id),
      categorySlug: String(r.cat_slug),
      categoryName: String(r.cat_name),
      slug: String(r.slug),
      name: String(r.name),
      shortDesc: String(r.short_desc),
      longDesc: String(r.long_desc),
      ingredientsText: String(r.ingredients_text ?? ""),
      allergensText: String(r.allergens_text ?? ""),
      dietaryTags: String(r.dietary_tags ?? ""),
      imageUrl: String(r.image_url),
      gallery,
      basePricePkr: Number(r.base_price_pkr ?? 0),
      spiceLevel: (String(r.spice_level || "mild") as SpiceLevel),
      prepTimeMin: r.prep_time_min !== null && r.prep_time_min !== undefined ? Number(r.prep_time_min) : null,
      isDemo: toBool(r.is_demo),
      isVerified: toBool(r.is_verified),
      isFeatured: toBool(r.is_featured),
      active: toBool(r.active),
      available: toBool(r.available),
      sortOrder: Number(r.sort_order ?? 0),
      variants: varByProduct.get(String(r.id)) ?? [],
    };
  });

  if (options?.categorySlug) {
    list = list.filter((p) => p.categorySlug === options.categorySlug);
  }
  return list;
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const all = await getProducts({ includeInactive: false });
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getDeliveryZones(includeInactive = false): Promise<DeliveryZoneDTO[]> {
  const db = await getDb();
  if (!db) {
    return getSnapshotDeliveryZones().filter((z) => includeInactive || z.active);
  }
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM delivery_zones ${includeInactive ? "" : "WHERE active = TRUE"} ORDER BY fee_pkr ASC`
  );
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    city: String(r.city),
    feePkr: Number(r.fee_pkr ?? 0),
    minOrderPkr: Number(r.min_order_pkr ?? 0),
    estMinutes: Number(r.est_minutes ?? 40),
    isDemo: toBool(r.is_demo),
    active: toBool(r.active),
  }));
}

export async function getPromotions(includeInactive = false): Promise<PromotionDTO[]> {
  const db = await getDb();
  if (!db) {
    return getSnapshotPromotions().filter((p) => includeInactive || p.active);
  }
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM promotions ${includeInactive ? "" : "WHERE active = TRUE"} ORDER BY code ASC`
  );
  return rows.map((r) => ({
    id: String(r.id),
    code: String(r.code),
    description: String(r.description),
    discountType: r.discount_type === "flat_pkr" ? "flat_pkr" : "percent",
    discountValue: Number(r.discount_value ?? 0),
    minSubtotalPkr: Number(r.min_subtotal_pkr ?? 0),
    maxUses: Number(r.max_uses ?? 100),
    usedCount: Number(r.used_count ?? 0),
    startsAt: r.starts_at ? toIso(r.starts_at) : null,
    endsAt: r.ends_at ? toIso(r.ends_at) : null,
    isDemo: toBool(r.is_demo),
    active: toBool(r.active),
  }));
}

export async function getBusinessSettings(): Promise<BusinessSettingsDTO> {
  const db = await getDb();
  if (!db) return getSnapshotBusinessSettings();
  const rows = await db.query<Record<string, unknown>>(
    `SELECT meta_json FROM content_blocks WHERE key = $1`,
    ["business_settings"]
  );
  if (!rows[0]?.meta_json) return { ...DEFAULT_BUSINESS_SETTINGS };
  try {
    return { ...DEFAULT_BUSINESS_SETTINGS, ...JSON.parse(String(rows[0].meta_json)) };
  } catch {
    return { ...DEFAULT_BUSINESS_SETTINGS };
  }
}

export async function getContentBlock(key: string) {
  const db = await getDb();
  if (!db) return getSnapshotContentBlock(key);
  const rows = await db.query<Record<string, unknown>>(
    `SELECT key, title, body, meta_json FROM content_blocks WHERE key = $1`,
    [key]
  );
  if (!rows[0]) return null;
  return {
    key: String(rows[0].key),
    title: String(rows[0].title),
    body: String(rows[0].body),
    metaJson: String(rows[0].meta_json ?? "{}"),
  };
}

export async function getFaqs(): Promise<FaqItem[]> {
  const block = await getContentBlock("faqs");
  if (!block) return getSnapshotFaqs();
  try {
    const parsed = JSON.parse(block.metaJson);
    return Array.isArray(parsed) ? parsed : getSnapshotFaqs();
  } catch {
    return getSnapshotFaqs();
  }
}

export interface CalculatedQuote {
  items: Array<{
    productId: string;
    productSlug: string;
    productName: string;
    variantName: string | null;
    modifiers: CartModifierSelection[];
    unitPricePkr: number;
    quantity: number;
    lineTotalPkr: number;
    notes: string | null;
  }>;
  subtotalPkr: number;
  deliveryFeePkr: number;
  deliveryZoneName: string | null;
  discountPkr: number;
  appliedPromoCode: string | null;
  taxPkr: number;
  totalPkr: number;
}

export async function calculateOrderQuote(input: {
  orderType: OrderType;
  deliveryZoneId?: string;
  promoCode?: string;
  items: Array<{
    productId: string;
    variantId?: string;
    modifierIds: string[];
    quantity: number;
    notes?: string;
  }>;
}): Promise<CalculatedQuote> {
  const [products, modifierGroups, zones, promotions, settings] = await Promise.all([
    getProducts({ includeInactive: false }),
    getModifierGroups(false),
    getDeliveryZones(false),
    getPromotions(false),
    getBusinessSettings(),
  ]);

  if (input.orderType === "delivery" && !settings.deliveryEnabled) {
    throw new Error("Delivery ordering is currently disabled by store settings.");
  }
  if (input.orderType === "pickup" && !settings.pickupEnabled) {
    throw new Error("Self-pickup ordering is currently disabled by store settings.");
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  const modMap = new Map<string, { id: string; name: string; pricePkr: number; groupAppliesTo: string }>();
  for (const g of modifierGroups) {
    for (const m of g.modifiers) {
      modMap.set(m.id, { id: m.id, name: m.name, pricePkr: m.pricePkr, groupAppliesTo: g.appliesTo });
    }
  }

  const calculatedItems: CalculatedQuote["items"] = [];
  let subtotalPkr = 0;

  for (const reqItem of input.items) {
    const product = productMap.get(reqItem.productId);
    if (!product) {
      throw new Error(`Product ${reqItem.productId} is unavailable or does not exist.`);
    }
    if (!product.available) {
      throw new Error(`"${product.name}" is currently marked out of stock.`);
    }

    let variantName: string | null = null;
    let variantDelta = 0;
    if (product.variants.length > 0) {
      const selected =
        (reqItem.variantId ? product.variants.find((v) => v.id === reqItem.variantId) : undefined) ??
        product.variants.find((v) => v.isDefault) ??
        product.variants[0];
      if (!selected) {
        throw new Error(`Invalid option selected for "${product.name}".`);
      }
      variantName = selected.name;
      variantDelta = selected.priceDeltaPkr;
    }

    const chosenMods: CartModifierSelection[] = [];
    let modSum = 0;
    const seenModIds = new Set<string>();
    for (const mid of reqItem.modifierIds) {
      if (seenModIds.has(mid)) continue;
      seenModIds.add(mid);
      const m = modMap.get(mid);
      if (!m) {
        throw new Error(`Modifier ${mid} is no longer active.`);
      }
      if (m.groupAppliesTo !== "all" && m.groupAppliesTo !== product.categorySlug) {
        throw new Error(`Add-on "${m.name}" is not valid for ${product.name}.`);
      }
      chosenMods.push({ id: m.id, name: m.name, pricePkr: m.pricePkr });
      modSum += m.pricePkr;
    }

    const unitPricePkr = Math.max(0, product.basePricePkr + variantDelta + modSum);
    const lineTotalPkr = unitPricePkr * reqItem.quantity;
    subtotalPkr += lineTotalPkr;

    calculatedItems.push({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantName,
      modifiers: chosenMods,
      unitPricePkr,
      quantity: reqItem.quantity,
      lineTotalPkr,
      notes: reqItem.notes?.trim() || null,
    });
  }

  let deliveryFeePkr = 0;
  let deliveryZoneName: string | null = null;
  if (input.orderType === "delivery") {
    const zone = zones.find((z) => z.id === input.deliveryZoneId);
    if (!zone) {
      throw new Error("Selected delivery zone is inactive or invalid.");
    }
    if (subtotalPkr < zone.minOrderPkr) {
      throw new Error(
        `Minimum subtotal for "${zone.name}" is PKR ${zone.minOrderPkr.toLocaleString("en-PK")}.`
      );
    }
    deliveryFeePkr = zone.feePkr;
    deliveryZoneName = zone.name;
  }

  let discountPkr = 0;
  let appliedPromoCode: string | null = null;
  if (input.promoCode && input.promoCode.trim().length > 0) {
    const code = input.promoCode.trim().toUpperCase();
    const promo = promotions.find((p) => p.code.toUpperCase() === code && p.active);
    if (!promo) {
      throw new Error(`Promo code "${code}" is invalid or expired.`);
    }
    const nowMs = Date.now();
    if (promo.startsAt && new Date(promo.startsAt).getTime() > nowMs) {
      throw new Error(`Promo code "${code}" is not active yet.`);
    }
    if (promo.endsAt && new Date(promo.endsAt).getTime() < nowMs) {
      throw new Error(`Promo code "${code}" has expired.`);
    }
    if (promo.usedCount >= promo.maxUses) {
      throw new Error(`Promo code "${code}" has reached its redemption limit.`);
    }
    if (subtotalPkr < promo.minSubtotalPkr) {
      throw new Error(
        `Promo code "${code}" requires a minimum order of PKR ${promo.minSubtotalPkr.toLocaleString("en-PK")}.`
      );
    }
    discountPkr =
      promo.discountType === "percent"
        ? Math.round((subtotalPkr * promo.discountValue) / 100)
        : Math.min(subtotalPkr, promo.discountValue);
    appliedPromoCode = promo.code;
  }

  const taxableBase = Math.max(0, subtotalPkr - discountPkr);
  const taxPkr =
    settings.taxRatePercent > 0 ? Math.round((taxableBase * settings.taxRatePercent) / 100) : 0;
  const totalPkr = Math.max(0, taxableBase + deliveryFeePkr + taxPkr);

  return {
    items: calculatedItems,
    subtotalPkr,
    deliveryFeePkr,
    deliveryZoneName,
    discountPkr,
    appliedPromoCode,
    taxPkr,
    totalPkr,
  };
}

async function hydrateOrders(db: DbDriver, orderRows: Record<string, unknown>[]): Promise<OrderDTO[]> {
  if (orderRows.length === 0) return [];
  const ids = orderRows.map((o) => String(o.id));
  const placeholders = ids.map((_, idx) => `$${idx + 1}`).join(",");

  const [itemRows, evtRows] = await Promise.all([
    db.query<Record<string, unknown>>(
      `SELECT * FROM order_items WHERE order_id IN (${placeholders})`,
      ids
    ),
    db.query<Record<string, unknown>>(
      `SELECT * FROM order_status_events WHERE order_id IN (${placeholders}) ORDER BY created_at ASC`,
      ids
    ),
  ]);

  const itemsByOrder = new Map<string, OrderItemDTO[]>();
  for (const r of itemRows) {
    const oid = String(r.order_id);
    const list = itemsByOrder.get(oid) ?? [];
    let modifiers: CartModifierSelection[] = [];
    try {
      modifiers = JSON.parse(String(r.modifiers_json ?? "[]"));
    } catch {
      modifiers = [];
    }
    list.push({
      id: String(r.id),
      productId: String(r.product_id),
      productSlug: String(r.product_slug),
      productName: String(r.product_name),
      variantName: r.variant_name ? String(r.variant_name) : null,
      modifiers,
      unitPricePkr: Number(r.unit_price_pkr ?? 0),
      quantity: Number(r.quantity ?? 1),
      lineTotalPkr: Number(r.line_total_pkr ?? 0),
      notes: r.notes ? String(r.notes) : null,
    });
    itemsByOrder.set(oid, list);
  }

  const evtsByOrder = new Map<string, OrderStatusEventDTO[]>();
  for (const e of evtRows) {
    const oid = String(e.order_id);
    const list = evtsByOrder.get(oid) ?? [];
    list.push({
      id: String(e.id),
      status: String(e.status) as OrderStatus,
      note: e.note ? String(e.note) : null,
      actorId: e.actor_id ? String(e.actor_id) : null,
      createdAt: toIso(e.created_at),
    });
    evtsByOrder.set(oid, list);
  }

  return orderRows.map((o) => ({
    id: String(o.id),
    orderNumber: String(o.order_number),
    userId: o.user_id ? String(o.user_id) : null,
    customerName: String(o.customer_name),
    customerPhone: String(o.customer_phone),
    customerEmail: o.customer_email ? String(o.customer_email) : null,
    orderType: o.order_type === "pickup" ? "pickup" : "delivery",
    deliveryZoneId: o.delivery_zone_id ? String(o.delivery_zone_id) : null,
    deliveryZoneName: o.delivery_zone_name ? String(o.delivery_zone_name) : null,
    deliveryAddress: o.delivery_address ? String(o.delivery_address) : null,
    notes: o.notes ? String(o.notes) : null,
    status: String(o.status) as OrderStatus,
    paymentMethod: String(o.payment_method ?? "cod"),
    paymentStatus: String(o.payment_status ?? "pending"),
    promoCode: o.promo_code ? String(o.promo_code) : null,
    subtotalPkr: Number(o.subtotal_pkr ?? 0),
    deliveryFeePkr: Number(o.delivery_fee_pkr ?? 0),
    discountPkr: Number(o.discount_pkr ?? 0),
    taxPkr: Number(o.tax_pkr ?? 0),
    totalPkr: Number(o.total_pkr ?? 0),
    isDemo: toBool(o.is_demo),
    createdAt: toIso(o.created_at),
    updatedAt: toIso(o.updated_at),
    items: itemsByOrder.get(String(o.id)) ?? [],
    statusEvents: evtsByOrder.get(String(o.id)) ?? [],
  }));
}

export async function createOrder(
  input: {
    idempotencyKey: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    orderType: OrderType;
    deliveryZoneId?: string;
    deliveryAddress?: string;
    paymentMethod: "cod" | "cop";
    promoCode?: string;
    notes?: string;
    items: Array<{
      productId: string;
      variantId?: string;
      modifierIds: string[];
      quantity: number;
      notes?: string;
    }>;
  },
  userId: string | null
): Promise<OrderDTO> {
  const db = await requireWritableDb();

  // Check idempotency key first
  const existing = await db.query<Record<string, unknown>>(
    `SELECT * FROM orders WHERE idempotency_key = $1`,
    [input.idempotencyKey]
  );
  if (existing[0]) {
    const hydrated = await hydrateOrders(db, existing);
    return hydrated[0];
  }

  const quote = await calculateOrderQuote({
    orderType: input.orderType,
    deliveryZoneId: input.deliveryZoneId,
    promoCode: input.promoCode,
    items: input.items,
  });

  const now = new Date().toISOString();
  const orderId = `ord-${crypto.randomUUID()}`;
  const orderNumber = `CH-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;

  await db.transaction(async (tx) => {
    await tx.execute(
      `INSERT INTO orders (
        id, order_number, idempotency_key, user_id, customer_name, customer_phone, customer_email,
        order_type, delivery_zone_id, delivery_zone_name, delivery_address, notes, status,
        payment_method, payment_status, promo_code, subtotal_pkr, delivery_fee_pkr, discount_pkr,
        tax_pkr, total_pkr, is_demo, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)`,
      [
        orderId,
        orderNumber,
        input.idempotencyKey,
        userId,
        input.customerName,
        input.customerPhone,
        input.customerEmail || null,
        input.orderType,
        input.orderType === "delivery" ? input.deliveryZoneId || null : null,
        quote.deliveryZoneName,
        input.orderType === "delivery" ? input.deliveryAddress || null : null,
        input.notes || null,
        "placed",
        input.paymentMethod,
        "pending",
        quote.appliedPromoCode,
        quote.subtotalPkr,
        quote.deliveryFeePkr,
        quote.discountPkr,
        quote.taxPkr,
        quote.totalPkr,
        db.mode.isDemoMode,
        now,
        now,
      ]
    );

    for (const item of quote.items) {
      await tx.execute(
        `INSERT INTO order_items (
          id, order_id, product_id, product_slug, product_name, variant_name,
          modifiers_json, unit_price_pkr, quantity, line_total_pkr, notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          `oi-${crypto.randomUUID()}`,
          orderId,
          item.productId,
          item.productSlug,
          item.productName,
          item.variantName,
          JSON.stringify(item.modifiers),
          item.unitPricePkr,
          item.quantity,
          item.lineTotalPkr,
          item.notes,
        ]
      );
    }

    await tx.execute(
      `INSERT INTO order_status_events (id, order_id, status, note, actor_id, created_at)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [`evt-${crypto.randomUUID()}`, orderId, "placed", "Order received via web checkout", userId, now]
    );

    if (quote.appliedPromoCode) {
      await tx.execute(
        `UPDATE promotions SET used_count = used_count + 1 WHERE UPPER(code) = $1`,
        [quote.appliedPromoCode.toUpperCase()]
      );
    }

    await tx.execute(
      `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details_json, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        `aud-${crypto.randomUUID()}`,
        userId,
        input.customerEmail || null,
        "order.created",
        "order",
        orderId,
        JSON.stringify({ orderNumber, totalPkr: quote.totalPkr, orderType: input.orderType }),
        now,
      ]
    );
  });

  const rows = await db.query<Record<string, unknown>>(`SELECT * FROM orders WHERE id = $1`, [orderId]);
  const [created] = await hydrateOrders(db, rows);
  return created;
}

export async function getOrderById(id: string): Promise<OrderDTO | null> {
  const db = await getDb();
  if (!db) {
    return getSnapshotDemoOrders().find((o) => o.id === id) ?? null;
  }
  const rows = await db.query<Record<string, unknown>>(`SELECT * FROM orders WHERE id = $1`, [id]);
  if (!rows[0]) return null;
  const [order] = await hydrateOrders(db, rows);
  return order;
}

export async function lookupOrderForTracking(
  orderNumber: string,
  phone: string
): Promise<OrderDTO | null> {
  const norm = normalizePakistanPhone(phone);
  if (!norm) return null;
  const db = await getDb();
  if (!db) {
    return findSnapshotOrderForTracking(orderNumber, norm);
  }
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM orders WHERE UPPER(order_number) = $1 AND customer_phone = $2`,
    [orderNumber.trim().toUpperCase(), norm]
  );
  if (!rows[0]) return null;
  const [order] = await hydrateOrders(db, rows);
  return order;
}

export async function listOrders(options?: {
  userId?: string;
  status?: string;
  search?: string;
  limit?: number;
}): Promise<OrderDTO[]> {
  const db = await getDb();
  if (!db) {
    let list = getSnapshotDemoOrders();
    if (options?.userId) list = list.filter((o) => o.userId === options.userId);
    if (options?.status && options.status !== "all") list = list.filter((o) => o.status === options.status);
    return list;
  }

  const conditions: string[] = ["1=1"];
  const params: unknown[] = [];
  if (options?.userId) {
    params.push(options.userId);
    conditions.push(`user_id = $${params.length}`);
  }
  if (options?.status && options.status !== "all") {
    params.push(options.status);
    conditions.push(`status = $${params.length}`);
  }
  if (options?.search && options.search.trim()) {
    params.push(`%${options.search.trim().toLowerCase()}%`);
    const idx = params.length;
    conditions.push(
      `(LOWER(order_number) LIKE $${idx} OR LOWER(customer_name) LIKE $${idx} OR customer_phone LIKE $${idx})`
    );
  }
  const limit = Math.min(options?.limit ?? 100, 500);
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM orders WHERE ${conditions.join(" AND ")} ORDER BY created_at DESC LIMIT ${limit}`,
    params
  );
  return hydrateOrders(db, rows);
}

export async function transitionOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
  note: string | undefined,
  actor: SessionUser
): Promise<OrderDTO> {
  const db = await requireWritableDb();
  const current = await getOrderById(orderId);
  if (!current) {
    throw new Error("Order not found.");
  }
  const allowed = VALID_ORDER_TRANSITIONS[current.status] ?? [];
  if (!allowed.includes(nextStatus)) {
    throw new Error(`Invalid status transition from "${current.status}" to "${nextStatus}".`);
  }
  if (nextStatus === "out_for_delivery" && current.orderType !== "delivery") {
    throw new Error("Pickup orders cannot transition to Out for Delivery.");
  }

  const now = new Date().toISOString();
  await db.transaction(async (tx) => {
    await tx.execute(
      `UPDATE orders SET status = $1, payment_status = $2, updated_at = $3 WHERE id = $4`,
      [
        nextStatus,
        nextStatus === "completed" ? "paid" : current.paymentStatus,
        now,
        orderId,
      ]
    );
    await tx.execute(
      `INSERT INTO order_status_events (id, order_id, status, note, actor_id, created_at)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        `evt-${crypto.randomUUID()}`,
        orderId,
        nextStatus,
        note?.trim() || `Updated to ${nextStatus} by ${actor.name}`,
        actor.id,
        now,
      ]
    );
    await tx.execute(
      `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details_json, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        `aud-${crypto.randomUUID()}`,
        actor.id,
        actor.email,
        "order.status_updated",
        "order",
        orderId,
        JSON.stringify({ from: current.status, to: nextStatus, note: note || null }),
        now,
      ]
    );
  });

  const updated = await getOrderById(orderId);
  if (!updated) throw new Error("Order missing after update.");
  return updated;
}

export async function authenticateUser(email: string, password: string): Promise<SessionUser | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM users WHERE LOWER(email) = $1 AND active = TRUE`,
    [email.trim().toLowerCase()]
  );
  const row = rows[0];
  if (!row) return null;
  if (!verifyPassword(password, String(row.password_hash))) return null;
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    phone: row.phone ? String(row.phone) : null,
    role: String(row.role) as UserRole,
  };
}

export async function registerCustomerAccount(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<SessionUser> {
  const db = await requireWritableDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await db.query<Record<string, unknown>>(
    `SELECT id FROM users WHERE LOWER(email) = $1`,
    [normalizedEmail]
  );
  if (existing[0]) {
    throw new Error("An account with this email already exists.");
  }

  const now = new Date().toISOString();
  const userId = `usr-${crypto.randomUUID()}`;
  await db.execute(
    `INSERT INTO users (id, email, name, phone, password_hash, role, active, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [userId, normalizedEmail, input.name.trim(), input.phone, hashPassword(input.password), "customer", true, now, now]
  );
  return {
    id: userId,
    email: normalizedEmail,
    name: input.name.trim(),
    phone: input.phone,
    role: "customer",
  };
}

export async function updateUserProfile(
  userId: string,
  data: { name: string; phone: string }
): Promise<SessionUser> {
  const db = await requireWritableDb();
  const now = new Date().toISOString();
  await db.execute(`UPDATE users SET name = $1, phone = $2, updated_at = $3 WHERE id = $4`, [
    data.name.trim(),
    data.phone,
    now,
    userId,
  ]);
  const rows = await db.query<Record<string, unknown>>(`SELECT * FROM users WHERE id = $1`, [userId]);
  const r = rows[0];
  if (!r) throw new Error("Account not found.");
  return {
    id: String(r.id),
    email: String(r.email),
    name: String(r.name),
    phone: r.phone ? String(r.phone) : null,
    role: String(r.role) as UserRole,
  };
}

export async function createInquiry(input: {
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
}): Promise<InquiryDTO> {
  const db = await requireWritableDb();
  const now = new Date().toISOString();
  const id = `inq-${crypto.randomUUID()}`;
  await db.execute(
    `INSERT INTO inquiries (id, name, phone, email, subject, message, status, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [id, input.name, input.phone, input.email || null, input.subject, input.message, "new", now]
  );
  return {
    id,
    name: input.name,
    phone: input.phone,
    email: input.email || null,
    subject: input.subject,
    message: input.message,
    status: "new",
    createdAt: now,
  };
}

export async function listInventory(): Promise<InventoryItemDTO[]> {
  const db = await getDb();
  if (!db) return getSnapshotInventory();
  const rows = await db.query<Record<string, unknown>>(`SELECT * FROM inventory_items ORDER BY name ASC`);
  return rows.map((r) => ({
    id: String(r.id),
    sku: String(r.sku),
    name: String(r.name),
    unit: String(r.unit),
    quantityOnHand: Number(r.quantity_on_hand ?? 0),
    lowStockLevel: Number(r.low_stock_level ?? 10),
    notes: r.notes ? String(r.notes) : null,
    updatedAt: toIso(r.updated_at),
  }));
}

export async function listAuditLogs(limit = 50): Promise<AuditLogDTO[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ${Math.min(limit, 200)}`
  );
  return rows.map((r) => ({
    id: String(r.id),
    actorId: r.actor_id ? String(r.actor_id) : null,
    actorEmail: r.actor_email ? String(r.actor_email) : null,
    action: String(r.action),
    entityType: String(r.entity_type),
    entityId: r.entity_id ? String(r.entity_id) : null,
    detailsJson: String(r.details_json ?? "{}"),
    createdAt: toIso(r.created_at),
  }));
}

export async function recordAuditLog(
  actor: SessionUser | null,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown>
) {
  const db = await getDb();
  if (!db) return;
  await db.execute(
    `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details_json, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      `aud-${crypto.randomUUID()}`,
      actor?.id ?? null,
      actor?.email ?? null,
      action,
      entityType,
      entityId,
      JSON.stringify(details),
      new Date().toISOString(),
    ]
  );
}
