import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

test.use({ serviceWorkers: "block" });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const timeline = [0, 10, 25, 40, 55, 70, 85, 90];

async function launch(page: Page) {
  await page.clock.install({ time: new Date("2027-01-01T10:00:00Z") });
  await page.goto("/demo");
  const schedule = page.waitForResponse(
    (response) => response.url().endsWith("/api/shiftway") && response.ok(),
  );
  await button(page, "Phát hành trình 90 giây").click();
  await button(page, "Tạm dừng").click();
  await schedule;
  await page.clock.pauseAt(new Date("2027-01-01T10:10:00Z"));
  await button(page, "1 · Hồ sơ").click();
}

test("Seven guided scenes follow the 90-second clock and offer the public links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await launch(page);
  await button(page, "Tiếp tục").click();
  const chapters = page
    .getByRole("navigation", { name: "Các bước chuyển nghề" })
    .getByRole("button");
  await expect(chapters).toHaveCount(7);
  for (let i = 0; i < 7; i++) {
    await expect(chapters.nth(i)).toHaveAttribute("aria-current", "step");
    await expect(page.getByRole("timer")).toHaveText(timeline[i] + " / 90 s");
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await page.clock.fastForward((timeline[i + 1] - timeline[i] - 1) * 1000);
    await expect(chapters.nth(i)).toHaveAttribute("aria-current", "step");
    await page.clock.fastForward(1000);
  }
  await expect(button(page, "Phát lại")).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText("90 / 90 s");
  await expect(
    page.getByText(
      "Khi sân bay cất cánh, người dân Đồng Nai cũng có cơ hội vươn lên.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Tự trải nghiệm" }),
  ).toHaveAttribute("href", "/career");
  await expect(
    page.getByRole("link", { name: "Xem minh chứng" }),
  ).toHaveAttribute("href", "/sources#proof");
  const survey = page.getByRole("link", { name: /Góp ý cho TerraWing/ });
  await expect(survey).toHaveAttribute(
    "href",
    "https://forms.gle/Kmvwy9Giiq8DvqGb9",
  );
  await expect(survey).toHaveAttribute("target", "_blank");
  await button(page, "Phát lại").click();
  await expect(page.getByRole("timer")).toHaveText("0 / 90 s");
  await expect(chapters.first()).toHaveAttribute("aria-current", "step");
});

test("Inspecting details and operating a slider suspend playback without consuming the next chapter", async ({
  page,
}) => {
  await launch(page);
  await page.keyboard.press("5");
  await expect(page.getByRole("timer")).toHaveText("55 / 90 s");
  await button(page, "Tiếp tục").click();
  const slider = page.getByLabel("Dời xe về sau ca");
  await slider.focus();
  await expect(button(page, "Tiếp tục")).toBeVisible();
  const initial = await slider.inputValue();
  await slider.press("ArrowRight");
  await expect(slider).not.toHaveValue(initial);
  await page.clock.fastForward(20_000);
  await expect(page.getByRole("timer")).toHaveText("55 / 90 s");
  await expect(button(page, "5 · Ca làm")).toHaveAttribute(
    "aria-current",
    "step",
  );
  await button(page, "Sau").click();
  await expect(page.getByRole("timer")).toHaveText("70 / 90 s");
  await page.keyboard.press("ArrowLeft");
  await expect(slider).not.toHaveValue(initial);
  await page.keyboard.press("7");
  await expect(page.getByRole("timer")).toHaveText("85 / 90 s");
  await page.keyboard.press("r");
  await expect(page.getByRole("timer")).toHaveText("0 / 90 s");
  await button(page, "Thoát kịch bản").click();
  await expect(button(page, "Phát hành trình 90 giây")).toBeFocused();
});

test("A failed match offers a local fallback and retries with real data on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 690 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demo");
  await page.route("**/api/demo/match", (route) => route.abort("failed"));
  await button(page, "Phát hành trình 90 giây").click();
  await expect(
    page.getByRole("alert").filter({ hasText: "bản cục bộ" }),
  ).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText("0 / 90 s");
  await expect(
    page.getByRole("link", { name: /Góp ý cho TerraWing/ }),
  ).toHaveCount(0);
  const matched = page.waitForResponse(
    (r) => r.url().endsWith("/api/demo/match") && r.ok(),
  );
  await page.unroute("**/api/demo/match");
  await button(page, "Thử lại").click();
  const { target, matches } = await (await matched).json();
  await button(page, "3 · Nghề phù hợp").click();
  const job = matches.find((item: { id: string }) => item.id === target);
  await expect(page.getByRole("main")).toContainText(job.title);
  await button(page, "7 · Kết thúc").click();
  await expect(
    page.getByRole("img", { name: /Mã QR mở bản mẫu/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
});

test("A slow schedule cannot consume the transport scene and the 30-second mode retains its place", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-01-01T10:00:00Z") });
  await page.goto("/demo");
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/shiftway", async (route) => {
    await hold;
    await route.continue();
  });
  const request = page.waitForRequest((r) => r.url().endsWith("/api/shiftway"));
  await button(page, "Phát hành trình 90 giây").click();
  await button(page, "Tạm dừng").click();
  try {
    await request;
    // This request is still in flight. Keep the simulated wait below the real
    // API client's 35-second abort deadline.
    await page.clock.pauseAt(
      new Date((await page.evaluate(() => Date.now())) + 3000),
    );
    await button(page, "5 · Ca làm").click();
    await button(page, "Tiếp tục").click();
    await page.clock.fastForward(20_000);
    await expect(page.getByRole("timer")).toHaveText("55 / 90 s");
    await expect(page.getByLabel("Dời xe về sau ca")).toHaveCount(0);
  } finally {
    release();
  }
  await expect(page.getByLabel("Dời xe về sau ca")).toBeVisible();
  await page.clock.fastForward(15_000);
  await expect(page.getByRole("timer")).toHaveText("70 / 90 s");
  await button(page, "Rút gọn 30 giây").click();
  await expect(page.getByRole("timer")).toHaveText("23 / 30 s");
  await button(page, "Tiếp tục").click();
  await page.clock.fastForward(5_000);
  await expect(button(page, "7 · Kết thúc")).toHaveAttribute(
    "aria-current",
    "step",
  );
  await page.clock.fastForward(2_000);
  await expect(page.getByRole("timer")).toHaveText("30 / 30 s");
});

test("Projector and reduced motion controls are visible at 320px and the first action fits a 720p projector", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 690 });
  await page.goto("/demo");
  await expect(button(page, "Chế độ máy chiếu").locator("svg")).toBeVisible();
  await expect(button(page, "Phát hành trình 90 giây")).toBeInViewport();
  await button(page, "Bỏ qua chuyển động").click();
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.keyboard.press("p");
  await expect(page.locator("[data-projector]")).toHaveAttribute(
    "data-projector",
    "true",
  );
  await page.evaluate(() => document.fonts.ready);
  await expect(button(page, "Phân tích kỹ năng")).toBeInViewport({
    ratio: 0.95,
  });
  await button(page, "Phát hành trình 90 giây").click();
  await button(page, "Tạm dừng").click();
  await button(page, "2 · Kỹ năng").click();
  await expect(page.locator("h1")).toHaveCSS("animation-name", "none");
  await page.keyboard.press("3");
  await expect(button(page, "3 · Nghề phù hợp")).toHaveAttribute(
    "aria-current",
    "step",
  );
});
