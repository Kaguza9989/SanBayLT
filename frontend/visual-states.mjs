import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";

const browser = await chromium.launch();
const sizes = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [768, 1024],
  [390, 844],
  [360, 800],
];
const out =
  process.env.AEROLINK_QA === "1" ? (process.env.AEROLINK_V3 === "1" ? "../docs/qa/v3" : "../docs/qa/competition") : "../docs/qa";
const dir =
    process.env.AEROLINK_QA === "1"
      ? "../.runtime/competition-qa/screens"
      : "../.runtime/visual",
  errors = [],
  metrics = [];
fs.mkdirSync(dir, { recursive: true });
fs.mkdirSync(out, { recursive: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => {
  if (["warning", "error"].includes(m.type()))
    errors.push(m.text().slice(0, 290));
});
page.on("response", (r) => {
  if (r.status() >= 400) errors.push([r.status(), r.url()]);
});
page.on("pageerror", (e) => errors.push(e.message));
const click = (name) => page.getByRole("button", { name, exact: true }).click();
async function capture(name, locator) {
  const shots = [];
  for (const dark of [false, true]) {
    await page.evaluate((d) => {
      document.documentElement.dataset.theme = d ? "dark" : "light";
    }, dark);
    for (const [i, [width, height]] of sizes.entries()) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(235);
      if (locator)
        await locator.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      else
        await page.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
      await page.waitForTimeout(90);
      const key = name + "-" + width + "-" + (dark ? "dark" : "light");
      const result = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        theme: document.documentElement.dataset.theme,
      }));
      if (
        result.scrollWidth > width ||
        result.theme !== (dark ? "dark" : "light")
      )
        errors.push([key, result]);
      metrics.push({ key, width, height, ...result });
      const shot = await page.screenshot({
        path: dir + "/" + key + ".png",
        animations: "disabled",
      });
      const w = [560, 500, 465, 280, 178, 162][i],
        h = Math.round((w * height) / width);
      shots.push({
        input: await sharp(shot).resize(w).png().toBuffer(),
        left: [0, 565, 1070, 1540, 1825, 2008][i],
        top: (dark ? 400 : 0) + Math.round((395 - h) / 2),
      });
    }
  }
  await sharp({
    create: { width: 2172, height: 800, channels: 3, background: "#a5b1bd" },
  })
    .composite(shots)
    .webp({ quality: 91 })
    .toFile(out + "/" + name + ".webp");
  console.log(name, errors);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => (document.documentElement.dataset.theme = "light"));
}
try {
  await page.goto("http://localhost:3000/");
  await click("Đăng nhập");
  await page.getByRole("dialog").waitFor();
  await capture("login");
  await page.getByText("Chưa có tài khoản? Đăng ký").click();
  await capture("register");
  await page.keyboard.press("Escape");
  await page.goto("http://localhost:3000/demo");
  await click("Phân tích kỹ năng");
  for (const skill of ["Quản lý vật tư", "Vận hành thiết bị"])
    await page.getByRole("checkbox", { name: new RegExp(skill) }).check();
  await capture("confirm", page.locator("#confirm-skills"));
  await click("Xem nghề và lộ trình");
  const graph = page.getByRole("group", { name: "Đồ thị chuyển đổi nghề" });
  await graph.waitFor();
  await capture(
    "fit",
    page.getByRole("heading", { name: "Vì sao gợi ý nghề này?" }),
  );
  await capture("graph", graph);
  await capture("roadmap", page.getByText("So sánh lộ trình").locator(".."));
  await page.getByRole("button", { name: /B\s*Ngân sách/ }).click();
  await page.getByText("So sánh phương án", { exact: true }).waitFor();
  await capture("impact", page.locator("#impact"));
  await capture("budget", page.getByText("So sánh phương án", { exact: true }));
  await page.getByRole("button", { name: /C\s*AeroShield/ }).click();
  await click("Kiểm tra tin");
  const risk = page.getByRole("heading", { name: "Có dấu hiệu rủi ro" });
  await risk.waitFor();
  await capture("risk", risk);
  await page.getByRole("button", { name: /D\s*Đô thị/ }).click();
  await page.locator(".geo canvas").first().waitFor();
  await capture("city", page.locator(".geo"));
  fs.writeFileSync(dir + "/states.json", JSON.stringify(metrics, null, 2));
  if (errors.length) throw Error(JSON.stringify(errors));
} finally {
  await browser.close();
}
