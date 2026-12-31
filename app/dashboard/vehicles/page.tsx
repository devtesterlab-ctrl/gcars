import { PlanBanner } from "@/components/dashboard/PlanBanner";
import { QuoteRequestsSection, type QuoteRequestItem } from "@/components/dashboard/QuoteRequestsSection";
import { VehicleInventory, type InventoryVehicle } from "@/components/dashboard/VehicleInventory";
import { canExportQuotes } from "@/lib/plan-config";
import { getPlanUsage } from "@/lib/plan-limits";
import { requireTenant } from "@/lib/session";
import { getTenantOrigin } from "@/lib/site-url";

const quoteDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Argentina/Buenos_Aires",
});

export default async function VehiclesPage() {
  const { db, tenant } = await requireTenant();

  const [rows, usage, integration, quoteRows] = await Promise.all([
    db.vehicle.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 300,
      select: {
        id: true,
        brand: true,
        model: true,
        version: true,
        year: true,
        mileage: true,
        price: true,
        currency: true,
        transmission: true,
        fuelType: true,
        color: true,
        features: true,
        status: true,
        isFeatured: true,
        instagramPostId: true,
        instagramPublishedAt: true,
        _count: { select: { images: true } },
        images: { orderBy: [{ isCover: "desc" }, { order: "asc" }], take: 1, select: { url: true } },
      },
    }),
    getPlanUsage(db, tenant.id, tenant.plan),
    db.socialIntegration.findFirst({
      select: {
        instagramAccountId: true,
        instagramUsername: true,
        tokenExpiresAt: true,
      },
    }),
    db.quoteRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        solicitudId: true,
        nombre: true,
        telefono: true,
        email: true,
        marca: true,
        modelo: true,
        anio: true,
        km: true,
        detalles: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const vehicles: InventoryVehicle[] = rows.map((row) => ({
    id: row.id,
    brand: row.brand,
    model: row.model,
    version: row.version,
    year: row.year,
    mileage: row.mileage,
    price: Number(row.price),
    currency: row.currency,
    transmission: row.transmission,
    fuelType: row.fuelType,
    color: row.color,
    features: row.features,
    status: row.status,
    isFeatured: row.isFeatured,
    coverUrl: row.images[0]?.url ?? null,
    imageCount: row._count.images,
    instagramPostId: row.instagramPostId,
    instagramPublishedAt: row.instagramPublishedAt?.toISOString() ?? null,
  }));

  const instagramIntegration = {
    connected: Boolean(integration?.instagramAccountId),
    username: integration?.instagramUsername ?? null,
    expired: Boolean(integration?.tokenExpiresAt && integration.tokenExpiresAt.getTime() <= Date.now()),
  };

  const quotes: QuoteRequestItem[] = quoteRows.map((row) => ({
    id: row.id,
    solicitudId: row.solicitudId,
    nombre: row.nombre,
    telefono: row.telefono,
    email: row.email,
    marca: row.marca,
    modelo: row.modelo,
    anio: row.anio,
    km: row.km,
    detalles: row.detalles,
    status: row.status,
    createdAtLabel: quoteDateFormatter.format(row.createdAt),
  }));
  const newQuotesCount = quotes.filter((q) => q.status === "NEW").length;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl text-[#050505]">Inventario</h1>
        <a
          href="#cotizaciones"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-black/30"
        >
          Consultas de cotización
          {newQuotesCount > 0 ? (
            <span className="rounded-full bg-[#050505] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
              {newQuotesCount}
            </span>
          ) : null}
        </a>
      </div>
      <PlanBanner usage={usage} agencyName={tenant.name} />
      <VehicleInventory
        vehicles={vehicles}
        allowFeatured={usage.plan !== "STARTER"}
        catalogOrigin={getTenantOrigin(tenant)}
        instagramIntegration={instagramIntegration}
        branding={{
          name: tenant.name,
          primaryColor: tenant.primaryColor,
          hasLogo: Boolean(tenant.logoUrl),
          whatsappNumber: tenant.whatsappNumber,
          instagramHandle: tenant.instagramHandle,
          city: tenant.city,
        }}
      />
      <QuoteRequestsSection quotes={quotes} canExport={canExportQuotes(tenant.plan)} />
    </main>
  );
}
