"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Download, Loader2, Lock, Mail, MessageCircle, Trash2 } from "lucide-react";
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
  NEW: { label: "Nueva", className: "bg-[#050505] text-white" },
  CONTACTED: { label: "Contactada", className: "bg-[#1C1C21] text-white" },
  ARCHIVED: { label: "Archivada", className: "bg-[#F3F5F7] text-[#2F3437]" },
};

export function QuoteRequestsSection({
  quotes,
  canExport = false,
}: {
  quotes: QuoteRequestItem[];
  canExport?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const newCount = quotes.filter((q) => q.status === "NEW").length;

  function exportCsv() {
    if (!canExport || quotes.length === 0) return;
    const escapeCell = (value: string | number | null | undefined) => {
      const str = String(value ?? "").replace(/"/g, '""');
      return `"${str}"`;
    };
    const headers = [
      "ID_Solicitud",
      "Fecha",
      "Estado",
      "Nombre",
      "Telefono",
      "Email",
      "Marca",
      "Modelo",
      "Anio",
      "Kilometraje",
      "Detalles",
    ];
    const rows = quotes.map((q) =>
      [
        q.solicitudId,
        q.createdAtLabel,
        STATUS_BADGE[q.status].label,
        q.nombre,
        q.telefono ?? "",
        q.email ?? "",
        q.marca,
        q.modelo,
        q.anio,
        q.km,
        q.detalles ?? "",
      ]
        .map(escapeCell)
        .join(";"),
    );
    const csv = "\uFEFF" + [headers.join(";"), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `consultas-cotizador-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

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
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D9E2E8] pt-6">
        <div className="flex items-center gap-3">
          <h2 id="quotes-title" className="font-display text-2xl text-[#050505]">
            Consultas de cotización
          </h2>
          {newCount > 0 ? (
            <span className="rounded-full bg-[#050505] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
              {newCount} {newCount === 1 ? "nueva" : "nuevas"}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canExport ? (
            <button
              type="button"
              disabled={quotes.length === 0}
              onClick={exportCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-[#2F3437] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </button>
          ) : (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F3F5F7] px-3.5 text-xs font-semibold text-[#2F3437]">
              <Lock className="h-3.5 w-3.5" /> Exportar CSV (Plan Plus / Pro)
            </span>
          )}
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2F3437] tabular-nums">
            {quotes.length} {quotes.length === 1 ? "solicitud" : "solicitudes"}
          </p>
        </div>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-[#2F3437]/30 bg-[#050505]/10 p-3 text-xs font-semibold text-[#2F3437]">
          {error}
        </p>
      ) : null}

      {quotes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D9E2E8] bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#050505]">Todavía no recibiste consultas de cotización.</p>
          <p className="mt-1 text-xs text-[#2F3437]">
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
                      <span className="text-xs font-semibold text-[#2F3437] tabular-nums">
                        {q.solicitudId} · {q.createdAtLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-xl text-[#050505]">
                      {q.marca} {q.modelo} ({q.anio})
                    </h3>
                    <p className="text-sm font-medium text-[#151515] tabular-nums">
                      {q.km.toLocaleString("es-AR")} km · Cliente: <strong className="font-semibold">{q.nombre}</strong>
                    </p>
                    <p className="text-xs text-[#2F3437]">
                      {q.telefono ? `Tel: ${q.telefono}` : "Sin teléfono"}
                      {q.email ? ` · Email: ${q.email}` : ""}
                    </p>
                    {q.detalles ? (
                      <p className="mt-2 rounded-xl bg-[#F4F4F5] px-3 py-2 text-xs text-[#151515]">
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
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-xs font-semibold text-white hover:bg-[#1EBE5D]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    ) : null}
                    {q.email ? (
                      <a
                        href={`mailto:${q.email}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-black/30"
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
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-black/30 disabled:opacity-50"
                      >
                        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5 text-[#2F3437]" />}
                        Marcar contactada
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => remove(q.id)}
                      aria-label="Eliminar consulta"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D9E2E8] bg-white text-[#2F3437] hover:border-[#050505] hover:text-[#050505] disabled:opacity-50"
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
