"use client";

import { MessageCircle, Megaphone, Palette, Rocket, Share2 } from "lucide-react";

interface MarketingPackage {
  key: string;
  title: string;
  summary: string;
  icon: typeof Megaphone;
  whatsappText: string;
}

const PACKAGES: MarketingPackage[] = [
  {
    key: "campanas",
    title: "Campañas Meta & Google Ads",
    summary: "Anuncios segmentados para llevar compradores y vendedores directo a tu catálogo o cotizador.",
    icon: Megaphone,
    whatsappText: "Hola! Quiero consultar por el paquete de Campañas Meta Ads / Google Ads para mi agencia.",
  },
  {
    key: "redes",
    title: "Redes e Instagram",
    summary: "Gestión de cuenta, calendario de publicaciones y contenido pensado para generar consultas reales.",
    icon: Share2,
    whatsappText: "Hola! Quiero consultar por el servicio de Gestión de Instagram y contenido para mi agencia.",
  },
  {
    key: "branding",
    title: "Branding y Piezas",
    summary: "Identidad visual, placas para historias, destacados y material gráfico listo para publicar.",
    icon: Palette,
    whatsappText: "Hola! Quiero consultar por el servicio de Branding y piezas gráficas para mi agencia.",
  },
  {
    key: "integral",
    title: "Armado Integral",
    summary: "Estrategia completa: pauta, redes, diseño y optimización continua de tu embudo comercial.",
    icon: Rocket,
    whatsappText: "Hola! Quiero consultar por el servicio de Armado Integral de marketing para mi agencia.",
  },
];

export function MarketingSection({ whatsappNumber }: { whatsappNumber: string }) {
  const digits = whatsappNumber.replace(/\D/g, "");

  return (
    <section id="marketing" className="border-t border-[#D9E2E8] bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2F3437]">
            Servicios de marketing
          </p>
          <h2 className="mt-2 font-display text-4xl tracking-tight text-[#050505] sm:text-5xl">
            Llevá más consultas a <span className="font-serif italic text-[#2F3437]">tu agencia</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#2F3437] sm:text-base">
            Elegí el paquete que necesitás según tu objetivo. Todos los servicios se cotizan a medida.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {PACKAGES.map((pkg) => {
            const Icon = pkg.icon;
            const href = digits
              ? `https://wa.me/${digits}?text=${encodeURIComponent(pkg.whatsappText)}`
              : null;

            return (
              <article
                key={pkg.key}
                className="flex flex-col justify-between rounded-3xl border border-[#D9E2E8] bg-[#F3F5F7] p-6 transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#151515] text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-[#D9E2E8] bg-white px-3 py-1 text-xs font-semibold text-[#2F3437]">
                      A medida
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl text-[#050505]">{pkg.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#2F3437]">{pkg.summary}</p>
                </div>

                <div className="mt-6">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#050505] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2F3437]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#25D366]" />
                      Consultar por WhatsApp
                    </a>
                  ) : (
                    <span className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#D9E2E8] bg-white px-5 py-2.5 text-xs font-semibold text-[#2F3437]">
                      Consultá por este paquete
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
