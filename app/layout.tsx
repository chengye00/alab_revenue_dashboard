import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ALAB Revenue Atlas",
  description: "Explore Astera Labs quarterly revenue by product family, with an interactive drill-down into PCIe retimer generations and model anchors.",
  openGraph: {
    title: "ALAB Revenue Atlas",
    description: "The retimer engine inside Astera Labs",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "ALAB Revenue Atlas stacked revenue bars" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ALAB Revenue Atlas",
    description: "The retimer engine inside Astera Labs",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
