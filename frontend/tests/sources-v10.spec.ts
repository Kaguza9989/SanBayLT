import { test, expect } from "@playwright/test";

test("Tách nguồn, hành trình, các quy mô và giới hạn của thí nghiệm", async ({
  page,
}) => {
  await page.goto("/sources");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Trung tâm minh chứng",
  );
  const proof = page.locator("#proof");
  await expect(proof.getByText(/Chưa có kết quả khảo sát/)).toBeVisible();
  await expect(proof.locator("details[data-study]")).toHaveCount(4);
  for (const [id, result, rows] of [
    ["cohort", "30,70", 360],
    ["schedule", "108,67", 1530],
    ["solver", "510/510", 1530],
    ["fairness", "0/2.631", 12],
  ] as const) {
    const card = proof.locator('[data-study="' + id + '"]');
    if (!(await card.evaluate((el) => el.hasAttribute("open"))))
      await card.locator("summary").click();
    await expect(card).toContainText(result);
    await expect(card.locator("dt")).toHaveCount(7);
    const link = card.locator("a[download]");
    const response = await page.request.get((await link.getAttribute("href"))!);
    expect(response.ok()).toBeTruthy();
    expect((await response.text()).trim().split(/\r?\n/)).toHaveLength(
      rows + 1,
    );
  }
  const journey = page.locator("#pathway");
  await expect(journey.locator("article")).toHaveCount(3);
  await expect(journey).toContainText("Yong Miao");
  await expect(journey).toContainText("25/07/2026");
  for (const el of await journey.locator('a[href^="http"]').all()) {
    await expect(el).toHaveAttribute("target", "_blank");
    await expect(el).toHaveAttribute("rel", /noreferrer/);
  }
  await expect(page.locator("#feasibility")).toContainText("5,94 triệu");
  await expect(page.locator("#feasibility")).toContainText("miễn phí");
  await expect(page.locator("main")).not.toContainText(
    /docs\/|research\/|C:\\|\.runtime|checkpoint/i,
  );
});
