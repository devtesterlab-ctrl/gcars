"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Camera, Check, Instagram, Link2, Loader2, Lock, Pencil, Plus, Search, Share2, Star, Trash2 } from "lucide-react";
import { deleteVehicle, setVehicleFeatured, setVehicleStatus } from "@/app/dashboard/vehicles/actions";
import { InstagramStoryGenerator, type StoryBranding } from "@/components/dashboard/InstagramStoryGenerator";
import {
  PublishInstagramModal,
  type InstagramConnectionStatus,
} from "@/components/dashboard/PublishInstagramModal";
import {
  formatKm,
  formatPrice,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from "@/lib/vehicle-ui";
import {
  STATUS_VALUES,
  type CurrencyValue,
  type FuelValue,
  type StatusValue,
  type TransmissionValue,
} from "@/lib/validators/vehicle";

export interface InventoryVehicle {
  id: string;
  brand: string;
  model: string;
  version: string | null;
  year: number;
  mileage: number;
  price: number;
  currency: CurrencyValue;
  transmission: TransmissionValue | null;
  fuelType: FuelValue | null;
  color: string | null;
  features: string[];
  status: StatusValue;
  isFeatured: boolean;
  coverUrl: string | null;
  imageCount: number;
  instagramPostId: string | null;
  instagramPublishedAt: string | null;
}

type Filter = "ALL" | StatusValue;

const FILTER_ORDER: Filter[] = ["ALL", "AVAILABLE", "RESERVED", "SOLD", "PREPARATION"];

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function VehicleInventory({
  vehicles,
  allowFeatured,
  branding,
  catalogOrigin,
  instagramIntegration,
}: {
  vehicles: InventoryVehicle[];
  allowFeatured: boolean;
  branding: StoryBranding;
  catalogOrigin: string;
  instagramIntegration: InstagramConnectionStatus;
}) {
  const [items, setItems] = useState<InventoryVehicle[]>(vehicles);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [message, setMessage] = useState<string | null>(null);
  const [storyVehicle, setStoryVehicle] = useState<InventoryVehicle | null>(null);
  const [publishVehicle, setPublishVehicle] = useState<InventoryVehicle | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<InventoryVehicle | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => setItems(vehicles), [vehicles]);

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { ALL: items.length, AVAILABLE: 0, RESERVED: 0, SOLD: 0, PREPARATION: 0 };
    for (const item of items) result[item.status] += 1;
    return result;
  }, [items]);

  const visible = useMemo(() => {
    const tokens = normalize(query).split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      if (filter !== "ALL" && item.status !== filter) return false;
      if (tokens.length === 0) return true;
      const haystack = normalize(`${item.brand} ${item.model} ${item.version ?? ""} ${item.year}`);
      return tokens.every((token) => haystack.includes(token));
    });
  }, [items, query, filter]);

  async function copyVehicleLink(id: string) {
    const url = `${catalogOrigin}/auto/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setMessage(`Copiá este link: ${url}`);
    }
  }

  async function changeStatus(id: string, status: StatusValue) {
    const previous = items.find((item) => item.id === id)?.status;
    if (!previous || previous === status) return;

    setMessage(null);
    setItems((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));

    const result = await setVehicleStatus({ id, status });
    if (!result.ok) {
      setItems((current) => current.map((item) => (item.id === id ? { ...item, status: previous } : item)));
      setMessage(result.error);
    }
  }

  async function toggleFeatured(id: string, isFeatured: boolean) {
    const previous = items.find((item) => item.id === id)?.isFeatured;
    if (previous === undefined || previous === isFeatured) return;

    setMessage(null);
    setItems((current) => current.map((item) => (item.id === id ? { ...item, isFeatured } : item)));

    const result = await setVehicleFeatured({ id, isFeatured });
    if (!result.ok) {
      setItems((current) => current.map((item) => (item.id === id ? { ...item, isFeatured: previous } : item)));
      setMessage(result.error);
    }
  }

  async function confirmRemoveVehicle() {
    if (!confirmDelete) return;
    setDeleting(true);
    setMessage(null);
    const result = await deleteVehicle(confirmDelete.id);
    setDeleting(false);

    if (!result.ok) {
      setMessage(result.error);
      setConfirmDelete(null);
      return;
    }
    setItems((current) => current.filter((candidate) => candidate.id !== confirmDelete.id));
    setConfirmDelete(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <label className="relative flex-1">
          <span className="sr-only">Buscar</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Buscar marca, modelo o año..."
            className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 shadow-xs outline-none transition-all focus:border-slate-500 focus:ring-4 focus:ring-slate-900/10"
          />
        </label>
        <Link
          href="/dashboard/vehicles/new"
          className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 shadow-xs transition-colors bg-white border border-neutral-400"
        >
          <Plus className="h-5 w-5" />
          <span className="hidden sm:inline">Nuevo auto</span>
        </Link>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <ul className="flex gap-2">
          {FILTER_ORDER.map((value) => {
            const selected = filter === value;
            return (
              <li key={value}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(value)}
                  className={`h-9 whitespace-nowrap rounded-full border px-4 text-xs font-semibold ${
                    selected
                      ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                      : "border-[#D9E2E8] bg-white text-[#151515] hover:border-black/30"
                  }`}
                >
                  {value === "ALL" ? "Todos" : STATUS_LABELS[value]} · {counts[value]}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {message ? (
        <p role="alert" className="rounded-2xl border border-[#2F3437]/30 bg-[#050505]/10 p-3">
          {message}
        </p>
      ) : null}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
          <p>
            {items.length === 0 ? "Todavía no cargaste autos." : "No hay autos con ese filtro."}
          </p>
          {items.length === 0 ? (
            <Link
              href="/dashboard/vehicles/new"
              className="mt-4 inline-flex h-12 items-center rounded-xl px-6 transition-colors bg-white border border-neutral-400"
            >
              Cargar mi primer auto
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((item) => (
            <li
              key={item.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-shadow hover:shadow-md ${ item.status === "SOLD" ? "border-slate-200 opacity-85" : "border-slate-200" }`}
            >
              <div className="relative aspect-[4/3] bg-slate-200">
                {item.status === "AVAILABLE" || item.status === "RESERVED" ? (
                  <button
                    type="button"
                    onClick={() => void copyVehicleLink(item.id)}
                    aria-label="Copiar link público de este auto"
                    className="absolute bottom-2.5 right-2.5 z-10 flex h-8 items-center gap-1.5 rounded-full bg-white/95 px-3 shadow-sm backdrop-blur transition active:scale-[0.98]"
                  >
                    {copiedId === item.id ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                    {copiedId === item.id ? "Copiado" : "Copiar link"}
                  </button>
                ) : null}
                {item.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.coverUrl} alt={`${item.brand} ${item.model}`} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">Sin fotos</div>
                )}
                <span className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 shadow-xs ${STATUS_BADGE_CLASSES[item.status]}`}>
                  {STATUS_LABELS[item.status]}
                </span>
                <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
                  {item.imageCount > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 backdrop-blur-xs bg-white border border-neutral-400">
                      <Camera className="h-3 w-3" /> {item.imageCount}
                    </span>
                  ) : null}
                  {item.isFeatured ? (
                    <span className="rounded-full px-2.5 py-1 shadow-xs bg-white border border-neutral-400">
                      ★ DESTACADO
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-1">
                  <p>
                    {item.brand} {item.model}
                  </p>
                  {item.version ? <p className="truncate">{item.version}</p> : null}
                  <p>
                    {item.year} · {formatKm(item.mileage)}
                  </p>
                  <p className="pt-1">
                    {formatPrice(item.price, item.currency)}
                  </p>
                  {item.instagramPublishedAt ? (
                    <p className="inline-flex items-center gap-1 pt-0.5">
                      <Instagram className="h-3.5 w-3.5" /> Publicado en Instagram
                    </p>
                  ) : null}
                </div>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <span>
                    Estado
                  </span>
                  <select
                    value={item.status}
                    onChange={(event) => void changeStatus(item.id, event.target.value as StatusValue)}
                    aria-label={`Cambiar estado de ${item.brand} ${item.model}`}
                    className="h-8 rounded-lg border border-slate-300 bg-white px-2.5 outline-none focus:border-slate-500"
                  >
                    {STATUS_VALUES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  disabled={!allowFeatured}
                  onClick={() => void toggleFeatured(item.id, !item.isFeatured)}
                  title={
                    allowFeatured
                      ? item.isFeatured
                        ? "Quitar destacado"
                        : "Destacar en el catálogo"
                      : "Disponible desde Plan Plus"
                  }
                  className={`flex h-10 w-full items-center justify-between rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    !allowFeatured
                      ? "cursor-not-allowed border-dashed border-slate-200 bg-slate-50 text-slate-400"
                      : item.isFeatured
                        ? "border-[#050505] bg-[#050505] text-white hover:bg-[#2F3437]"
                        : "border-slate-200 bg-white text-[#050505] hover:border-[#2F3437]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Star className={`h-3.5 w-3.5 ${item.isFeatured ? "fill-current" : ""}`} />
                    {item.isFeatured ? "Destacado en catálogo" : "Destacar en catálogo"}
                  </span>
                  {!allowFeatured ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                      <Lock className="h-2.5 w-2.5" /> Plus / Pro
                    </span>
                  ) : (
                    <span>{item.isFeatured ? "Sí" : "No"}</span>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 border-t border-slate-200 bg-slate-50/70">
                <Link
                  href={`/dashboard/vehicles/${item.id}/edit`}
                  className="flex h-11 items-center justify-center gap-1.5 border-b border-r border-slate-200 transition-colors hover:bg-slate-100"
                >
                  <Pencil className="h-3.5 w-3.5" /> Editar
                </Link>
                <button
                  type="button"
                  onClick={() => setStoryVehicle(item)}
                  className="flex h-11 items-center justify-center gap-1.5 border-b border-slate-200 transition-colors hover:bg-slate-100"
                >
                  <Share2 className="h-3.5 w-3.5" /> Historia
                </button>
                <button
                  type="button"
                  onClick={() => setPublishVehicle(item)}
                  className="flex h-11 items-center justify-center gap-1.5 border-r border-slate-200 transition-colors hover:bg-slate-100"
                >
                  <Instagram className="h-3.5 w-3.5" /> Publicar en IG
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(item)}
                  className="flex h-11 items-center justify-center gap-1.5 transition-colors hover:bg-[#050505]/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {confirmDelete ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-vehicle-title"
          className="fixed inset-0 z-50 flex items-end justify-center p-0 backdrop-blur-xs sm:items-center sm:p-4 bg-white border border-neutral-400"
          onClick={(event) => {
            if (event.target === event.currentTarget && !deleting) setConfirmDelete(null);
          }}
        >
          <div className="w-full max-w-md space-y-4 rounded-t-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:rounded-3xl">
            <h2 id="delete-vehicle-title" >
              ¿Eliminar vehículo?
            </h2>
            <p>
              Vas a eliminar <strong>{confirmDelete.brand} {confirmDelete.model} {confirmDelete.year}</strong> junto con todas sus fotos. Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(null)}
                className="h-11 flex-1 rounded-xl border border-slate-300 bg-white hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmRemoveVehicle()}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl transition-colors disabled:opacity-50 bg-white border border-neutral-400"
              >
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {storyVehicle ? (
        <InstagramStoryGenerator
          vehicle={storyVehicle}
          branding={branding}
          onClose={() => setStoryVehicle(null)}
        />
      ) : null}
      {publishVehicle ? (
        <PublishInstagramModal
          vehicle={publishVehicle}
          tenantName={branding.name}
          tenantCity={branding.city}
          catalogOrigin={catalogOrigin}
          integration={instagramIntegration}
          onPublished={({ postId, publishedAt }) =>
            setItems((current) =>
              current.map((candidate) =>
                candidate.id === publishVehicle.id
                  ? { ...candidate, instagramPostId: postId, instagramPublishedAt: publishedAt }
                  : candidate,
              ),
            )
          }
          onClose={() => setPublishVehicle(null)}
        />
      ) : null}
    </div>
  );
}
