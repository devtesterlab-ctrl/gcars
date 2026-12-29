import { randomUUID } from "node:crypto";
import { PlanBanner } from "@/components/dashboard/PlanBanner";
import { VehicleForm } from "@/components/dashboard/VehicleForm";
import {
  canUploadVehicleVideo,
  canUsePromoBadge,
  getMaxFeaturedVehicles,
  getMaxImagesPerVehicle,
} from "@/lib/plan-config";
import { getPlanUsage } from "@/lib/plan-limits";
import { requireTenant } from "@/lib/session";

export default async function NewVehiclePage() {
  const { db, tenant } = await requireTenant();
  const usage = await getPlanUsage(db, tenant.id, tenant.plan);

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6">
      <h1>Nuevo auto</h1>
      <PlanBanner usage={usage} agencyName={tenant.name} />
      <VehicleForm
        mode="create"
        vehicleId={randomUUID()}
        defaultStatus={usage.atVehicleLimit ? "PREPARATION" : "AVAILABLE"}
        maxImages={getMaxImagesPerVehicle(tenant.plan)}
        allowVideo={canUploadVehicleVideo(tenant.plan)}
        allowPromoBadge={canUsePromoBadge(tenant.plan)}
        allowFeatured={getMaxFeaturedVehicles(tenant.plan) !== 0}
      />
    </main>
  );
}
