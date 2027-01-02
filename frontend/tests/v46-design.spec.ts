import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

test.use({ serviceWorkers: "block" });

test("Homepage displays five journey steps and five interactive profiles without overflow", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.goto("/");
  await expect(
    page.getByRole("link", { name: /Tìm nghề phù hợp/ }),
  ).toBeVisible();
  await expect(
    page.locator(".hero").getByRole("link", { name: /Trải nghiệm 90 giây/ }),
  ).toBeVisible();

  // Verify 5 interactive steps + #journey handoff
  for (let i = 1; i <= 5; i++) {
    await expect(page.locator(`#story-0${i}`)).toBeVisible();
  }
  await expect(page.locator("#journey")).toBeVisible();
  await expect(page.locator("#story [role=tab]")).toHaveCount(5);
  await expect(page.locator("#journey [role=group] button")).toHaveCount(5);

  for (const width of [360, 390, 430, 768, 1024, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow, `Home overflow at ${width}px`).toBe(false);
  }
  expect(errors).toEqual([]);
});

test("ShiftWay shows before/after comparison, shift timeline, payback curve and barrier breakdown", async ({
  page,
}) => {
  await page.goto("/shiftway");
  await expect(
    page.getByText("Có cả lượt đi và về", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Biểu đồ dòng thời gian ca và hành trình"),
  ).toBeVisible();
  await expect(
    page.getByLabel("So sánh trước và sau điều chỉnh lịch"),
  ).toBeVisible();

  // Quick preset switches to baseline (0') and updates live from /api/shiftway
  await page.getByRole("button", { name: "Ca chiều · Giờ gốc" }).click();
  await expect(page.getByText("Lỡ lượt về", { exact: true })).toBeVisible();

  // Restore +30m preset
  await page.getByRole("button", { name: "Ca chiều · Dời +30p" }).click();
  await expect(
    page.getByText("Có cả lượt đi và về", { exact: true }),
  ).toBeVisible();

  // Income Planner displays SVG payback chart and cost breakdown
  await page.getByRole("button", { name: "Thu nhập", exact: true }).click();
  await expect(
    page.getByRole("img", {
      name: /Biểu đồ dòng tiền tích lũy sau chuyển nghề/,
    }),
  ).toBeVisible();

  // Policy Lab displays algorithm comparison and barrier breakdown
  await page.getByRole("button", { name: "Policy Lab", exact: true }).click();
  await expect(page.getByText(/So sánh 3 thuật toán/)).toBeVisible();
  await expect(page.getByText(/Nguyên nhân chưa tiếp cận được/)).toBeVisible();

  // Zero WCAG AA violations on ShiftWay in settled dark mode too
  await page.getByRole("button", { name: "Đổi giao diện" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.waitForTimeout(300);
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
});

test("Presentation mode supports projector toggle and preserves live slider edits across beats", async ({
  page,
}) => {
  await page.goto("/demo");
  const projectorBtn = page.getByRole("button", { name: "Chế độ máy chiếu" });
  await expect(page.locator("[data-projector]")).toHaveAttribute(
    "data-projector",
    "false",
  );
  await projectorBtn.click();
  await expect(page.locator("[data-projector]")).toHaveAttribute(
    "data-projector",
    "true",
  );
  await projectorBtn.click();
  await expect(page.locator("[data-projector]")).toHaveAttribute(
    "data-projector",
    "false",
  );

  // Start 90s guided story, modify slider on beat 5, navigate away and back -> value preserved
  await page.getByRole("button", { name: "Phát hành trình 90 giây" }).click();
  await page.getByRole("button", { name: "Tạm dừng" }).click();
  await page.getByRole("button", { name: "5 · Ca làm" }).click();
  const slider = page.getByLabel("Dời xe về sau ca");
  await expect(slider).toBeVisible();
  await slider.press("ArrowRight");
  const changedValue = await slider.inputValue();
  await expect(
    page.getByText(/Thao tác trực tiếp · Giữ dữ liệu khi đổi bước/),
  ).toBeVisible();
  await page.getByRole("button", { name: "6 · Chính sách" }).click();
  await page.getByRole("button", { name: "5 · Ca làm" }).click();
  await expect(page.getByLabel("Dời xe về sau ca")).toHaveValue(changedValue);
});
