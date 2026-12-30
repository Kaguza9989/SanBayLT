import { expect, test } from "@playwright/test";

test("Job selection highlights one location and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/map");
  const choices = page.locator(".choices button");
  const popup = page.locator(".geo .leaflet-popup:visible");
  const ring = page.locator(".geo .leaflet-marker-icon");
  const animation = () =>
    ring.evaluate((el) => getComputedStyle(el, "::after").animationName);

  await choices.nth(1).click();
  await expect(popup).toContainText(
    await choices.nth(1).locator("strong").innerText(),
  );
  await expect(ring).toHaveCount(1);
  await expect(ring).toHaveCSS("pointer-events", "none");
  expect(await animation()).not.toBe("none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await choices.first().press("Enter");
  await expect(popup).toContainText(
    await choices.first().locator("strong").innerText(),
  );
  await expect(ring).toHaveCount(1);
  expect(await animation()).toBe("none");
  await expect(popup).toHaveCSS("animation-name", "none");
  await popup.locator(".leaflet-popup-close-button").click();
  await expect(popup).toHaveCount(0);
});
