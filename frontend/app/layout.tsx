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
    "Nền tảng AI định hướng nghề nghiệp, tính hoàn vốn chính sách tái định cư, kết nối việc làm – đào tạo nghề, chống lừa đảo và bản đồ sinh kế quanh Sân bay Quốc tế Long Thành.",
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
      "DNTU SKYROOTS • Chuyển đổi nghề nghiệp, tính hoàn vốn đào tạo, kết nối việc làm – doanh nghiệp và chống lừa đảo tuyển dụng quanh sân bay Long Thành.",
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
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
