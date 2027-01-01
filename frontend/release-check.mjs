// Anonymous browser acceptance. No account writes, uploads or real profiles.
import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright";

const [origin, label] = process.argv.slice(2);
const preview =
  /^https:\/\/aerolink-dntu-[a-z0-9]{9}-kaguza\.vercel\.app$/.test(origin);
const local = origin === "http://localhost:3100";
assert(local || preview || origin === "https://aerolink-dntu.vercel.app");
assert(/^[a-z0-9-]+$/.test(label));
const access = preview && process.env.TW_TEST_ACCESS;
assert(!preview || access);
const out = ".runtime/v10/" + label;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const issues = [],
  results = [],
  pending = [],
  api = [],
  checks = [];
const report = () =>
  fs.writeFileSync(
    out + "/browser.json",
    JSON.stringify({ origin, checks, issues, results, api }, null, 2),
  );
const record = (name) => {
  checks.push(name);
  console.log(name);
  report();
};
let last;
try {
  for (const [width, height, dark] of [
    [1366, 850, false],
    [390, 844, true],
  ]) {
    const context = await browser.newContext({
      baseURL: origin,
      viewport: { width, height },
      reducedMotion: dark ? "reduce" : "no-preference",
      serviceWorkers: preview ? "block" : "allow",
      locale: "vi-VN",
    });
    if (preview)
      await context.route("**/*", (route) => {
        const r = route.request();
        // Disable the injected preview toolbar only. No app or API mocks.
        if (
          r.url().split("?")[0] ===
          "https://vercel.live/_next-live/feedback/feedback.js"
        )
          return route.fulfill({ status: 204 });
        if (new URL(r.url()).origin !== origin) return route.abort();
        return route.continue({
          headers: {
            ...r.headers(),
            "x-vercel-protection-bypass": access,
            "x-vercel-skip-toolbar": "1",
          },
        });
      });
    context.on("request", (r) => {
      const u = new URL(r.url());
      if (
        preview &&
        u.href.split("?")[0] ===
          "https://vercel.live/_next-live/feedback/feedback.js"
      )
        return;
      if (u.protocol.startsWith("http") && u.origin !== origin)
        issues.push("unexpected origin " + u.hostname);
    });
    let offline = false;
    context.on("requestfailed", (r) => {
      const why = r.failure()?.errorText;
      if (
        offline &&
        why === "net::ERR_INTERNET_DISCONNECTED" &&
        r.url() === origin + "/demo"
      )
        return;
      if (why !== "net::ERR_ABORTED")
        issues.push([new URL(r.url()).pathname, why]);
    });
    context.on("response", (r) => {
      const u = new URL(r.url()),
        path = u.pathname,
        req = r.request();
      if (r.status() >= 400) issues.push([path, r.status()]);
      results.push([path, r.status(), req.resourceType()]);
      if (path.startsWith("/api/") && r.status() === 200) {
        const item = { width, path, cache: r.headers()["cache-control"] };
        api.push(item);
        pending.push(
          (async () => {
            let data;
            try {
              data = await r.json();
            } catch {
              return;
            } // superseded by a navigation
            const times = req.timing();
            item.ms = Math.round(times.responseEnd);
            assert.match(item.cache || "", /no-store/);
            if (path.endsWith("/match")) {
              assert.match(data.model, /LSA/);
              assert(
                data.matches.length &&
                  data.matches.every((j) => j.score >= 0 && j.score <= 100),
              );
              item.model = data.model;
              item.first = data.matches[0].id;
              item.score = data.matches[0].score;
            }
            if (path.endsWith("/shiftway")) {
              assert.deepEqual(
                data.map((d) => d.key),
                ["A", "B", "C", "D"],
              );
              const config = req.postDataJSON();
              for (const d of data)
                for (const a of d.methods) {
                  const spent = config.budget - a.remaining;
                  assert(spent >= 0 && spent <= config.budget);
                  assert.equal(spent, a.spent);
                  assert(a.both <= a.eligible && a.eligible <= a.total);
                  assert.equal(a.support_groups.reduce((sum,g)=>sum+g.selected,0),a.both);
                  assert.equal(a.both, new Set(a.ids).size);
                  assert(
                    a.both
                      ? Math.abs(a.average - spent / a.both) <= 0.5
                      : spent === 0,
                  );
                  assert(a.trained <= config.seats && a.both <= 2 * config.cap);
                }
              item.before = data[0].work.back;
              item.after = data[3].work.back;
              item.allocated = data[3].methods.map((m) => m.both);
            }
            if (path === "/api/simulate") {
              assert(
                data.synthetic &&
                  data.trained <= data.population &&
                  data.expected <= data.trained &&
                  data.spent <= data.budget,
              );
              assert.equal(data.methods.length, 4);
              item.trained = data.trained;
              item.spent = data.spent;
            }
          })().catch((e) => issues.push([path, e.message.slice(0, 110)])),
        );
      }
    });
    const page = (last = await context.newPage());
    page.setDefaultTimeout(40000);
    page.on("pageerror", (e) =>
      issues.push(["exception", e.message.slice(0, 120)]),
    );
    page.on("console", (m) => {
      if (m.type() === "error")
        issues.push(["console", m.text().slice(0, 130)]);
    });
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    const visible = (text) =>
      page
        .getByText(text, { exact: typeof text === "string" })
        .first()
        .waitFor();
    const go = async (path) => {
      const r = await page.goto(path, { waitUntil: "load" });
      assert.equal(r.status(), 200);
      assert.equal(new URL(page.url()).origin, origin);
      assert.match(await page.title(), /TerraWing/);
      if(path==="/")await visible("Bản trải nghiệm sử dụng dữ liệu mô phỏng.");
      else if(path.startsWith("/sources"))await visible("Kết quả mô phỏng");
      else await visible(/Chỉ nhập ví dụ giả định/);
      assert.equal(await page.locator('input[type=file]').count(),0);
    };
    const snap = async (name) => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(450);
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        broken: [...document.images].filter(
          (i) => i.complete && !i.naturalWidth,
        ).length,
        old: /AeroLink|undefined|NaN|100% cục bộ|chạy cục bộ, không gửi|Kiểm tra tại máy/.test(
          document.body.innerText,
        ),
        dark: document.documentElement.dataset.theme === "dark",
        font: [...document.fonts].some(
          (f) => f.family.includes("Be Vietnam Pro") && f.status === "loaded",
        ),
      }));
      await page.screenshot({
        path: out + "/" + name + "-" + width + ".jpg",
        quality: 81,
      });
      assert(
        state.overflow <= 1 &&
          !state.broken &&
          !state.old &&
          state.dark === dark &&
          state.font,
        JSON.stringify(state),
      );
      record(width + " " + name);
    };
    await go("/");
    await page.locator("#journey").waitFor();
    if (dark) {
      await click("Menu");
      await click("Tối");
      await page.keyboard.press("Escape");
    }
    await snap("home");
    assert.equal(await page.locator('header .wide-nav a').count(),5);
    assert.equal(await page.locator('#journey [role=group] button').count(),5);
    assert.equal(await page.locator('main .hero a[href="/demo"]').count(),1);
    assert.equal(await page.locator('main a[href="https://forms.gle/Kmvwy9Giiq8DvqGb9"][target="_blank"][rel~=noreferrer]').count(),1);
    const release=await page.evaluate(async()=>{
      const [web,api]=await Promise.all([fetch("/version.json",{cache:"no-store"}),fetch("/api/health",{cache:"no-store"})]);
      return [(await web.json()).version,api.headers.get("x-terrawing-release"),(await api.json()).ok];
    });
    assert.match(release[0],/^tw10\.1-[a-f0-9]{16}$/);
    assert.deepEqual(release,[release[0],release[0],true]);
    if(process.env.TW_RELEASE)assert.equal(release[0],process.env.TW_RELEASE);
    record("Web + API " + release[0]);
    const robots = await page.evaluate(async () => {
      const r = await fetch("/robots.txt");
      return [r.status, r.headers.get("content-type"), await r.text()];
    });
    assert.equal(robots[0], 200);
    assert.match(robots[1], /^text\/plain/);
    assert.match(robots[2], /User-Agent: \*/i);
    assert.match(robots[2], /Disallow: \/api\//i);
    const og = await page
      .locator('meta[property="og:image"]')
      .first()
      .getAttribute("content");
    assert.match(
      await page.locator('meta[property="og:title"]').getAttribute("content"),
      /TerraWing/,
    );
    if (!local)
      assert.equal(
        new URL(og).origin,
        preview ? origin : "https://aerolink-dntu.vercel.app",
      );
    const assets = await page.evaluate(async (ogPath) => {
      const urls = [
        ogPath,
        "/icon.svg",
        "/manifest.webmanifest",
        "/192.png",
        "/512.png",
        "/sw.js",
        "/offline.html",
        "/paired45.csv",
        "/paired-policy.csv",
        "/support-groups.csv",
        "/version.json",
        "/api/health",
      ];
      return Promise.all(
        urls.map(async (url) => {
          const r = await fetch(url);
          return [
            r.status,
            r.headers.get("content-type"),
            (await r.arrayBuffer()).byteLength,
          ];
        }),
      );
    }, new URL(og).pathname);
    assert(
      assets.every((a) => a[0] === 200 && a[2] > 0) &&
        assets[0][1].includes("image/jpeg"),
    );
    await go("/demo");
    await click("Phát hành trình 90 giây");
    await click("Tạm dừng");
    await click("5 · Ca làm");
    await click("Ca chiều · Giờ gốc");
    await visible("Lỡ lượt về");
    await click("Ca chiều · Dời +30p");
    await visible("Có cả lượt đi và về");
    await snap("demo");
    await click("6 · Chính sách");
    await visible(/Với .*có thể hỗ trợ bao nhiêu suất/);
    await click("7 · Kết thúc");
    await visible(/Khi sân bay cất cánh/);
    await go("/career");
    assert.equal(await page.locator("input[type=file]").count(), 0);
    await click("Lao động nông nghiệp");
    await click("Phân tích kỹ năng");
    for (const name of [/Quản lý vật tư/, /Vận hành thiết bị/])
      await page.getByRole("checkbox", { name }).check();
    await click("Xem nghề và lộ trình");
    await page
      .getByRole("button", { name: "Trước và sau", exact: true })
      .first()
      .waitFor();
    await snap("career");
    if (!dark) {
      await page
        .getByRole("link", { name: "Lộ trình chuyển nghề", exact: true })
        .first()
        .click();
      await click("Áp dụng hồ sơ của bạn");
      await visible(/Đang dùng hồ sơ từ Tư vấn AI/);
      await page.reload();
      await visible("Có cả lượt đi và về");
      assert.equal(
        await page.getByText(/Đang dùng hồ sơ từ Tư vấn AI/).count(),
        0,
      );
    }
    await go("/map");
    await page.locator(".geo canvas").first().waitFor();
    if (!(await page.getByLabel("Nhóm ngành").isVisible()))
      await page.getByText("Bộ lọc nâng cao").click();
    await page.getByLabel("Nhóm ngành").selectOption("Kho vận");
    await snap("map");
    await go("/shiftway");
    await visible("Có cả lượt đi và về");
    await click("Ca chiều · Giờ gốc");
    await visible("Lỡ lượt về");
    await click("Ca chiều · Dời +30p");
    await visible("Có cả lượt đi và về");
    await snap("shiftway");
    await click("Trước và sau");
    await visible(/LSA/);
    await click("Thử bổ sung kỹ năng còn thiếu");
    await visible(/Điểm trước và sau/);
    await click("Thu nhập");
    await page.getByLabel("Vé trọn một lượt").fill("10000");
    const income = page.getByLabel("Thu nhập mới / tháng");
    await income.clear();
    await visible(/Chưa rõ thu nhập mới. Nhập/);
    await income.fill("0");
    await visible("Không hoàn vốn");
    assert.equal(
      await page.getByText("Không hoàn vốn", { exact: true }).count(),
      3,
    );
    await income.fill("9500000");
    await visible(/3\.060\.000/);
    await snap("income");
    await click("Policy Lab");
    await visible(/So sánh 3 thuật toán/);
    await page.locator("summary").filter({hasText:"So sánh 3 thuật toán"}).click();
    await visible("OPTIMAL");
    await snap("policy");
    await click("Passport");
    await page.evaluate(() => {
      window.print = () => {
        const report = document.querySelector("article");
        const copy = report.cloneNode(true);
        copy.id = "print-proof";
        document.body.appendChild(copy);
      };
    });
    await click("In / Lưu TerraWing Passport");
    const printed = await page.locator("#print-proof").textContent();
    assert.match(printed, /TerraWing Đồng Nai/);
    assert.match(printed, /440\.000/);
    assert.match(printed, /3\.060\.000/);
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      path: out + "/passport-" + width + ".pdf",
    });
    assert(pdf.length > 10000);
    await go("/simulation");
    await page.locator("#impact").waitFor();
    await snap("simulation");
    await go("/sources#proof");
    await visible(/Trung tâm minh chứng/);
    await visible(/30,70/);
    await visible(/36,00/);
    await page.locator("#proof").scrollIntoViewIfNeeded();
    await snap("sources");
    await go("/jobs");
    await page.getByRole("searchbox").waitFor();
    await go("/courses");
    await page.getByRole("searchbox").waitFor();
    await go("/shield");
    await click("Mẫu đã chỉnh sửa");
    await click("Kiểm tra tin");
    await visible("Có dấu hiệu rủi ro");
    const second = await context.newPage();
    const fresh = await second.goto("/demo");
    assert.equal(fresh.status(), 200);
    await second
      .getByRole("button", { name: "Phát hành trình 90 giây" })
      .waitFor();
    await second.close();
    if (!preview) {
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      const urls = await page.evaluate(async () =>
        (
          await Promise.all(
            (await caches.keys()).map(async (k) =>
              (await (await caches.open(k)).keys()).map((r) => r.url),
            ),
          )
        ).flat(),
      );
      assert(
        !urls.some((s) => s.includes("/api/")) &&
          urls.some((s) => s.endsWith("/offline.html")),
      );
      offline = true;
      await context.setOffline(true);
      await page.goto("/demo");
      await visible("Chưa kết nối máy chủ");
      assert.equal(
        await page.locator("img").evaluate((img) => img.naturalWidth),
        192,
      );
      await context.setOffline(false);
    }
    await Promise.all(pending);
    for (const key of ["model", "allocated", "trained"])
      assert(
        api.some((r) => r.width === width && key in r),
        key,
      );
    assert(api.some((r) => r.width === width && r.before === null && r.after));
    record(
      width +
        " print, sources, catalogues, shield, new tab" +
        (preview ? "" : ", offline"),
    );
    await context.close();
  }
  assert.deepEqual(issues, []);
  record("PASS");
} catch (e) {
  report();
  if (last && !last.isClosed())
    await last
      .screenshot({ path: out + "/failure.jpg", quality: 76 })
      .catch(() => {});
  console.error(
    e.message.slice(0, 440),
    e.stack?.match(/release-check\.mjs:\d+/)?.[0],
    issues.slice(0, 4),
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
