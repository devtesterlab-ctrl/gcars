import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TenantAdminActions } from "@/components/admin/TenantAdminActions";
import { requirePlatformAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { isActiveStatus, PLAN_LIMITS } from "@/lib/plan-config";
import { getTenantOrigin } from "@/lib/site-url";
import { STATUS_LABELS } from "@/lib/vehicle-ui";
import type { StatusValue } from "@/lib/validators/vehicle";

const DAY = 86_400_000;
const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeZone: "America/Argentina/Buenos_Aires" });
const dateTimeFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Argentina/Buenos_Aires" });

export default async function AdminTenantPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePlatformAdmin();
  const { id } = await params;

  // Lectura entre agencias a propósito (solo administradores de la plataforma).
  const tenant = await prisma.tenant.findUnique({
    where: { id },
    include: {
      users: { select: { id: true, name: true, email: true, role: true, createdAt: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!tenant) notFound();

  const [vehicleGroups, logs] = await Promise.all([
    prisma.vehicle.groupBy({ by: ["status"], where: { tenantId: id }, _count: { _all: true } }),
    prisma.adminAuditLog.findMany({ where: { tenantId: id }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);

  const limits = PLAN_LIMITS[tenant.plan];
  const activeVehicles = vehicleGroups
    .filter((group) => isActiveStatus(group.status))
    .reduce((total, group) => total + group._count._all, 0);
  const publicUrl = getTenantOrigin(tenant);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <Link href="/admin" className="inline-flex h-11 items-center gap-2">
        <ArrowLeft className="h-4 w-4" /> Volver al listado
      </Link>

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1>{tenant.name}</h1>
          <span className="border border-neutral-200 px-2 py-0.5 rounded-md">{limits.label.toUpperCase()}</span>
          {!tenant.isActive ? <span className="px-2 py-1 rounded-md bg-white border border-neutral-400">SUSPENDIDA</span> : null}
          {!tenant.onboardingCompleted ? <span className="px-2 py-1 rounded-md bg-white border border-neutral-400">SIN CONFIGURAR</span> : null}
        </div>
        <p>
          Alta {dateFormatter.format(tenant.createdAt)} ·{" "}
          <a href={publicUrl} target="_blank" rel="noopener noreferrer" >
            {publicUrl.replace(/^https?:\/\//, "")}
          </a>
          {tenant.customDomain ? ` · dominio propio: ${tenant.customDomain}` : ""}
        </p>
      </header>

      <section aria-label="Uso" className="grid grid-cols-2 gap-3">
        {[
          { label: "Autos activos", value: `${activeVehicles} / ${limits.maxActiveVehicles}` },
          { label: "Usuarios", value: `${tenant.users.length} / ${limits.maxUsers}` },
        ].map((item) => (
          <div key={item.label} className="border border-neutral-200 p-4 rounded-2xl bg-white">
            <p>{item.value}</p>
            <p>{item.label}</p>
          </div>
        ))}
      </section>

      <section aria-label="Inventario" className="space-y-2 border border-neutral-200 p-4 rounded-2xl bg-white">
        <h2>Inventario por estado</h2>
        <ul className="flex flex-wrap gap-2">
          {vehicleGroups.length === 0 ? <li>Sin autos cargados.</li> : null}
          {vehicleGroups.map((group) => (
            <li key={group.status} className="border border-neutral-200 px-3 py-1 rounded-xl">
              {STATUS_LABELS[group.status as StatusValue]}: {group._count._all}
            </li>
          ))}
        </ul>
      </section>

      <TenantAdminActions
        tenantId={tenant.id}
        slug={tenant.slug}
        plan={tenant.plan}
        isActive={tenant.isActive}
        hasCatalog={tenant.hasCatalog}
        hasQuoter={tenant.hasQuoter}
        customDomain={tenant.customDomain}
        adminNotes={tenant.adminNotes}
        planExpiresAt={tenant.planExpiresAt?.toISOString() ?? null}
        hasOwner={tenant.users.some((user) => user.role === "OWNER")}
        isSelf={tenant.id === admin.tenantId}
      />

      <section aria-label="Usuarios" className="space-y-3">
        <h2>Usuarios</h2>
        <ul className="space-y-2">
          {tenant.users.map((user) => (
            <li key={user.id} className="flex flex-wrap items-center justify-between gap-2 border border-neutral-200 p-3 rounded-2xl bg-white">
              <div className="min-w-0">
                <p className="truncate">{user.name}</p>
                <p className="truncate">{user.email}</p>
              </div>
              <span>{user.role === "OWNER" ? "DUEÑO" : "VENDEDOR"}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Registro de cambios" className="space-y-3">
        <h2>Registro de cambios</h2>
        {logs.length === 0 ? (
          <p>Sin cambios registrados.</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((log) => (
              <li key={log.id} className="border border-neutral-200 p-3 rounded-2xl bg-white">
                <p>{log.action}</p>
                <p>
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
