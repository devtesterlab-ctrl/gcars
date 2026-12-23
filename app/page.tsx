import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { HomeNavbar } from "@/components/landing/HomeNavbar";
import { PlansShowcase } from "@/components/landing/PlansShowcase";

export default function HomePage() {
  const whatsappNumber = process.env.NEXT_PUBLIC_UPGRADE_WHATSAPP ?? "";
  return (
    <div className="min-h-dvh flex flex-col bg-[#F2F2F2] text-[#1C1C21]">
      <HomeNavbar />

      <div className="relative overflow-hidden bg-[#0B0B0D] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(184,15,10,0.28),transparent_72%)]"
        />

        <section className="relative z-10 mx-auto max-w-4xl px-4 pb-20 pt-28 text-center sm:px-6 sm:pb-24 sm:pt-32">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
            Plataforma para concesionarias
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-[clamp(2.5rem,5.5vw,4.25rem)] leading-[1.04] tracking-tight text-white">
            Tu agencia en un solo link.{" "}
            <span className="font-serif tracking-wide text-[#E6392E]">Catálogo y cotizador.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-300">
            Elegí el servicio que necesita tu agencia o activá ambos bajo tu propio subdominio.
          </p>

          <div className="mt-8 flex justify-center">
            <a
              href="#servicios"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#B80F0A] px-7 py-3 text-sm font-semibold text-white hover:bg-[#990B08]"
            >
              Ver servicios <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </section>
      </div>

      <main id="servicios" className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl tracking-tight text-[#0B0B0D] sm:text-4xl">
            Dos herramientas para <span className="font-serif tracking-wide text-[#B80F0A]">vender más autos</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#52525B] sm:text-base">
            Cada agencia activa el producto que contrata: solo Catálogo, solo Cotizador o ambos integrados en{" "}
            <span className="font-semibold text-[#0B0B0D]">tuagencia.gzcars.com</span>.
          </p>
        </div>

        <PlansShowcase whatsappNumber={whatsappNumber} />
      </main>

      <footer className="border-t border-[#E4E4E7] bg-[#0B0B0D] text-zinc-400">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs sm:px-6">
          <span className="tabular-nums">© {new Date().getFullYear()} GZCars</span>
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
