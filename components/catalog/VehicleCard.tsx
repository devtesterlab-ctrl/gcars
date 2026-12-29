import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PublicVehicle } from "@/lib/catalog-types";
import type { CardStyle } from "@/lib/validators/settings";
import { formatKm, formatPrice, TRANSMISSION_LABELS } from "@/lib/vehicle-ui";

export function VehicleCard({
  vehicle,
  priority = false,
  cardStyle = "classic",
}: {
  vehicle: PublicVehicle;
  priority?: boolean;
  cardStyle?: CardStyle;
}) {
  const reserved = vehicle.status === "RESERVED";
  const alt = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`;

  if (cardStyle === "minimal") {
    return (
      <li>
        <Link
          href={`/auto/${vehicle.id}`}
          className="group relative block aspect-[4/4.4] overflow-hidden rounded-3xl bg-[#151515] shadow-sm"
        >
          {vehicle.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={vehicle.coverUrl}
              alt={alt}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                reserved ? "opacity-70 grayscale-[25%]" : ""
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs font-medium text-[#A6A6A6]">
              Sin foto disponible
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/30 to-transparent"
          />

          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            {reserved ? (
              <span className="rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#050505]">
                Reservado
              </span>
            ) : vehicle.isFeatured ? (
              <span
                className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: "var(--brand-primary, #151515)", color: "var(--brand-primary-foreground, #ffffff)" }}
              >
                Destacado
              </span>
            ) : (
              <span />
            )}
            {vehicle.isNew && !reserved ? (
              <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                Nuevo ingreso
              </span>
            ) : vehicle.promoBadge && !reserved ? (
              <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#050505]">
                {vehicle.promoBadge}
              </span>
            ) : null}
          </div>

          <div className="absolute inset-x-0 bottom-0 space-y-1 p-5 text-white">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#D9E2E8]">{vehicle.brand}</p>
            <h3 className="truncate font-display text-2xl leading-tight text-white">{vehicle.model}</h3>
            <p className="text-xs text-[#D9E2E8]/85 tabular-nums">
              {vehicle.year} · {formatKm(vehicle.mileage)} · {TRANSMISSION_LABELS[vehicle.transmission]}
            </p>
            <div className="flex items-center justify-between pt-2">
              <p className="text-xl font-bold tracking-tight text-white tabular-nums">
                {formatPrice(vehicle.price, vehicle.currency)}
              </p>
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full"
                style={{ backgroundColor: "var(--brand-primary, #ffffff)", color: "var(--brand-primary-foreground, #050505)" }}
              >
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </Link>
      </li>
    );
  }

  if (cardStyle === "glass") {
    return (
      <li>
        <Link
          href={`/auto/${vehicle.id}`}
          className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-white/25 bg-[#151515]/85 text-white shadow-[0_12px_36px_rgba(5,5,5,0.22)] backdrop-blur-xl"
        >
          <div className="relative aspect-[80/69] overflow-hidden bg-[#2F3437]">
            {vehicle.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.coverUrl}
                alt={alt}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                decoding="async"
                className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                  reserved ? "opacity-70 grayscale-[25%]" : ""
                }`}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs font-medium text-[#D9E2E8]">
                Sin foto disponible
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#151515]/95 to-transparent"
            />
            <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
              {reserved ? (
                <span className="rounded-full bg-amber-400/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#050505] backdrop-blur-md">
                  Reservado
                </span>
              ) : vehicle.isFeatured ? (
                <span
                  className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md"
                  style={{ backgroundColor: "var(--brand-primary, #2F3437)", color: "var(--brand-primary-foreground, #ffffff)" }}
                >
                  Destacado
                </span>
              ) : (
                <span />
              )}
              {vehicle.isNew && !reserved ? (
                <span className="rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                  Nuevo ingreso
                </span>
              ) : vehicle.promoBadge && !reserved ? (
                <span className="rounded-full border border-white/25 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#050505] backdrop-blur-md">
                  {vehicle.promoBadge}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 bg-white/[0.06] p-4 backdrop-blur-xl sm:p-5">
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#D9E2E8]/80">{vehicle.brand}</p>
                  <h3 className="truncate font-display text-xl leading-snug text-white">{vehicle.model}</h3>
                </div>
                <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-white tabular-nums backdrop-blur-md">
                  {formatPrice(vehicle.price, vehicle.currency)}
                </span>
              </div>
              {vehicle.version ? (
                <p className="truncate text-xs text-[#D9E2E8]/80">{vehicle.version}</p>
              ) : null}
              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-medium text-[#D9E2E8] tabular-nums">
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 backdrop-blur-sm">
                  {vehicle.year}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 backdrop-blur-sm">
                  {formatKm(vehicle.mileage)}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 backdrop-blur-sm">
                  {TRANSMISSION_LABELS[vehicle.transmission]}
                </span>
              </div>
            </div>

            <span className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white text-xs font-semibold text-[#050505] transition-colors group-hover:bg-[#D9E2E8]">
              Ver vehículo <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={`/auto/${vehicle.id}`}
        className="flex h-full flex-col overflow-hidden rounded-3xl border border-black/5 bg-white shadow-sm hover:border-black/15"
      >
        <div className="p-2.5 pb-0">
          <div className="relative aspect-[80/69] overflow-hidden rounded-2xl bg-[#F3F5F7]">
            {vehicle.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.coverUrl}
                alt={alt}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                decoding="async"
                className={`h-full w-full object-cover ${reserved ? "opacity-75 grayscale-[20%]" : ""}`}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs font-medium text-[#2F3437]">
                Sin foto disponible
              </div>
            )}

            {reserved ? (
              <span className="absolute left-2.5 top-2.5 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#050505]">
                Reservado
              </span>
            ) : null}

            {vehicle.isFeatured && !reserved ? (
              <span
                className="absolute left-2.5 top-2.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: "var(--brand-primary, #151515)", color: "var(--brand-primary-foreground, #ffffff)" }}
              >
                Destacado
              </span>
            ) : null}

            {vehicle.isNew && !reserved ? (
              <span className="absolute right-2.5 top-2.5 rounded-full bg-[#151515]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Nuevo ingreso
              </span>
            ) : vehicle.promoBadge && !reserved ? (
              <span className="absolute right-2.5 top-2.5 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#050505] shadow-sm">
                {vehicle.promoBadge}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--brand-primary, #2F3437)" }}>
              {vehicle.brand}
            </p>
            <h3 className="truncate font-display text-xl leading-snug text-[#050505]">
              {vehicle.model}
            </h3>
            {vehicle.version ? (
              <p className="truncate text-xs font-medium text-[#2F3437]">{vehicle.version}</p>
            ) : null}
            <p className="pt-1 text-xs font-medium text-[#2F3437] tabular-nums">
              {vehicle.year} · {formatKm(vehicle.mileage)} · {TRANSMISSION_LABELS[vehicle.transmission]}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[#D9E2E8] pt-3">
            <p className="text-xl font-bold tracking-tight text-[#050505] tabular-nums">
              {formatPrice(vehicle.price, vehicle.currency)}
            </p>
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: "var(--brand-primary, #151515)", color: "var(--brand-primary-foreground, #ffffff)" }}
            >
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
