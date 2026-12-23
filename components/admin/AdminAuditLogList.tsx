"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { clearAuditLogs, deleteAuditLog } from "@/app/admin/actions";

export interface AuditLogItem {
  id: string;
  tenantName: string | null;
  action: string;
  detail: string | null;
  adminEmail: string;
  createdAtLabel: string;
}

export function AdminAuditLogList({ logs }: { logs: AuditLogItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDeleteOne(logId: string) {
    setError(null);
    startTransition(async () => {
      const res = await deleteAuditLog({ logId });
      if (!res.ok) {
        setError(res.error ?? "No se pudo eliminar el registro.");
        return;
      }
      router.refresh();
    });
  }

  function handleClearAll() {
    if (!window.confirm("¿Eliminar todos los registros de Últimos cambios?")) return;
    setError(null);
    startTransition(async () => {
      const res = await clearAuditLogs();
      if (!res.ok) {
        setError(res.error ?? "No se pudo limpiar el historial.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <section aria-label="Registro de cambios" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-[#0B0B0D]">Últimos cambios</h2>
        {logs.length > 0 ? (
          <button
            type="button"
            disabled={pending}
            onClick={handleClearAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E6392E]/40 bg-white px-4 text-xs font-semibold text-[#B80F0A] hover:bg-[#B80F0A]/10 disabled:opacity-50"
          >
            {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            Limpiar historial
          </button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-[#E6392E]/30 bg-[#E6392E]/10 p-3 text-xs font-semibold text-[#B80F0A]">
          {error}
        </p>
      ) : null}

      {logs.length === 0 ? (
        <p className="text-sm text-[#52525B]">Todavía no hay cambios registrados.</p>
      ) : (
        <ul className="space-y-2">
          {logs.map((log) => (
            <li
              key={log.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-xs"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0B0B0D]">
                  {log.tenantName ?? "—"} · <span className="text-[#B80F0A]">{log.action}</span>
                </p>
                <p className="mt-0.5 text-xs text-[#52525B]">
                  {log.detail} · {log.adminEmail} · {log.createdAtLabel}
                </p>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => handleDeleteOne(log.id)}
                aria-label="Eliminar registro"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#B80F0A] hover:text-[#B80F0A] disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
