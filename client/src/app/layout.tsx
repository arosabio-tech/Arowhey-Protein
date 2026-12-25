import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { AppToaster } from "@/components/layout/AppToaster";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AROWHEY++ | Arosa Biotech",
    template: "%s | AROWHEY++",
  },
  description:
    "AROWHEY++ Sugar-Free Whey Protein Powder by Arosa Biotech Private Limited — 80% concentrated pre-digested whey protein in convenient single-serving sachets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-surface text-ink font-sans">
        <AppToaster />
        <AnnouncementBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
