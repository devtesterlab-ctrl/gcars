import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePlatformAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { ACTIVE_VEHICLE_STATUSES, PLAN_LIMITS, type PlanValue } from "@/lib/plan-config";

const PLANS: PlanValue[] = ["FREE", "STARTER", "PRO"];
const DAY = 86_400_000;
const WEEKS = 8;

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeZone: "America/Argentina/Buenos_Aires" });
const shortDateFormatter = new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", timeZone: "America/Argentina/Buenos_Aires" });
const dateTimeFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Argentina/Buenos_Aires" });

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] px-3.5 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:border-[#B80F0A] focus:bg-white focus:outline-none";

type SearchParams = { q?: string; plan?: string; status?: string; limit?: string };

export default async function AdminPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requirePlatformAdmin();

  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const plan = PLANS.find((value) => value === params.plan);
  const status = params.status === "active" || params.status === "suspended" ? params.status : undefined;
  const onlyAtLimit = params.limit === "1";

  const now = Date.now();
  const since7 = new Date(now - 7 * DAY);
  const sinceWeeks = new Date(now - WEEKS * 7 * DAY);

  const filters: Prisma.TenantWhereInput[] = [];
  if (q) {
    filters.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
        { users: { some: { email: { contains: q, mode: "insensitive" } } } },
      ],
    });
  }
  if (plan) filters.push({ plan });
  if (status) filters.push({ isActive: status === "active" });

  // Lectura entre agencias a propósito: este panel es solo para administradores de la plataforma.
  const [rows, planGroups, activeCount, suspendedCount, signups7, totalVehicles, signupDates, auditLogs] = await Promise.all([
    prisma.tenant.findMany({
      where: filters.length > 0 ? { AND: filters } : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        name: true,
        slug: true,
        plan: true,
        isActive: true,
        customDomain: true,
        onboardingCompleted: true,
        createdAt: true,
        users: { where: { role: "OWNER" }, take: 1, select: { email: true } },
        _count: {
          select: {
            users: true,
            vehicles: { where: { status: { in: [...ACTIVE_VEHICLE_STATUSES] } } },
          },
        },
      },
    }),
    prisma.tenant.groupBy({ by: ["plan"], _count: { _all: true } }),
    prisma.tenant.count({ where: { isActive: true } }),
    prisma.tenant.count({ where: { isActive: false } }),
    prisma.tenant.count({ where: { createdAt: { gte: since7 } } }),
    prisma.vehicle.count(),
    prisma.tenant.findMany({ where: { createdAt: { gte: sinceWeeks } }, select: { createdAt: true } }),
    prisma.adminAuditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const tenants = rows
    .map((row) => {
      const limit = PLAN_LIMITS[row.plan].maxActiveVehicles;
      return { ...row, activeVehicles: row._count.vehicles, limit, atLimit: row._count.vehicles >= limit };
    })
    .filter((row) => !onlyAtLimit || row.atLimit);

  const weekly = Array.from({ length: WEEKS }, (_, index) => {
    const end = now - index * 7 * DAY;
    const start = end - 7 * DAY;
    const count = signupDates.filter((item) => item.createdAt.getTime() > start && item.createdAt.getTime() <= end).length;
    return { label: shortDateFormatter.format(new Date(start)), count };
  }).reverse();
  const maxWeekly = Math.max(1, ...weekly.map((week) => week.count));
  const planCounts = Object.fromEntries(planGroups.map((group) => [group.plan, group._count._all])) as Record<string, number>;

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl text-[#0B0B0D]">Agencias</h1>

      <section aria-label="Resumen" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Activas", value: activeCount },
          { label: "Suspendidas", value: suspendedCount },
          { label: "Altas (7 días)", value: signups7 },
          { label: "Vehículos totales", value: totalVehicles },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
            <p className="text-3xl font-bold text-[#0B0B0D] tabular-nums">{kpi.value}</p>
            <p className="mt-1 text-xs font-medium text-[#52525B]">{kpi.label}</p>
          </div>
        ))}
      </section>

      <section aria-label="Planes y altas" className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg text-[#0B0B0D]">Agencias por plan</h2>
          <ul className="space-y-2 text-sm">
            {PLANS.map((value) => (
              <li key={value} className="flex items-center justify-between border-b border-[#E4E4E7] pb-2">
                <span className="font-medium text-[#1C1C21]">{PLAN_LIMITS[value].label}</span>
                <span className="font-bold text-[#0B0B0D] tabular-nums">{planCounts[value] ?? 0}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg text-[#0B0B0D]">Altas por semana</h2>
          <ul className="space-y-2 text-xs">
            {weekly.map((week) => (
              <li key={week.label} className="flex items-center gap-3">
                <span className="w-12 shrink-0 text-[#52525B] tabular-nums">{week.label}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-[#F2F2F2]">
                  <span className="block h-full rounded-full bg-[#B80F0A]" style={{ width: `${(week.count / maxWeekly) * 100}%` }} />
                </span>
                <span className="w-6 text-right font-bold text-[#0B0B0D] tabular-nums">{week.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <form method="get" className="grid gap-3 rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:grid-cols-[1fr_auto_auto_auto_auto]">
        <input name="q" defaultValue={q} placeholder="Buscar por nombre, subdominio o email" className={INPUT_CLASS} aria-label="Buscar" />
        <select name="plan" defaultValue={plan ?? ""} className={INPUT_CLASS} aria-label="Plan">
          <option value="">Todos los planes</option>
          {PLANS.map((value) => (
            <option key={value} value={value}>
              {PLAN_LIMITS[value].label}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status ?? ""} className={INPUT_CLASS} aria-label="Estado">
          <option value="">Todos los estados</option>
          <option value="active">Activas</option>
          <option value="suspended">Suspendidas</option>
        </select>
        <label className="flex h-11 cursor-pointer items-center gap-2 text-xs font-semibold text-[#1C1C21]">
          <input type="checkbox" name="limit" value="1" defaultChecked={onlyAtLimit} className="h-4 w-4 accent-[#B80F0A]" />
          Al límite
        </label>
        <button type="submit" className="h-11 rounded-full bg-[#B80F0A] px-6 text-sm font-semibold text-white hover:bg-[#990B08]">
          Filtrar
        </button>
      </form>

      <section aria-label="Listado de agencias" className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#52525B] tabular-nums">
          {tenants.length} {tenants.length === 1 ? "agencia" : "agencias"}
          {rows.length === 200 ? " (se muestran las 200 más recientes)" : ""}
        </p>

        {tenants.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-[#E4E4E7] bg-white p-8 text-center text-sm text-[#52525B]">
            No hay agencias con esos filtros.
          </p>
        ) : (
          <ul className="space-y-3">
            {tenants.map((tenant) => (
              <li key={tenant.id}>
                <Link
                  href={`/admin/agencias/${tenant.id}`}
                  className="grid items-center gap-4 rounded-3xl border border-black/5 bg-white p-5 shadow-sm hover:border-black/15 sm:grid-cols-[2fr_1.2fr_1fr_1fr]"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate font-display text-lg text-[#0B0B0D]">{tenant.name}</p>
                    <p className="truncate text-sm text-[#52525B]">
                      {tenant.slug} · {tenant.users[0]?.email ?? "sin dueño"}
                    </p>
                    <p className="text-xs text-zinc-400">Alta {dateFormatter.format(tenant.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap content-start items-start gap-2">
                    <span className="rounded-full bg-[#F2F2F2] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1C1C21]">
                      {PLAN_LIMITS[tenant.plan].label}
                    </span>
                    {!tenant.isActive ? (
                      <span className="rounded-full bg-[#B80F0A] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                        Suspendida
                      </span>
                    ) : null}
                    {!tenant.onboardingCompleted ? (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                        Sin configurar
                      </span>
                    ) : null}
                    {tenant.atLimit ? (
                      <span className="rounded-full bg-[#E6392E]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B80F0A]">
                        Al límite
                      </span>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-lg font-bold text-[#0B0B0D] tabular-nums">
                      {tenant.activeVehicles} / {tenant.limit}
                    </p>
                    <p className="text-xs font-medium text-[#52525B]">autos activos</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-[#0B0B0D] tabular-nums">{tenant._count.users}</p>
                    <p className="text-xs font-medium text-[#52525B]">
                      {tenant._count.users === 1 ? "usuario" : "usuarios"}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Registro de cambios" className="space-y-4">
        <h2 className="font-display text-2xl text-[#0B0B0D]">Últimos cambios</h2>
        {auditLogs.length === 0 ? (
          <p className="text-sm text-[#52525B]">Todavía no hay cambios registrados.</p>
        ) : (
          <ul className="space-y-2">
            {auditLogs.map((log) => (
              <li key={log.id} className="rounded-2xl border border-black/5 bg-white p-4 shadow-xs">
                <p className="text-sm font-bold text-[#0B0B0D]">
                  {log.tenantName ?? "—"} · <span className="text-[#B80F0A]">{log.action}</span>
                </p>
                <p className="mt-0.5 text-xs text-[#52525B]">
                  {log.detail} · {log.adminEmail} · {dateTimeFormatter.format(log.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
