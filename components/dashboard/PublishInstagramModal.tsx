"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Instagram, Loader2, RotateCcw, Send, X } from "lucide-react";
import { buildVehicleInstagramCaption, INSTAGRAM_CAPTION_MAX_LENGTH } from "@/lib/instagram-caption";
import { formatPrice } from "@/lib/vehicle-ui";
import type { CurrencyValue, FuelValue, TransmissionValue } from "@/lib/validators/vehicle";

export interface PublishableVehicle {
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
  color?: string | null;
  features?: string[];
  coverUrl: string | null;
  imageCount: number;
  instagramPostId: string | null;
  instagramPublishedAt: string | null;
}

export interface InstagramConnectionStatus {
  connected: boolean;
  username: string | null;
  expired: boolean;
}

interface PublishInstagramModalProps {
  vehicle: PublishableVehicle;
  tenantName: string;
  tenantCity: string | null;
  catalogOrigin: string;
  integration: InstagramConnectionStatus;
  onPublished: (result: { postId: string; publishedAt: string }) => void;
  onClose: () => void;
}

export function PublishInstagramModal({
  vehicle,
  tenantName,
  tenantCity,
  catalogOrigin,
  integration,
  onPublished,
  onClose,
}: PublishInstagramModalProps) {
  const [withEmojis, setWithEmojis] = useState(true);

  const suggestedCaption = useMemo(
    () =>
      buildVehicleInstagramCaption({
        vehicle,
        tenant: { name: tenantName, city: tenantCity },
        catalogUrl: `${catalogOrigin}/auto/${vehicle.id}`,
        withEmojis,
      }),
    [vehicle, tenantName, tenantCity, catalogOrigin, withEmojis],
  );

  const [caption, setCaption] = useState(suggestedCaption);

  function toggleEmojis() {
    const next = !withEmojis;
    setWithEmojis(next);
    setCaption(
      buildVehicleInstagramCaption({
        vehicle,
        tenant: { name: tenantName, city: tenantCity },
        catalogUrl: `${catalogOrigin}/auto/${vehicle.id}`,
        withEmojis: next,
      }),
    );
  }
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publishedInfo, setPublishedInfo] = useState<{ postId: string; mediaCount: number } | null>(null);

  const mediaCount = Math.min(10, vehicle.imageCount);
  const canPublish = integration.connected && !integration.expired && mediaCount > 0 && !submitting;

  async function handlePublish() {
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch(`/api/vehicles/${encodeURIComponent(vehicle.id)}/publish-instagram`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        postId?: string;
        publishedAt?: string;
        mediaCount?: number;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.postId || !data.publishedAt) {
        setError(data.error ?? "No pudimos publicar el vehículo en Instagram.");
        return;
      }

      setPublishedInfo({ postId: data.postId, mediaCount: data.mediaCount ?? mediaCount });
      onPublished({ postId: data.postId, publishedAt: data.publishedAt });
    } catch {
      setError("Error de conexión al intentar publicar en Instagram.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ig-publish-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4 bg-white border border-neutral-400"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 id="ig-publish-title" className="flex items-center gap-2">
              <Instagram className="h-5 w-5 shrink-0" />
              Publicar en Instagram
            </h2>
            <p className="truncate">
              {vehicle.brand} {vehicle.model} {vehicle.year} · {formatPrice(vehicle.price, vehicle.currency)}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-3">
            {vehicle.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.coverUrl}
                alt={`${vehicle.brand} ${vehicle.model}`}
                className="h-16 w-20 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                Sin foto
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <p>
                {mediaCount === 0
                  ? "Necesitás al menos 1 foto para publicar"
                  : mediaCount === 1
                    ? "Se publicará como foto única"
                    : `Se publicará como carrusel de ${mediaCount} fotos`}
              </p>
              {integration.connected ? (
                <p>
                  Cuenta: {integration.username ? `@${integration.username.replace(/^@/, "")}` : "Instagram Business"}
                </p>
              ) : null}
              {vehicle.instagramPublishedAt ? (
                <p>
                  Ya fue publicado anteriormente (podés volver a publicarlo si querés).
                </p>
              ) : null}
            </div>
          </div>

          {!integration.connected || integration.expired ? (
            <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p>
                {integration.expired
                  ? "Tu conexión con Instagram venció."
                  : "Todavía no conectaste una cuenta de Instagram Business."}
              </p>
              <Link
                href="/dashboard/settings#integraciones"
                className="inline-flex h-10 items-center rounded-xl px-4 bg-white border border-neutral-400"
              >
                Ir a Ajustes &gt; Integraciones
              </Link>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="ig-caption-input" className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
                Copy de la publicación
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={withEmojis}
                  onClick={toggleEmojis}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    withEmojis
                      ? "border-[#050505] bg-[#050505] text-white"
                      : "border-[#D9E2E8] bg-white text-[#2F3437]"
                  }`}
                >
                  Emojis: {withEmojis ? "Sí" : "No"}
                </button>
                <button
                  type="button"
                  onClick={() => setCaption(suggestedCaption)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F3437] hover:text-[#050505]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Restaurar sugerido
                </button>
              </div>
            </div>
            <textarea
              id="ig-caption-input"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={INSTAGRAM_CAPTION_MAX_LENGTH}
              rows={9}
              disabled={submitting || Boolean(publishedInfo)}
              className="w-full rounded-2xl border border-neutral-300 bg-white p-3.5 outline-none focus:border-neutral-400 focus:ring-4 focus:ring-neutral-900/10 disabled:opacity-60"
            />
            <p className="text-right">
              {caption.length} / {INSTAGRAM_CAPTION_MAX_LENGTH}
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-[#2F3437]/30 bg-[#050505]/10 p-3"
            >
              {error}
            </p>
          ) : null}

          {publishedInfo ? (
            <div
              role="status"
              className="space-y-1 rounded-2xl border border-emerald-200 bg-emerald-50 p-4"
            >
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Publicado en Instagram ({publishedInfo.mediaCount}{" "}
                {publishedInfo.mediaCount === 1 ? "foto" : "fotos"})
              </p>
              <p className="opacity-80">ID de publicación: {publishedInfo.postId}</p>
            </div>
          ) : null}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="h-11 flex-1 rounded-full border border-[#D9E2E8] bg-white text-sm font-semibold text-[#050505] hover:border-black/30"
            >
              {publishedInfo ? "Cerrar" : "Cancelar"}
            </button>
            {!publishedInfo ? (
              <button
                type="button"
                disabled={!canPublish}
                onClick={() => void handlePublish()}
                className="flex h-11 flex-[2] items-center justify-center gap-2 rounded-full bg-[#050505] text-sm font-semibold text-white hover:bg-[#2F3437] disabled:opacity-50"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {submitting ? "Publicando en Instagram…" : "Confirmar y publicar"}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
