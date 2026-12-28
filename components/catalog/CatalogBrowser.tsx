"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { VehicleCard } from "@/components/catalog/VehicleCard";
import type { PublicVehicle } from "@/lib/catalog-types";
import type { CardStyle } from "@/lib/validators/settings";
import type { CurrencyValue, TransmissionValue } from "@/lib/validators/vehicle";

type Sort = "featured" | "price-asc" | "price-desc" | "year-desc" | "km-asc";
type TransmissionFilter = "ALL" | TransmissionValue;
type CurrencyFilter = "ALL" | CurrencyValue;

const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Destacados" },
  { value: "price-asc", label: "Menor precio" },
  { value: "price-desc", label: "Mayor precio" },
  { value: "year-desc", label: "Más nuevos" },
  { value: "km-asc", label: "Menos kilómetros" },
];

const TRANSMISSION_CHIPS: { value: TransmissionFilter; label: string }[] = [
  { value: "ALL", label: "Todas" },
  { value: "MANUAL", label: "Manual" },
  { value: "AUTOMATIC", label: "Automática" },
];

const CURRENCY_CHIPS: { value: CurrencyFilter; label: string }[] = [
  { value: "ALL", label: "Todas" },
  { value: "USD", label: "USD" },
  { value: "ARS", label: "Pesos" },
];

const CURRENCY_RANK: Record<CurrencyValue, number> = { USD: 0, ARS: 1 };

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function compareByPrice(a: PublicVehicle, b: PublicVehicle): number {
  if (a.currency !== b.currency) return CURRENCY_RANK[a.currency] - CURRENCY_RANK[b.currency];
  return a.price - b.price;
}

const SELECT_CLASS =
  "h-11 w-full rounded-xl border border-[#D9E2E8] bg-white px-3.5 text-sm text-[#050505] outline-none focus:border-[#2F3437]";

