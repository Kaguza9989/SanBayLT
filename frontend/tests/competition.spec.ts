import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

test.use({ serviceWorkers: "block" });
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
async function audit(page: Page) {
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  return scan.violations.map((v) => [
    v.id,
    v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
  ]);
}

for (const [width, height] of [
  [390, 844],
  [768, 1024],
  [1366, 768],
  [1920, 1080],
]) {
  test(
    "Resident to planner, live comparison and reset at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      if (width === 1366)
        await page.addInitScript(() =>
          localStorage.setItem("aero-display", "[true,false,false]"),
        );
      const errors: string[] = [];
      const calls: Promise<[string, boolean]>[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("request", (r) => {
        const u = new URL(r.url());
        if (u.pathname.startsWith("/api/"))
          calls.push(
            r
              .allHeaders()
              .then((h) => [u.pathname + u.search, Boolean(h.cookie)]),
          );
      });
      const admin = width === 1366;
      if (admin)
        expect(
          (
            await page.request.post("/api/login", {
              data: { email: "admin@aerolink.test", password: "AeroLink!2026" },
            })
          ).ok(),
        ).toBeTruthy();
      try {
        await page.goto("/demo");
        await expect(page.locator("input[type=file]")).toHaveCount(0);
        await expect(button(page, "Đăng nhập")).toHaveCount(0);
        await button(page, "Phân tích kỹ năng").click();
        const see = button(page, "Xem nghề và lộ trình");
        const skills = ["Quản lý vật tư", "Vận hành thiết bị"];
        await expect(
          page.getByRole("checkbox", { name: /Vận hành thiết bị/ }),
        ).toBeVisible();
        await expect(see).toBeDisabled();
        for (const skill of skills)
          await page.getByRole("checkbox", { name: new RegExp(skill) }).check();
        const match = page.waitForResponse(
          (r) => r.url().endsWith("/api/demo/match") && r.ok(),
        );
        await see.click();
        const { target, matches } = await (await match).json();
        expect(target).toBe(matches[0].id);
        await expect(
          page
            .getByRole("heading", { name: matches[0].title, exact: true })
            .first(),
        ).toBeVisible();
        await expect(
          page.getByRole("heading", { name: "Vì sao gợi ý nghề này?" }),
        ).toBeVisible();
        await expect(
          page.getByRole("group", { name: "Đồ thị chuyển đổi nghề" }),
        ).toBeVisible();
        const issues = admin ? await audit(page) : [];
        await button(page, "Góc nhìn quản lý").click();
        const impact = page.locator("#impact");
        await expect(impact).toContainText("Cùng ngân sách");
        await button(page, "Chỉnh theo ngành").click();
        await expect(page.getByRole("dialog")).toBeVisible();
        await expect(button(page, "Nạp từ báo cáo tổng hợp")).toHaveCount(0);
        await page.keyboard.press("Escape");
        for (const name of ["Ngân sách", "Nhu cầu tuyển dụng"]) {
          const slider = page.getByRole("slider", { name, exact: true });
          for (let i = 0; i < 4; i++) await slider.press("ArrowRight");
        }
        const result = page.waitForResponse(
          (r) =>
            r.url().endsWith("/api/simulate") &&
            r.ok() &&
            r.request().postDataJSON().budget === 1200000000 &&
            r.request().postDataJSON().demand_pct === 120,
        );
        await button(page, "Chạy tối ưu").click();
        const data = await (await result).json();
        const row = impact.getByRole("row").nth(1);
        for (const [i, id] of ["greedy", "cp_sat"].entries()) {
          await expect(row.getByRole("cell").nth(i)).toHaveText(
            String(
              data.methods.find((m: { id: string }) => m.id === id).trained,
            ),
          );
        }
        await expect(row.getByRole("cell").last()).toHaveText(
          (data.vs_greedy.trained > 0 ? "+" : "") + data.vs_greedy.trained,
        );
        await impact.locator("summary").click();
        await expect(impact).toContainText("Hạt giống 2026");
        if (admin) issues.push(...(await audit(page)));
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        if (admin) {
          await page
            .getByRole("button", { name: /C\s*TerraWing Shield/ })
            .click();
          await button(page, "Kiểm tra tin").click();
          await expect(
            page.getByRole("heading", { name: "Có dấu hiệu rủi ro" }),
          ).toBeVisible();
          await expect(page.locator('a[href*="shield/reference"]')).toHaveCount(
            0,
          );
          await page.getByRole("button", { name: /D\s*Đô thị/ }).click();
          await expect(page.locator(".geo canvas").first()).toBeVisible();
        }
        await button(page, "Đặt lại demo").click();
        await expect(button(page, "Phân tích kỹ năng")).toBeVisible();
        await expect(page.locator("#impact")).toHaveCount(0);
        if (admin)
          expect((await (await page.request.get("/api/me")).json()).role).toBe(
            "admin",
          );
        const requests = await Promise.all(calls);
        expect(
          requests.filter(
            ([path, cookie]) =>
              cookie ||
              ![
                "/api/catalog?demo=true",
                "/api/infer",
                "/api/demo/match",
                "/api/shield/sample",
                "/api/demo/shield",
                "/api/simulate",
                "/api/shiftway",
              ].includes(path),
          ),
        ).toEqual([]);
        expect(errors).toEqual([]);
        expect(issues).toEqual([]);
      } finally {
        if (admin) await page.request.post("/api/logout");
      }
    },
  );
}

