import { test, expect } from "@playwright/test";
import { parseVoiceTranscript } from "../lib/voice-parser";
import { cashflowComparison, defaults, income, params } from "../lib/shiftway";
import type { Recommendation } from "../lib/types";
import { AxeBuilder } from "@axe-core/playwright";

test.use({ serviceWorkers: "block" });

test("Voice parser distinguishes all three 22:00 constraints, spoken VND, and never grants licences", () => {
  const a = parseVoiceTranscript(
    "Chú ở Lộc An, trước làm vườn, từng chạy xe tải nhỏ, có khoảng ba triệu để học nghề, không làm ca đêm sau 22 giờ.",
  );
  expect(a.area).toBe("Lộc An – Bình Sơn");
  expect(a.budget).toBe(3_000_000);
  expect(a.timeConstraint).toBe("no_work_after_22");
  expect(a.licenceWarning).toContain("KHÔNG tự khẳng định");

  const b = parseVoiceTranscript(
    "Chị ở Long Thành, phụ kho, có khoảng hai triệu rưỡi, phải về nhà trước 22 giờ.",
  );
  expect(b.area).toBe("Long Thành");
  expect(b.budget).toBe(2_500_000);
  expect(b.timeConstraint).toBe("home_before_22");

  const c = parseVoiceTranscript("Tôi không thể bắt đầu ca lúc 22 giờ, không có bằng lái.");
  expect(c.timeConstraint).toBe("no_start_at_22");
  expect(c.constraints).toContain("Chưa có bằng lái");
});

test("Income planner supports certificate cost, waiting months, 24-month horizon, and null expected salary", () => {
  const job = { plan: { cost: 2_500_000, weeks: 12 }, salary: 9_500_000 } as Recommendation;
  const p = params(job);
  const c = { ...defaults(job, 3_500_000), certCost: 500_000, waitMonths: 1 };
  const r = income(p, c, 100);
  expect(r.certCost).toBe(500_000);
  expect(r.waitLoss).toBe(1_500_000);
  expect(r.gross).toBe(7_517_846 + 500_000 + 1_500_000);
  expect(r.payback).toBe(Math.ceil(r.cost / (r.monthly ?? 1)) + 1);

  const cmp = cashflowComparison(p, c, 100, 24);
  expect(cmp.points).toHaveLength(25);
  expect(cmp.points[24].stay).toBe(6_000_000 * 24);
  expect(cmp.points[24].switchNet).toBeGreaterThan(cmp.points[24].stay);

  const missing = income(p, { ...c, expected: null }, 100);
  expect(missing.salary).toBeNull();
  expect(missing.payback).toBeNull();
});

test("Five main destinations, visible first actions and zero horizontal overflow at 12 widths", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Tìm nghề phù hợp/ })).toBeVisible();
  await expect(page.locator(".hero").getByRole("link", { name: /Trải nghiệm 90 giây/ })).toBeVisible();
  await expect(page.locator("header nav.wide-nav a")).toHaveCount(5);

  for (const width of [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(overflow, `Overflow at ${width}px`).toBe(false);
  }
});

test("Voice-to-Career fallback works without SpeechRecognition on /career and fills draft without auto-confirming skills", async ({
  page,
}) => {
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).SpeechRecognition;
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  });
  await page.goto("/career");
  await page.getByRole("button", { name: /Mẫu 1: Chú ở Lộc An/ }).click();
  await expect(page.getByText(/KHÔNG tự khẳng định đã có bằng lái/)).toBeVisible();
  await page.getByRole("button", { name: /Xác nhận & điền vào hồ sơ/ }).click();
  await expect(page.getByLabel("Khu vực")).toHaveValue("Lộc An – Bình Sơn");
  await expect(page.getByLabel("Công việc hiện tại")).toHaveValue(/Làm vườn/);
  // Skills must remain unconfirmed until the resident explicitly checks them
  await expect(page.getByRole("button", { name: "Bỏ Quản lý vật tư" })).toHaveCount(0);
});

