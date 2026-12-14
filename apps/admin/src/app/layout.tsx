import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AdminShell } from "../components/AdminShell";

export const metadata: Metadata = {
  title: "Get Connected — Admin",
  description: "Content administration for Get Connected. Your network is your net worth.",
  applicationName: "Get Connected Admin",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "GC Admin",
  },
  icons: {
    icon: [
      { url: "/icon-192.svg", type: "image/svg+xml", sizes: "192x192" },
      { url: "/icon-512.svg", type: "image/svg+xml", sizes: "512x512" },
    ],
    apple: [{ url: "/icon-192.svg", type: "image/svg+xml" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#062f50",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
