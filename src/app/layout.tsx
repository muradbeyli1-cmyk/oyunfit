import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Oyunfit — Uşaqlar üçün tərbiyəvi zəka oyunları",
  description:
    "Oyunfit: 4–13 yaş uşaqların diqqət, yaddaş, məntiq, vizual və sözlü zəka bacarıqlarını inkişaf etdirən əyləncəli və elmi beyin oyunları, ətraflı inkişaf hesabatları.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="az">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
