import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PublicVehicle } from "@/lib/catalog-types";
import { formatKm, formatPrice, TRANSMISSION_LABELS } from "@/lib/vehicle-ui";

export function VehicleCard({ vehicle, priority = false }: { vehicle: PublicVehicle; priority?: boolean }) {
  const reserved = vehicle.status === "RESERVED";

  return (
    <li>
      <Link
        href={`/auto/${vehicle.id}`}
        className="flex h-full flex-col overflow-hidden rounded-3xl border border-black/5 bg-white shadow-sm hover:border-black/15"
      >
        <div className="p-2.5 pb-0">
          <div className="relative aspect-[80/69] overflow-hidden rounded-2xl bg-[#F2F2F2]">
            {vehicle.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.coverUrl}
                alt={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                decoding="async"
                className={`h-full w-full object-cover ${reserved ? "opacity-75 grayscale-[20%]" : ""}`}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs font-medium text-[#52525B]">
                Sin foto disponible
              </div>
            )}

            {reserved ? (
              <span className="absolute left-2.5 top-2.5 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0B0B0D]">
                Reservado
              </span>
            ) : null}

            {vehicle.isFeatured && !reserved ? (
              <span className="absolute left-2.5 top-2.5 rounded-full bg-[#B80F0A] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Destacado
              </span>
            ) : null}

            {vehicle.isNew && !reserved ? (
              <span className="absolute right-2.5 top-2.5 rounded-full bg-[#1C1C21]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Nuevo ingreso
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B80F0A]">
              {vehicle.brand}
            </p>
            <h3 className="truncate font-display text-xl leading-snug text-[#0B0B0D]">
              {vehicle.model}
            </h3>
            {vehicle.version ? (
              <p className="truncate text-xs font-medium text-[#52525B]">{vehicle.version}</p>
            ) : null}
            <p className="pt-1 text-xs font-medium text-[#52525B] tabular-nums">
              {vehicle.year} · {formatKm(vehicle.mileage)} · {TRANSMISSION_LABELS[vehicle.transmission]}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[#E4E4E7] pt-3">
            <p className="text-xl font-bold tracking-tight text-[#0B0B0D] tabular-nums">
              {formatPrice(vehicle.price, vehicle.currency)}
            </p>
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#B80F0A] text-white"
            >
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
