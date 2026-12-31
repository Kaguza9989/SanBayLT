import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

async function login(page: Page, label: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: label, exact: true })
    .click();
  await expect(page.getByRole("button", { name: "Tài khoản" })).toBeVisible();
}
test("Profile without CV, explicit skills, roadmap, PDF print and persistence", async ({
  page,
}) => {
  const email = "career-" + Date.now() + "@example.org";
  await page.goto("/");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await page.getByText("Chưa có tài khoản? Đăng ký").click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input[name=name]").fill("QA chuyển nghề");
  await dialog.locator("input[name=email]").fill(email);
  await dialog.locator("input[name=password]").fill("Test-local-2026!");
  await dialog.getByRole("button", { name: "Đăng ký", exact: true }).click();
  await expect(page).toHaveURL(/career/);
  try {
    await page.getByRole("button", { name: "Lao động nông nghiệp" }).click();
    await page.getByText("Phân tích kỹ năng", { exact: true }).click();
    for (const s of ["Vận hành thiết bị", "Quản lý vật tư"]) {
      const input = page.getByRole("checkbox", { name: new RegExp(s) });
      await expect(input).not.toBeChecked();
      await input.check();
    }
    await page.getByText("Xem nghề và lộ trình").click();
    await expect(
      page.getByRole("heading", { name: "Nhân viên kho vận", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Đồ thị chuyển đổi kỹ năng")).toBeVisible();
    await page.getByText("So sánh với nghề khác", { exact: true }).click();
    await expect(page.getByText(/Xem đồ thị của/)).toBeVisible();
    await page.getByRole("button", { name: "Phóng to", exact: true }).click();
    await expect(page.getByText("125%", { exact: true })).toBeVisible();
    await page
      .getByRole("button", { name: "Đặt lại đồ thị", exact: true })
      .click();
    await page.getByRole("button", { name: /Nhanh nhất/ }).click();
    await expect(
      page.getByRole("button", { name: /Nhanh nhất/ }),
    ).toHaveAttribute("aria-pressed", "true");
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    expect(pdf.length).toBeGreaterThan(15000);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Đã học xong" }).first().click();
    await expect(page.getByText(/1 khóa đã học/)).toBeVisible();
    await page.getByRole("button", { name: "Lưu hồ sơ" }).first().click();
    await expect(page.getByRole("status")).toContainText("Đã lưu");
    await page.reload();
    await expect(page.getByLabel("Công việc hiện tại")).toHaveValue(
      "Lao động nông nghiệp",
    );
    const saved = await (await page.request.get("/api/me")).json();
    expect(saved.profile.completed).toHaveLength(1);
    expect((await page.request.get("/api/dashboard")).status()).toBe(403);
  } finally {
    await page.request.delete("/api/me");
  }
});
test("Map, sector filter, zero results, job-specific transition and training", async ({
  page,
}) => {
  await page.goto("/map");
  await expect(page.locator(".geo canvas").first()).toBeVisible();
  if (!(await page.getByLabel("Nhóm ngành").isVisible()))
    await page.getByText("Bộ lọc nâng cao").click();
  await page.getByLabel("Nhóm ngành").selectOption("Kho vận");
  await page.getByRole("searchbox").fill("Không thể tồn tại 3248");
  await expect(page.getByRole("heading", { name: "0 vị trí" })).toBeVisible();
  await page.getByRole("button", { name: "Xóa bộ lọc" }).click();
  await page.getByRole("link", { name: /Xem lộ trình/ }).click();
  await expect(page.getByLabel("Nghề mục tiêu")).toHaveValue("J01");
  await page.goto("/courses");
  await page.getByRole("searchbox").fill("Nghiệp vụ kho cơ bản");
  await expect(page.getByRole("article")).toHaveCount(1);
});
test("TerraWing Shield compares notices and never visits the posted URL", async ({
  page,
}) => {
  const outbound: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("untrusted.invalid")) outbound.push(r.url());
  });
  await page.goto("/shield");
  await page.getByText("Mẫu đã chỉnh sửa", { exact: true }).click();
  await page.getByRole("button", { name: "Kiểm tra tin" }).click();
  await expect(
    page.getByRole("heading", { name: "Có dấu hiệu rủi ro" }),
  ).toBeVisible();
  await expect(page.locator("mark").first()).toBeVisible();
  await page.getByText("Mẫu gốc", { exact: true }).click();
  await page.getByRole("button", { name: "Kiểm tra tin" }).click();
  await expect(
    page.getByRole("heading", { name: "Thông tin đối chiếu trùng khớp" }),
  ).toBeVisible();
  await page
    .getByLabel("Đường dẫn nếu có")
    .fill("https://untrusted.invalid/career");
  await page.getByRole("button", { name: "Kiểm tra tin" }).click();
  await expect(page.locator("mark").first()).toBeVisible();
  expect(outbound).toEqual([]);
});
test("Four isolated presentation scenarios, live calculation and reset", async ({
  page,
}) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: /B\s*Ngân sách/ }).click();
  await expect(
    page.getByText("So sánh phương án", { exact: true }),
  ).toBeVisible();
  const slider = page.getByRole("slider").first();
  const next = page.waitForResponse(
    (r) => r.url().endsWith("/api/simulate") && r.status() === 200,
  );
  await slider.press("End");
  const result = await (await next).json();
  expect(result.budget).toBeGreaterThan(1e9);
  expect(result.methods).toHaveLength(4);
  await page.getByRole("button", { name: /C\s*TerraWing Shield/ }).click();
  await page.getByRole("button", { name: "Kiểm tra tin" }).click();
  await expect(page.locator("mark").first()).toBeVisible();
  const scenario = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/simulate") &&
      r.status() === 200 &&
      r.request().postDataJSON().scenario === "logistics_double",
  );
  await page.getByRole("button", { name: /D\s*Đô thị/ }).click();
  expect((await (await scenario).json()).scenario).toBe("logistics_double");
  await expect(page.locator(".geo")).toBeVisible();
  await page.getByText("Đặt lại demo").click();
  await expect(
    page.getByRole("heading", { name: "Từ làm nông đến kho vận" }),
  ).toBeVisible();
});
test("Admin dashboard, filters, map layers and reports", async ({ page }) => {
  await login(page, "Quản lý đô thị");
  await expect(page.getByText("Tổng quan nhân lực")).toBeVisible();
  await page.getByText(/Bộ lọc báo cáo/).click();
  await page
    .getByRole("combobox", { name: /Lĩnh vực/ })
    .selectOption("Logistics");
  await page.getByRole("button", { name: "Áp dụng" }).click();
  await page.getByRole("button", { name: "Thiếu kỹ năng" }).click();
  for (const ext of ["PDF", "XLSX", "CSV"]) {
    const download = page.waitForEvent("download");
    await page.getByRole("link", { name: ext, exact: true }).click();
    expect((await download).suggestedFilename().toLowerCase()).toMatch(
      new RegExp(ext.toLowerCase() + "$"),
    );
  }
  await page.request.post("/api/logout");
});
test("Student account, mobile language, font size, theme persistence", async ({
  page,
}) => {
  await login(page, "Sinh viên");
  await expect(page.getByLabel("Công việc hiện tại")).toHaveValue(/Sinh viên/);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: "Chữ lớn" }).click();
  await page.getByRole("button", { name: "Tối", exact: true }).click();
  await page.getByText("English").click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-size", "large");
  await expect(
    page.getByRole("heading", { name: "AI career guidance" }),
  ).toBeVisible();
  await page.request.post("/api/logout");
});
test("Automated WCAG checks on core public screens", async ({ page }) => {
  const failures = [];
  for (const url of [
    "/",
    "/career",
    "/jobs",
    "/courses",
    "/shield",
    "/demo",
    "/simulation",
    "/sources",
  ]) {
    await page.goto(url);
    await page.waitForTimeout(900);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    for (const v of axe.violations)
      failures.push([
        url,
        v.id,
        v.impact,
        v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
      ]);
  }
  expect(failures).toEqual([]);
});
