import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Locator } from "@playwright/test";

function button(target: Page | Locator, name: string) {
  return target.getByRole("button", { name, exact: true });
}

function row(page: Page, title: string) {
  return page
    .locator("article")
    .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
}

async function submit(page: Page) {
  await button(page, "Lưu thay đổi").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("Xác minh tổ chức, tin thực tập, đặt lớp và xác nhận đầu ra", async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(90_000);
  const serial = randomUUID().slice(0, 8);
  const employer = await browser.newPage({
    baseURL,
    viewport: { width: 1366, height: 768 },
  });
  const school = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
  });
  const admin = await browser.newPage({ baseURL });
  const toRemove: Page[] = [];
  const failures: string[] = [];
  const company = "Kho QA " + serial,
    campus = "Trường QA " + serial;
  const job = "Thực tập logistics " + serial,
    program = "Đào tạo vận hành " + serial;
  for (const page of [admin, employer, school]) {
    page.on("dialog", (d) => d.accept());
    page.on("pageerror", (e) => failures.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) failures.push(r.status() + " " + r.url());
    });
  }
  async function register(
    page: Page,
    role: "employer" | "school",
    name: string,
  ) {
    const response = await page.request.post("/api/register", {
      data: {
        email: role + "-" + serial + "@example.test",
        name,
        role,
        password: randomUUID(),
      },
    });
    expect(response.ok()).toBeTruthy();
    toRemove.push(page);
    await page.goto("/workspace");
    await button(page, "Bổ sung hồ sơ").click();
    await page.locator("[name=registration]").fill("DEMO-" + serial);
    await page.locator("[name=domain]").fill(role + ".example.test");
    await page.locator("[name=area]").selectOption("Long Thành");
    await button(page, "Gửi xác minh").click();
    await expect(page.getByText(/DEMO-/)).toBeVisible();
  }
  try {
    await register(employer, "employer", company);
    await register(school, "school", campus);
    const response = await admin.request.post("/api/login", {
      data: { email: "admin@aerolink.test", password: "AeroLink!2026" },
    });
    expect(response.ok()).toBeTruthy();
    await admin.goto("/workspace");
    for (const name of [company, campus]) {
      const organization = row(admin, name);
      await button(organization, "Xác minh").click();
      await expect(button(organization, "Thu hồi")).toBeVisible();
    }
    await button(employer, "Làm mới").click();
    await button(employer, "Đăng tin").click();
    await employer.locator("[name=title]").fill(job);
    await employer.locator("[name=sector]").selectOption("Logistics");
    await employer.locator("[name=area]").selectOption("Long Thành");
    await employer.locator("[name=education]").selectOption("THPT");
    await employer.locator("[name=deadline]").fill("2099-03-14");
    await employer.locator("[name=demand]").fill("8");
    await employer.locator("[name=salary]").fill("6500000");
    await employer.locator("[name=internship]").check();
    await employer.getByText("Trích kỹ năng từ mô tả công việc").click();
    await employer.locator("textarea").fill("Cần biết Python và SQL");
    await button(employer, "Gợi ý để duyệt").click();
    await expect(button(employer, "Bỏ Python")).toBeVisible();
    await submit(employer);
    const listing = row(employer, job);
    await expect(listing).toContainText("Thực tập");
    await button(listing, "Chỉnh sửa").click();
    await employer.locator("[name=hired]").fill("2");
    await submit(employer);
    await expect(listing).toContainText("2 / 8");
    const published = await employer.request.get("/api/catalog");
    expect(await published.text()).toContain(job);
    await button(employer, "Đặt hàng đào tạo").click();
    await employer.locator("[name=title]").fill(program);
    await employer.locator("[name=demand]").fill("12");
    await employer.getByLabel("Kỹ năng đầu ra").fill("SQL, Python");
    await submit(employer);
    await expect(row(employer, program)).toBeVisible();
    await button(school, "Làm mới").click();
    await button(row(school, program), "Tiếp nhận").click();
    await button(row(school, program), "Soạn khóa học").click();
    await expect(school.locator("[name=capacity]")).toHaveValue("12");
    await school.locator("[name=title]").fill(program + " A");
    await school.locator("[name=area]").selectOption("Long Thành");
    await school.locator("[name=major]").fill("Công nghệ thông tin");
    await school.locator("[name=weeks]").fill("4");
    await school.locator("[name=cost]").fill("1000000");
    await school.locator("[name=schedule]").fill("Buổi tối");
    await submit(school);
    const course = row(school, program + " A");
    await button(course, "Chỉnh sửa").click();
    await school.locator("[name=enrolled]").fill("11");
    await school.locator("[name=graduates]").fill("9");
    await school.locator("[name=employed]").fill("4");
    await submit(school);
    await expect(course).toContainText("Có việc 4");
    await button(course, "Xóa " + program + " A").click();
    await expect(course).toHaveCount(0);
    await button(employer, "Làm mới").click();
    await expect(row(employer, program)).toContainText(campus);
    await button(listing, "Xóa " + job).click();
    await expect(listing).toHaveCount(0);
    await button(row(admin, company), "Thu hồi").click();
    await expect(button(row(admin, company), "Xác minh")).toBeVisible();
    await button(employer, "Làm mới").click();
    await expect(
      employer.getByRole("heading", { name: "Chờ xác minh tổ chức" }),
    ).toBeVisible();
    expect(failures).toEqual([]);
  } finally {
    await Promise.all(
      toRemove.map(async (page) => {
        const r = await page.request.delete("/api/me");
        expect(r.ok()).toBeTruthy();
      }),
    );
    await admin.request.post("/api/logout");
    await Promise.all([admin, employer, school].map((page) => page.close()));
  }
});
