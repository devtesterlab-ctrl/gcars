import Link from "next/link";
import { ArrowRight, Car, CheckCircle2, Clock, Instagram, LogOut, Plus, Wrench } from "lucide-react";
import { signOut } from "@/auth";
import { ShareCatalog } from "@/components/dashboard/ShareCatalog";
import { canDownloadQr, getTrialDaysRemaining } from "@/lib/plan-config";
import { requireTenant } from "@/lib/session";
import { getTenantOrigin } from "@/lib/site-url";

export default async function DashboardPage() {
  const { tenant, user, db } = await requireTenant();

  const groups = await db.vehicle.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const countMap = new Map(groups.map((g) => [g.status, g._count._all]));
  const availableCount = countMap.get("AVAILABLE") ?? 0;
  const reservedCount = countMap.get("RESERVED") ?? 0;
  const preparationCount = countMap.get("PREPARATION") ?? 0;
  const soldCount = countMap.get("SOLD") ?? 0;

  const origin = getTenantOrigin(tenant);
  const configured = !/localhost/.test(origin);
  const trialDaysLeft = tenant.plan === "STARTER" ? getTrialDaysRemaining(tenant.trialEndsAt) : null;

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  const stats = [
    { label: "Disponibles", value: availableCount, icon: CheckCircle2 },
    { label: "Reservados", value: reservedCount, icon: Clock },
    { label: "En preparación", value: preparationCount, icon: Wrench },
    { label: "Vendidos", value: soldCount, icon: Car },
  ];

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D9E2E8] pb-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
            {tenant.name} · Plan {tenant.plan}
          </p>
          <h1 className="font-display text-4xl text-[#050505]">Hola, {user.name ?? user.email}</h1>
        </div>
        <form action={logout}>
          <button className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#151515] hover:border-[#2F3437]">
            <LogOut className="h-3.5 w-3.5" /> Cerrar sesión
          </button>
        </form>
      </header>

      {trialDaysLeft !== null ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9E2E8] bg-[#151515] px-5 py-4 text-white">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A6A6A6]">
              Prueba gratuita Starter
            </p>
            <p className="text-sm text-[#D9E2E8]">
              {trialDaysLeft === 0
                ? "Tu prueba de 5 días vence hoy. Activá tu plan para evitar la suspensión automática."
                : `Te quedan ${trialDaysLeft} ${trialDaysLeft === 1 ? "día" : "días"} de prueba gratuita. Al finalizar se suspende automáticamente si no se activa el plan.`}
            </p>
          </div>
          <Link
            href="/dashboard/settings"
            className="inline-flex h-9 items-center rounded-full bg-white px-4 text-xs font-semibold text-[#050505] hover:bg-[#D9E2E8]"
          >
            Ver ajustes
          </Link>
        </section>
      ) : null}

      <section aria-label="Acciones rápidas" className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/dashboard/vehicles/new"
          className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#050505] px-5 text-sm font-semibold text-white hover:bg-[#2F3437]"
        >
          <Plus className="h-4 w-4" /> Cargar nuevo auto
        </Link>
        <Link
          href="/dashboard/vehicles"
          className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-5 text-sm font-semibold text-[#050505] hover:border-[#2F3437]"
        >
          <Car className="h-4 w-4" /> Controlar inventario
        </Link>
        <Link
          href="/dashboard/settings#integraciones"
          className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-5 text-sm font-semibold text-[#050505] hover:border-[#2F3437]"
        >
          <Instagram className="h-4 w-4" /> Instagram Business
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Estado del catálogo">
        {stats.map(({ label, value, icon: Icon }) => (
          <Link
            key={label}
            href="/dashboard/vehicles"
            className="rounded-3xl border border-[#D9E2E8] bg-white p-5 shadow-sm hover:border-[#2F3437]"
          >
            <div className="flex items-center justify-between text-[#2F3437]">
              <Icon className="h-4 w-4 text-[#151515]" />
              <ArrowRight className="h-4 w-4" />
            </div>
            <p className="mt-3 text-3xl font-bold text-[#050505] tabular-nums">{value}</p>
            <p className="text-xs font-medium text-[#2F3437]">{label}</p>
          </Link>
        ))}
      </section>

      <section className="rounded-3xl border border-[#D9E2E8] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg text-[#050505]">Productos activos en tu subdominio</h2>
            <p className="text-sm text-[#2F3437]">
              {tenant.hasCatalog ? "Catálogo Digital activo" : "Catálogo inactivo"} ·{" "}
              {tenant.hasQuoter ? "Cotizador activo" : "Cotizador inactivo"}
            </p>
          </div>
          {tenant.hasQuoter ? (
            <a
              href={`${origin}/#cotizar`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-full bg-[#050505] px-5 text-xs font-semibold text-white hover:bg-[#2F3437]"
            >
              Abrir cotizador
            </a>
          ) : null}
        </div>
      </section>

      <ShareCatalog
        url={origin}
        agencyName={tenant.name}
        configured={configured}
        canDownloadQr={canDownloadQr(tenant.plan)}
      />
    </main>
  );
}
