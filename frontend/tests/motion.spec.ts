import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block", reducedMotion: "no-preference" });

test("The flight path plays once and stays inside the sky", async ({
  page,
}) => {
  await page.goto("/");
  const sky = page.locator(".sky");
  await expect(sky).toHaveAttribute("aria-hidden", "true");
  await expect(sky.locator(".sky-line")).toHaveCSS(
    "animation-name",
    "draw-route",
  );
  await expect(sky.locator(".sky-line")).toHaveCSS(
    "animation-iteration-count",
    "1",
  );
  await expect
    .poll(() =>
      sky.evaluate((el) => el.getAnimations({ subtree: true }).length),
    )
    .toBe(0);

  for (const width of [1920, 1366, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 768 });
    const fits = await sky.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        [...el.querySelectorAll(".waypoint")].every((point) => {
          const r = point.getBoundingClientRect();
          return (
            r.top >= box.top &&
            r.right <= box.right &&
            r.left >= box.left &&
            r.bottom <= box.bottom
          );
        })
      );
    });
    expect(fits, String(width)).toBe(true);
  }
});

test("Reduced motion keeps mobile navigation and dialogs usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    localStorage.setItem("aero-display", "[true,false,false]"),
  );
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const track = page.locator(".features");
  await expect(track).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator(".sky-line")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero h1")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Sau", exact: true }).click();
  expect(await track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Menu" }).press("Enter");
  await expect(page.getByRole("dialog")).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("Navigation follows the selected page and demo keeps keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".wide-nav a[href='/career']").click();
  await expect(
    page.locator(".wide-nav [aria-current='page'] .nav-indicator"),
  ).toHaveCount(1);
  await expect(page.locator("main .heading")).toHaveCSS(
    "animation-name",
    "arrive",
  );
  await page.locator("footer a[href='/demo']").click();
  const tabs = page.getByRole("navigation", { name: "Kịch bản trình diễn" });
  await tabs.getByRole("button", { name: /Ngân sách/ }).press("Enter");
  await expect(page.locator("#story")).toBeFocused();
  await expect(tabs.locator("[aria-pressed='true']")).toHaveText(/Ngân sách/);
  await expect(page.locator("ol [aria-current='step']")).toHaveText(/Phân bổ/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await tabs.getByRole("button", { name: /TerraWing Shield/ }).press("Enter");
  await expect(page.locator("#story")).toBeFocused();
  await expect(page.locator("#story").locator("..")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("Research bars reach their recorded widths with either motion setting", async ({
  page,
}) => {
  await page.goto("/sources#research");
  const panel = page.locator("#research");
  await panel.getByRole("button", { name: "Gợi ý nghề" }).click();
  const bars = panel.locator("div[style*='width']");
  await expect(bars.first()).toBeInViewport();
  await expect(bars.first()).not.toHaveCSS("animation-name", "none");
  const widths = () =>
    bars.evaluateAll((items) =>
      items.map((el) => ({
        recorded: parseFloat((el as HTMLElement).style.width),
        visible:
          (100 * el.getBoundingClientRect().width) /
          el.parentElement!.getBoundingClientRect().width,
      })),
    );
  await expect
    .poll(async () =>
      (await widths()).every(
        ({ recorded, visible }) => Math.abs(recorded - visible) < 0.02,
      ),
    )
    .toBe(true);
  const settled = await widths();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await panel.getByRole("button", { name: "Suất đào tạo" }).click();
  await panel.getByRole("button", { name: "Gợi ý nghề" }).click();
  await expect(bars.first()).toHaveCSS("animation-name", "none");
  expect(await widths()).toEqual(settled);
});