function Chips<T extends string>(props: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={props.label} className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wider text-[#52525B]">
        {props.label}
      </span>
      <div className="flex flex-wrap gap-2">
        {props.options.map((option) => {
          const selected = option.value === props.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => props.onChange(option.value)}
              className={`h-9 rounded-full border px-4 text-xs font-semibold ${
                selected
                  ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                  : "border-[#E4E4E7] bg-white text-[#1C1C21] hover:border-black/30"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CatalogBrowser({
  vehicles,
  cardStyle = "classic",
}: {
  vehicles: PublicVehicle[];
  cardStyle?: CardStyle;
}) {
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [transmission, setTransmission] = useState<TransmissionFilter>("ALL");
  const [currency, setCurrency] = useState<CurrencyFilter>("ALL");
  const [sort, setSort] = useState<Sort>("featured");
  const [showFilters, setShowFilters] = useState(false);

  const { brands, brandCounts } = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const vehicle of vehicles) {
      counts[vehicle.brand] = (counts[vehicle.brand] ?? 0) + 1;
    }
    const sorted = Object.keys(counts).sort((a, b) => a.localeCompare(b, "es"));
    return { brands: sorted, brandCounts: counts };
  }, [vehicles]);
  const years = useMemo(
    () => Array.from(new Set(vehicles.map((vehicle) => vehicle.year))).sort((a, b) => b - a),
    [vehicles],
  );
  const hasBothCurrencies = useMemo(
    () => new Set(vehicles.map((vehicle) => vehicle.currency)).size > 1,
    [vehicles],
  );

  const activeFilters =
    (brand ? 1 : 0) +
    (yearFrom ? 1 : 0) +
    (yearTo ? 1 : 0) +
    (transmission !== "ALL" ? 1 : 0) +
    (currency !== "ALL" ? 1 : 0);

  const visible = useMemo(() => {
    const tokens = normalize(query).split(/\s+/).filter(Boolean);
    const from = yearFrom ? Number(yearFrom) : null;
    const to = yearTo ? Number(yearTo) : null;

    const filtered = vehicles.filter((vehicle) => {
      if (brand && vehicle.brand !== brand) return false;
      if (from !== null && vehicle.year < from) return false;
      if (to !== null && vehicle.year > to) return false;
      if (transmission !== "ALL" && vehicle.transmission !== transmission) return false;
      if (currency !== "ALL" && vehicle.currency !== currency) return false;
      if (tokens.length > 0) {
        const haystack = normalize(`${vehicle.brand} ${vehicle.model} ${vehicle.version ?? ""} ${vehicle.year}`);
        if (!tokens.every((token) => haystack.includes(token))) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort(compareByPrice);
        break;
      case "price-desc":
        sorted.sort((a, b) => compareByPrice(b, a) * (a.currency === b.currency ? 1 : -1));
        break;
      case "year-desc":
        sorted.sort((a, b) => b.year - a.year);
        break;
      case "km-asc":
        sorted.sort((a, b) => a.mileage - b.mileage);
        break;
      default:
        break;
    }
    return sorted;
  }, [vehicles, query, brand, yearFrom, yearTo, transmission, currency, sort]);

  function resetFilters() {
    setQuery("");
    setBrand("");
    setYearFrom("");
    setYearTo("");
    setTransmission("ALL");
    setCurrency("ALL");
    setSort("featured");
  }

  return (
    <section className="space-y-6" aria-label="Catálogo de vehículos">
      {/* Barra superior compacta: Buscador + Filtros + Orden */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Buscar</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar marca, modelo o año..."
              className="h-11 w-full rounded-full border border-[#D9E2E8] bg-white pl-11 pr-4 text-sm text-[#050505] outline-none focus:border-[#2F3437]"
            />
          </label>

          <div className="grid grid-cols-[auto_1fr] gap-2.5 sm:flex sm:items-center">
            <button
              type="button"
              aria-expanded={showFilters}
              onClick={() => setShowFilters((value) => !value)}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold ${
                showFilters || activeFilters > 0
                  ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                  : "border-[#E4E4E7] bg-white text-[#1C1C21] hover:border-black/30"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filtros</span>
              {activeFilters > 0 ? (
                <span className="ml-0.5 rounded-full px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: "var(--brand-primary, #050505)", color: "var(--brand-primary-foreground, #ffffff)" }}>
                  {activeFilters}
                </span>
              ) : null}
            </button>

            <label className="relative sm:w-48">
              <span className="sr-only">Ordenar por</span>
              <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52525B]" />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
                className="h-11 w-full appearance-none rounded-full border border-[#D9E2E8] bg-white pl-9 pr-8 text-sm font-medium text-[#050505] outline-none focus:border-[#2F3437]"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Pills rápidas de marca en desktop/mobile */}
        {brands.length > 1 ? (
          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              aria-pressed={brand === ""}
              onClick={() => setBrand("")}
              className={`h-9 shrink-0 rounded-full border px-4 text-xs font-semibold ${
                brand === ""
                  ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                  : "border-[#E4E4E7] bg-white text-[#1C1C21] hover:border-black/30"
              }`}
            >
              Todas ({vehicles.length})
            </button>
            {brands.map((item) => {
              const selected = brand === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setBrand(selected ? "" : item)}
                  className={`h-9 shrink-0 rounded-full border px-4 text-xs font-semibold ${
                    selected
                      ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                      : "border-[#E4E4E7] bg-white text-[#1C1C21] hover:border-black/30"
                  }`}
                >
                  {item} ({brandCounts[item] ?? 0})
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Panel desplegable de filtros avanzados */}
        {showFilters ? (
          <div className="space-y-5 rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                  Marca
                </span>
                <select value={brand} onChange={(event) => setBrand(event.target.value)} className={SELECT_CLASS}>
                  <option value="">Todas</option>
                  {brands.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="block">
                  Año desde
                </span>
                <select value={yearFrom} onChange={(event) => setYearFrom(event.target.value)} className={SELECT_CLASS}>
                  <option value="">Cualquiera</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="block">
                  Año hasta
                </span>
                <select value={yearTo} onChange={(event) => setYearTo(event.target.value)} className={SELECT_CLASS}>
                  <option value="">Cualquiera</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-6">
              <Chips label="Transmisión" value={transmission} options={TRANSMISSION_CHIPS} onChange={setTransmission} />
              {hasBothCurrencies ? (
                <Chips label="Moneda" value={currency} options={CURRENCY_CHIPS} onChange={setCurrency} />
              ) : null}
            </div>

            {activeFilters > 0 || query ? (
              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Restablecer filtros
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#52525B] tabular-nums" aria-live="polite">
          {visible.length} {visible.length === 1 ? "unidad disponible" : "unidades disponibles"}
        </p>
        {(activeFilters > 0 || query) && !showFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
            style={{ color: "var(--brand-primary, #050505)" }}
          >
            <X className="h-3.5 w-3.5" /> Limpiar filtros
          </button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E4E4E7] bg-white p-12 text-center shadow-sm">
          <p className="font-display text-xl text-[#0B0B0D]">
            {vehicles.length === 0 ? "Pronto vamos a cargar nuevas unidades." : "No encontramos autos con esos filtros."}
          </p>
          <p className="mt-1 text-sm text-[#52525B]">
            {vehicles.length > 0 ? "Probá ampliando los criterios de búsqueda." : "Volvé a visitarnos en unos días."}
          </p>
          {vehicles.length > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              style={{
                backgroundColor: "var(--brand-primary, #050505)",
                color: "var(--brand-primary-foreground, #ffffff)",
              }}
              className="mt-5 inline-flex h-11 items-center rounded-full px-6 text-sm font-semibold transition-opacity hover:opacity-90"
            >
              Ver todos los autos
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((vehicle, index) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} priority={index < 4} cardStyle={cardStyle} />
          ))}
        </ul>
      )}
    </section>
  );
}
