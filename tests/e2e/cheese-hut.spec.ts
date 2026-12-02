import { expect, test } from "@playwright/test";

test.describe("Cheese Hut End-to-End Verification", () => {
  test("homepage cinematic chapters scrub forward/reverse without console errors or overflow", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.goto("/", { waitUntil: "networkidle" });

    // Check hero headline, WhatsApp button, DigiFormation credit, zero debug overlays
    await expect(page.getByRole("heading", { name: /Freshly Made\. Happily Shared\./i })).toBeVisible();
    await expect(page.getByTestId("floating-whatsapp-cta")).toHaveAttribute(
      "href",
      /https:\/\/wa\.me\/923215099156/
    );
    await expect(page.getByTestId("digiformation-credit")).toHaveAttribute(
      "href",
      "https://www.digiformation.co.uk"
    );
    await expect(page.locator("body")).not.toContainText("CH/FRAME");

    // Check horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(overflow).toBe(false);

    // Scroll V1 forward to end and verify progress advances toward 1.0, then reverse
    const v1 = page.locator('[data-chapter="chapter-exterior"]');
    const box = await v1.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.evaluate((y) => window.scrollTo(0, y), box.y + box.height - 900);
      await page.waitForTimeout(250);
      const pForward = Number(await v1.getAttribute("data-progress"));
      expect(pForward).toBeGreaterThan(0.8);

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);
      const pReverse = Number(await v1.getAttribute("data-progress"));
      expect(pReverse).toBeLessThan(0.15);
    }

    // Scroll into V2 and V3
    await page.locator('[data-chapter="chapter-kitchen"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.locator('[data-chapter="chapter-family"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);

    expect(errors).toEqual([]);
  });

  test("reduced motion keeps homepage accessible and usable", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Freshly Made\. Happily Shared\./i })).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore Menu" })).toBeVisible();
    await context.close();
  });

  test("menu search, cart persistence across reload, checkout & secure tracking", async ({
    page,
    isMobile,
  }) => {
    if (isMobile) return; // Full commerce flow verified on desktop + responsive checks on mobile

    await page.goto("/menu");
    await page.getByPlaceholder(/Search pizza/i).fill("Zinger");
    await expect(page.getByTestId("quick-add-golden-crispy-zinger-burger")).toBeVisible();
    await page.getByTestId("quick-add-golden-crispy-zinger-burger").click();
    // Close drawer or click + inside drawer to make 2x (PKR 1,180 >= PKR 800 delivery min)
    await page.getByRole("button", { name: "Increase quantity" }).click();

    // Cart count persists across page reload
    await expect(page.getByTestId("navbar-cart-count")).toHaveText("2");
    await page.reload();
    await expect(page.getByTestId("navbar-cart-count")).toHaveText("2");

    await page.goto("/checkout");
    await page.locator("#chk-name").fill("Usman Raza");
    await page.locator("#chk-phone").fill("03215099156");
    await page.locator("#chk-address").fill("House 22, Block C, Gulberg Demo");
    await page.getByTestId("place-order-submit").click();

    await page.waitForURL(/\/order\/confirmation\//);
    await expect(page.getByRole("heading", { name: /Order #CH-/i })).toBeVisible();
    const orderNumText = await page.getByRole("heading", { name: /Order #CH-/i }).innerText();
    const orderNumber = orderNumText.replace("Order #", "").trim();

    // Secure track-order check: wrong mobile fails, exact mobile succeeds
    await page.goto("/track-order");
    await page.locator("#trk-order").fill(orderNumber);
    await page.locator("#trk-phone").fill("03000000000");
    await page.getByRole("button", { name: "Track Order" }).click();
    await expect(page.getByText(/No matching order found/i)).toBeVisible();

    await page.locator("#trk-phone").fill("03215099156");
    await page.getByRole("button", { name: "Track Order" }).click();
    await expect(page.getByRole("heading", { name: `#${orderNumber}` })).toBeVisible();
  });

  test("admin RBAC blocks unauthenticated access and allows authenticated owner exports", async ({
    page,
    isMobile,
  }) => {
    if (isMobile) return;

    await page.goto("/admin");
    await page.waitForURL(/\/login/);

    await page.locator("#login-email").fill("owner@cheesehut.demo");
    await page.locator("#login-password").fill("CheeseHutOwner!2026");
    await page.getByTestId("login-submit").click();
    await page.waitForURL(/\/admin$/);

    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    // Check reports export endpoints return 200 with valid content-types
    const csvRes = await page.request.get("/api/admin/reports/export?format=csv");
    expect(csvRes.status()).toBe(200);
    expect(csvRes.headers()["content-type"]).toContain("text/csv");

    const xlsxRes = await page.request.get("/api/admin/reports/export?format=xlsx");
    expect(xlsxRes.status()).toBe(200);
    expect(xlsxRes.headers()["content-type"]).toContain("spreadsheetml");

    const pdfRes = await page.request.get("/api/admin/reports/export?format=pdf");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
  });
});
