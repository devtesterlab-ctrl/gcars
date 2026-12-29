import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { WhatsAppFloat } from "@/components/catalog/WhatsAppFloat";
import { HeroVideo } from "@/components/landing/HeroVideo";
import { HomeNavbar } from "@/components/landing/HomeNavbar";
import { LogoMark } from "@/components/landing/LogoMark";
import { MarketingSection } from "@/components/landing/MarketingSection";
import { PlanComparisonTable } from "@/components/landing/PlanComparisonTable";
import { PlansShowcase } from "@/components/landing/PlansShowcase";

export default function HomePage() {
  const whatsappNumber = process.env.NEXT_PUBLIC_UPGRADE_WHATSAPP ?? "";
  const whatsappDigits = whatsappNumber.replace(/\D/g, "");
  const whatsappFloatHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent("Hola! Quiero consultar por GZCars para mi agencia.")}`
    : null;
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
          <h1 className="mx-auto mt-4 max-w-5xl font-display text-[clamp(1.35rem,3vw,2.65rem)] leading-[1.15] tracking-tight text-white">
            <span className="block sm:whitespace-nowrap">TU AGENCIA EN UN SOLO LINK.</span>
            <span className="mt-2 block text-[clamp(1.25rem,2.6vw,2.2rem)] text-[#D9E2E8]">
              Catálogo y Cotizador.
            </span>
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
          <h2 className="font-display text-[clamp(1.35rem,3vw,2.65rem)] leading-[1.15] tracking-tight text-[#050505]">
            Dos herramientas para <span className="font-serif italic text-[#2F3437]">vender más autos</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#2F3437] sm:text-base">
            Cada agencia activa el producto que contrata: solo Catálogo, solo Cotizador o ambos integrados en{" "}
            <span className="font-semibold text-[#050505]">tuagencia.gzcars.com.ar</span>.
          </p>
        </div>

        <PlansShowcase whatsappNumber={whatsappNumber} />
        <PlanComparisonTable />
      </main>

      <MarketingSection whatsappNumber={whatsappNumber} />

      <footer className="border-t border-[#2F3437]/40 bg-[#050505] text-[#D9E2E8]">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6">
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <LogoMark className="h-12 w-auto" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#A6A6A6]">
                Plataforma digital y servicios de marketing para concesionarias y agencias de autos en Argentina.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A6A6A6]">Plataforma</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a href="#servicios" className="hover:text-white">
                    Herramientas
                  </a>
                </li>
                <li>
                  <a href="#marketing" className="hover:text-white">
                    Servicios de marketing
                  </a>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white">
                    Ingresar al panel
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-white">
                    Probar 5 días gratis
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A6A6A6]">Contacto y legales</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D9E2E8]">
                {whatsappNumber ? (
                  <li>
                    <a
                      href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white"
                    >
                      WhatsApp: {whatsappNumber}
                    </a>
                  </li>
                ) : null}
                <li>Email: contacto@gzcars.com.ar</li>
                <li>Argentina</li>
                <li className="flex gap-4 pt-1 text-xs text-[#A6A6A6]">
                  <Link href="/terminos" className="hover:text-white">
                    Términos
                  </Link>
                  <Link href="/privacidad" className="hover:text-white">
                    Privacidad
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-xs text-[#A6A6A6] tabular-nums">
            © {new Date().getFullYear()} GZCars. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      {whatsappFloatHref ? <WhatsAppFloat href={whatsappFloatHref} agencyName="GZCars" /> : null}
    </div>
  );
}
