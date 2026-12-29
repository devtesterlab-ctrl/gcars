import Link from "next/link";
import { ArrowLeft, Database } from "lucide-react";
import { StatusBoard } from "@/components/admin/StatusBoard";
import { requirePlatformAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { getSystemStatus } from "@/lib/system-status";

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default async function SystemStatusPage() {
  const admin = await requirePlatformAdmin();
  const [status, dbSizeRows] = await Promise.all([
    getSystemStatus(),
    prisma.$queryRaw<{ bytes: bigint }[]>`SELECT pg_database_size(current_database())::bigint AS bytes`.catch(
      () => [] as { bytes: bigint }[],
    ),
  ]);

  const limitMb = Math.max(1, Number(process.env.NEON_STORAGE_LIMIT_MB ?? 512) || 512);
  const limitBytes = limitMb * 1024 * 1024;
  const usedBytes = dbSizeRows[0] ? Number(dbSizeRows[0].bytes) : null;
  const availableBytes = usedBytes !== null ? Math.max(0, limitBytes - usedBytes) : null;
  const usedPercent = usedBytes !== null ? Math.min(100, Math.round((usedBytes / limitBytes) * 1000) / 10) : 0;

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <Link href="/admin" className="inline-flex h-10 items-center gap-2 text-xs font-semibold text-[#2F3437] hover:text-[#050505]">
        <ArrowLeft className="h-4 w-4" /> Volver al listado
      </Link>
      <h1 className="font-display text-4xl text-[#050505]">Estado del sistema</h1>

      <section aria-label="Espacio en base de datos" className="space-y-4 rounded-3xl border border-[#D9E2E8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl text-[#050505]">Base de datos (PostgreSQL / Neon)</h2>
              <p className="text-xs text-[#2F3437]">Solo almacena datos y textos (las fotos y videos van a Cloudflare R2).</p>
            </div>
          </div>
          <span className="rounded-full bg-[#F3F5F7] px-3 py-1 text-xs font-semibold text-[#050505] tabular-nums">
            Límite: {limitMb} MB
          </span>
        </div>

        {usedBytes !== null && availableBytes !== null ? (
          <div className="space-y-3">
            <div className="h-3 overflow-hidden rounded-full bg-[#D9E2E8]">
              <div
                className={`h-full rounded-full transition-all ${usedPercent >= 85 ? "bg-red-600" : usedPercent >= 65 ? "bg-amber-500" : "bg-[#050505]"}`}
                style={{ width: `${Math.max(usedPercent, 1)}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-[#F3F5F7] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2F3437]">Ocupado</p>
                <p className="mt-1 text-lg font-bold text-[#050505] tabular-nums">{formatMb(usedBytes)}</p>
              </div>
              <div className="rounded-2xl bg-[#F3F5F7] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2F3437]">Disponible</p>
                <p className="mt-1 text-lg font-bold text-[#050505] tabular-nums">{formatMb(availableBytes)}</p>
              </div>
              <div className="rounded-2xl bg-[#F3F5F7] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2F3437]">Uso</p>
                <p className="mt-1 text-lg font-bold text-[#050505] tabular-nums">{usedPercent}%</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#2F3437]">No pudimos consultar el tamaño actual de la base de datos.</p>
        )}
      </section>

      <StatusBoard initial={status} adminEmail={admin.user.email} />
    </main>
  );
}
