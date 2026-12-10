import type { Metadata, Viewport } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Scrapgen — fabric studies for small sewing projects",
    template: "%s · Scrapgen",
  },
  description:
    "Catalog your fabrics and patterns, then preview finished pieces made from your scraps.",
};

export const viewport: Viewport = {
  themeColor: "#f7f2e8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
