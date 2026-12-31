import { test, expect } from "@playwright/test";
test.use({ serviceWorkers: "block" });

test("Reject and undo a bridge without granting evidence", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Phân tích kỹ năng" }).click();
  const refuse = page.getByRole("button", { name: "Từ chối Quản lý vật tư" });
  await refuse.click();
  await expect(refuse).toHaveAttribute("aria-pressed", "true");
  await refuse.click();
  await expect(refuse).toHaveAttribute("aria-pressed", "false");
  await refuse.click();
  await page.getByRole("checkbox", { name: /Vận hành thiết bị/ }).check();
  const pending = page.waitForResponse((r) =>
    r.url().endsWith("/api/demo/match"),
  );
  await page.getByRole("button", { name: "Xem nghề và lộ trình" }).click();
  const response = await pending;
  expect(response.request().postDataJSON().rejected).toEqual([
    "Quản lý vật tư",
  ]);
  const data = await response.json();
  expect(data.skills).not.toContain("Quản lý vật tư");
  expect(data.inferred).not.toContainEqual(
    expect.objectContaining({ skill: "Quản lý vật tư" }),
  );
  await expect(
    page.getByRole("link", { name: /Đối chiếu tin kho vận/ }),
  ).toHaveAttribute("href", "/sources#pathway");
});
for (const width of [360, 768, 1366]) {
  test(
    "Local references and research offline at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const external: string[] = [];
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.hostname === "localhost") return route.continue();
        external.push(url.hostname);
        return route.abort();
      });
      await page.goto("/sources");
      await expect(
        page.getByText("Nghề mô phỏng", { exact: true }),
      ).toBeVisible();
      const record = page.getByRole("main").locator("#local article");
      await expect(record).toContainText("Optima");
      const search = page.getByRole("searchbox", { name: "Tra cứu hồ sơ" });
      await search.fill("yong miao");
      await expect(record).toContainText("Đã hết hạn");
      await expect(record).toContainText("25/07/2026");
      await search.fill("nhon trach");
      await expect(page.getByRole("button", { name: /DN03/ })).toBeVisible();
      await search.fill("");
      await page.getByRole("button", { name: /Chương trình có nguồn/ }).click();
      await expect(record).toContainText("LILAMA 2");
      await expect(record.locator("a")).toHaveAttribute(
        "href",
        /^https:\/\/dtec\.lilama2\.edu\.vn/,
      );
      await page.getByRole("button", { name: /Tin lịch sử/ }).click();
      await page.getByRole("button", { name: /CX01/ }).click();
      await expect(record).toContainText("ACV");
      await expect(record).toContainText("Đã hết hạn");
      await expect(record).toContainText("20/11/2026");
      await page.getByRole("button", { name: /Chưa đối chiếu/ }).click();
      await expect(page.getByText("Không có hồ sơ khớp.")).toBeVisible();
      const panel = page.getByRole("main").locator("#research");
      await expect(panel).toContainText("CP-SAT");
      for (const label of ["Suất đào tạo", "Gợi ý nghề", "Thí điểm đề xuất"]) {
        await panel.getByRole("button", { name: label }).click();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
      }
      await expect(panel).toContainText("21.000 đ/lượt");
      await panel.getByRole("spinbutton").fill("0");
      await expect(panel).toContainText("Nhập 1–100.000 lượt");
      expect(external).toEqual([]);
    },
  );
}
