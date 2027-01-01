import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Maqaayad | Smart Restaurant Management System",
  description:
    "Bilingual (English & Somali) Smart Restaurant Management System with 3D Menu, QR Ordering, Allergy Engine, Live Tracking, and Role-Based Dashboards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans min-h-screen bg-zinc-50 text-zinc-900 antialiased">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
