"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

interface ServiceSelectorProps {
  initialCatalog: boolean;
  initialQuoter: boolean;
}

export function ServiceSelector({ initialCatalog, initialQuoter }: ServiceSelectorProps) {
  const [hasCatalog, setHasCatalog] = useState(initialCatalog);
  const [hasQuoter, setHasQuoter] = useState(initialQuoter);

  const noneSelected = !hasCatalog && !hasQuoter;
  const summary =
    hasCatalog && hasQuoter
      ? "Combo Completo (Catálogo Digital + Cotizador de Vehículos)"
      : hasCatalog
        ? "Solo Catálogo Digital"
        : hasQuoter
          ? "Solo Cotizador de Vehículos"
          : null;

  return (
    <div className="space-y-2.5">
      <span className="block text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
        Servicios a activar
      </span>

      <div className="grid gap-2 sm:grid-cols-2">
        <label
          className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
            hasCatalog
              ? "border-[#050505] bg-[#050505] text-white"
              : "border-[#D9E2E8] bg-white text-[#2F3437] hover:border-[#2F3437]"
          }`}
        >
          <input
            type="checkbox"
            name="hasCatalog"
            checked={hasCatalog}
            onChange={(e) => setHasCatalog(e.target.checked)}
            className="h-4 w-4 shrink-0 accent-white"
          />
          <span>Catálogo Digital</span>
        </label>

        <label
          className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
            hasQuoter
              ? "border-[#050505] bg-[#050505] text-white"
              : "border-[#D9E2E8] bg-white text-[#2F3437] hover:border-[#2F3437]"
          }`}
        >
          <input
            type="checkbox"
            name="hasQuoter"
            checked={hasQuoter}
            onChange={(e) => setHasQuoter(e.target.checked)}
            className="h-4 w-4 shrink-0 accent-white"
          />
          <span>Cotizador</span>
        </label>
      </div>

      {noneSelected ? (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          Elegí al menos un servicio (Catálogo o Cotizador) para crear tu cuenta.
        </p>
      ) : (
        <p className="flex items-center gap-2 rounded-xl border border-[#D9E2E8] bg-[#F3F5F7] px-3 py-2 text-xs text-[#151515]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#050505]" />
          <span>
            Confirmación: vas a activar <strong>{summary}</strong> (5 días gratis en Starter).
          </span>
        </p>
      )}
    </div>
  );
}
