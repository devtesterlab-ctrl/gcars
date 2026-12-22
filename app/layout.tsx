import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Anton, DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "GECars", template: "%s · GECars" },
  description: "Catálogo web y cotizador de vehículos para agencias de autos.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" className={`${anton.variable} ${dmSans.variable} ${dmSerif.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=BBH+Bogle&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-dvh bg-[#F2F2F2] font-sans text-[#1C1C21] antialiased">
        {children}
      </body>
    </html>
  );
}
