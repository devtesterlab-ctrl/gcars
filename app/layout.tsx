import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { NavigationProgress } from "@/components/ui/NavigationProgress";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "GZCars", template: "%s · GZCars" },
  description: "Catálogo web y cotizador de vehículos para agencias de autos.",
  icons: {
    icon: "/ico-gzcars.png",
    apple: "/ico-gzcars.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Michroma&family=Montserrat:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-dvh bg-[#F3F5F7] font-sans font-light text-[#151515] antialiased">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
