import { formatKm, formatPrice, FUEL_LABELS, TRANSMISSION_LABELS } from "@/lib/vehicle-ui";
import type { CurrencyValue, FuelValue, TransmissionValue } from "@/lib/validators/vehicle";

export const INSTAGRAM_CAPTION_MAX_LENGTH = 2200;

export interface CaptionVehicleInput {
  brand: string;
  model: string;
  version?: string | null;
  year: number;
  mileage: number;
  price: number;
  currency: CurrencyValue;
  transmission: TransmissionValue | null;
  fuelType: FuelValue | null;
  color?: string | null;
  features?: string[];
}

export interface CaptionTenantInput {
  name: string;
  city?: string | null;
}

function toHashtag(raw: string): string | null {
  const clean = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "");
  return clean.length >= 2 ? `#${clean}` : null;
}

/**
 * Arma un copy atractivo y estructurado para el feed de Instagram con datos del vehículo
 * y el link directo al catálogo público de la agencia.
 */
export function buildVehicleInstagramCaption(params: {
  vehicle: CaptionVehicleInput;
  tenant: CaptionTenantInput;
  catalogUrl: string;
  withEmojis?: boolean;
}): string {
  const { vehicle, tenant, catalogUrl, withEmojis = true } = params;
  const title = [vehicle.brand, vehicle.model, vehicle.version].filter(Boolean).join(" ");
  const priceLabel = formatPrice(Number(vehicle.price), vehicle.currency);
  const kmLabel = formatKm(vehicle.mileage);
  const transLabel = vehicle.transmission ? TRANSMISSION_LABELS[vehicle.transmission] : null;
  const fuelLabel = vehicle.fuelType ? FUEL_LABELS[vehicle.fuelType] : null;
  const specLine = [kmLabel, transLabel ? `Caja ${transLabel}` : null, fuelLabel].filter(Boolean).join(" · ");

  const lines: string[] = [
    withEmojis ? `🚗 ${title} (${vehicle.year})` : `${title} (${vehicle.year})`,
    "",
    withEmojis ? `💰 ${priceLabel}` : `Precio: ${priceLabel}`,
    withEmojis ? `📍 ${specLine}` : specLine,
  ];

  if (vehicle.color) {
    lines.push(withEmojis ? `🎨 Color: ${vehicle.color}` : `Color: ${vehicle.color}`);
  }

  const highlights = (vehicle.features ?? []).slice(0, 4).filter(Boolean);
  if (highlights.length > 0) {
    lines.push(withEmojis ? `✅ ${highlights.join(" · ")}` : `Equipamiento: ${highlights.join(" · ")}`);
  }

  lines.push(
    "",
    withEmojis
      ? "📲 Mirá todas las fotos y consultá directo por WhatsApp:"
      : "Mirá todas las fotos y consultá directo por WhatsApp:",
    catalogUrl,
    "",
    withEmojis
      ? `🏢 ${tenant.name}${tenant.city ? ` (${tenant.city})` : ""}`
      : `${tenant.name}${tenant.city ? ` (${tenant.city})` : ""}`,
  );

  const tags = Array.from(
    new Set(
      [
        toHashtag(tenant.name),
        tenant.city ? toHashtag(tenant.city) : null,
        "#AutosUsados",
      ].filter((tag): tag is string => Boolean(tag)),
    ),
  );

  if (tags.length > 0) {
    lines.push("", tags.join(" "));
  }

  const caption = lines.join("\n").trim();
  return caption.length <= INSTAGRAM_CAPTION_MAX_LENGTH
    ? caption
    : `${caption.slice(0, INSTAGRAM_CAPTION_MAX_LENGTH - 1)}…`;
}
