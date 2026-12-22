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

const PLANS: PlanItem[] = [
  {
    key: "catalogo",
    badge: "Servicio A",
    title: "Catálogo Digital",
    price: "$XXXX",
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
    whatsappText: "Hola! Quiero activar el Servicio A (Catálogo Digital) en GECars.",
  },
  {
    key: "cotizador",
    badge: "Servicio B",
    title: "Cotizador de Vehículos",
    price: "$XXXX",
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
    whatsappText: "Hola! Quiero activar el Servicio B (Cotizador de Vehículos) en GECars.",
  },
  {
    key: "ambos",
    badge: "Combo completo",
    title: "Quiero los dos (Catálogo + Cotizador)",
    price: "$XXXX",
    summary:
      "La solución completa para tu agencia: vendé tus unidades en stock y captá usados para compra o permuta desde un solo lugar.",
    highlights: [
      "Todo el Catálogo Digital + Cotizador de Vehículos integrados",
      "Un mismo subdominio o dominio propio con navegación unificada",
      "Ideal para aumentar consultas y rotación de stock",
    ],
    details: [
      "Tus clientes cotizan su usado y recorren tu inventario disponible en la misma página.",
      "Incluye publicación en Instagram, QR de salón y panel completo de gestión.",
      "Activación conjunta con soporte directo para dejar tu web online.",
    ],
    whatsappText: "Hola! Quiero contratar el combo completo (Catálogo + Cotizador) en GECars.",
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
                ? "border-2 border-[#B80F0A] md:col-span-2"
                : "border border-black/5"
            }`}
          >
            <div className="space-y-4 p-7 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                      plan.featured || plan.key === "cotizador"
                        ? "bg-[#B80F0A]/10 text-[#B80F0A]"
                        : "bg-[#F2F2F2] text-[#0B0B0D]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      plan.featured
                        ? "bg-[#B80F0A] text-white"
                        : plan.key === "cotizador"
                          ? "bg-[#B80F0A]/10 text-[#B80F0A]"
                          : "bg-[#F2F2F2] text-[#1C1C21]"
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-2xl font-bold text-[#0B0B0D] tabular-nums">{plan.price}</span>
                  <span className="text-xs text-[#52525B]"> / mes</span>
                </div>
              </div>

              <h3 className="font-display text-2xl text-[#0B0B0D]">{plan.title}</h3>
              <p className="text-sm leading-relaxed text-[#52525B]">{plan.summary}</p>

              <ul className="space-y-2.5 pt-2 text-sm text-[#1C1C21]">
                {plan.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#B80F0A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {isOpen ? (
                <div className="mt-4 space-y-4 rounded-2xl border border-[#E4E4E7] bg-[#F2F2F2]/70 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#B80F0A]">
                    Qué incluye y costo
                  </p>
                  <ul className="space-y-2 text-sm text-[#1C1C21]">
                    {plan.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B80F0A]" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm font-semibold text-[#0B0B0D]">
                    Valor mensual: <span className="text-[#B80F0A] tabular-nums">{plan.price}</span> + puesta en marcha.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      href={`/register?servicio=${plan.key}`}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-[#B80F0A] px-5 text-xs font-semibold text-white hover:bg-[#990B08]"
                    >
                      Crear cuenta <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {whatsappHref ? (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-semibold text-[#0B0B0D] hover:border-black/30"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#B80F0A]" />
                        Consultar por WhatsApp
                      </a>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] bg-[#FAFAFA] px-7 py-4">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(plan.key)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B0B0D] hover:text-[#B80F0A]"
              >
                {isOpen ? (
                  <>
                    Ocultar detalle <ChevronUp className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Ver detalle y costo <ChevronDown className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#0B0B0D] hover:border-black/30"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#B80F0A]" />
                    WhatsApp
                  </a>
                ) : null}
                <Link
                  href={`/register?servicio=${plan.key}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1C1C21] px-4 text-xs font-semibold text-white hover:bg-[#0B0B0D]"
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
