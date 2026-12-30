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
  title: "AeroLink Đồng Nai | Từ nhường đất đến cơ hội việc làm",
  description:
    "Định hướng chuyển nghề, đào tạo và kết nối việc làm quanh sân bay Long Thành.",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#115eea" };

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
