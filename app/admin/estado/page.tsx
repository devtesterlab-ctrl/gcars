import Link from "next/link";
import type { EmailCategory } from "@prisma/client";
import { ArrowLeft, Database, HardDrive, Mail } from "lucide-react";
import { StatusBoard } from "@/components/admin/StatusBoard";
import { requirePlatformAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { EMAIL_CATEGORY_LABELS } from "@/lib/email";
import { getR2BucketUsage } from "@/lib/r2";
import { getSystemStatus } from "@/lib/system-status";

const AR_TIMEZONE = "America/Argentina/Buenos_Aires";
const EMAIL_CATEGORIES: EmailCategory[] = ["QUOTE", "VERIFICATION", "PASSWORD_RESET", "SYSTEM_TEST", "OTHER"];
const CATEGORY_BADGE_CLASS: Record<EmailCategory, string> = {
  QUOTE: "bg-emerald-50 text-emerald-800 border-emerald-200",
  VERIFICATION: "bg-sky-50 text-sky-800 border-sky-200",
  PASSWORD_RESET: "bg-amber-50 text-amber-800 border-amber-200",
  SYSTEM_TEST: "bg-zinc-100 text-zinc-700 border-zinc-200",
  OTHER: "bg-[#F3F5F7] text-[#2F3437] border-[#D9E2E8]",
};

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: AR_TIMEZONE,
});

const dayLabelFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  weekday: "short",
  timeZone: AR_TIMEZONE,
});

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatStorage(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${mb.toFixed(2)} MB`;
}

function formatLimitMb(limitMb: number): string {
  if (limitMb >= 1024) {
    const gb = limitMb / 1024;
    return `${Number.isInteger(gb) ? gb : gb.toFixed(1)} GB`;
  }
  return `${limitMb} MB`;
}

function barColorClass(percent: number): string {
  if (percent >= 85) return "bg-red-600";
  if (percent >= 65) return "bg-amber-500";
  return "bg-[#050505]";
}

interface DailyEmailBucket {
  dayKey: string;
  label: string;
  total: number;
  byCategory: Record<EmailCategory, number>;
}

function emptyCategoryCounts(): Record<EmailCategory, number> {
  return { QUOTE: 0, VERIFICATION: 0, PASSWORD_RESET: 0, SYSTEM_TEST: 0, OTHER: 0 };
}

export default async function SystemStatusPage() {
  const admin = await requirePlatformAdmin();
  const since14Days = new Date(Date.now() - 14 * 86_400_000);

  const [status, dbSizeRows, r2Usage, emailLogs] = await Promise.all([
    getSystemStatus(),
    prisma.$queryRaw<{ bytes: bigint }[]>`SELECT pg_database_size(current_database())::bigint AS bytes`.catch(
      () => [] as { bytes: bigint }[],
    ),
    getR2BucketUsage(),
    prisma.emailLog
      .findMany({
        where: { success: true, createdAt: { gte: since14Days } },
        select: { category: true, recipientCount: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
  ]);

  const limitMb = Math.max(1, Number(process.env.NEON_STORAGE_LIMIT_MB ?? 512) || 512);
  const limitBytes = limitMb * 1024 * 1024;
  const usedBytes = dbSizeRows[0] ? Number(dbSizeRows[0].bytes) : null;
  const availableBytes = usedBytes !== null ? Math.max(0, limitBytes - usedBytes) : null;
  const usedPercent = usedBytes !== null ? Math.min(100, Math.round((usedBytes / limitBytes) * 1000) / 10) : 0;

  const r2LimitMb = Math.max(1, Number(process.env.R2_STORAGE_LIMIT_MB ?? 10240) || 10240);
  const r2LimitBytes = r2LimitMb * 1024 * 1024;
  const r2UsedBytes = r2Usage ? r2Usage.bytes : null;
  const r2AvailableBytes = r2UsedBytes !== null ? Math.max(0, r2LimitBytes - r2UsedBytes) : null;
  const r2UsedPercent = r2UsedBytes !== null ? Math.min(100, Math.round((r2UsedBytes / r2LimitBytes) * 1000) / 10) : 0;

  const todayKey = dayKeyFormatter.format(new Date());
  const dailyMap = new Map<string, DailyEmailBucket>();

  for (const log of emailLogs) {
    const dayKey = dayKeyFormatter.format(log.createdAt);
    let bucket = dailyMap.get(dayKey);
    if (!bucket) {
      bucket = {
        dayKey,
        label: dayKey === todayKey ? `Hoy (${dayLabelFormatter.format(log.createdAt)})` : dayLabelFormatter.format(log.createdAt),
        total: 0,
        byCategory: emptyCategoryCounts(),
      };
      dailyMap.set(dayKey, bucket);
    }
    const count = Math.max(1, log.recipientCount);
    bucket.total += count;
    bucket.byCategory[log.category] += count;
  }

  const todayBucket = dailyMap.get(todayKey) ?? {
    dayKey: todayKey,
    label: `Hoy (${dayLabelFormatter.format(new Date())})`,
    total: 0,
    byCategory: emptyCategoryCounts(),
  };
  const dailyHistory = Array.from(dailyMap.values()).sort((a, b) => b.dayKey.localeCompare(a.dayKey));
  const dailyEmailLimit = Math.max(1, Number(process.env.RESEND_DAILY_LIMIT ?? 100) || 100);
  const dailyEmailPercent = Math.min(100, Math.round((todayBucket.total / dailyEmailLimit) * 1000) / 10);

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
                className={`h-full rounded-full transition-all ${barColorClass(usedPercent)}`}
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

      <section aria-label="Espacio en Cloudflare R2" className="space-y-4 rounded-3xl border border-[#D9E2E8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
              <HardDrive className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl text-[#050505]">Almacenamiento (Cloudflare R2)</h2>
              <p className="text-xs text-[#2F3437]">
                Almacena fotos, logos, banners y videos
                {r2Usage ? ` (${r2Usage.objects}${r2Usage.truncated ? "+" : ""} archivos)` : ""}.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#F3F5F7] px-3 py-1 text-xs font-semibold text-[#050505] tabular-nums">
            Límite: {formatLimitMb(r2LimitMb)}
          </span>
        </div>

        {r2UsedBytes !== null && r2AvailableBytes !== null ? (
          <div className="space-y-3">
            <div className="h-3 overflow-hidden rounded-full bg-[#D9E2E8]">
              <div
                className={`h-full rounded-full transition-all ${barColorClass(r2UsedPercent)}`}
                style={{ width: `${Math.max(r2UsedPercent, 1)}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-[#F3F5F7] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2F3437]">Ocupado</p>
                <p className="mt-1 text-lg font-bold text-[#050505] tabular-nums">{formatStorage(r2UsedBytes)}</p>
              </div>
              <div className="rounded-2xl bg-[#F3F5F7] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2F3437]">Disponible</p>
                <p className="mt-1 text-lg font-bold text-[#050505] tabular-nums">{formatStorage(r2AvailableBytes)}</p>
              </div>
              <div className="rounded-2xl bg-[#F3F5F7] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2F3437]">Uso</p>
                <p className="mt-1 text-lg font-bold text-[#050505] tabular-nums">{r2UsedPercent}%</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#2F3437]">No pudimos consultar el tamaño actual del bucket R2.</p>
        )}
      </section>

      <section aria-label="Emails enviados por día" className="space-y-4 rounded-3xl border border-[#D9E2E8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl text-[#050505]">Emails enviados por día</h2>
              <p className="text-xs text-[#2F3437]">Envíos exitosos de los últimos 14 días agrupados por categoría (hora Argentina).</p>
            </div>
          </div>
          <span className="rounded-full bg-[#F3F5F7] px-3 py-1 text-xs font-semibold text-[#050505] tabular-nums">
            Hoy: {todayBucket.total} / {dailyEmailLimit}
          </span>
        </div>

        <div className="space-y-2">
          <div className="h-2.5 overflow-hidden rounded-full bg-[#D9E2E8]">
            <div
              className={`h-full rounded-full transition-all ${barColorClass(dailyEmailPercent)}`}
              style={{ width: `${todayBucket.total > 0 ? Math.max(dailyEmailPercent, 2) : 0}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {EMAIL_CATEGORIES.map((category) => (
              <div key={category} className="rounded-2xl bg-[#F3F5F7] p-3 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2F3437]">{EMAIL_CATEGORY_LABELS[category]}</p>
                <p className="mt-1 text-lg font-bold text-[#050505] tabular-nums">{todayBucket.byCategory[category]}</p>
              </div>
            ))}
          </div>
        </div>

        {dailyHistory.length > 0 ? (
          <div className="divide-y divide-[#D9E2E8] rounded-2xl border border-[#D9E2E8]">
            {dailyHistory.map((day) => (
              <div key={day.dayKey} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold capitalize text-[#050505]">{day.label}</span>
                  <span className="rounded-full bg-[#050505] px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                    {day.total} {day.total === 1 ? "email" : "emails"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {EMAIL_CATEGORIES.filter((cat) => day.byCategory[cat] > 0).map((cat) => (
                    <span
                      key={cat}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums ${CATEGORY_BADGE_CLASS[cat]}`}
                    >
                      {EMAIL_CATEGORY_LABELS[cat]}: {day.byCategory[cat]}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#2F3437]">Todavía no hay envíos registrados en los últimos 14 días.</p>
        )}
      </section>

      <StatusBoard initial={status} adminEmail={admin.user.email} />
    </main>
  );
}
