import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Check, Fuel, Gauge, Settings2 } from "lucide-react";
import { InquiryButton } from "@/components/catalog/InquiryButton";
import { VehicleCard } from "@/components/catalog/VehicleCard";
import { VehicleGallery } from "@/components/catalog/VehicleGallery";
import { getPublicVehicleDetail, getPublicVehicles, PUBLIC_ID_PATTERN } from "@/lib/public-vehicle";
import { getTenantOrigin } from "@/lib/site-url";
import { getTenantByDomain } from "@/lib/tenant";
import { formatKm, formatPrice, FUEL_LABELS, TRANSMISSION_LABELS } from "@/lib/vehicle-ui";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "@/lib/whatsapp";

type PageProps = { params: Promise<{ domain: string; vehicleId: string }> };

const loadVehicle = cache(async (domain: string, vehicleId: string) => {
  if (!PUBLIC_ID_PATTERN.test(vehicleId)) return null;

  const tenant = await getTenantByDomain(domain);
  if (!tenant || !tenant.hasCatalog) return null;

  const vehicle = await getPublicVehicleDetail(tenant.id, vehicleId);
  if (!vehicle) return null;

  return { tenant, vehicle };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { domain, vehicleId } = await params;
  const data = await loadVehicle(domain, vehicleId);
  if (!data) return { title: "Auto no disponible" };

  const { tenant, vehicle } = data;
  const name = [vehicle.brand, vehicle.model, vehicle.version].filter(Boolean).join(" ");
  const title = `${name} ${vehicle.year}`;
  const priceLabel = formatPrice(Number(vehicle.price), vehicle.currency);
  const specSummary = [
    priceLabel,
    String(vehicle.year),
    formatKm(vehicle.mileage),
    vehicle.transmission ? TRANSMISSION_LABELS[vehicle.transmission] : null,
    vehicle.fuelType ? FUEL_LABELS[vehicle.fuelType] : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const description = `${specSummary}. ${tenant.name}${tenant.city ? ` (${tenant.city})` : ""}`;
  const url = `${getTenantOrigin(tenant)}/auto/${vehicle.id}`;
  const ogImage = vehicle.images.length > 0 ? `${url}/og` : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: tenant.name,
      locale: "es_AR",
      url,
      title: `${title} · ${priceLabel}`,
      description,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: title }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: `${title} · ${priceLabel}`,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function VehiclePage({ params }: PageProps) {
  const { domain, vehicleId } = await params;
  const data = await loadVehicle(domain, vehicleId);
  if (!data) notFound();

  const { tenant, vehicle } = data;
  const title = [vehicle.brand, vehicle.model, vehicle.version].filter(Boolean).join(" ");
  const price = Number(vehicle.price);
  const priceLabel = formatPrice(price, vehicle.currency);
  const reserved = vehicle.status === "RESERVED";
  const allVehicles = await getPublicVehicles(tenant.id);
  const related = allVehicles
    .filter((item) => item.id !== vehicle.id && item.status === "AVAILABLE")
    .sort((a, b) => {
      const aSameBrand = a.brand === vehicle.brand ? 1 : 0;
      const bSameBrand = b.brand === vehicle.brand ? 1 : 0;
      if (aSameBrand !== bSameBrand) return bSameBrand - aSameBrand;
      if (a.isFeatured !== b.isFeatured) return Number(b.isFeatured) - Number(a.isFeatured);
      return b.year - a.year;
    })
    .slice(0, 3);

  const whatsappNumber = normalizeWhatsappNumber(tenant.whatsappNumber);
  const vehicleUrl = `${getTenantOrigin(tenant)}/auto/${vehicle.id}`;
  const whatsappUrl = whatsappNumber
    ? buildWhatsappUrl(
        whatsappNumber,
        `Hola ${tenant.name}! Vi el ${title} ${vehicle.year} (${priceLabel}) en su catálogo y quiero consultar. ${vehicleUrl}`,
      )
    : null;

  const keyHighlights = [
    { icon: Calendar, label: "Año", value: String(vehicle.year) },
    { icon: Gauge, label: "Kilometraje", value: formatKm(vehicle.mileage) },
    ...(vehicle.transmission ? [{ icon: Settings2, label: "Caja", value: TRANSMISSION_LABELS[vehicle.transmission] }] : []),
    ...(vehicle.fuelType ? [{ icon: Fuel, label: "Combustible", value: FUEL_LABELS[vehicle.fuelType] }] : []),
  ];

  const specs: { label: string; value: string }[] = [
    { label: "Marca", value: vehicle.brand },
    { label: "Modelo", value: vehicle.model },
    ...(vehicle.version ? [{ label: "Versión", value: vehicle.version }] : []),
    { label: "Año", value: String(vehicle.year) },
    { label: "Kilometraje", value: formatKm(vehicle.mileage) },
    ...(vehicle.transmission ? [{ label: "Transmisión", value: TRANSMISSION_LABELS[vehicle.transmission] }] : []),
    ...(vehicle.fuelType ? [{ label: "Combustible", value: FUEL_LABELS[vehicle.fuelType] }] : []),
    ...(vehicle.color ? [{ label: "Color", value: vehicle.color }] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${title} ${vehicle.year}`,
    brand: { "@type": "Brand", name: vehicle.brand },
    model: vehicle.model,
    vehicleModelDate: String(vehicle.year),
    mileageFromOdometer: { "@type": "QuantitativeValue", value: vehicle.mileage, unitCode: "KMT" },
    ...(vehicle.transmission ? { vehicleTransmission: TRANSMISSION_LABELS[vehicle.transmission] } : {}),
    ...(vehicle.fuelType ? { fuelType: FUEL_LABELS[vehicle.fuelType] } : {}),
    image: vehicle.images.slice(0, 5).map((image) => image.url),
    url: `${getTenantOrigin(tenant)}/auto/${vehicle.id}`,
    offers: {
      "@type": "Offer",
      price,
      priceCurrency: vehicle.currency,
      availability: reserved ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
      seller: { "@type": "AutoDealer", name: tenant.name },
    },
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u003c") }}
      />

      <nav aria-label="Navegación" className="mb-5">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-4 text-sm font-semibold text-[#0B0B0D] hover:border-black/30"
        >
          <ArrowLeft className="h-4 w-4" /> Volver al catálogo
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-start lg:gap-10">
        {/* Columna izquierda: Galería + Ficha técnica + Equipamiento + Descripción */}
        <div className="min-w-0 space-y-6">
          <VehicleGallery
            images={vehicle.images.map((image) => ({ id: image.id, url: image.url }))}
            alt={`${title} ${vehicle.year}`}
            reserved={reserved}
          />

          {vehicle.videoUrl ? (
            <section className="overflow-hidden rounded-3xl border border-black/5 bg-white p-3 shadow-sm">
              <video
                src={vehicle.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="max-h-[420px] w-full rounded-2xl bg-[#050505]"
              />
            </section>
          ) : null}

          <section aria-labelledby="specs-title" className="space-y-4 rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
            <h2 id="specs-title" className="font-display text-xl text-[#0B0B0D]">
              Ficha técnica
            </h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {specs.map((spec) => (
                <div key={spec.label} className="space-y-0.5 border-b border-[#E4E4E7] pb-3">
                  <dt className="text-xs font-medium text-[#52525B]">{spec.label}</dt>
                  <dd className="text-sm font-semibold text-[#0B0B0D]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {vehicle.features.length > 0 ? (
            <section aria-labelledby="features-title" className="space-y-4 rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
              <h2 id="features-title" className="font-display text-xl text-[#0B0B0D]">
                Equipamiento destacado
              </h2>
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {vehicle.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2.5 rounded-xl bg-[#F2F2F2] px-3.5 py-2.5 text-sm font-medium text-[#1C1C21]"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#050505]/10 text-[#050505]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {vehicle.description ? (
            <section aria-labelledby="description-title" className="space-y-3 rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
              <h2 id="description-title" className="font-display text-xl text-[#0B0B0D]">
                Comentarios de la agencia
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#52525B]">
                {vehicle.description}
              </p>
            </section>
          ) : null}
        </div>

        {/* Columna derecha sticky: Resumen, Grilla 2x2 y CTA WhatsApp */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="space-y-5 rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
            <div className="space-y-2">
              {reserved ? (
                <span className="inline-block rounded-full bg-amber-400 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B0B0D]">
                  Reservado
                </span>
              ) : null}
              <h1 className="font-display text-2xl leading-tight text-[#0B0B0D] sm:text-3xl">
                {title}
              </h1>
              <p className="text-3xl font-bold tracking-tight tabular-nums" style={{ color: "var(--brand-primary, #050505)" }}>
                {priceLabel}
              </p>
            </div>

            {/* 4 datos clave en grilla 2x2 */}
            <div className="grid grid-cols-2 gap-2.5">
              {keyHighlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-2xl border border-[#E4E4E7] bg-[#F2F2F2]/70 p-3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#050505]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#52525B]">{item.label}</p>
                      <p className="truncate text-sm font-bold text-[#0B0B0D] tabular-nums">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <InquiryButton whatsappUrl={whatsappUrl} priceLabel={priceLabel} />
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-14 border-t border-[#E4E4E7] pt-10">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--brand-primary, #2F3437)" }}>Más opciones del catálogo</p>
              <h2 className="mt-1 font-display text-2xl text-[#0B0B0D]">También te puede interesar</h2>
            </div>
            <Link href="/#catalogo" className="text-xs font-semibold text-[#2F3437] hover:text-[#050505]">
              Ver todo el stock →
            </Link>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <VehicleCard key={item.id} vehicle={item} />
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
