import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ReactNode } from "react";

import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "GapFinder — Find the Gap. Build the Future.",
  description:
    "AI-powered Product Hunt analytics that surfaces unmet needs and builds startup ideas from them.",
  applicationName: "GapFinder",
  keywords: ["Product Hunt", "startup", "AI", "gap analysis", "saturation"],
};

export const viewport: Viewport = {
  themeColor: "#ff6b35",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased min-h-screen text-slate-900 selection:bg-brand-200/60 selection:text-brand-900">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