test("Connection loss during inference preserves draft and permits retry", async ({
  page,
  context,
}) => {
  await page.goto("/demo");
  const input = page.getByLabel("Công việc hiện tại");
  await expect(input).toHaveValue(/nông nghiệp/);
  const before = await input.inputValue();
  await context.setOffline(true);
  await button(page, "Phân tích kỹ năng").click();
  await expect(page.getByRole("alert").first()).toContainText("Mất kết nối");
  await context.setOffline(false);
  await expect(input).toHaveValue(before);
  await button(page, "Phân tích kỹ năng").click();
  await expect(
    page.getByRole("checkbox", { name: /Vận hành thiết bị/ }),
  ).toBeVisible();
  await expect(page.getByText(/Mất kết nối/)).toHaveCount(0);
});

test("Invalid HTTP response and bad model result can both be retried", async ({
  page,
}) => {
  let n = 0;
  await page.route("**/api/simulate", async (route) => {
    n++;
    if (n === 1)
      return route.fulfill({
        status: 503,
        contentType: "text/html",
        body: "unavailable",
      });
    if (n === 2)
      return route.fulfill({ json: { budget: -100, synthetic: false } });
    return route.continue();
  });
  await page.goto("/simulation");
  await expect(page.getByText(/Máy chủ chưa sẵn sàng/)).toBeVisible();
  await button(page, "Thử lại").click();
  await expect(page.getByText(/Kết quả mô phỏng không hợp lệ/)).toBeVisible();
  await button(page, "Thử lại").click();
  await expect(page.locator("#impact")).toBeVisible();
});

test("Zero demand, invalid sector inputs, reset and breakdown tabs", async ({
  page,
}) => {
  await page.goto("/simulation");
  await expect(page.locator("#impact")).toBeVisible();
  await button(page, "Chỉnh theo ngành").click();
  const dialog = page.getByRole("dialog");
  const nums = dialog.getByRole("spinbutton");
  await nums.first().fill("-1");
  await dialog.getByRole("button", { name: "Áp dụng" }).click();
  await expect(dialog).toBeVisible();
  for (const item of await nums.all()) await item.fill("0");
  await dialog.getByRole("button", { name: "Áp dụng" }).click();
  const table = page.locator("#impact");
  await expect(table).toContainText("cùng số suất");
  await expect(table.getByRole("cell", { name: "—", exact: true })).toHaveCount(
    6,
  );
  await button(page, "Đặt lại").click();
  await expect(table).toContainText("thêm");
  for (const name of ["Ngành nghề", "Lớp học", "Phương án"]) {
    const tab = page
      .getByRole("group", { name: "Chế độ xem" })
      .getByRole("button", { name });
    await tab.click();
    await expect(tab).toHaveAttribute("aria-pressed", "true");
  }
});

test("Search and validation states on jobs, courses and sources", async ({
  page,
}) => {
  await page.goto("/jobs");
  await page.getByRole("searchbox").waitFor();
  if (!(await page.getByLabel(/Bán kính/).isVisible()))
    await page.getByText("Bộ lọc nâng cao").click();
  await page.getByLabel(/Bán kính/).fill("-1");
  await expect(page.getByText(/Bán kính phải từ/)).toBeVisible();
  await page.getByLabel(/Bán kính/).fill("0");
  await page.getByLabel(/Lương từ/).fill("10000000001");
  await expect(page.getByText(/Bán kính phải từ/)).toBeVisible();
  await button(page, "Xóa bộ lọc").click();
  await expect(page.getByText(/Bán kính phải từ/)).toHaveCount(0);
  await page.goto("/courses");
  await page.getByRole("searchbox").fill("qa-khongco-54412");
  await expect(page.getByText("Chưa có khóa học phù hợp.")).toBeVisible();
  await page.getByRole("searchbox").clear();
  await page.getByText("Điều kiện và chứng chỉ").first().click();
  await expect(page.getByText(/Sức chứa/).first()).toBeVisible();
  await page.goto("/sources");
  await expect(page.getByText("Nghề mô phỏng", { exact: true })).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Tìm nguồn" })
    .fill("qa-khongco-54412");
  await expect(page.getByText("Không tìm thấy nguồn.")).toBeVisible();
  await page.getByRole("main").getByText("Vì sao chọn Long Thành?").click();
  await expect(page.getByRole("main").getByText(/4.800 người/)).toBeVisible();
});

