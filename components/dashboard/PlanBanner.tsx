import { PLAN_LIMITS, type PlanUsage } from "@/lib/plan-config";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "@/lib/whatsapp";

export function PlanBanner({ usage, agencyName }: { usage: PlanUsage; agencyName: string }) {
  const percent = Math.min(100, Math.round((usage.activeVehicles / usage.maxActiveVehicles) * 100));
  const nextLabel = usage.nextPlan ? PLAN_LIMITS[usage.nextPlan].label : null;

  const supportNumber = normalizeWhatsappNumber(process.env.NEXT_PUBLIC_UPGRADE_WHATSAPP);
  const paymentUrl = process.env.NEXT_PUBLIC_UPGRADE_PAYMENT_URL;
  const paymentHref = paymentUrl && paymentUrl.startsWith("https://") ? paymentUrl : null;

  const message = nextLabel
    ? `Hola! Quiero pasar la agencia "${agencyName}" del plan ${usage.label} al plan ${nextLabel}.`
    : `Hola! Necesito ampliar los límites del plan ${usage.label} de la agencia "${agencyName}".`;
  const whatsappHref = supportNumber ? buildWhatsappUrl(supportNumber, message) : null;

  const blocked = usage.atVehicleLimit;
  const warning = !blocked && usage.nearVehicleLimit;
  const remaining = usage.maxActiveVehicles - usage.activeVehicles;

  const tone = blocked
    ? "border-[#B80F0A]/30 bg-[#B80F0A]/10"
    : warning
      ? "border-amber-300 bg-amber-50"
      : "border-slate-200 bg-white";
  const barColor = blocked
    ? "bg-[#B80F0A]"
    : warning
      ? "bg-amber-500"
      : "bg-slate-900";

  return (
    <section aria-label="Uso del plan" className={`space-y-3 rounded-2xl border p-4 shadow-2xs ${tone}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>
          Plan {usage.label}
        </span>
        <span>
          {usage.activeVehicles} / {usage.maxActiveVehicles} unidades activas
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={usage.maxActiveVehicles}
        aria-valuenow={usage.activeVehicles}
        aria-label="Autos activos"
        className="h-2.5 overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${percent}%` }} />
      </div>

      {blocked ? (
        <div className="space-y-3 pt-1">
          <p>
            Alcanzaste el límite de autos activos de tu plan. Pasá una unidad a Vendido/Preparación o ampliá tu plan para seguir publicando.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center rounded-xl px-4 transition-colors bg-white border border-neutral-400"
              >
                {nextLabel ? `Ampliar a ${nextLabel} por WhatsApp` : "Contactar soporte por WhatsApp"}
              </a>
            ) : null}
            {paymentHref ? (
              <a
                href={paymentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center rounded-xl px-4 transition-colors bg-white border border-neutral-400"
              >
                Ver planes
              </a>
            ) : null}
            {!whatsappHref && !paymentHref ? (
              <p>
                Contactá al soporte de GZCars para ampliar tu plan.
              </p>
            ) : null}
          </div>
        </div>
      ) : warning ? (
        <p>
          Te {remaining === 1 ? "queda 1 cupo" : `quedan ${remaining} cupos`} disponible{remaining === 1 ? "" : "s"} en tu plan.
        </p>
      ) : null}
    </section>
  );
}
