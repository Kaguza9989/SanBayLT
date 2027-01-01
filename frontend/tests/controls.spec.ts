import { test, expect, type Page } from "@playwright/test";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
test.use({ serviceWorkers: "block" });

test("Alternate examples, manual skills, route evidence and graph keyboard controls", async ({
  page,
}) => {
  await page.goto("/demo");
  for (const title of [
    "Sinh viên công nghệ thông tin",
    "Nhân viên bán hàng",
    "Lao động nông nghiệp",
  ]) {
    await button(page, title).click();
    await expect(page.getByLabel("Công việc hiện tại")).toHaveValue(title);
  }
  await page.getByText("Mục tiêu, chứng chỉ và ngân sách").click();
  await page.getByLabel(/Ngân sách học/).fill("-1");
  await expect(page.getByText(/Lương và ngân sách cần/)).toBeVisible();
  await page.getByLabel(/Ngân sách học/).fill("3500000");
  await page.getByLabel(/Chứng chỉ, cách nhau/).fill("MOS");
  await page.getByLabel("Nghề mục tiêu").selectOption("J01");
  const input = page.getByLabel("Thêm kỹ năng");
  await input.fill("Kiểm kê hàng hóa");
  await button(page, "Thêm").click();
  await button(page, "Bỏ Kiểm kê hàng hóa").click();
  await expect(button(page, "Xem nghề và lộ trình")).toBeDisabled();
  await input.fill("Quản lý vật tư");
  await input.press("Enter");
  await button(page, "Xem nghề và lộ trình").click();
  await expect(
    page.getByRole("heading", { name: "Nhân viên kho vận", exact: true }),
  ).toBeVisible();
  await page.getByText("Xem đầy đủ căn cứ").click();
  await page.getByText(/Cách tính điểm/).click();
  await expect(
    page.getByRole("columnheader", { name: "Điểm đóng góp" }),
  ).toBeVisible();
  await button(page, "Toàn mạng").click();
  await expect(button(page, "Toàn mạng")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const current = page.locator("button[data-node=current]");
  await current.focus();
  const before = await current.evaluate((el) => (el as HTMLElement).style.left);
  await current.press("ArrowRight");
  await expect
    .poll(() => current.evaluate((el) => (el as HTMLElement).style.left))
    .not.toBe(before);
  await button(page, "Thu nhỏ").click();
  await expect(page.getByText("75%", { exact: true }).first()).toBeVisible();
  await button(page, "Đặt lại đồ thị").click();
  await expect
    .poll(() => current.evaluate((el) => (el as HTMLElement).style.left))
    .toBe(before);
  await page
    .getByRole("button", { name: /Tận dụng kỹ năng/ })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: /Tận dụng kỹ năng/ }).first(),
  ).toHaveAttribute("aria-pressed", "true");
  await button(page, "Sửa hồ sơ").click();
  await expect(page.getByLabel("Nghề mục tiêu")).toHaveValue("J01");
  await button(page, "Đặt lại demo").click();
  await expect(page.getByLabel("Nghề mục tiêu")).toHaveValue("");
});

test("Map layers and job, area, skill, education and course filters", async ({
  page,
}) => {
  await page.goto("/jobs");
  await page.getByRole("link", { name: "Xem bản đồ" }).click();
  await page.locator(".geo canvas").first().waitFor();
  for (const name of ["Đào tạo", "Hạ tầng", "Việc làm", "Tất cả điểm"]) {
    await button(page, name).click();
    await expect(button(page, name)).toHaveAttribute("aria-pressed", "true");
  }
  for (const [name, value] of [
    ["Điểm xuất phát", "Biên Hòa"],
    ["Nhóm ngành", "Kho vận"],
    ["Kỹ năng", "Quản lý vật tư"],
    ["Học vấn yêu cầu", "THPT"],
  ]) {
    const select = page.getByRole("combobox", { name, exact: true });
    await select.selectOption(value);
    await expect(select).toHaveValue(value);
  }
  await button(page, "Xóa bộ lọc").click();
  await page.getByRole("link", { name: "Danh sách", exact: true }).click();
  await expect(page).toHaveURL(/\/jobs$/);
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Thêm" })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Khóa học", exact: true })
    .click();
  const skill = page.getByLabel("Kỹ năng cần học");
  await skill.selectOption("Vận hành xe nâng");
  await expect(page.getByRole("article").first()).toContainText(
    "Vận hành xe nâng",
  );
});

test("Authorized aggregate import and sign out remove dashboard access", async ({
  page,
}) => {
  const login = await page.request.post("/api/login", {
    data: { email: "admin@aerolink.test", password: "AeroLink!2026" },
  });
  expect(login.ok()).toBeTruthy();
  try {
    await page.goto("/dashboard");
    await page.getByText(/Bộ lọc báo cáo/).click();
    await page.getByLabel("Địa phương").selectOption("Biên Hòa");
    await page.getByLabel("Trình độ").selectOption("THPT");
    await page.getByLabel("Tên nghề").fill("Kho");
    await button(page, "Áp dụng").click();
    await button(page, "Đặt lại").click();
    await expect(page.getByLabel("Tên nghề")).toHaveValue("");
    await page.getByRole("link", { name: "Tối ưu đào tạo" }).click();
    await button(page, "Chỉnh theo ngành").click();
    const modal = page.getByRole("dialog");
    await button(page, "Nạp từ báo cáo tổng hợp").click();
    await expect(modal.getByRole("status")).toContainText("Đã nạp số vị trí");
    await button(page, "Mặc định").click();
    await expect(modal.getByText(/Đã nạp số vị trí/)).toHaveCount(0);
    await button(page, "Áp dụng").click();
    await expect(modal).toHaveCount(0);
    await button(page, "Tài khoản").click();
    await button(page, "Đăng xuất").click();
    await expect(button(page, "Đăng nhập")).toBeVisible();
    expect((await page.request.get("/api/dashboard")).status()).toBe(401);
  } finally {
    await page.request.post("/api/logout");
  }
});

test("Document preview cleanup and desktop preferences, menu and fullscreen", async ({
  page,
  context,
}) => {
  const extra = await context.newPage();
  await extra.setContent(
    '<html lang="vi"><body style="font:32px Arial"><p>THPT</p><p>Kinh nghiệm làm việc</p><p>Quản lý vật tư</p><p>qa@example.test</p></body></html>',
  );
  const pdf = await extra.pdf();
  await extra.close();
  await page.goto("/career");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: pdf,
    });
  await expect(
    page.getByLabel("Công việc, kinh nghiệm và mong muốn"),
  ).toHaveValue(/Quản lý vật tư/);
  await expect(
    page.getByLabel("Công việc, kinh nghiệm và mong muốn"),
  ).not.toHaveValue(/@/);
  await page.getByText("Kiểm tra và sửa dữ liệu trích xuất bên dưới").click();
  await button(page, "Xóa bản xem trước").click();
  await expect(button(page, "Xóa bản xem trước")).toHaveCount(0);
  await button(page, "Đổi giao diện").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: /Ngôn ngữ và hiển thị/ }).click();
  await button(page, "Sáng").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.keyboard.press("Escape");
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Thêm" })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Trình diễn 90 giây" })
    .click();
  await button(page, "Toàn màn hình").click();
  await expect
    .poll(() => page.evaluate(() => !!document.fullscreenElement))
    .toBeTruthy();
  await button(page, "Thoát toàn màn hình").click();
  await expect
    .poll(() => page.evaluate(() => !!document.fullscreenElement))
    .toBeFalsy();
});
