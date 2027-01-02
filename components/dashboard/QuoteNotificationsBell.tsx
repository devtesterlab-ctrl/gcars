"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Bell } from "lucide-react";

export interface QuoteNotificationItem {
  id: string;
  nombre: string;
  marca: string;
  modelo: string;
  anio: number;
  createdAtLabel: string;
}

export function QuoteNotificationsBell({
  newCount,
  recentQuotes,
  dailyQuotaExceeded,
  maxDailyEmails,
}: {
  newCount: number;
  recentQuotes: QuoteNotificationItem[];
  dailyQuotaExceeded: boolean;
  maxDailyEmails: number;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const badgeLabel = newCount > 99 ? "99+" : String(newCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={
          newCount > 0
            ? `Solicitudes de cotización: ${newCount} nuevas`
            : "Solicitudes de cotización"
        }
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#D9E2E8]/85 transition-colors hover:bg-white/10 hover:text-white"
      >
        <Bell className="h-4.5 w-4.5" />
        {newCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-white px-1 py-0.5 text-[10px] font-bold leading-none text-[#050505] tabular-nums shadow-xs">
            {badgeLabel}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Notificaciones de cotización"
          className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#D9E2E8] bg-white text-[#151515] shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-[#D9E2E8] bg-[#F3F5F7] px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#050505]">
              Cotizaciones
            </span>
            {newCount > 0 ? (
              <span className="rounded-full bg-[#050505] px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                {newCount} {newCount === 1 ? "nueva" : "nuevas"}
              </span>
            ) : null}
          </div>

          {dailyQuotaExceeded ? (
            <div className="flex items-start gap-2 border-b border-[#D9E2E8] bg-amber-50 px-4 py-2.5 text-[11px] leading-snug text-amber-900">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                Superaste el límite de {maxDailyEmails} {maxDailyEmails === 1 ? "mail" : "mails"} diarios de tu plan. Las nuevas solicitudes siguen llegando acá.
              </span>
            </div>
          ) : null}

          {recentQuotes.length > 0 ? (
            <ul className="divide-y divide-[#D9E2E8]">
              {recentQuotes.map((quote) => (
                <li key={quote.id}>
                  <Link
                    href="/dashboard/vehicles#cotizaciones"
                    onClick={() => setOpen(false)}
                    className="block px-4 py-2.5 transition-colors hover:bg-[#F3F5F7]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-[#050505]">
                        {quote.marca} {quote.modelo} ({quote.anio})
                      </p>
                      <span className="shrink-0 text-[10px] text-[#2F3437] tabular-nums">
                        {quote.createdAtLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[#2F3437]">
                      De: {quote.nombre}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-5 text-center text-xs text-[#2F3437]">
              No tenés solicitudes nuevas sin revisar.
            </p>
          )}

          <div className="border-t border-[#D9E2E8] bg-[#F3F5F7] px-4 py-2.5">
            <Link
              href="/dashboard/vehicles#cotizaciones"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#050505] hover:underline"
            >
              Ver todas en Inventario <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