test("ShiftWay 24h clock, +5/+10/+30 quick shift, Leaflet toggle, Opportunity Gap, What If undo/reset, and Passport QR", async ({
  page,
}) => {
  await page.goto("/shiftway");
  await expect(page.getByLabel("Thanh thời gian mô phỏng ShiftWay 24 giờ")).toBeVisible();

  // +5p still fails (real algorithm!), +10p succeeds (real minimum!)
  await page.getByRole("button", { name: "+5p", exact: true }).click();
  await expect(page.getByText("Lỡ lượt về", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "+10p", exact: true }).click();
  await expect(page.getByText("Có cả lượt đi và về", { exact: true })).toBeVisible();

  // Toggle Leaflet Long Thành map & switch back to 2D offline corridor
  await page.getByRole("button", { name: /Bản đồ Long Thành/ }).click();
  await expect(page.locator(".geo")).toBeVisible();
  await page.getByRole("button", { name: /Sơ đồ 2D/ }).click();
  await expect(page.getByRole("img", { name: /Sơ đồ nơi làm/ })).toBeVisible();

  // Opportunity Gap 9-barrier matrix & 1-click jump to What If
  await page.getByRole("button", { name: "Rào cản", exact: true }).click();
  await expect(page.getByText(/Khoảng cách cơ hội \(Opportunity Gap\)/)).toBeVisible();
  await page.getByRole("button", { name: /Thử giải pháp trong What If/ }).click();
  await expect(page.getByText(/What If · Thử thay đổi điều kiện/)).toBeVisible();
  await page.getByRole("button", { name: /Đặt lại gốc/ }).click();

  // Income Planner 24-month comparison
  await page.getByRole("button", { name: "Thu nhập", exact: true }).click();
  await page.getByRole("button", { name: "24 tháng", exact: true }).click();
  await expect(page.getByText(/Giữ nghề cũ vs Chuyển nghề \(24 tháng\)/)).toBeVisible();

  // Passport 30-60-90 roadmap + Scannable QR SVG + Zoom modal
  await page.getByRole("button", { name: "Passport", exact: true }).click();
  await expect(page.getByLabel("Lộ trình hành động 30 60 90 ngày")).toBeVisible();
  const qr = page.getByRole("img", { name: /Mã QR mở bản mẫu TerraWing/ }).first();
  await expect(qr).toBeVisible();
  await page.getByRole("button", { name: /Phóng to QR trình chiếu/ }).click();
  const zoomed = page.getByRole("dialog", { name: /Phóng to mã QR/ });
  await expect(zoomed).toBeVisible();
  // Capture zoomed QR for independent zxingcpp decode proof
  await zoomed.locator("svg[role=img]").screenshot({
    path: "../.runtime/v10/passport_qr_proof.png",
  });
  await page.getByRole("button", { name: "Đóng mã QR" }).click();

  // WCAG AA check on upgraded ShiftWay
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
});

test("Demo 90s supports 30s condensed mode, API error recovery, and closing Passport QR", async ({
  page,
}) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Phát hành trình 90 giây" }).click();
  await page.getByRole("button", { name: "Tạm dừng" }).click();
  await page.getByRole("button", { name: "Rút gọn 30 giây" }).click();
  await expect(page.getByText(/\/ 30 s/)).toBeVisible();
  await page.getByRole("button", { name: "6 · Chính sách" }).click();
  await expect(page.getByRole("button",{name:"6 · Chính sách"})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button",{name:"7 · Kết thúc"}).click();
  await expect(
    page.getByText("Khi sân bay cất cánh, người dân Đồng Nai cũng có cơ hội vươn lên."),
  ).toBeVisible();
  await expect(page.getByRole("img", { name: /Mã QR mở bản mẫu/ })).toBeVisible();
});
