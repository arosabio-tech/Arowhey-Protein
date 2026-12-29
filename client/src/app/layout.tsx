import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppToaster } from "@/components/layout/AppToaster";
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
        {children}
      </body>
    </html>
  );
}
