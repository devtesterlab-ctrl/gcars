import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "GZCars", template: "%s · GZCars" },
  description: "Catálogo web y cotizador de vehículos para agencias de autos.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=BBH+Bogle&family=Bruno+Ace&family=DM+Sans:wght@400;500;600;700&family=DM+Serif+Display:ital@0;1&family=League+Gothic&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-dvh bg-[#F2F2F2] font-sans text-[#1C1C21] antialiased">
        {children}
      </body>
    </html>
  );
}
