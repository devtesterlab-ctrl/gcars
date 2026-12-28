import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { HeroVideo } from "@/components/landing/HeroVideo";
import { HomeNavbar } from "@/components/landing/HomeNavbar";
import { LogoMark } from "@/components/landing/LogoMark";
import { MarketingSection } from "@/components/landing/MarketingSection";
import { PlansShowcase } from "@/components/landing/PlansShowcase";

export default function HomePage() {
  const whatsappNumber = process.env.NEXT_PUBLIC_UPGRADE_WHATSAPP ?? "";
  return (
    <div className="min-h-dvh flex flex-col bg-[#F3F5F7] text-[#151515]">
      <HomeNavbar />

      <div className="relative overflow-hidden bg-[#050505] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(166,166,166,0.18),transparent_72%)]"
        />
        <HeroVideo />

        <section className="relative z-10 mx-auto max-w-4xl px-4 pb-20 pt-28 text-center sm:px-6 sm:pb-24 sm:pt-32">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6A6A6]">
            Plataforma para concesionarias
          </p>
          <h1 className="mx-auto mt-4 max-w-4xl font-display text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.08] tracking-tight text-white">
            Tu agencia en un solo link.
            <br />
            Catálogo y Cotizador.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#D9E2E8]/80">
            Elegí el servicio que necesita tu agencia, personalizalo a tu marca y probalo 5 días gratis en el plan Starter.
          </p>

          <div className="mt-8 flex justify-center">
            <a
              href="#servicios"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-[#050505] hover:bg-[#D9E2E8]"
            >
              Ver servicios <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </section>
      </div>

      <main id="servicios" className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="font-display text-4xl tracking-tight text-[#050505] sm:text-5xl">
            Dos herramientas para <span className="font-serif italic text-[#2F3437]">vender más autos</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#2F3437] sm:text-base">
            Cada agencia activa el producto que contrata: solo Catálogo, solo Cotizador o ambos integrados en{" "}
            <span className="font-semibold text-[#050505]">tuagencia.gzcars.com.ar</span>.
          </p>
        </div>

        <PlansShowcase whatsappNumber={whatsappNumber} />
      </main>

      <MarketingSection whatsappNumber={whatsappNumber} />

      <footer className="border-t border-[#2F3437]/40 bg-[#050505] text-[#A6A6A6]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs sm:px-6">
          <div className="flex items-center gap-3">
            <LogoMark className="h-6 w-auto" />
            <span className="tabular-nums">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-5">
            <Link href="/terminos" className="font-medium hover:text-white">
              Términos
            </Link>
            <Link href="/privacidad" className="font-medium hover:text-white">
              Privacidad
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
