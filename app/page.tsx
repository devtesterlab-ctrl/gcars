import Link from "next/link";
import { ArrowRight, Calculator, Check, Instagram, MessageCircle, QrCode } from "lucide-react";
import { HomeNavbar } from "@/components/landing/HomeNavbar";

export default function HomePage() {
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
            <span className="font-serif italic text-[#E6392E]">Catálogo y cotizador.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-300">
            Elegí el servicio que necesita tu agencia o activá ambos bajo tu propio subdominio.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#B80F0A] px-7 py-3 text-sm font-semibold text-white hover:bg-[#990B08]"
            >
              Crear mi agencia <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/20 bg-white/5 px-7 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Ingresar al panel
            </Link>
          </div>
        </section>
      </div>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl tracking-tight text-[#0B0B0D] sm:text-4xl">
            Dos herramientas para <span className="font-serif italic text-[#B80F0A]">vender más autos</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#52525B] sm:text-base">
            Cada agencia activa el producto que contrata: solo Catálogo, solo Cotizador o ambos integrados en{" "}
            <span className="font-semibold text-[#0B0B0D]">tuagencia.gcars.com</span>.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between overflow-hidden rounded-3xl border border-black/5 bg-white shadow-sm">
            <div className="space-y-4 p-7 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2F2F2] text-[#0B0B0D]">
                  <QrCode className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#F2F2F2] px-3 py-1 text-xs font-semibold text-[#1C1C21]">
                  Servicio A
                </span>
              </div>

              <h3 className="font-display text-2xl text-[#0B0B0D]">Catálogo Digital</h3>
              <p className="text-sm leading-relaxed text-[#52525B]">
                Mostrá tu stock actualizado al instante con filtros rápidos, ficha técnica y consulta directa a tu WhatsApp.
              </p>

              <ul className="space-y-2.5 pt-2 text-sm text-[#1C1C21]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#B80F0A]" />
                  <span>Subdominio propio o dominio personalizado</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#B80F0A]" />
                  <span>Control de estado: Disponible, Reservado, Vendido</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Instagram className="h-4 w-4 shrink-0 text-[#B80F0A]" />
                  <span>Publicación en Instagram Feed y placa para Stories</span>
                </li>
              </ul>
            </div>

            <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-7 py-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B0B0D] hover:text-[#B80F0A]"
              >
                Activar Catálogo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>

          <article className="flex flex-col justify-between overflow-hidden rounded-3xl border border-black/5 bg-white shadow-sm">
            <div className="space-y-4 p-7 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B80F0A]/10 text-[#B80F0A]">
                  <Calculator className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#B80F0A]/10 px-3 py-1 text-xs font-semibold text-[#B80F0A]">
                  Servicio B
                </span>
              </div>

              <h3 className="font-display text-2xl text-[#0B0B0D]">Cotizador de Vehículos</h3>
              <p className="text-sm leading-relaxed text-[#52525B]">
                Recibí autos usados para compra o permuta con un formulario guiado de 1 minuto y ficha directa a tu email.
              </p>

              <ul className="space-y-2.5 pt-2 text-sm text-[#1C1C21]">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#B80F0A]" />
                  <span>Autocompletado de marcas y modelos argentinos</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-[#B80F0A]" />
                  <span>Ficha ordenada con botón rápido a WhatsApp</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#B80F0A]" />
                  <span>Integrado en tu subdominio bajo /cotizar o en la raíz</span>
                </li>
              </ul>
            </div>

            <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-7 py-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#B80F0A] hover:text-[#990B08]"
              >
                Activar Cotizador <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        </div>
      </main>

      <footer className="border-t border-[#E4E4E7] bg-[#0B0B0D] text-zinc-400">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs sm:px-6">
          <span className="tabular-nums">© {new Date().getFullYear()} GCars</span>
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
