import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import "./modules.css";
import "./motion.css";
import { Shell } from "@/components/shell";
export const metadata: Metadata = {
  title: "TerraWing Đồng Nai | Từ cánh đồng đến cánh bay.",
  description:
    "Định hướng chuyển nghề, đào tạo và kết nối việc làm quanh sân bay Long Thành.",
  metadataBase: new URL(
    process.env.SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
        : "http://localhost:3000"),
  ),
  applicationName: "TerraWing Đồng Nai",
  authors: [{ name: "DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai" }],
  openGraph: {
    title: "TerraWing Đồng Nai · From Fields to Flight",
    description:
      "DNTU SKYROOTS • Mô phỏng chuyển nghề, thu nhập và hành trình theo ca ở Long Thành.",
    locale: "vi_VN",
    type: "website",
  },
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#0a56c2" };

// Apply the two visual preferences before the first paint. Shell handles
// subsequent changes and translations after hydration.
const restoreAppearance = `try {
  const saved = JSON.parse(localStorage.getItem("aero-display"));
  if (Array.isArray(saved)) {
    if (saved[0]) document.documentElement.dataset.theme = "dark";
    if (saved[1]) document.documentElement.dataset.size = "large";
  }
} catch {}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreAppearance }} />
      </head>
      <body>
        {process.env.NEXT_PUBLIC_SAMPLE === "1" && (
          <div
            style={{
              background: "#082851",
              color: "white",
              padding: 8,
              textAlign: "center",
            }}
          >
            Chỉ dùng ví dụ giả định. Không nhập thông tin cá nhân. Bản công khai
            tắt tài khoản và tải tệp.
          </div>
        )}
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
