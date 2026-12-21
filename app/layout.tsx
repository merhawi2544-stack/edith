import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Geist_Mono } from "next/font/google";
import "./globals.css";

const barlow = Barlow_Semi_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "E.D.I.T.H. — Your AI, always with you",
  description:
    "EDITH (Every Digital Intelligence Goes Through Her Heart) — a holographic personal AI assistant interface prototype.",
};

export const viewport: Viewport = {
  themeColor: "#040a18",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${geistMono.variable} bg-background h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
