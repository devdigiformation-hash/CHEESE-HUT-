import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Pool as PgPool } from "pg";
import { hashPassword } from "../auth";
import type { DatabaseModeInfo } from "../types";
import { POSTGRES_SCHEMA_STATEMENTS, SQLITE_SCHEMA_STATEMENTS } from "./schema-sql";
import {
  SEED_CATEGORIES,
  SEED_CONTENT_BLOCKS,
  SEED_DELIVERY_ZONES,
  SEED_INVENTORY,
  SEED_MODIFIER_GROUPS,
  SEED_PRODUCTS,
  SEED_PROMOTIONS,
} from "./seed-data";

export class DemoReadOnlyError extends Error {
  public readonly demoReadOnly = true;
  constructor(
    message = "Database not configured (DATABASE_URL missing). Preview Demo Mode is read-only; use WhatsApp Order Request or connect PostgreSQL."
  ) {
    super(message);
    this.name = "DemoReadOnlyError";
  }
}

export interface DbDriver {
  mode: DatabaseModeInfo;
  query<T extends Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  execute(sql: string, params?: unknown[]): Promise<void>;
  transaction<R>(fn: (tx: DbDriver) => Promise<R>): Promise<R>;
}

function convertPgParamsToSqlite(sql: string, params: unknown[] = []): { sql: string; values: unknown[] } {
  const values: unknown[] = [];
  const converted = sql.replace(/\$(\d+)/g, (_m, idxStr: string) => {
    const idx = Number(idxStr) - 1;
    const val = params[idx];
    if (typeof val === "boolean") {
      values.push(val ? 1 : 0);
    } else if (val === undefined) {
      values.push(null);
    } else {
      values.push(val);
    }
    return "?";
  });
  return { sql: converted, values };
}

export function getDatabaseMode(): DatabaseModeInfo {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0) {
    return {
      driver: "postgres",
      canPersistWrites: true,
      isDemoMode: false,
      reason: "Connected to PostgreSQL via DATABASE_URL.",
    };
  }
  if (process.env.VERCEL === "1" && process.env.ALLOW_EPHEMERAL_SQLITE !== "1") {
    return {
      driver: "demo-readonly",
      canPersistWrites: false,
      isDemoMode: true,
      reason:
        "Running on Vercel without DATABASE_URL configured. Catalog is served in verified DEMO read-only mode; live checkout persistence and admin writes require PostgreSQL.",
    };
  }
  return {
    driver: "sqlite",
    canPersistWrites: true,
    isDemoMode: true,
    reason: "Using local SQLite development database (data/cheese-hut.db) with seeded DEMO records.",
  };
}

let pgPool: PgPool | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sqliteInstance: any = null;
let initializedPromise: Promise<void> | null = null;

async function createSqliteDriver(): Promise<DbDriver> {
  if (!sqliteInstance) {
    const dbDir = path.join(process.cwd(), "data");
    fs.mkdirSync(dbDir, { recursive: true });
    const dbPath = process.env.SQLITE_DB_PATH || path.join(dbDir, "cheese-hut.db");
    // Dynamic native import ignored by bundler so Vercel serverless builds cleanly
    const mod = (await import(/* webpackIgnore: true */ "node:sqlite")) as {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      DatabaseSync: new (p: string) => any;
    };
    sqliteInstance = new mod.DatabaseSync(dbPath);
    sqliteInstance.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  }

  const db = sqliteInstance;
  const driver: DbDriver = {
    mode: getDatabaseMode(),
    async query<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const { sql: qSql, values } = convertPgParamsToSqlite(sql, params);
      const stmt = db.prepare(qSql);
      return stmt.all(...values) as T[];
    },
    async execute(sql: string, params: unknown[] = []): Promise<void> {
      const { sql: qSql, values } = convertPgParamsToSqlite(sql, params);
      const stmt = db.prepare(qSql);
      stmt.run(...values);
    },
    async transaction<R>(fn: (tx: DbDriver) => Promise<R>): Promise<R> {
      db.exec("BEGIN IMMEDIATE");
      try {
        const res = await fn(driver);
        db.exec("COMMIT");
        return res;
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    },
  };
  return driver;
}

