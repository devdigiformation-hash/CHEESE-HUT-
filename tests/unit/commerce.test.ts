import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  buildWhatsAppUrl,
  normalizePakistanPhone,
} from "@/lib/config";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import {
  calculateOrderQuote,
  createOrder,
  lookupOrderForTracking,
  transitionOrderStatus,
} from "@/lib/db/repository";
import { buildSalesReport } from "@/lib/db/admin-repository";

process.env.SQLITE_DB_PATH = path.join(process.cwd(), "data", "cheese-hut-unit-test.db");
if (fs.existsSync(process.env.SQLITE_DB_PATH)) {
  fs.rmSync(process.env.SQLITE_DB_PATH, { force: true });
}

describe("Phone & WhatsApp helpers", () => {
  it("normalizes valid Pakistan mobile numbers and rejects invalid ones", () => {
    expect(normalizePakistanPhone("0321-5099156")).toBe("03215099156");
    expect(normalizePakistanPhone("+923215099156")).toBe("03215099156");
    expect(normalizePakistanPhone("923001234567")).toBe("03001234567");
    expect(normalizePakistanPhone("12345")).toBeNull();
  });

  it("constructs encoded WhatsApp wa.me links", () => {
    const url = buildWhatsAppUrl("03215099156", "Order #CH-1");
    expect(url).toBe("https://wa.me/923215099156?text=Order%20%23CH-1");
  });
});

describe("Auth crypto & session signatures", () => {
  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("StrongPass!99");
    expect(verifyPassword("StrongPass!99", hash)).toBe(true);
    expect(verifyPassword("WrongPass!99", hash)).toBe(false);
  });

  it("signs and verifies session cookies while rejecting tampered tokens", () => {
    const token = signSessionToken({
      id: "usr-1",
      email: "test@example.com",
      name: "Tester",
      phone: "03215099156",
      role: "owner",
    });
    expect(verifySessionToken(token)?.role).toBe("owner");
    expect(verifySessionToken(token + "tamper")).toBeNull();
  });
});

describe("Server order pricing, idempotency, tracking & transitions", () => {
  it("computes server totals accurately and applies WELCOME10 when eligible", async () => {
    const quote = await calculateOrderQuote({
      orderType: "delivery",
      deliveryZoneId: "zone-central",
      promoCode: "WELCOME10",
      items: [
        {
          productId: "prod-cheese-hut-supreme",
          variantId: "var-sup-md", // +500 on 1150 = 1650
          modifierIds: ["mod-extra-cheese"], // +220 => unit 1870
          quantity: 1,
        },
      ],
    });
    expect(quote.subtotalPkr).toBe(1870);
    expect(quote.discountPkr).toBe(187);
    expect(quote.deliveryFeePkr).toBe(150);
    expect(quote.totalPkr).toBe(1870 - 187 + 150);
  });

  it("rejects unknown products", async () => {
    await expect(
      calculateOrderQuote({
        orderType: "pickup",
        items: [{ productId: "non-existent", modifierIds: [], quantity: 1 }],
      })
    ).rejects.toThrow();
  });

  it("creates idempotent orders, enforces tracking privacy, and validates transitions", async () => {
    const idem = `idem-${Date.now()}`;
    const first = await createOrder(
      {
        idempotencyKey: idem,
        customerName: "Zainab Tariq",
        customerPhone: "03009998877",
        orderType: "pickup",
        paymentMethod: "cop",
        items: [
          {
            productId: "prod-crispy-zinger-burger",
            variantId: "var-zin-std",
            modifierIds: [],
            quantity: 2,
          },
        ],
      },
      null
    );

    const retry = await createOrder(
      {
        idempotencyKey: idem,
        customerName: "Zainab Tariq",
        customerPhone: "03009998877",
        orderType: "pickup",
        paymentMethod: "cop",
        items: [
          {
            productId: "prod-crispy-zinger-burger",
            variantId: "var-zin-std",
            modifierIds: [],
            quantity: 2,
          },
        ],
      },
      null
    );

    expect(retry.id).toBe(first.id);
    expect(first.totalPkr).toBe(1180);

    // Tracking privacy check
    expect(await lookupOrderForTracking(first.orderNumber, "03001112233")).toBeNull();
    expect((await lookupOrderForTracking(first.orderNumber, "03009998877"))?.id).toBe(first.id);

    // Invalid transition rejected
    const staff = {
      id: "usr-owner",
      email: "owner@cheesehut.demo",
      name: "Owner",
      phone: "03215099156",
      role: "owner" as const,
    };
    await expect(
      transitionOrderStatus(first.id, "completed", "Skip", staff)
    ).rejects.toThrow();

    const confirmed = await transitionOrderStatus(first.id, "confirmed", "OK", staff);
    expect(confirmed.status).toBe("confirmed");

    // Pickup order cannot enter out_for_delivery
    const prep = await transitionOrderStatus(first.id, "preparing", "Cooking", staff);
    const ready = await transitionOrderStatus(prep.id, "ready", "Ready", staff);
    await expect(
      transitionOrderStatus(ready.id, "out_for_delivery", "Nope", staff)
    ).rejects.toThrow();

    const completed = await transitionOrderStatus(ready.id, "completed", "Picked up", staff);
    expect(completed.paymentStatus).toBe("paid");

    const report = await buildSalesReport("2020-01-01", "2099-12-31");
    expect(report.totalOrders).toBeGreaterThanOrEqual(3);
    expect(report.netSalesPkr).toBeGreaterThanOrEqual(first.totalPkr);
  });
});
