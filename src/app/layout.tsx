import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { ServiceWorker } from "@/components/layout/ServiceWorker";

export const metadata: Metadata = {
  title: "Reel or Dare — Spin it. Reel it. Do it.",
  description:
    "A casino-style party game for 2–8 players. Slot-machine player picker, spin the bottle, truths, dares and group challenges. A game by zaney.dev.",
  applicationName: "Reel or Dare",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Reel or Dare",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/icon-192.png" }],
  },
  openGraph: {
    title: "Reel or Dare",
    description: "Spin it. Reel it. Do it.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#120f12",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only-live focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-trim focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-on-trim"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <main id="main" className="min-h-dvh">
            {children}
          </main>
        </ThemeProvider>
        <ServiceWorker />
        <Analytics />
      </body>
    </html>
  );
}
