import { test, expect, type Page } from "@playwright/test";
import { income, params, defaults, minGrantForZeroGap, cashflowComparison } from "../lib/shiftway";
import type { Recommendation } from "../lib/types";

test.use({ serviceWorkers: "block" });
const job = { plan: { cost: 2500000, weeks: 12 }, salary: 9500000 } as Recommendation;
const s = params(job), c = defaults(job, 3500000);
const click = (page: Page, name: string) => page.getByRole("button", {name, exact: true}).click();

test("grant cap cannot turn a living shortfall into a funded transition", () => {
  const high = {...c, reserve: 0, living: 9000000, grant: 100000000};
  expect(income(s, high, 100).gap).toBeGreaterThan(0);
  expect(minGrantForZeroGap(s, high)).toBeNull();
  expect(minGrantForZeroGap(s, {...high, grant: 0})).toBeNull();
  expect(minGrantForZeroGap(s, {...c, reserve: 0})).toBe(3364000);
  expect(minGrantForZeroGap(s, c)).toBe(0);
});

test("waiting income loss accrues over time instead of being charged early", () => {
  const run = cashflowComparison(s, {...c, waitMonths: 2}, 100);
  expect(run.points[0].delta).toBe(-7517846);
  expect(run.points[1].delta).toBe(-9017846);
  expect(run.points[2].delta).toBe(-10517846);
  expect(run.points[3].delta).toBe(-10517846 + 2972000);
});

test("what-if keeps the original shift and marks an unknown salary", async ({page}) => {
  await page.goto("/shiftway");
  await expect(page.getByText("Có cả lượt đi và về",{exact:true})).toBeVisible();
  await click(page, "Trước và sau");
  const original = page.getByText(/TRƯỚC THAY ĐỔI/).locator("..");
  const after = page.getByText(/SAU THAY ĐỔI/).locator("..");
  await expect(original).toContainText("Lỡ lượt về");
  const before = await original.innerText();
  const change = page.waitForResponse(r => r.url().endsWith("/api/shiftway"));
  await page.getByLabel("Ca làm nhanh").selectOption("1320-360");
  await change;
  await expect(page.getByText(/Đang cập nhật lịch/)).toHaveCount(0);
  expect(await original.innerText()).toBe(before);
  await page.getByLabel(/Thu nhập kỳ vọng/).clear();
  await expect(after).toContainText("Chưa rõ thu nhập");
  await expect(after).not.toContainText("Không hoàn vốn");
  await click(page, "Đặt lại gốc");
  await expect(after).toContainText("Lỡ lượt về");
  await expect(page.getByLabel(/Dời giờ xe về/)).toHaveValue("0");
});

test("zero weeks suspends tuition and restoring study restores the chosen fee", async ({page}) => {
  await page.goto("/shiftway");
  await click(page, "Thu nhập");
  const fee = page.getByLabel("Học phí", {exact: true});
  await fee.fill("2900000");
  await page.getByLabel("Số tuần học").fill("0");
  await expect(fee).toHaveValue("0");
  await page.getByLabel("Số tuần học").fill("5");
  await expect(fee).toHaveValue("2900000");
});

test("barriers use updated funds, credentials and seats, not the profile ceiling", async ({page}) => {
  await page.goto("/shiftway");
  await click(page,"Thu nhập");
  await page.getByLabel("Quỹ sẵn có").fill("2500000");
  await page.getByLabel("Chi phí chứng chỉ").fill("1000000");
  await click(page, "Rào cản");
  const fees = page.getByRole("row").filter({hasText:"Chi phí đào tạo"});
  await expect(fees).toContainText("Có thể khắc phục");
  await click(page,"Thu nhập");
  await page.getByLabel("Hỗ trợ một lần").fill("1000000");
  await click(page,"Policy Lab");
  await page.getByLabel("Chỗ học", {exact:true}).press("Home");
  await click(page,"Rào cản");
  await expect(fees).toContainText("Đáp ứng");
  await expect(page.getByRole("row").filter({hasText:"Thời gian & lịch học"})).toContainText("Hết chỗ học");
});

test("tied places expose cost, remaining budget, and displaced groups", async ({page}) => {
  await page.goto("/shiftway");
  await click(page, "Policy Lab");
  const comparison = page.getByRole("table",{name:/Chi phí và khả năng tiếp cận/});
  await expect(comparison.getByRole("row").nth(3)).toContainText("8.410.000");
  await expect(comparison.getByRole("row").nth(4)).toContainText("5.887.000");
  await expect(page.getByText(/2.523.000/).first()).toBeVisible();
  await expect(page.getByText(/75%.*2.*0/).first()).toBeVisible();
  await page.getByLabel("Quỹ hỗ trợ", {exact:true}).press("Home");
  await expect(comparison.getByRole("row").nth(4)).toContainText("0 / 12");
  await expect(page.getByText(/2.523.000/)).toHaveCount(0);
});

test("trial skills propagate to the schedule, are reversible, and never change the original profile", async ({page}) => {
  await page.goto("/shiftway");
  await click(page, "Trước và sau");
  const weeks=page.getByLabel(/Thời gian học \(tuần\)/);
  const originalWeeks=await weeks.inputValue();
  await click(page, "Thử bổ sung kỹ năng còn thiếu");
  await expect(page.getByText(/Điểm trước và sau/)).toBeVisible();
  await expect(weeks).not.toHaveValue(originalWeeks);
  await click(page, "Hoàn tác");
  await expect(weeks).toHaveValue(originalWeeks);
  await expect(page.getByText(/Điểm trước và sau/)).toHaveCount(0);
});
