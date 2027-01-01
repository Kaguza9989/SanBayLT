import { test, expect } from "@playwright/test";
import { travelAt } from "../lib/travel";

const leg = {
  start: 840,
  end: 1320,
  out: [772, 780, 790, 795, 815, 820],
  back: [1340, 1345, 1365, 1370, 1380, 1388],
  reason: "",
};
test("Di chuyển và chờ bám sáu mốc của từng lượt, kể cả ngày hôm sau", () => {
  const at = (t: number) => travelAt(leg, t, false);
  expect(
    [
      772, 780, 790, 793, 795, 820, 830, 840, 1339, 1340, 1365, 1369, 1370,
      1380, 1388,
    ].map((t) => at(t).point),
  ).toEqual([0, 1, 2, 2, 2, 3, 3, 3, 3, 3, 2, 2, 2, 1, 0]);
  expect(at(792).label).toMatch(/Đổi xe/);
  expect(at(830).label).toMatch(/Chờ vào/);
  expect(at(1339).label).toMatch(/Chờ về/);
  expect(
    travelAt({ ...leg, back: null, reason: "Lỡ lượt về" }, 1420, false),
  ).toMatchObject({ point: 3, ok: false });
  expect(
    travelAt({ ...leg, out: null, reason: "Lỡ lượt đi" }, 960, false),
  ).toMatchObject({ point: 0, ok: false });
  expect(
    travelAt(
      { ...leg, back: leg.back.map((x) => x + 1440), end: 2760 },
      2807,
      false,
    ).point,
  ).toBe(2);
});

test("Sơ đồ và bản đồ giữ điểm trung chuyển trong 5 phút, không tự vẽ lượt thiếu", async ({
  page,
}) => {
  await page.goto("/shiftway");
  const clock = page.getByRole("slider", { name: /Kéo mốc/ });
  const setTime = async (value: number) =>
    clock.evaluate((slider, v) => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!.call(slider, String(v));
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    }, value);
  const pin = page.locator("svg [data-traveller]");
  await setTime(791);
  await expect(pin).toHaveAttribute("cx", "246");
  await expect(pin).toHaveAttribute("cy", "102");
  await expect(page.getByText(/Ban ngày · Đổi xe/)).toBeVisible();
  await setTime(794);
  await expect(pin).toHaveAttribute("cx", "246");
  await setTime(805);
  await expect(pin).not.toHaveAttribute("cx", "246");
  await page.getByRole("button", { name: "Bản đồ Long Thành" }).click();
  const tip = page.locator(".geo .leaflet-tooltip");
  await expect(tip).toContainText("Đang đi");
  await tip.evaluate((node) => node.setAttribute("data-persist", "1"));
  await setTime(830);
  await expect(tip).toContainText("Chờ vào");
  await expect(tip).toHaveAttribute("data-persist", "1");
  await page.getByRole("button", { name: "Sơ đồ 2D" }).click();
  await page.getByRole("button", { name: "Ca chiều · Giờ gốc" }).click();
  await setTime(1370);
  await expect(page.getByText(/Ban đêm · Chưa có chuyến về/)).toBeVisible();
  await expect(pin).toHaveAttribute("cx", "392");
});
