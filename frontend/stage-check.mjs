import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ args: ["--disable-webgl"] });
try {
  const p = await browser.newPage({
    baseURL: "http://localhost:3100",
    serviceWorkers: "block",
  });
  const issues = [];
  p.on("pageerror", (e) => issues.push(e.message));
  await p.route("**/*", (r) =>
    new URL(r.request().url()).hostname === "localhost"
      ? r.continue()
      : r.abort(),
  );
  const click = (name) =>
    p
      .getByRole("button", { name, exact: true })
      .first()
      .click({ timeout: 10000 });
  for (const endpoint of [
    "login",
    "register",
    "cv",
    "ocr",
    "profile",
    "workspace",
    "dashboard",
  ]) {
    const r = await p.request.post("/api/" + endpoint, { data: {} });
    assert.ok([404, 405].includes(r.status()), endpoint + " " + r.status());
    console.log(endpoint, r.status());
  }
  const r = await p.request.post("/api/shiftway", {
    data: { walk: 99, extra: "sample" },
  });
  assert.equal(r.status(), 422);
  assert.ok(!(await r.text()).includes("sample"));
  const cross = await p.request.post("/api/shiftway", {
    headers: { Origin: "https://example.invalid" },
    data: {},
  });
  assert.equal(cross.status(), 403);
  await p.goto("/career");
  assert.equal(await p.locator("input[type=file]").count(), 0);
  await p.goto("/shiftway");
  await p
    .getByText("Có cả lượt đi và về", { exact: true })
    .waitFor({ timeout: 12000 });
  await click("Trước và sau");
  await p.getByText(/LSA/).first().waitFor();
  await click("Thử bổ sung kỹ năng còn thiếu");
  console.log(await p.getByText(/Điểm trước và sau/).innerText());
  await click("Thu nhập");
  await p.getByLabel("Thu nhập mới / tháng").fill("0");
  assert.equal(await p.getByText("Không hoàn vốn", { exact: true }).count(), 3);
  await click("Policy Lab");
  await p.locator("summary").filter({hasText:"So sánh 3 thuật toán"}).click();
  await p.getByText("OPTIMAL", { exact: true }).waitFor();
  await p.goto("/demo");
  await click("Phát hành trình 90 giây");
  await click("Tạm dừng");
  await click("5 · Ca làm");
  await click("Ca chiều · Giờ gốc");
  await p.getByRole("heading", { name: "Lỡ lượt về" }).waitFor();
  await click("Ca chiều · Dời +30p");
  await p.getByRole("heading", { name: "Có cả lượt đi và về" }).waitFor();
  assert.deepEqual(issues, []);
  console.log(
    "Staging OK · LSA, income, policy, demo, ShiftWay, no external network, denied uploads/accounts, foreign origin and invalid inputs",
  );
} finally {
  await browser.close();
}
