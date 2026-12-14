import type { NextConfig } from "next";

if (process.env.NODE_ENV === "production") {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!configured) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is required for production admin builds.");
  }
  let apiUrl: URL;
  try {
    apiUrl = new URL(configured);
  } catch {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must be a valid absolute URL.");
  }
  if (apiUrl.protocol !== "https:" || apiUrl.hostname === "localhost" || apiUrl.username || apiUrl.password) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must use HTTPS and must not point to localhost.");
  }
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};
export default nextConfig;
