import { test, expect } from "@playwright/test";
test("CV PDF, skill confirmation, OCR warning and source", async ({
  page,
  context,
}) => {
  const source = await context.newPage();
  await source.setContent(
    '<html lang="vi"><body style="font:30px Arial"><p>THPT</p><p>Kinh nghiệm làm việc</p><p>Quản lý vật tư và vận hành máy móc</p></body></html>',
  );
  const pdf = await source.pdf();
  await source.setContent(
    '<body style="background:white;color:black;font:40px Arial">Đặt cọc 500.000 đồng để giữ chỗ</body>',
  );
  const png = await source.screenshot({
    clip: { x: 0, y: 0, width: 850, height: 95 },
  });
  await source.close();
  await page.goto("/career");
  await page.locator("input[type=file]").setInputFiles({
    name: "cv-mau.pdf",
    mimeType: "application/pdf",
    buffer: pdf,
  });
  await expect(page.getByLabel("Trình độ học vấn")).toHaveValue("THPT", {
    timeout: 27000,
  });
  const skill = page.getByRole("checkbox", { name: /Quản lý vật tư/ });
  await expect(skill).not.toBeChecked();
  await skill.check();
  await expect(skill).toBeChecked();
  await page.goto("/shield");
  await page.locator("input[type=file]").setInputFiles({
    name: "thong-bao.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect(page.locator("textarea")).toHaveValue(/500/, { timeout: 27000 });
  await page.getByRole("button", { name: "Kiểm tra tin" }).click();
  await expect(
    page.getByRole("heading", { name: "Có dấu hiệu rủi ro" }),
  ).toBeVisible();
});
test("No internet required for map and demo, PWA offline fallback excludes API", async ({
  page,
  context,
}) => {
  const remote: string[] = [];
  await context.route("**/*", (r) => {
    if (new URL(r.request().url()).hostname === "localhost")
      return r.continue();
    remote.push(r.request().url());
    return r.abort();
  });
  await page.goto("/map");
  await expect(page.locator(".geo canvas").first()).toBeVisible();
  await page.goto("/demo");
  await page.getByRole("button", { name: /B\s*Ngân sách/ }).click();
  await expect(
    page.getByText("So sánh phương án", { exact: true }),
  ).toBeVisible();
  expect(remote).toEqual([]);
  if (
    await page.evaluate(
      async () => !!(await navigator.serviceWorker.getRegistration()),
    )
  ) {
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
      .toBe(true);
    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      return (
        await Promise.all(
          keys.map(async (k) =>
            (await (await caches.open(k)).keys()).map((r) => r.url),
          ),
        )
      ).flat();
    });
    expect(cached.some((u) => u.includes("/api/"))).toBe(false);
    await context.setOffline(true);
    await page.goto("/career");
    await expect(page.getByText("Chưa kết nối máy chủ")).toBeVisible();
    await expect(page.locator('img[src="/192.png"]')).toHaveJSProperty(
      "naturalWidth",
      192,
    );
    await context.setOffline(false);
  }
});
