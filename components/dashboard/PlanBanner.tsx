import { MessageCircle } from "lucide-react";
import { PLAN_LIMITS, type PlanUsage } from "@/lib/plan-config";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "@/lib/whatsapp";

export function PlanBanner({ usage, agencyName }: { usage: PlanUsage; agencyName: string }) {
  const percent = Math.min(100, Math.round((usage.activeVehicles / usage.maxActiveVehicles) * 100));
  const nextLabel = usage.nextPlan ? PLAN_LIMITS[usage.nextPlan].label : null;

  const supportNumber = normalizeWhatsappNumber(process.env.NEXT_PUBLIC_UPGRADE_WHATSAPP);
  const paymentUrl = process.env.NEXT_PUBLIC_UPGRADE_PAYMENT_URL;
  const paymentHref = paymentUrl && paymentUrl.startsWith("https://") ? paymentUrl : null;

  const upgradeText =
    usage.plan === "STARTER"
      ? `Hola! Quiero solicitar el upgrade de "${agencyName}" (Plan ${usage.label}) a Plan Plus o Pro.`
      : nextLabel
        ? `Hola! Quiero pasar la agencia "${agencyName}" del plan ${usage.label} al plan ${nextLabel}.`
        : `Hola! Necesito ampliar los límites del plan ${usage.label} de la agencia "${agencyName}".`;
  const whatsappHref = supportNumber ? buildWhatsappUrl(supportNumber, upgradeText) : null;

  const blocked = usage.atVehicleLimit;
  const warning = !blocked && usage.nearVehicleLimit;
  const remaining = usage.maxActiveVehicles - usage.activeVehicles;

  const tone = blocked
    ? "border-red-300 bg-red-50"
    : warning
      ? "border-amber-300 bg-amber-50"
      : "border-[#D9E2E8] bg-white";
  const barColor = blocked
    ? "bg-red-600"
    : warning
      ? "bg-amber-500"
      : "bg-[#050505]";

  return (
    <section aria-label="Uso del plan" className={`space-y-3 rounded-3xl border p-5 shadow-sm ${tone}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[#050505]">
        <span>Plan {usage.label}</span>
        <span className="tabular-nums text-[#2F3437]">
          {usage.activeVehicles} / {usage.maxActiveVehicles} unidades activas
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={usage.maxActiveVehicles}
        aria-valuenow={usage.activeVehicles}
        aria-label="Autos activos"
        className="h-2.5 overflow-hidden rounded-full bg-[#D9E2E8]"
      >
        <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${percent}%` }} />
      </div>

      {blocked ? (
        <p className="text-xs font-medium text-red-800">
          Alcanzaste el límite de autos activos de tu plan. Pasá una unidad a Vendido/Preparación o ampliá tu plan para seguir publicando.
        </p>
      ) : warning ? (
        <p className="text-xs font-medium text-amber-900">
          Te {remaining === 1 ? "queda 1 cupo" : `quedan ${remaining} cupos`} disponible{remaining === 1 ? "" : "s"} en tu plan.
        </p>
      ) : null}

      {usage.nextPlan || blocked ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9E2E8] bg-[#F3F5F7] px-4 py-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#050505]">
              {usage.plan === "STARTER" ? "Solicitá tu nuevo plan Plus o Pro" : "Solicitá tu nuevo plan Pro"}
            </p>
            <p className="text-xs text-[#2F3437]">
              {usage.plan === "STARTER"
                ? "Sumá más autos, logo, imágenes de portada o personalización total."
                : "Desbloqueá hasta 45 autos, dominio propio, colores libres, textos de hero y 3 diseños de cards."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-xs font-semibold text-white hover:bg-[#1EBE5D]"
              >
                <MessageCircle className="h-4 w-4" />
                {usage.plan === "STARTER" ? "Solicitar Plus / Pro" : `Solicitar ${nextLabel ?? "Pro"}`}
              </a>
            ) : null}
            {paymentHref ? (
              <a
                href={paymentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-[#2F3437]"
              >
                Ver planes
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
