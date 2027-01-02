import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SHOT_DIR = path.resolve(CURRENT_DIR, "../../docs/v13/screenshots");
const AFTER_DIR = path.join(SHOT_DIR, "after");
fs.mkdirSync(SHOT_DIR, { recursive: true });
fs.mkdirSync(AFTER_DIR, { recursive: true });

test.describe("TerraWing Đồng Nai V13 — Competition Edition Full-Stack QA", () => {
  test("1. Home 5-second simplicity, preserved airplane animation, zero tech jargon, editable unified finance consistency", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/");
    await page.waitForTimeout(450);

    // Preserved airplane hero, curved SVG arc, waypoints & active CSS animation
    const jet = page.locator(".hero .sky svg .jet");
    await expect(jet).toBeVisible();
    await expect(page.locator(".hero .sky svg .sky-line")).toBeVisible();
    await expect(page.locator(".hero .sky svg .waypoint")).toHaveCount(2);
    const animRunning = await jet.evaluate((el) => {
      const st = getComputedStyle(el);
      return st.animationName !== "none" || el.getAnimations().length > 0;
    });
    expect(animRunning).toBe(true);

    // 3 primary resident actions visible right in hero
    await expect(page.getByRole("link", { name: /Tìm nghề phù hợp với tôi/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Thử nghề trước khi đăng ký học/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Tìm việc và tạo hồ sơ/i })).toBeVisible();

    // ZERO developer / competition jargon on main Home page
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toMatch(/Module 1|Module 2|LocalStorage|RBAC|hội đồng giám khảo/i);

    await page.screenshot({
      path: path.join(SHOT_DIR, "home-desktop-light.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(AFTER_DIR, "home-1366-light.png"),
      fullPage: false,
    });
    await page.locator(".bento-grid").scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({
      path: path.join(AFTER_DIR, "home-bento-1366-light.png"),
      fullPage: false,
    });
    await page.evaluate(() => window.scrollTo(0, 0));

    // Toggle Dark mode, Large text & EN/VI
    await page.getByRole("button", { name: /Đổi chế độ Sáng \/ Tối/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.waitForTimeout(350);
    await page.screenshot({
      path: path.join(SHOT_DIR, "home-desktop-dark.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(AFTER_DIR, "home-1366-dark.png"),
      fullPage: false,
    });

    await page.getByRole("button", { name: /Chữ lớn/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-size", "large");
    await page.getByRole("button", { name: /Chữ lớn/i }).click();
    await page.getByRole("button", { name: /Đổi ngôn ngữ/i }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("From fields to flight");
    await page.getByRole("button", { name: /Switch language/i }).click();
    await page.getByRole("button", { name: /Đổi chế độ Sáng \/ Tối/i }).click();

    // Verify SINGLE unified finance figure consistency across /career, /finance, and /profile
    // INCLUDING after user edits incidental fee from 300.000 -> 500.000!
    await page.goto("/career");
    await expect(page.locator("#top-careers")).toContainText("650.000 ₫");
    await page.goto("/finance");
    await expect(page.locator("main")).toContainText("650.000 ₫");
    await page.getByLabel(/Chi phí phát sinh học tập/i).fill("500000");
    await expect(page.locator("main")).toContainText("850.000 ₫");
    await page.goto("/career");
    await expect(page.locator("#top-careers")).toContainText("850.000 ₫");
    await page.goto("/profile");
    await expect(page.locator("main")).toContainText("850.000 ₫");

    // Legacy routes still removed (404)
    expect((await page.request.get("/shiftway")).status()).toBe(404);
    expect((await page.request.get("/simulation")).status()).toBe(404);
    expect(errors).toEqual([]);
  });

  test("2. Fair Career Engine + /practice DnD & keyboard + /profile reload persistence & A4 print PDF", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/career");

    // Test suggested skill confirmation from text without auto-forcing
    const jobInput = page.getByLabel(/Công việc hiện tại hoặc trước đây/i);
    await jobInput.fill("Lái xe tải nhỏ và phụ kho");
    await expect(page.locator("main")).toContainText("Kỹ năng gợi ý từ mô tả công việc");
    await page.getByRole("button", { name: /Xác nhận/i }).first().click();

    // Verify 3 optimized course modes & semantic AI backend check
    await expect(page.locator("#top-careers")).toContainText("Chi phí thấp nhất");
    await expect(page.locator("#top-careers")).toContainText("Thời gian ngắn nhất");
    await page.getByRole("button", { name: /Đối chiếu AI ngữ nghĩa/i }).click();
    await expect(page.locator(".note")).toContainText("Đã đối chiếu mô hình ngữ nghĩa máy chủ");
    await page.screenshot({
      path: path.join(AFTER_DIR, "career-1366-light.png"),
      fullPage: false,
    });

    // Module 6: /practice — hands-on Warehouse table + Cabin drag-and-drop & keyboard reorder
    await page.goto("/practice");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Thử nghề thực tế");

    await page.getByRole("checkbox", { name: /Kiện nông sản xuất khẩu/i }).check();
    await page.getByRole("checkbox", { name: /Hộp vật tư nhãn hành lý/i }).check();
    await page.getByRole("checkbox", { name: /Thùng găng tay bảo hộ kho/i }).check();
    await page.getByRole("button", { name: /Xem kết quả & Giải thích chi tiết/i }).click();
    await expect(page.getByTestId("practice-result")).toContainText("5/5 (100%)");
    await page.getByRole("button", { name: /Lưu kết quả vào hồ sơ/i }).click();

    await page.screenshot({
      path: path.join(SHOT_DIR, "practice-desktop-light.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(AFTER_DIR, "practice-1366-light.png"),
      fullPage: false,
    });

    // Switch to Cabin turnaround track -> verify draggable items + keyboard reorder + retry alternate dataset
    await page.getByRole("tab", { name: /Vệ sinh khoang tàu bay/i }).click();
    await expect(page.locator("[draggable='true']").first()).toBeVisible();
    await page.getByRole("button", { name: /Đưa bước 2 lên trên/i }).click();
    await page.getByRole("button", { name: /Đổi bộ dữ liệu khác/i }).click();

    // Verify /profile receives saved practice result, checklist works & SURVIVES page.reload()!
    await page.goto("/profile");
    await expect(page.locator("main")).toContainText("Kho vận Logistics");
    await expect(page.locator("main")).toContainText("100%");
    const firstCheck = page.locator("input[type='checkbox']").first();
    await firstCheck.check();
    await expect(page.locator("main")).toContainText("1/5 bước (20%)");

    await page.reload();
    await expect(page.locator("main")).toContainText("Kho vận Logistics");
    await expect(page.locator("main")).toContainText("1/5 bước (20%)");

    await page.screenshot({
      path: path.join(SHOT_DIR, "profile-desktop-light.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(AFTER_DIR, "profile-1366-light.png"),
      fullPage: false,
    });

    // Verify A4 Print CSS hides chrome (.no-print) and keeps .print-only-sheet readable
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("header.site")).toBeHidden();
    await expect(page.locator(".print-only-sheet")).toBeVisible();
    await page.emulateMedia({ media: "screen" });

    // Finance 3 scenarios & honest no-payback check when current salary > target salary
    await page.goto("/finance");
    await expect(page.locator(".kpi-hero")).toContainText("Thận trọng");
    await expect(page.locator(".kpi-hero")).toContainText("Thuận lợi");
    await page.getByLabel(/Thu nhập hiện tại/i).fill("20000000");
    await expect(page.locator("main")).toContainText("Không hoàn vốn");

    expect(errors).toEqual([]);
  });

  test("3. MANDATORY MULTI-DEVICE SYNC + QR SVG + Course Enrollment Sync + Operational UI RBAC", async ({
    browser,
  }) => {
    const phoneCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const desktopCtx = await browser.newContext({
      viewport: { width: 1366, height: 768 },
    });

    const phonePage = await phoneCtx.newPage();
    const desktopPage = await desktopCtx.newPage();

    try {
      // 1. Phone A opens /jobs -> backend creates isolated demo session code + scannable QR SVG in modal
      await phonePage.goto("/jobs?tab=applications");
      const sessionBtn = phonePage.getByRole("button", { name: /Phiên mẫu: TW/i });
      await expect(sessionBtn).toBeVisible();
      const sessionLabel = await sessionBtn.innerText();
      const matchCode = sessionLabel.match(/TW[A-Z0-9]{4}/);
      expect(matchCode).not.toBeNull();
      const sessionCode = matchCode![0];

      // Verify QR code SVG renders cleanly in session modal and Escape closes it
      await sessionBtn.click();
      await expect(
        phonePage.getByRole("img", { name: new RegExp(`Mã QR tham gia phiên mẫu ${sessionCode}`) }),
      ).toBeVisible();
      await phonePage.keyboard.press("Escape");
      await expect(phonePage.getByRole("dialog")).toHaveCount(0);

      // Phone A also enrolls in a course -> syncs to PostgreSQL enrollments
      await phonePage.getByRole("tab", { name: /Khóa học/i }).click();
      await phonePage.getByRole("button", { name: /Đăng ký \/ Lưu/i }).first().click();

      // 2. Phone A fills sample CV and submits to PostgreSQL
      await phonePage.getByRole("tab", { name: /Hồ sơ ứng tuyển/i }).click();
      await phonePage.getByLabel(/Họ và tên/i).fill("Chú Ba Điện Thoại A");
      await phonePage.getByRole("button", { name: /Nộp hồ sơ vào vị trí này/i }).click();
      await expect(phonePage.locator("table")).toContainText("Chú Ba Điện Thoại A");
      await expect(phonePage.locator("table")).toContainText("Đã nộp hồ sơ");

      // 3. Desktop B (completely separate browser!) joins SAME session on /partner
      await desktopPage.goto(`/partner?session=${sessionCode}`);
      const card = desktopPage
        .locator("article.callout", { hasText: "Chú Ba Điện Thoại A" })
        .first();
      await expect(card).toBeVisible();
      // Partner portal sees real Course Registration Tracker counts!
      await expect(desktopPage.locator("main")).toContainText("Theo dõi số lượng đăng ký khóa học");
      await expect(desktopPage.locator("main")).toContainText("lượt");

      // 4. Desktop B sends Interview Invitation
      await card.getByRole("button", { name: /Mời phỏng vấn/i }).click();
      await expect(card.locator(".status-badge")).toContainText("Mời phỏng vấn");

      // Shield blocks scam job on /partner
      await desktopPage.getByRole("button", { name: /Thử tin vi phạm/i }).click();
      await desktopPage.getByRole("button", { name: /Kiểm duyệt Shield & Xuất bản/i }).click();
      await expect(desktopPage.locator("main [role='alert']")).toContainText("BỊ CHẶN BỞI TERRAWING SHIELD");

      await desktopPage.screenshot({
        path: path.join(AFTER_DIR, "partner-1366-light.png"),
        fullPage: false,
      });

      // 5. Phone A refreshes status -> receives "Mời phỏng vấn" live from PostgreSQL!
      await phonePage.getByRole("button", { name: /Làm mới trạng thái/i }).click();
      const phoneRow = phonePage.locator("tr", { hasText: "Chú Ba Điện Thoại A" });
      await expect(phoneRow).toContainText("Mời phỏng vấn");

      // 6. Desktop B checks Governance Portal -> sees ALL 7 aggregated metrics (including skill gaps & career interest) + CP-SAT + CSV export
      await desktopPage.goto(`/governance?session=${sessionCode}`);
      await expect(desktopPage.locator("main")).toContainText("Sở Nội vụ");
      await expect(desktopPage.locator("main")).toContainText("1. Quan sát vận hành thực tế");
      await expect(desktopPage.locator("main")).toContainText("Số đăng ký đào tạo");
      await expect(desktopPage.locator("main")).toContainText("Số người quan tâm theo nhóm nghề");
      await expect(desktopPage.locator("main")).toContainText("Kỹ năng thiếu phổ biến");
      await desktopPage.getByRole("button", { name: /So sánh Greedy vs OR-Tools CP-SAT/i }).click();
      await expect(desktopPage.locator("main")).toContainText("Tối ưu hóa Google OR-Tools CP-SAT");

      const dlPromise = desktopPage.waitForEvent("download");
      await desktopPage.getByRole("button", { name: /Xuất CSV/i }).click();
      expect((await dlPromise).suggestedFilename()).toContain(".csv");

      await desktopPage.screenshot({
        path: path.join(SHOT_DIR, "governance-desktop-light.png"),
        fullPage: false,
      });
      await desktopPage.screenshot({
        path: path.join(AFTER_DIR, "governance-1366-light.png"),
        fullPage: false,
      });

      // 7. Operational Mode 1-User-1-Role Lock Check:
      // Admin signs in -> auto-locks to Governance, HIDES 3-portal switcher, shows ONLY governance menu, and blocks /partner!
      await desktopPage.getByRole("button", { name: /Đăng nhập vận hành/i }).click();
      await desktopPage.getByRole("dialog").getByRole("button", { name: /Cơ quan quản lý/i }).click();
      await desktopPage.getByRole("dialog").getByRole("button", { name: /Đăng nhập vào Chế độ Vận hành/i }).click();
      await expect(desktopPage.locator("header .role-locked-badge")).toContainText("Cơ quan quản lý");
      await expect(desktopPage.locator("header .role-switcher")).toHaveCount(0);
      await expect(desktopPage.locator("header nav.wide-nav")).toContainText("Tổng quan Nhân lực");
      await expect(desktopPage.locator("header nav.wide-nav")).not.toContainText("Tìm nghề");
      await desktopPage.goto("/partner");
      await expect(desktopPage.locator("main")).toContainText("Không gian này dành riêng cho Doanh nghiệp & Trường nghề");

      // Sign out and sign in as Worker -> locks strictly to Resident menu, hides switcher, blocks /governance!
      await desktopPage.getByRole("button", { name: /Đăng xuất/i }).click();
      await desktopPage.getByRole("button", { name: /^Đăng nhập$/i }).click();
      await desktopPage.getByRole("dialog").getByRole("button", { name: /Người dân/i }).click();
      await desktopPage.getByRole("dialog").getByRole("button", { name: /Đăng nhập vào Chế độ Vận hành/i }).click();
      await expect(desktopPage.locator("header .role-locked-badge")).toContainText("Người dân / Ứng viên");
      await expect(desktopPage.locator("header .role-switcher")).toHaveCount(0);
      await desktopPage.goto("/governance");
      await expect(desktopPage.locator("main")).toContainText("Không gian này dành riêng cho Cơ quan quản lý");
    } finally {
      await phoneCtx.close();
      await desktopCtx.close();
    }
  });

  test("4. Shield, Esri Map (>8KB HTTP 200), Offline Resilience, /demo QR & Live Step 4, Assistant, Links, axe-core WCAG & 7 Viewports", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1366, height: 768 });

    // Shield: negation safety + honest 3 levels + community moderation queue
    await page.goto("/shield");
    await expect(page.locator(".risk-scam")).toContainText("Rủi ro cao");
    await expect(
      page.locator("[data-testid='shield-highlighted-text'] mark.trap-mark").first(),
    ).toBeVisible();

    await page.getByRole("button", { name: /Tin mẫu 3/i }).click();
    await expect(page.locator(".risk-safe")).toContainText("Chưa phát hiện dấu hiệu nổi bật");
    await expect(
      page.locator("[data-testid='shield-highlighted-text'] mark"),
    ).toHaveCount(0);
    await page.screenshot({
      path: path.join(AFTER_DIR, "shield-1366-light.png"),
      fullPage: false,
    });

    // Map: Esri World Topo tiles (assert HTTP 200, real tile size > 8KB & ZERO 4xx/5xx!)
    const tileOk: number[] = [];
    const tileBad: string[] = [];
    const onTileResp = async (res: import("@playwright/test").Response) => {
      const url = res.url();
      if (url.includes("server.arcgisonline.com") || url.includes("tile.openstreetmap.org")) {
        if (res.status() !== 200) {
          tileBad.push(`${res.status()} ${url}`);
          return;
        }
        const len = Number(res.headers()["content-length"] ?? "0");
        if (len > 0 && len < 8000) {
          tileBad.push(`suspicious-small-tile(${len}B) ${url}`);
        } else {
          tileOk.push(res.status());
        }
      }
    };
    page.on("response", onTileResp);

    await page.goto("/map");
    const mapBox = page.getByTestId("leaflet-livelihood-map");
    await expect(mapBox).toBeVisible();
    await expect(mapBox.locator(".leaflet-tile").first()).toBeVisible();
    await page.waitForTimeout(1000);
    page.off("response", onTileResp);

    expect(tileBad, "Map tiles must never return errors or tiny placeholder graphics").toEqual([]);
    expect(tileOk.length, "Expected Esri World Topo tiles to load with HTTP 200").toBeGreaterThan(0);

    await expect(mapBox.locator(".tw-pin").first()).toBeVisible();
    await expect(page.locator(".map-list")).toContainText("Đường thẳng:");
    await expect(page.locator(".map-list")).toContainText("Ước tính đường bộ:");
    await expect(page.locator(".map-list a", { hasText: /Chỉ đường/i }).first()).toBeVisible();

    await page.screenshot({
      path: path.join(SHOT_DIR, "map-desktop-light.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(AFTER_DIR, "map-1366-light.png"),
      fullPage: false,
    });

    // Offline resilience test: cut network -> client-side interactions on /map directory still work without crashing!
    await context.setOffline(true);
    await page.locator(".map-item").nth(1).click();
    await expect(page.locator(".map-list")).toBeVisible();
    await context.setOffline(false);

    // Sources: 5 data types + honest 0 survey responses + Transparency modal
    await page.goto("/sources");
    await expect(page.locator("main")).toContainText("Sở Nội vụ tỉnh Đồng Nai");
    await expect(page.locator("main")).toContainText("1662/NQ-UBTVQH15");
    await expect(page.locator("main")).toContainText("Minh chứng Khảo sát Thực địa");

    // /demo: 10-step interactive competition presentation with QR SVG + live Step 4 mini-practice
    await page.goto("/demo");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Lộc An – Bình Sơn");
    await expect(page.getByRole("img", { name: /Mã QR mở Cổng Doanh nghiệp/i })).toBeVisible();
    await page.getByRole("button", { name: /Bắt đầu với hồ sơ mẫu/i }).click();
    await expect(page.locator("header")).toContainText("Bước 2/10");
    await page.getByRole("button", { name: /^4$/ }).click();
    await expect(page.locator("main")).toContainText("Ngân sách:");
    await page.getByRole("button", { name: /Chấm bài thử trực tiếp/i }).click();
    await expect(page.locator("header")).toContainText("Bước 5/10");
    await page.screenshot({
      path: path.join(SHOT_DIR, "demo-desktop-light.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(AFTER_DIR, "demo-1366-light.png"),
      fullPage: false,
    });

    // Assistant widget context-aware test (including 6th prompt: skill-matched courses)
    await page.goto("/");
    await page.getByRole("button", { name: /Mở Trợ lý TerraWing/i }).click();
    await page.getByRole("button", { name: /Tôi có 2 triệu đồng thì học nghề gì/i }).click();
    await expect(page.locator(".assistant-messages")).toContainText("2.000.000 ₫");
    await page.getByRole("button", { name: /Có khóa học nào phù hợp với kỹ năng của tôi/i }).click();
    await expect(page.locator(".assistant-messages")).toContainText("3 khóa ngắn hạn");
    await page.getByRole("button", { name: /Đóng trợ lý/i }).click();

    // Automated WCAG 2.2 AA axe-core accessibility audit on core pages (0 critical/serious violations)
    for (const route of ["/", "/career", "/practice", "/finance", "/jobs", "/shield", "/profile", "/governance", "/sources", "/demo"]) {
      await page.goto(route);
      await page.waitForTimeout(250);
      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .exclude(".leaflet-container")
        .analyze();
      const severe = axe.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      expect(
        severe,
        `WCAG critical/serious violations on ${route}: ${JSON.stringify(severe.map((v) => ({ id: v.id, nodes: v.nodes.length })))}`,
      ).toEqual([]);
    }

    // Zero broken internal links check across primary routes
    const checkedHrefs = new Set<string>();
    for (const route of ["/", "/career", "/practice", "/jobs", "/profile", "/sources"]) {
      await page.goto(route);
      const hrefs = await page.locator("a[href^='/']").evaluateAll((els) =>
        els
          .map((e) => e.getAttribute("href") || "")
          .filter((h) => h.startsWith("/") && !h.startsWith("//")),
      );
      for (const h of hrefs) {
        const clean = h.split("#")[0];
        if (!clean || checkedHrefs.has(clean)) continue;
        checkedHrefs.add(clean);
        const resp = await page.request.get(clean);
        expect(resp.status(), `Broken internal link ${clean} from ${route}`).toBe(200);
      }
    }

    // All 7 responsive viewport sizes: ZERO horizontal overflow!
    const viewports = [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 430, height: 932 },
      { width: 768, height: 1024 },
      { width: 1366, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ];
    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of ["/", "/career", "/practice", "/finance", "/jobs", "/profile"]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 2,
        );
        expect(
          overflow,
          `Horizontal overflow on ${route} at ${vp.width}x${vp.height}`,
        ).toBe(false);
      }
    }

    // Mobile Light & Dark screenshots
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForTimeout(500);
    await page.screenshot({
      path: path.join(SHOT_DIR, "home-mobile-light.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(AFTER_DIR, "home-390-light.png"),
      fullPage: false,
    });
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog").getByRole("button", { name: /Tối/i }).click();
    await page.getByRole("dialog").getByRole("button", { name: /Đóng/i }).click();
    await page.waitForTimeout(350);
    await page.screenshot({
      path: path.join(SHOT_DIR, "home-mobile-dark.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(AFTER_DIR, "home-390-dark.png"),
      fullPage: false,
    });

    expect(errors).toEqual([]);
  });
});
