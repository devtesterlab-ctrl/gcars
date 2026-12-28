"use client";

import { ArrowRight, Check, Megaphone, MessageCircle, Palette, Rocket, Share2 } from "lucide-react";

interface MarketingPackage {
  key: string;
  badge: string;
  title: string;
  summary: string;
  highlights: string[];
  icon: typeof Megaphone;
  whatsappText: string;
}

const PACKAGES: MarketingPackage[] = [
  {
    key: "campanas",
    badge: "Marketing",
    title: "Campañas Meta & Google Ads",
    summary: "Anuncios segmentados para llevar compradores y vendedores directo a tu catálogo o cotizador.",
    highlights: [
      "Segmentación por zona y tipo de vehículo",
      "Tráfico directo a tu subdominio o WhatsApp",
      "Optimización de costo por consulta",
    ],
    icon: Megaphone,
    whatsappText: "Hola! Quiero consultar por el paquete de Campañas Meta Ads / Google Ads para mi agencia.",
  },
  {
    key: "redes",
    badge: "Marketing",
    title: "Redes e Instagram",
    summary: "Gestión de cuenta, calendario de publicaciones y contenido pensado para generar consultas reales.",
    highlights: [
      "Grilla mensual de publicaciones e historias",
      "Copywriting enfocado en venta y permuta",
      "Coherencia visual con tu catálogo",
    ],
    icon: Share2,
    whatsappText: "Hola! Quiero consultar por el servicio de Gestión de Instagram y contenido para mi agencia.",
  },
  {
    key: "branding",
    badge: "Diseño",
    title: "Branding y Piezas",
    summary: "Identidad visual, placas para historias, destacados y material gráfico listo para publicar.",
    highlights: [
      "Logo, paleta y línea gráfica de tu agencia",
      "Plantillas editables para ingresos y vendidos",
      "Portadas y piezas para redes",
    ],
    icon: Palette,
    whatsappText: "Hola! Quiero consultar por el servicio de Branding y piezas gráficas para mi agencia.",
  },
  {
    key: "integral",
    badge: "Full Service",
    title: "Armado Integral",
    summary: "Estrategia completa: pauta, redes, diseño y optimización continua de tu embudo comercial.",
    highlights: [
      "Gestión conjunta de Ads + Redes + Diseño",
      "Alineado con tu Catálogo y Cotizador GZCars",
      "Seguimiento mensual de resultados",
    ],
    icon: Rocket,
    whatsappText: "Hola! Quiero consultar por el servicio de Armado Integral de marketing para mi agencia.",
  },
];

export function MarketingSection({ whatsappNumber }: { whatsappNumber: string }) {
  const digits = whatsappNumber.replace(/\D/g, "");

  return (
    <section id="marketing" className="border-t border-[#D9E2E8] bg-[#F3F5F7] py-14 sm:py-20">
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

        <div className="grid gap-6 md:grid-cols-2">
          {PACKAGES.map((pkg) => {
            const Icon = pkg.icon;
            const href = digits
              ? `https://wa.me/${digits}?text=${encodeURIComponent(pkg.whatsappText)}`
              : null;

            return (
              <article
                key={pkg.key}
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#D9E2E8] bg-white shadow-sm"
              >
                <div className="space-y-4 p-7 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-[#F3F5F7] px-3 py-1 text-xs font-semibold text-[#2F3437]">
                        {pkg.badge}
                      </span>
                    </div>

                    <span className="text-sm font-bold text-[#050505]">A medida</span>
                  </div>

                  <h3 className="font-display text-2xl text-[#050505]">{pkg.title}</h3>
                  <p className="text-sm leading-relaxed text-[#2F3437]">{pkg.summary}</p>

                  <ul className="space-y-2.5 pt-2 text-sm text-[#151515]">
                    {pkg.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-[#2F3437]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D9E2E8] bg-[#F3F5F7]/60 px-7 py-4">
                  <span className="text-xs font-semibold text-[#2F3437]">Cotización a medida</span>

                  <div className="flex items-center gap-2">
                    {href ? (
                      <>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-[#2F3437]"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                          WhatsApp
                        </a>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#151515] px-4 text-xs font-semibold text-white hover:bg-[#050505]"
                        >
                          Consultar <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      </>
                    ) : (
                      <span className="inline-flex h-9 items-center rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#2F3437]">
                        A medida
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
