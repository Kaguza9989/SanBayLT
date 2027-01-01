import { test, expect } from "@playwright/test";

test("Nhập tay khi không có micro, không yêu cầu quyền, không tự điền kỹ năng", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechRecognition", {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(window, "webkitSpeechRecognition", {
      value: undefined,
      configurable: true,
    });
  });
  await page.goto("/career");
  const voice = page.locator("#voice-career");
  await expect(voice.getByRole("textbox")).toBeVisible();
  await expect(
    voice.getByRole("button", { name: "Bắt đầu nói" }),
  ).toBeDisabled();
  await voice
    .getByRole("textbox")
    .fill("Từng kiểm đếm vật tư, muốn thử kho vận.");
  await expect(voice.getByRole("button", { name: /Xác nhận/ })).toBeVisible();
  await voice.getByRole("button", { name: "Hủy" }).click();
  await expect(voice.getByRole("textbox")).toHaveValue("");
});

test("Nhận dạng chỉ bật sau thao tác, xử lý từ chối quyền ngay cả khi điều hướng từ trang chủ", async ({
  page,
}) => {
  await page.addInitScript(() => {
    class Recognition {
      start() {
        document.body.dataset.mic = "requested";
        (this as unknown as { onerror: (e: object) => void }).onerror({
          error: "not-allowed",
        });
      }
      abort() {}
    }
    Object.defineProperty(window, "SpeechRecognition", {
      value: Recognition,
      configurable: true,
    });
  });
  const res = await page.goto("/");
  expect(res?.headers()["permissions-policy"]).toContain("microphone=(self)");
  await page.locator(".wide-nav a[href='/career']").click();
  const voice = page.locator("#voice-career");
  await expect(voice.getByText(/dịch vụ nhận dạng trên mạng/)).toBeVisible();
  await expect(page.locator("body")).not.toHaveAttribute(
    "data-mic",
    "requested",
  );
  await voice.getByRole("button", { name: "Bắt đầu nói" }).click();
  await expect(voice.getByRole("alert")).toContainText("Chưa được cấp quyền");
  await expect(
    voice.getByRole("button", { name: "Bắt đầu nói" }),
  ).toBeVisible();
  await expect(voice.getByRole("textbox")).toBeEditable();
});

test("QR trình chiếu giữ tiêu điểm, thoát bằng Escape và không mang dữ liệu người dùng", async ({
  page,
}) => {
  await page.goto("/shiftway");
  await page.getByRole("button", { name: "Passport", exact: true }).click();
  const open = page.getByRole("button", { name: /Phóng to QR/ });
  await open.press("Enter");
  const qr = page.getByRole("dialog", { name: /Phóng to mã QR/ });
  await expect(qr).toBeVisible();
  await expect(qr.locator("a")).toHaveAttribute(
    "href",
    /^https:\/\/aerolink-dntu\.vercel\.app\/demo(\?ref=J\d{2}-[ABCD])?$/,
  );
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(qr.locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(qr).toHaveCount(0);
  await expect(open).toBeFocused();
});
