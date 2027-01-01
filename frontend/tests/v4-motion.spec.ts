import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "block", reducedMotion: "no-preference" });

test("Independent aircraft, anchored runway and five keyboard destinations", async ({
  page,
}) => {
  await page.goto("/");
  const plane = page.locator(".jet"),
    ground = page.locator('.sky use[mask="url(#ground)"]');
  await expect(plane).toHaveCSS("animation-name", "climb");
  await expect(ground).toHaveCSS("transform", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(plane).toHaveCSS("animation-name", "none");
  for (const width of [1366, 360]) {
    await page.setViewportSize({ width, height: 800 });
    const buttons = page
      .getByRole("group", { name: "Chọn hồ sơ mẫu" })
      .getByRole("button");
    await expect(buttons).toHaveCount(5);
    for (let i = 0; i < 5; i++) {
      await buttons.nth(i).press("Enter");
      await expect(buttons.nth(i)).toBeFocused();
      await expect(buttons.nth(i)).toHaveAttribute("aria-pressed", "true");
      await expect(buttons.nth(i)).toHaveCSS("animation-name", "none");
      await expect(page.locator("#journey fieldset").first()).toBeVisible();
    }
    for (const href of [
      "/career",
      "/jobs",
      "/courses",
      "/map",
      "/shield",
      "/demo",
    ]) {
      const link = page.locator(
        (href === "/demo" ? ".hero" : ".home-tools") +
          ' a[href="' +
          href +
          '"]',
      );
      await link.focus();
      await expect(link).toBeFocused();
      await expect(link).toHaveAttribute("href", href);
    }
  }
});

test("Presentation can skip, switch careers, restore plan and reset", async ({
  page,
}) => {
  await page.goto("/demo");
  const skip = page.getByRole("button", { name: "Bỏ qua chuyển động" });
  await skip.press("Enter");
  await expect(skip).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Phân tích kỹ năng" }).click();
  for (const name of [/Quản lý vật tư/, /Vận hành thiết bị/])
    await page.getByRole("checkbox", { name }).check();
  await page.getByRole("button", { name: "Xem nghề và lộ trình" }).click();
  const jobs = page.locator(".choices button");
  const plans = page.locator("#training-plan button[aria-pressed]");
  await plans.nth(1).click();
  await expect(plans.nth(1)).toHaveAttribute("aria-pressed", "true");
  await jobs.nth(1).press("Enter");
  await expect(jobs.nth(1)).toHaveAttribute("aria-pressed", "true");
  await plans.first().click();
  await expect(plans.first()).toHaveAttribute("aria-pressed", "true");
  await jobs.first().press("Enter");
  await expect(plans.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.locator('[role=group] path[pathLength="1"]').first(),
  ).toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Đặt lại demo" }).click();
  await expect(skip).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#career-results")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Phân tích kỹ năng" }),
  ).toBeVisible();
});

test("Budget bars track the returned methods and keyboard tooltip dismisses", async ({
  page,
}) => {
  await page.goto("/simulation");
  const chart = page.getByRole("group", {
    name: "Có thể đào tạo",
    exact: true,
  });
  const bars = chart.locator("button");
  await expect(bars).toHaveCount(4);
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/api/simulate") && r.ok(),
  );
  await page
    .getByRole("slider", { name: "Ngân sách", exact: true })
    .press("ArrowRight");
  const { methods } = (await (await response).json()) as {
    methods: { trained: number }[];
  };
  const max = Math.max(1, ...methods.map((m) => m.trained));
  for (const [i, m] of methods.entries()) {
    const bar = bars.nth(i);
    await expect(bar.locator("b")).toHaveText(
      m.trained.toLocaleString("vi-VN"),
    );
    await expect
      .poll(() =>
        bar
          .locator("span[style]")
          .evaluate(
            (el) =>
              el.getBoundingClientRect().width /
              el.parentElement!.getBoundingClientRect().width,
          ),
      )
      .toBeCloseTo(m.trained / max, 3);
  }
  await bars.last().focus();
  await expect(bars.last()).toHaveAttribute("data-tip", "true");
  await bars.last().press("Escape");
  await expect(bars.last()).toHaveAttribute("data-tip", "false");
  await expect(bars.last()).toBeFocused();
});

test("Projector mode enters and exits with a keyboard and keeps the sample", async ({
  page,
}) => {
  await page.goto("/demo");
  const field = page.getByLabel("Công việc hiện tại");
  const saved = await field.inputValue();
  await page
    .getByRole("button", { name: "Toàn màn hình", exact: true })
    .press("Enter");
  await expect(page.locator("[data-projector]")).toHaveAttribute(
    "data-projector",
    "true",
  );
  await expect(
    page.getByText("Phân tích kỹ năng", { exact: true }),
  ).toBeInViewport();
  await page
    .getByRole("button", { name: "Thoát toàn màn hình" })
    .press("Enter");
  await expect(page.locator("[data-projector]")).toHaveAttribute(
    "data-projector",
    "false",
  );
  await expect(field).toHaveValue(saved);
});
