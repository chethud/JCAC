import { test, expect } from "@playwright/test";
test("responsive navigation and public journeys", async ({ page }) => {
  test.setTimeout(100000);
  await page.goto("/");
  await page.locator("h1").first().waitFor();
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBe(width);
    await page.screenshot({ path: "test-results/" + width + ".png" });
  }
  await page.getByLabel("Next slide").click();
  await expect(page.getByLabel("Slide 2", { exact: true })).toHaveAttribute(
    "aria-current",
    "true",
  );
  await page.setViewportSize({ width: 375, height: 800 });
  await page.getByLabel("Menu").click();
  await page.locator("nav").getByText("Gallery").click();
  await page.waitForURL("**/gallery");
  await page.getByRole("button", { name: "Dance", exact: true }).click();
  await page.locator(".photos button").first().click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await page.goto("/events/past");
  await page.getByRole("button", { name: "Music", exact: true }).click();
  await page.getByText("World Music Day Celebration", { exact: true }).click();
  await expect(page.getByText("Registration closed")).toBeVisible();
  await page.goto("/events/calendar");
  await page.getByText("Next →").click();
  for (const path of [
    "academy/kathak",
    "contact",
    "volunteer",
    "spaces/vedika",
  ]) {
    await page.goto("/" + path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("form")).toBeVisible();
  }
  await page.goto("/admin/dashboard");
  await expect(page.getByText(/connect Supabase/)).toBeVisible();
});