test("Home navigation, sign-in failure, demo entry and exit", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".joblines a").first().waitFor();
  await button(page, "Sau").click();
  const track = page.locator(".features");
  await expect
    .poll(() => track.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(150);
  await button(page, "Trước").click();
  await expect
    .poll(() => track.evaluate((el) => el.scrollLeft))
    .toBeLessThan(2);
  await button(page, "Đăng nhập").click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input[name=email]").fill("absent-local@aerolink.test");
  await dialog.locator("input[name=password]").fill("wrong-sample-input");
  await dialog.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("không đúng");
  await page.keyboard.press("Escape");
  await button(page, "Khám phá").click();
  await dialog.getByRole("link", { name: "Nguồn dữ liệu" }).click();
  await expect(page).toHaveURL(/\/sources$/);
  await page
    .locator("footer")
    .getByRole("link", { name: /Chế độ trình diễn/ })
    .click();
  await expect(page).toHaveURL(/\/demo$/);
  await page.getByRole("button", { name: /Kịch bản tiếp/ }).click();
  await expect(page.locator("#impact")).toBeVisible();
  await page.locator("a.logo").click();
  await expect(page).toHaveURL("/");
  await page.getByRole("link", { name: /Xem demo/ }).click();
  await expect(button(page, "Phân tích kỹ năng")).toBeVisible();
});

test("Incomplete catalog, reload, empty dataset and unknown job", async ({
  page,
}) => {
  let first = true;
  await page.route("**/api/catalog", async (route) => {
    const data = first
      ? { jobs: [] }
      : {
          jobs: [],
          areas: [],
          places: [],
          skills: [],
          courses: [],
          sectors: [],
        };
    first = false;
    return route.fulfill({ json: data });
  });
  await page.goto("/jobs?id=qa_removed");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Danh mục không đầy đủ",
  );
  await button(page, "Thử lại").click();
  await expect(page.getByRole("heading", { name: "0 vị trí" })).toBeVisible();
  await expect(page.getByText(/Tin này không còn/)).toBeVisible();
});

test("Advanced simulation inputs, no completions and map layers", async ({
  page,
}) => {
  await page.goto("/simulation");
  await expect(page.locator("#impact")).toBeVisible();
  await button(page, "Cách tính").click();
  await expect(page.getByRole("dialog")).toContainText("CP-SAT");
  await page.keyboard.press("Escape");
  await page.getByLabel("Chỉ số so sánh").selectOption("expected");
  await page.getByLabel("Người đăng ký").selectOption("500");
  await page
    .getByRole("combobox", { name: "Kịch bản", exact: true })
    .selectOption("closure");
  await page.getByText("Tùy chỉnh đào tạo").click();
  for (const name of ["Số lớp", "Mức học phí", "Thời lượng", "Sức chứa"])
    await page.getByRole("slider", { name, exact: true }).press("ArrowLeft");
  await page.getByRole("slider", { name: "Tỷ lệ hoàn thành" }).press("Home");
  await button(page, "Chạy tối ưu").click();
  await expect(page.locator("#impact")).toContainText("Giả định hoàn thành 0%");
  await expect(page.locator("#impact tr").nth(2).getByRole("cell")).toHaveText([
    "0",
    "0",
    "0",
  ]);
  await page
    .getByRole("group", { name: "Chế độ xem" })
    .getByRole("button", { name: "Bản đồ" })
    .click();
  await page.getByLabel("Lớp bản đồ").selectOption("access");
  await expect(page.locator(".geo canvas").first()).toBeVisible();
});

test("Admin dates reject inverted ranges, empty period hides graphs", async ({
  page,
}) => {
  expect(
    (
      await page.request.post("/api/login", {
        data: { email: "admin@aerolink.test", password: "AeroLink!2026" },
      })
    ).ok(),
  ).toBeTruthy();
  try {
    await page.goto("/dashboard");
    await page.getByText(/Bộ lọc báo cáo/).click();
    await page.getByLabel("Đăng từ ngày").fill("2099-01-01");
    await page.getByLabel("Đến ngày").fill("2098-01-01");
    await button(page, "Áp dụng").click();
    await expect(page.locator("input:invalid").first()).toBeVisible();
    await page.getByLabel("Đến ngày").fill("2099-01-31");
    await button(page, "Áp dụng").click();
    await expect(
      page.getByText("Không tìm thấy tin theo bộ lọc."),
    ).toBeVisible();
    await expect(page.locator(".geo canvas")).toHaveCount(0);
  } finally {
    await page.request.post("/api/logout");
  }
});
