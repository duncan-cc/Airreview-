import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Airreview — Airbnb Listing Quality Checker",
  description: "Analyse your Airbnb listing quality and get a prioritised recommendations sheet to improve your ranking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
