import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { canUploadVehicleVideo } from "@/lib/plan-config";
import { createPresignedVideoUpload } from "@/lib/r2";
import { getAuthenticatedTenant, UnauthorizedError } from "@/lib/session";
import { videoPresignSchema } from "@/lib/validators/upload";

export async function POST(request: Request) {
  let ctx: Awaited<ReturnType<typeof getAuthenticatedTenant>>;
  try {
    ctx = await getAuthenticatedTenant();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }
    throw error;
  }

  if (!canUploadVehicleVideo(ctx.tenant.plan)) {
    return NextResponse.json({ error: "La subida de video es exclusiva del plan Pro" }, { status: 403 });
  }

  const parsed = videoPresignSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Video inválido o demasiado pesado (máx. 15 MB)" }, { status: 400 });
  }

  const { vehicleId, contentType, size } = parsed.data;
  const existing = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
    select: { tenantId: true },
  });
  if (existing && existing.tenantId !== ctx.tenantId) {
    return NextResponse.json({ error: "Vehículo inválido" }, { status: 403 });
  }

  const presigned = await createPresignedVideoUpload({
    tenantId: ctx.tenantId,
    vehicleId,
    contentType,
    size,
  });
  return NextResponse.json(presigned, { headers: { "Cache-Control": "no-store" } });
}
