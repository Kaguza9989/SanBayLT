import { test, expect } from "@playwright/test";
import { income, params, defaults } from "../lib/shiftway";
import type { Recommendation } from "../lib/types";
import { AxeBuilder } from "@axe-core/playwright";

test.use({ serviceWorkers: "block" });
test("same cost is charged once and only positive returns can pay back", () => {
  const job = {
    plan: { cost: 2500000, weeks: 12 },
    salary: 9500000,
  } as Recommendation;
  const c = defaults(job, 3500000),
    p = params(job);
  expect(income(p, c, 100)).toMatchObject({
    gross: 7517846,
    loss: 4153846,
    training: 864000,
    travel: 528000,
    monthly: 2972000,
    payback: 3,
    gap: 0,
  });
  expect(income(p, { ...c, expected: 6528000 }, 100).payback).toBeNull();
  expect(income(p, { ...c, expected: 0 }, 100).payback).toBeNull();
  expect(income(p, { ...c, grant: 9000000 }, 100).cost).toBe(0);
  expect(income(p, { ...c, reserve: 0 }, 100).gap).toBe(3364000);
});

test("shiftway rejects unexpected data and foreign writes", async ({
  request,
}) => {
  const a = await request.post("/api/shiftway", {
    data: { private: "qa-marker" },
  });
  expect(a.status()).toBe(422);
  expect(await a.text()).not.toContain("qa-marker");
  const b = await request.post("/api/shiftway", {
    headers: { Origin: "https://example.invalid" },
    data: {},
  });
  expect(b.status()).toBe(403);
  const c = await request.post("/api/shiftway", {
    data: { start: 1320, end: 360 },
  });
  expect((await c.json())[0].work.back[1]).toBe(1810);
});

test("guided story uses the timetable, slow response, no external data or WebGL", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.route("**/*", async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname !== "localhost") return r.abort();
    if (u.pathname === "/api/shiftway")
      await new Promise((resolve) => setTimeout(resolve, 800));
    return r.continue();
  });
  await page.goto("/demo");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Phát hành trình 90 giây");
  await click("Tạm dừng");
  await click("5 · Ca làm");
  await click("Ca chiều · Giờ gốc");
  await expect(page.getByText("Lỡ lượt về", { exact: true })).toBeVisible();
  await click("Ca chiều · Dời +30p");
  await expect(
    page.getByText("Có cả lượt đi và về", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Dời xe về sau ca").press("Home");
  await expect(page.getByText("Lỡ lượt về", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "5 · Ca làm" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("button", { name: "6 · Chính sách" }),
  ).toHaveAttribute("aria-pressed", "true");
  await click("7 · Kết thúc");
  await expect(page.getByText(/Khi sân bay cất cánh/)).toBeVisible();
  await click("Từ đầu");
  await expect(
    page.getByRole("heading", { name: /Một gia đình/ }),
  ).toBeVisible();
  await click("Thoát kịch bản");
  await expect(
    page.getByText("Phân tích kỹ năng", { exact: true }),
  ).toBeVisible();
});

test("resident can compare, change fare, lose service, and export the same scenario", async ({
  page,
}) => {
  await page.goto("/shiftway");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(
    page.getByText("Có cả lượt đi và về", { exact: true }),
  ).toBeVisible();
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    scan.violations.map((x) => [x.id, x.nodes.map((n) => n.target)]),
  ).toEqual([]);
  await page.getByLabel("Có dữ liệu lịch xe").uncheck();
  await expect(page.getByRole("heading", { name: "Thiếu lịch" })).toBeVisible();
  await page.getByLabel("Có dữ liệu lịch xe").check();
  await click("Trước và sau");
  await click("Thử bổ sung kỹ năng còn thiếu");
  await expect(page.getByText(/Điểm trước và sau/)).toBeVisible();
  await click("Thu nhập");
  await page.getByLabel("Vé trọn một lượt").fill("10000");
  await page.getByLabel("Thu nhập mới / tháng").fill("0");
  await expect(page.getByText("Không hoàn vốn", { exact: true })).toHaveCount(
    3,
  );
  await click("Policy Lab");
  await page.getByLabel("Quỹ hỗ trợ").press("Home");
  await page.getByText(/So sánh 3 thuật toán/).click();
  await expect(
    page
      .getByRole("region", { name: "Kết quả ba phương pháp" })
      .getByRole("cell", { name: "0 ₫", exact: true }),
  ).toHaveCount(3);
  await click("Passport");
  await page.evaluate(() => {
    window.print = () =>
      document.body.setAttribute(
        "data-printed",
        document.querySelector("article")?.textContent ?? "",
      );
  });
  await click("In / Lưu TerraWing Passport");
  await expect(page.locator("body")).toHaveAttribute(
    "data-printed",
    /10.000.*lượt/,
  );
});
