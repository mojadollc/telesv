import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: {
    default: "TELECENTRIX – Connecting Businesses. Empowering People.",
    template: "%s | TELECENTRIX",
  },
  description:
    "TELECENTRIX is a leading BPO and business solutions platform offering customer support, solar energy, talent recruitment, and enterprise services.",
  keywords: ["BPO", "business solutions", "customer support", "solar energy", "talent recruitment", "TELECENTRIX"],
  authors: [{ name: "TELECENTRIX" }],
  creator: "TELECENTRIX",
  metadataBase: new URL("https://telecntrx.payroo.xyz"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://telecntrx.payroo.xyz",
    siteName: "TELECENTRIX",
    title: "TELECENTRIX – Connecting Businesses. Empowering People.",
    description: "BPO · Business Solutions · Client Partnerships · Talent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-48.png",  sizes: "48x48",   type: "image/png" },
      { url: "/icons/icon-96.png",  sizes: "96x96",   type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      { rel: "mask-icon", url: "/icons/safari-pinned-tab.svg", color: "#102B50" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Telecentrix",
    startupImage: [
      { url: "/icons/apple-splash-2048-2732.png", media: "(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2)" },
      { url: "/icons/apple-splash-1668-2388.png", media: "(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2)" },
      { url: "/icons/apple-splash-1290-2796.png", media: "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)" },
      { url: "/icons/apple-splash-1179-2556.png", media: "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)" },
      { url: "/icons/apple-splash-1170-2532.png", media: "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)" },
      { url: "/icons/apple-splash-750-1334.png",  media: "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)" },
    ],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#102B50" },
    { media: "(prefers-color-scheme: dark)",  color: "#102B50" },
  ],
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
