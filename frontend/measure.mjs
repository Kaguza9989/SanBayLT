// Local, warm, sequential UI measurements. Use only the synthetic presentation.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

const viewport = { width: 1366, height: 768 };
const browser = await chromium.launch();
const trials = [];
const elapsed = (start) => Math.round(performance.now() - start);
try {
  const page = await browser.newPage({ viewport, serviceWorkers: "block" });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  for (let i = 0; i <= 7; i++) {
    const t0 = performance.now();
    await page.goto("http://localhost:3000/demo", {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByRole("button", { name: "Phân tích kỹ năng", exact: true })
      .waitFor();
    const readyMs = elapsed(t0);
    const t1 = performance.now();
    await click("Phân tích kỹ năng");
    for (const name of [/Vận hành thiết bị/, /Quản lý vật tư/])
      await page.getByRole("checkbox", { name }).check();
    const upcoming = page.waitForResponse(
      (r) => r.url().endsWith("/api/demo/match") && r.ok(),
    );
    await click("Xem nghề và lộ trình");
    await page
      .getByRole("heading", { name: "Vì sao gợi ý nghề này?" })
      .waitFor();
    const analysisMs = elapsed(t1);
    const result = await (await upcoming).json();
    assert.equal(result.matches[0].id, result.target);
    const t2 = performance.now();
    await click("Góc nhìn quản lý");
    await page.locator("#impact table").waitFor();
    const comparisonMs = elapsed(t2);
    if (i)
      trials.push({
        readyMs,
        analysisMs,
        comparisonMs,
        engine: result.model,
        first: result.target,
      });
  }
  const medianMs = Object.fromEntries(
    ["readyMs", "analysisMs", "comparisonMs"].map((name) => [
      name,
      trials.map((t) => t[name]).sort((a, b) => a - b)[3],
    ]),
  );
  const data = {
    scope:
      "localhost, production, synthetic, one warmup, one tab, no service worker, Playwright interactions included",
    viewport,
    chromium: browser.version(),
    medianMs,
    trials,
  };
  console.log(data.medianMs, data.chromium);
  mkdirSync("../docs/qa/competition", { recursive: true });
  writeFileSync(
    "../docs/qa/competition/timing.json",
    JSON.stringify(data, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
