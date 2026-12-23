"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Mail, MessageCircle, Trash2 } from "lucide-react";
import { deleteQuoteRequest, updateQuoteStatus } from "@/app/dashboard/vehicles/actions";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "@/lib/whatsapp";

export interface QuoteRequestItem {
  id: string;
  solicitudId: string;
  nombre: string;
  telefono: string | null;
  email: string | null;
  marca: string;
  modelo: string;
  anio: number;
  km: number;
  detalles: string | null;
  status: "NEW" | "CONTACTED" | "ARCHIVED";
  createdAtLabel: string;
}

const STATUS_BADGE: Record<QuoteRequestItem["status"], { label: string; className: string }> = {
  NEW: { label: "Nueva", className: "bg-[#B80F0A] text-white" },
  CONTACTED: { label: "Contactada", className: "bg-[#1C1C21] text-white" },
  ARCHIVED: { label: "Archivada", className: "bg-[#F2F2F2] text-[#52525B]" },
};

export function QuoteRequestsSection({ quotes }: { quotes: QuoteRequestItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const newCount = quotes.filter((q) => q.status === "NEW").length;

  function setStatus(quoteId: string, status: QuoteRequestItem["status"]) {
    setError(null);
    startTransition(async () => {
      const res = await updateQuoteStatus(quoteId, status);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  function remove(quoteId: string) {
    if (!window.confirm("¿Eliminar esta consulta de cotización?")) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteQuoteRequest(quoteId);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <section id="cotizaciones" aria-labelledby="quotes-title" className="space-y-4 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] pt-6">
        <div className="flex items-center gap-3">
          <h2 id="quotes-title" className="font-display text-2xl text-[#0B0B0D]">
            Consultas de cotización
          </h2>
          {newCount > 0 ? (
            <span className="rounded-full bg-[#B80F0A] px-3 py-1 text-xs font-bold text-white tabular-nums">
              {newCount} {newCount === 1 ? "nueva" : "nuevas"}
            </span>
          ) : null}
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#52525B] tabular-nums">
          {quotes.length} {quotes.length === 1 ? "solicitud" : "solicitudes"}
        </p>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-[#E6392E]/30 bg-[#E6392E]/10 p-3 text-xs font-semibold text-[#B80F0A]">
          {error}
        </p>
      ) : null}

      {quotes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E4E4E7] bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#0B0B0D]">Todavía no recibiste consultas de cotización.</p>
          <p className="mt-1 text-xs text-[#52525B]">
            Cada solicitud enviada desde tu cotizador queda guardada acá antes de enviarse por email.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {quotes.map((q) => {
            const badge = STATUS_BADGE[q.status];
            const phoneDigits = normalizeWhatsappNumber(q.telefono);
            const whatsappHref = phoneDigits
              ? buildWhatsappUrl(
                  phoneDigits,
                  `Hola ${q.nombre}! Recibimos tu solicitud ${q.solicitudId} por tu ${q.marca} ${q.modelo} (${q.anio}).`,
                )
              : null;

            return (
              <li key={q.id} className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs font-semibold text-[#52525B] tabular-nums">
                        {q.solicitudId} · {q.createdAtLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-xl text-[#0B0B0D]">
                      {q.marca} {q.modelo} ({q.anio})
                    </h3>
                    <p className="text-sm font-medium text-[#1C1C21] tabular-nums">
                      {q.km.toLocaleString("es-AR")} km · Cliente: <strong className="font-semibold">{q.nombre}</strong>
                    </p>
                    <p className="text-xs text-[#52525B]">
                      {q.telefono ? `Tel: ${q.telefono}` : "Sin teléfono"}
                      {q.email ? ` · Email: ${q.email}` : ""}
                    </p>
                    {q.detalles ? (
                      <p className="mt-2 rounded-xl bg-[#F4F4F5] px-3 py-2 text-xs text-[#1C1C21]">
                        {q.detalles}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {whatsappHref ? (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#B80F0A] px-4 text-xs font-semibold text-white hover:bg-[#990B08]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    ) : null}
                    {q.email ? (
                      <a
                        href={`mailto:${q.email}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#0B0B0D] hover:border-black/30"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Email
                      </a>
                    ) : null}
                    {q.status !== "CONTACTED" ? (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => setStatus(q.id, "CONTACTED")}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#0B0B0D] hover:border-black/30 disabled:opacity-50"
                      >
                        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5 text-[#B80F0A]" />}
                        Marcar contactada
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => remove(q.id)}
                      aria-label="Eliminar consulta"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#B80F0A] hover:text-[#B80F0A] disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
