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
  await page.getByLabel("Menu", { exact: true }).click();
  await page
    .locator("nav")
    .getByRole("link", { name: "Gallery", exact: true })
    .click();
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
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("mobile space selection carries through to the enquiry draft", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 810 });
  await page.goto("/");
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByLabel("About Us submenu").click();
  await page.getByLabel("Our Spaces submenu").click();
  await page.locator("nav").getByText("Lasya", { exact: true }).click();
  await page.getByText("Enquire about Lasya").click();
  await expect(page.locator("select")).toHaveValue("Lasya");
  await page.getByLabel("Your name").fill("Example");
  await page.getByLabel("Preferred date").fill("2099-01-01");
  await page.getByLabel("Expected attendance").fill("20");
  await page.getByLabel("Programme, timings and setup").fill("Dance");
  await page.getByText("Review enquiry").click();
  await expect(page.getByText("Continue to WhatsApp")).toHaveAttribute(
    "href",
    /Venue%3A%20Lasya/,
  );
});
