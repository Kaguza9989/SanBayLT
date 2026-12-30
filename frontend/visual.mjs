import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
const browser = await chromium.launch();
const url = "http://localhost:3000";
const out =
  process.env.AEROLINK_QA === "1" ? (process.env.AEROLINK_V3 === "1" ? "../docs/qa/v3" : "../docs/qa/competition") : "../docs/qa";
const dir =
  process.env.AEROLINK_QA === "1"
    ? "../.runtime/competition-qa/screens"
    : "../.runtime/visual";
const results = [];
const sizes = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [768, 1024],
  [390, 844],
  [360, 800],
];
const screens = [
  "home",
  "sources",
  "jobs",
  "map",
  "courses",
  "career",
  "shield",
  "simulation",
  "demo",
  "dashboard",
  "employer",
  "school",
  "admin",
];
const selected = process.argv.length > 2 ? process.argv.slice(2) : screens;
fs.mkdirSync(dir, { recursive: true });
fs.mkdirSync(out, { recursive: true });
const check = async (name) => {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const issues = [];
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type()))
      issues.push([m.type(), m.text().slice(0, 230)]);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) issues.push([r.status(), r.url()]);
  });
  page.on("requestfailed", (r) => {
    if (!r.failure()?.errorText.includes("ABORTED"))
      issues.push([r.failure()?.errorText, r.url()]);
  });
  page.on("pageerror", (e) => issues.push(["JS", e.message]));
  const role =
    name === "dashboard"
      ? "admin"
      : ["admin", "school", "employer"].includes(name)
        ? name
        : null;
  if (role) {
    const res = await page.request.post(url + "/api/login", {
      data: { email: role + "@aerolink.test", password: "AeroLink!2026" },
    });
    if (!res.ok()) throw Error("Login " + res.status());
  }
  const route =
    role && name !== "dashboard" ? "workspace" : name === "home" ? "" : name;
  const images = [];
  for (const dark of [false, true]) {
    if (dark)
      await page.evaluate(() =>
        localStorage.setItem("aero-display", "[true,false,false]"),
      );
    await page.goto(url + "/" + route);

    await page
      .waitForLoadState("networkidle", { timeout: 7000 })
      .catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    if (name === "home")
      await page
        .getByText("Nhân viên kho vận", { exact: true })
        .first()
        .waitFor();
    if (name === "simulation")
      await page.getByText("So sánh phương án", { exact: true }).waitFor();
    if (name === "map" || name === "dashboard")
      await page.locator(".geo canvas").first().waitFor();
    if (name === "career") await page.getByText("Phân tích kỹ năng").waitFor();
    await page.waitForTimeout(650);
    for (const [i, [width, height]] of sizes.entries()) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(
        name === "map" || name === "dashboard" ? 500 : 225,
      );
      const result = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        theme: document.documentElement.dataset.theme,
        heading: document.querySelector("h1")?.innerText,
        unexpected: document.body.innerText.includes("Application error"),
      }));
      const key = name + "-" + width + "-" + (dark ? "dark" : "light");
      if (
        result.scrollWidth > width ||
        result.unexpected ||
        result.theme !== (dark ? "dark" : "light") ||
        !result.heading
      )
        issues.push([key, result]);
      results.push({ name, width, height, ...result });
      const screenshot = await page.screenshot({
        path: dir + "/" + key + ".png",
        animations: "disabled",
      });
      const w = [560, 500, 465, 280, 178, 162][i],
        h = Math.round((w * height) / width);
      const input = await sharp(screenshot).resize(w).png().toBuffer();
      images.push({
        input,
        left: [0, 565, 1070, 1540, 1825, 2008][i],
        top: (dark ? 400 : 0) + Math.round((395 - h) / 2),
      });
    }
  }
  await sharp({
    create: { width: 2172, height: 800, channels: 3, background: "#a5b1bd" },
  })
    .composite(images)
    .webp({ quality: 91 })
    .toFile(out + "/" + name + ".webp");
  const unique = [...new Set(issues.map((a) => JSON.stringify(a)))];
  console.log(name, unique);
  if (unique.length) process.exitCode = 1;
  if (role) await page.request.post(url + "/api/logout");
  await page.close();
};
try {
  for (let i = 0; i < selected.length; i += 3)
    await Promise.all(selected.slice(i, i + 3).map(check));
  fs.writeFileSync(dir + "/results.json", JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
