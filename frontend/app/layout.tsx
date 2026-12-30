import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { Shell } from "@/components/shell";
export const metadata: Metadata = {
  title: "AeroLink Đồng Nai | Từ nhường đất đến cơ hội việc làm",
  description:
    "Định hướng chuyển nghề, đào tạo và kết nối việc làm quanh sân bay Long Thành.",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#115eea" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}

import "./modules.css";
