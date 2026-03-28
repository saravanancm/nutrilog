import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NutriLog — Daily Calorie & Macro Tracker",
  description: "Track calories, protein, carbs, and fat with AI-powered food recognition. No account needed.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020817",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#020817] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
