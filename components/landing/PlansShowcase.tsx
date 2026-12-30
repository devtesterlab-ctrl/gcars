"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Check, ChevronDown, ChevronUp, Layers, MessageCircle, QrCode } from "lucide-react";

type PlanKey = "catalogo" | "cotizador" | "ambos";

interface PlanItem {
  key: PlanKey;
  badge: string;
  title: string;
  price: string;
  summary: string;
  highlights: string[];
  details: string[];
  whatsappText: string;
  featured?: boolean;
}

const PRICE_CATALOG = process.env.NEXT_PUBLIC_PRICE_CATALOG || "Desde $28.000";
const PRICE_QUOTER = process.env.NEXT_PUBLIC_PRICE_QUOTER || "Desde $25.000";
const PRICE_STARTER = process.env.NEXT_PUBLIC_PRICE_STARTER || "$35.000";
const PRICE_PLUS = process.env.NEXT_PUBLIC_PRICE_PLUS || "$55.000";
const PRICE_PRO = process.env.NEXT_PUBLIC_PRICE_PRO || "$85.000";

const PLANS: PlanItem[] = [
  {
    key: "catalogo",
    badge: "Servicio A",
    title: "Catálogo Digital",
    price: PRICE_CATALOG,
    summary:
      "Mostrá tu stock actualizado al instante con filtros rápidos, ficha técnica y consulta directa a tu WhatsApp.",
    highlights: [
      "Subdominio propio o dominio personalizado",
      "Control de estado: Disponible, Reservado, Vendido",
      "Publicación en Instagram Feed y placa para Stories",
    ],
    details: [
      "Galería optimizada por vehículo con buscador y filtros por marca, año y caja.",
      "Panel simple para cargar autos desde el celular o PC en segundos.",
      "Código QR listo para imprimir y pegar en tu salón.",
    ],
    whatsappText: "Hola! Quiero activar el Servicio A (Catálogo Digital) en GZCars.",
  },
  {
    key: "cotizador",
    badge: "Servicio B",
    title: "Cotizador de Vehículos",
    price: PRICE_QUOTER,
    summary:
      "Recibí autos usados para compra o permuta con un formulario guiado de 1 minuto y ficha directa a tu email.",
    highlights: [
      "Autocompletado de marcas y modelos argentinos",
      "Ficha ordenada con botón rápido a WhatsApp",
      "Integrado en tu subdominio bajo /cotizar o en la raíz",
    ],
    details: [
      "Recibís en tu correo todos los datos del cliente y su vehículo listos para tasar.",
      "Botón directo desde el email para responderle al instante por WhatsApp.",
      "Protección anti-spam y validación automática de datos.",
    ],
    whatsappText: "Hola! Quiero activar el Servicio B (Cotizador de Vehículos) en GZCars.",
  },
  {
    key: "ambos",
    badge: "Más elegido",
    title: "Combo Completo (Catálogo + Cotizador)",
    price: PRICE_STARTER.toLowerCase().includes("desde") ? PRICE_STARTER : `Desde ${PRICE_STARTER}`,
    summary:
      "La opción más conveniente: sumás Catálogo + Cotizador integrados bajo el mismo link con ahorro directo frente a contratarlos por separado.",
    highlights: [
      "Todo el Catálogo Digital + Cotizador de Vehículos integrados",
      "Un mismo subdominio o dominio propio con navegación unificada",
      "Ahorro directo frente a contratar A y B por separado",
    ],
    details: [
      `Starter ${PRICE_STARTER}/mes (6 autos · 5 días gratis) · Plus ${PRICE_PLUS}/mes (20 autos) · Pro ${PRICE_PRO}/mes (45 autos).`,
      "Tus clientes cotizan su usado y recorren tu inventario disponible en la misma página.",
      "Activación conjunta con soporte directo para dejar tu web online.",
    ],
    whatsappText: "Hola! Quiero contratar el combo completo (Catálogo + Cotizador) en GZCars.",
    featured: true,
  },
];

export function PlansShowcase({ whatsappNumber }: { whatsappNumber: string }) {
  const [expanded, setExpanded] = useState<PlanKey | null>(null);
  const digits = whatsappNumber.replace(/\D/g, "");

  function toggle(key: PlanKey) {
    setExpanded((prev) => (prev === key ? null : key));
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {PLANS.map((plan) => {
        const isOpen = expanded === plan.key;
        const whatsappHref = digits
          ? `https://wa.me/${digits}?text=${encodeURIComponent(plan.whatsappText)}`
          : null;
        const Icon = plan.key === "catalogo" ? QrCode : plan.key === "cotizador" ? Calculator : Layers;

        return (
          <article
            key={plan.key}
            className={`flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-sm ${
              plan.featured
                ? "border-2 border-[#151515] md:col-span-2"
                : "border border-[#D9E2E8]"
            }`}
          >
            <div className="space-y-4 p-7 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                      plan.featured
                        ? "bg-[#151515] text-white"
                        : "bg-[#F3F5F7] text-[#050505]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      plan.featured
                        ? "bg-[#151515] text-white"
                        : "bg-[#F3F5F7] text-[#2F3437]"
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-2xl font-bold text-[#050505] tabular-nums">{plan.price}</span>
                  <span className="text-xs text-[#2F3437]"> / mes</span>
                </div>
              </div>

              <h3 className="font-display text-2xl text-[#050505]">{plan.title}</h3>
              <p className="text-sm leading-relaxed text-[#2F3437]">{plan.summary}</p>

              <ul className="space-y-2.5 pt-2 text-sm text-[#151515]">
                {plan.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#2F3437]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {isOpen ? (
                <div className="mt-4 space-y-4 rounded-2xl border border-[#D9E2E8] bg-[#F3F5F7] p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2F3437]">
                    Qué incluye y planes disponibles
                  </p>
                  <ul className="space-y-2 text-sm text-[#151515]">
                    {plan.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2F3437]" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-[#2F3437]">
                    Combo A+B: <strong className="text-[#050505]">Starter {PRICE_STARTER}</strong> (6 autos · 5 días gratis) ·{" "}
                    <strong className="text-[#050505]">Plus {PRICE_PLUS}</strong> (20 autos) ·{" "}
                    <strong className="text-[#050505]">Pro {PRICE_PRO}</strong> (45 autos + dominio propio).
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      href={`/register?servicio=${plan.key}`}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-[#050505] px-5 text-xs font-semibold text-white hover:bg-[#2F3437]"
                    >
                      Probar 5 días gratis <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {whatsappHref ? (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-5 text-xs font-semibold text-[#050505] hover:border-[#2F3437]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                        Consultar por WhatsApp
                      </a>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D9E2E8] bg-[#F3F5F7]/60 px-7 py-4">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(plan.key)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#050505] hover:text-[#2F3437]"
              >
                {isOpen ? (
                  <>
                    Ocultar detalle <ChevronUp className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Ver detalle y planes <ChevronDown className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-[#2F3437]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                    WhatsApp
                  </a>
                ) : null}
                <Link
                  href={`/register?servicio=${plan.key}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#151515] px-4 text-xs font-semibold text-white hover:bg-[#050505]"
                >
                  Elegir <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