async function createPostgresDriver(): Promise<DbDriver> {
  if (!pgPool) {
    const { Pool } = await import("pg");
    pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 8,
      ssl: process.env.DATABASE_SSL === "false" ? false : process.env.DATABASE_URL?.includes("localhost") ? false : { rejectUnauthorized: false },
    });
  }
  const pool = pgPool;
  const driver: DbDriver = {
    mode: getDatabaseMode(),
    async query<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const res = await pool.query(sql, params);
      return res.rows as T[];
    },
    async execute(sql: string, params: unknown[] = []): Promise<void> {
      await pool.query(sql, params);
    },
    async transaction<R>(fn: (tx: DbDriver) => Promise<R>): Promise<R> {
      const client = await pool.connect();
      await client.query("BEGIN");
      const txDriver: DbDriver = {
        mode: driver.mode,
        async query<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
          const res = await client.query(sql, params);
          return res.rows as T[];
        },
        async execute(sql: string, params: unknown[] = []): Promise<void> {
          await client.query(sql, params);
        },
        async transaction<T2>(inner: (t: DbDriver) => Promise<T2>): Promise<T2> {
          return inner(txDriver);
        },
      };
      try {
        const result = await fn(txDriver);
        await client.query("COMMIT");
        return result;
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },
  };
  return driver;
}

