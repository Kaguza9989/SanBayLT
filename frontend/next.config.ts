import type { NextConfig } from "next";
const backend = process.env.BACKEND_URL;
if (
  process.env.VERCEL === "1" &&
  (process.env.NEXT_PUBLIC_SAMPLE !== "1" ||
    !backend?.startsWith("https://") ||
    !process.env.SITE_URL?.startsWith("https://"))
) {
  throw new Error(
    "Set public sample mode and both HTTPS origins before deploying.",
  );
}
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: (backend || "http://127.0.0.1:8100") + "/api/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            // The initial document's policy persists on client-side navigation.
            // VoiceToCareer is the only caller. It needs a user action and
            // the browser's permission. Never delegate to external frames.
            value: "geolocation=(), camera=(), microphone=(self)",
          },
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; img-src 'self' data: blob: https://server.arcgisonline.com; font-src 'self'; connect-src 'self'" +
              (process.env.NODE_ENV === "development"
                ? " ws://localhost:* ws://127.0.0.1:*"
                : ""),
          },
        ],
      },
    ];
  },
};
export default config;
