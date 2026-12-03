import { expect, test } from "@playwright/test";

test.describe("Cheese Hut End-to-End Verification", () => {
  test("homepage plays all three cinematic videos automatically on visibility with free scrolling", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.goto("/", { waitUntil: "load", timeout: 60000 });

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

    // Check horizontal overflow and ensure hero card sits below Video 1 (zero text merge)
    const layoutMetrics = await page.evaluate(() => {
      const overflowX = document.documentElement.scrollWidth > window.innerWidth + 2;
      const v1Video = document.querySelector('[data-testid="chapter-video-chapter-exterior"]')?.getBoundingClientRect();
      const v1Card = document.querySelector('[data-testid="chapter-card-chapter-exterior"]')?.getBoundingClientRect();
      return {
        overflowX,
        heroCardBelowVideo: Boolean(v1Video && v1Card && v1Card.top >= v1Video.bottom - 2),
      };
    });
    expect(layoutMetrics.overflowX).toBe(false);
    expect(layoutMetrics.heroCardBelowVideo).toBe(true);

    // 1. V1 starts automatically from 0s without scroll movement and keeps normal speed
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const v = document.querySelector<HTMLVideoElement>('[data-chapter="chapter-exterior"] video');
            return v
              ? { paused: v.paused, currentTime: v.currentTime, loop: v.loop, muted: v.muted, playbackRate: v.playbackRate }
              : null;
          }),
        { timeout: 6000 }
      )
      .toMatchObject({
        muted: true,
        loop: false,
        playbackRate: 1,
        paused: false,
      });
    await expect
      .poll(
        async () =>
          page.evaluate(
            () => document.querySelector<HTMLVideoElement>('[data-chapter="chapter-exterior"] video')?.currentTime ?? 0
          ),
        { timeout: 6000 }
      )
      .toBeGreaterThan(0.2);

    // 2. Free scroll directly down to V2 -> V1 pauses & resets to 0; V2 starts automatically at 0s
    await page.locator('[data-chapter="chapter-kitchen"]').scrollIntoViewIfNeeded();
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const v1 = document.querySelector<HTMLVideoElement>('[data-chapter="chapter-exterior"] video');
            const v2 = document.querySelector<HTMLVideoElement>('[data-chapter="chapter-kitchen"] video');
            return {
              v1Reset: Boolean(v1?.paused && (v1?.currentTime ?? 0) < 0.2),
              v2Playing: Boolean(v2 && !v2.paused && v2.currentTime > 0.2),
            };
          }),
        { timeout: 6000 }
      )
      .toEqual({ v1Reset: true, v2Playing: true });

    // 3. Free scroll straight to V3 -> V2 resets; V3 starts automatically; free scroll to footer works
    await page.locator('[data-chapter="chapter-family"]').scrollIntoViewIfNeeded();
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const v2 = document.querySelector<HTMLVideoElement>('[data-chapter="chapter-kitchen"] video');
            const v3 = document.querySelector<HTMLVideoElement>('[data-chapter="chapter-family"] video');
            return {
              v2Reset: Boolean(v2?.paused && (v2?.currentTime ?? 0) < 0.2),
              v3Playing: Boolean(v3 && !v3.paused && v3.currentTime > 0.2),
            };
          }),
        { timeout: 6000 }
      )
      .toEqual({ v2Reset: true, v3Playing: true });

    // 4. Return to top (V1 re-entry) -> restarts smoothly from beginning
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const v1 = document.querySelector<HTMLVideoElement>('[data-chapter="chapter-exterior"] video');
            const v3 = document.querySelector<HTMLVideoElement>('[data-chapter="chapter-family"] video');
            return {
              v3Reset: Boolean(v3?.paused && (v3?.currentTime ?? 0) < 0.2),
              v1Restarted: Boolean(v1 && !v1.paused && v1.currentTime > 0.1 && v1.currentTime < 3.5),
            };
          }),
        { timeout: 6000 }
      )
      .toEqual({ v3Reset: true, v1Restarted: true });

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