export async function seedDatabaseIfEmpty(driver: DbDriver): Promise<void> {
  const existingCats = await driver.query<{ cnt: number | string }>("SELECT COUNT(*) AS cnt FROM categories");
  const count = Number(existingCats[0]?.cnt ?? 0);
  if (count > 0) return;

  const now = new Date().toISOString();

  await driver.transaction(async (tx) => {
    // Categories
    for (const c of SEED_CATEGORIES) {
      await tx.execute(
        `INSERT INTO categories (id, slug, name, description, image_url, sort_order, active)
         VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING`,
        [c.id, c.slug, c.name, c.description, c.imageUrl, c.sortOrder, c.active]
      );
    }

    // Modifier groups & modifiers
    for (const mg of SEED_MODIFIER_GROUPS) {
      await tx.execute(
        `INSERT INTO modifier_groups (id, name, applies_to, min_select, max_select, active)
         VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
        [mg.id, mg.name, mg.appliesTo, mg.minSelect, mg.maxSelect, mg.active]
      );
      for (const m of mg.modifiers) {
        await tx.execute(
          `INSERT INTO modifiers (id, group_id, name, price_pkr, active, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
          [m.id, mg.id, m.name, m.pricePkr, true, m.sortOrder]
        );
      }
    }

    // Products & variants
    for (const p of SEED_PRODUCTS) {
      await tx.execute(
        `INSERT INTO products (
          id, category_id, slug, name, short_desc, long_desc, ingredients_text, allergens_text,
          dietary_tags, image_url, gallery_json, base_price_pkr, spice_level, prep_time_min,
          is_demo, is_verified, is_featured, active, available, sort_order, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
        ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          p.categoryId,
          p.slug,
          p.name,
          p.shortDesc,
          p.longDesc,
          p.ingredientsText,
          p.allergensText,
          p.dietaryTags,
          p.imageUrl,
          JSON.stringify(p.gallery),
          p.basePricePkr,
          p.spiceLevel,
          p.prepTimeMin,
          p.isDemo,
          p.isVerified,
          p.isFeatured,
          p.active,
          p.available,
          p.sortOrder,
          now,
          now,
        ]
      );
      for (const v of p.variants) {
        await tx.execute(
          `INSERT INTO product_variants (id, product_id, name, group_label, price_delta_pkr, is_default, active, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
          [v.id, p.id, v.name, v.groupLabel, v.priceDeltaPkr, v.isDefault, true, v.sortOrder]
        );
      }
    }

    // Delivery zones
    for (const z of SEED_DELIVERY_ZONES) {
      await tx.execute(
        `INSERT INTO delivery_zones (id, name, city, fee_pkr, min_order_pkr, est_minutes, is_demo, active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
        [z.id, z.name, z.city, z.feePkr, z.minOrderPkr, z.estMinutes, z.isDemo, z.active]
      );
    }

    // Promotions
    for (const pr of SEED_PROMOTIONS) {
      await tx.execute(
        `INSERT INTO promotions (id, code, description, discount_type, discount_value, min_subtotal_pkr, max_uses, used_count, starts_at, ends_at, is_demo, active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (id) DO NOTHING`,
        [
          pr.id,
          pr.code,
          pr.description,
          pr.discountType,
          pr.discountValue,
          pr.minSubtotalPkr,
          pr.maxUses,
          pr.usedCount,
          pr.startsAt,
          pr.endsAt,
          pr.isDemo,
          pr.active,
        ]
      );
    }

    // Inventory
    for (const inv of SEED_INVENTORY) {
      await tx.execute(
        `INSERT INTO inventory_items (id, sku, name, unit, quantity_on_hand, low_stock_level, notes, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
        [inv.id, inv.sku, inv.name, inv.unit, inv.quantityOnHand, inv.lowStockLevel, inv.notes, now]
      );
    }

    // Content blocks
    for (const cb of SEED_CONTENT_BLOCKS) {
      await tx.execute(
        `INSERT INTO content_blocks (key, title, body, meta_json, updated_at)
         VALUES ($1,$2,$3,$4,$5) ON CONFLICT (key) DO NOTHING`,
        [cb.key, cb.title, cb.body, cb.metaJson, now]
      );
    }

    // Bootstrap demo users (owner, manager, kitchen, customer) with scrypt hashes
    const ownerPass = process.env.SEED_OWNER_PASSWORD || "CheeseHutOwner!2026";
    const kitchenPass = process.env.SEED_KITCHEN_PASSWORD || "CheeseHutKitchen!2026";
    const customerPass = process.env.SEED_CUSTOMER_PASSWORD || "CheeseHutGuest!2026";

    const users = [
      { id: "usr-owner", email: "owner@cheesehut.demo", name: "Cheese Hut Owner (Demo)", phone: "03215099156", pass: ownerPass, role: "owner" },
      { id: "usr-manager", email: "manager@cheesehut.demo", name: "Branch Manager (Demo)", phone: "03215099156", pass: ownerPass, role: "manager" },
      { id: "usr-kitchen", email: "kitchen@cheesehut.demo", name: "Kitchen Display Lead (Demo)", phone: "03215099156", pass: kitchenPass, role: "kitchen" },
      { id: "usr-customer", email: "customer@cheesehut.demo", name: "Ayesha & Family (Demo)", phone: "03001234567", pass: customerPass, role: "customer" },
    ];
    for (const u of users) {
      await tx.execute(
        `INSERT INTO users (id, email, name, phone, password_hash, role, active, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
        [u.id, u.email, u.name, u.phone, hashPassword(u.pass), u.role, true, now, now]
      );
    }

    // Seed two illustrative demo orders
    const demoOrders = [
      {
        id: "ord-demo-1",
        orderNumber: "CH-2026-0001",
        userId: "usr-customer",
        customerName: "Tariq Mahmood (Demo)",
        customerPhone: "03001234567",
        orderType: "delivery",
        zoneId: "zone-central",
        zoneName: "Central Commercial & Nearby Sectors [DEMO]",
        address: "House 14-B, Street 3, Demo Sector",
        status: "preparing",
        subtotal: 2240,
        deliveryFee: 150,
        total: 2390,
        items: [
          {
            id: "oi-demo-1a",
            productId: "prod-cheese-hut-supreme",
            slug: "cheese-hut-supreme-pizza",
            name: "Cheese Hut Supreme Pizza",
            variantName: 'Medium (10")',
            modifiers: [{ id: "mod-extra-cheese", name: "Extra Mozzarella Melt [DEMO]", pricePkr: 220 }],
            unitPrice: 1870,
            qty: 1,
            lineTotal: 1870,
          },
          {
            id: "oi-demo-1b",
            productId: "prod-golden-french-fries",
            slug: "golden-salted-french-fries",
            name: "Golden Crispy French Fries",
            variantName: "Regular Bowl",
            modifiers: [],
            unitPrice: 370,
            qty: 1,
            lineTotal: 370,
          },
        ],
      },
      {
        id: "ord-demo-2",
        orderNumber: "CH-2026-0002",
        userId: null,
        customerName: "Hamza Ali (Demo)",
        customerPhone: "03215099156",
        orderType: "pickup",
        zoneId: null,
        zoneName: null,
        address: null,
        status: "confirmed",
        subtotal: 1210,
        deliveryFee: 0,
        total: 1210,
        items: [
          {
            id: "oi-demo-2a",
            productId: "prod-crispy-zinger-burger",
            slug: "golden-crispy-zinger-burger",
            name: "Golden Crispy Zinger Burger",
            variantName: "Single Fillet",
            modifiers: [{ id: "mod-addon-cola", name: "Chilled Soft Drink 345ml [DEMO]", pricePkr: 150 }],
            unitPrice: 740,
            qty: 1,
            lineTotal: 740,
          },
          {
            id: "oi-demo-2b",
            productId: "prod-signature-chicken-shawarma",
            slug: "signature-grilled-chicken-shawarma",
            name: "Signature Grilled Chicken Shawarma",
            variantName: "Regular Wrap",
            modifiers: [],
            unitPrice: 470,
            qty: 1,
            lineTotal: 470,
          },
        ],
      },
    ];

    for (const o of demoOrders) {
      await tx.execute(
        `INSERT INTO orders (
          id, order_number, idempotency_key, user_id, customer_name, customer_phone, customer_email,
          order_type, delivery_zone_id, delivery_zone_name, delivery_address, notes, status,
          payment_method, payment_status, promo_code, subtotal_pkr, delivery_fee_pkr, discount_pkr,
          tax_pkr, total_pkr, is_demo, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
        ON CONFLICT (id) DO NOTHING`,
        [
          o.id,
          o.orderNumber,
          `seed-${o.id}`,
          o.userId,
          o.customerName,
          o.customerPhone,
          null,
          o.orderType,
          o.zoneId,
          o.zoneName,
          o.address,
          "Seeded demonstration order",
          o.status,
          o.orderType === "pickup" ? "cop" : "cod",
          "pending",
          null,
          o.subtotal,
          o.deliveryFee,
          0,
          0,
          o.total,
          true,
          now,
          now,
        ]
      );

      for (const it of o.items) {
        await tx.execute(
          `INSERT INTO order_items (
            id, order_id, product_id, product_slug, product_name, variant_name,
            modifiers_json, unit_price_pkr, quantity, line_total_pkr, notes
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
          [
            it.id,
            o.id,
            it.productId,
            it.slug,
            it.name,
            it.variantName,
            JSON.stringify(it.modifiers),
            it.unitPrice,
            it.qty,
            it.lineTotal,
            null,
          ]
        );
      }

      await tx.execute(
        `INSERT INTO order_status_events (id, order_id, status, note, actor_id, created_at)
         VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
        [`evt-${crypto.randomUUID().slice(0, 8)}`, o.id, o.status, "Seeded demo status", "usr-owner", now]
      );
    }

    await tx.execute(
      `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details_json, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
      [
        "aud-seed-init",
        "usr-owner",
        "owner@cheesehut.demo",
        "database.seeded",
        "system",
        "bootstrap",
        JSON.stringify({ mode: driver.mode.driver, isDemo: true }),
        now,
      ]
    );
  });
}

export async function getDb(): Promise<DbDriver | null> {
  const mode = getDatabaseMode();
  if (mode.driver === "demo-readonly") {
    return null;
  }

  const driver =
    mode.driver === "postgres" ? await createPostgresDriver() : await createSqliteDriver();

  if (!initializedPromise) {
    initializedPromise = (async () => {
      const statements =
        mode.driver === "postgres" ? POSTGRES_SCHEMA_STATEMENTS : SQLITE_SCHEMA_STATEMENTS;
      for (const stmt of statements) {
        await driver.execute(stmt);
      }
      await seedDatabaseIfEmpty(driver);
    })();
  }
  await initializedPromise;
  return driver;
}

export async function requireWritableDb(): Promise<DbDriver> {
  const db = await getDb();
  if (!db) {
    throw new DemoReadOnlyError();
  }
  return db;
}
