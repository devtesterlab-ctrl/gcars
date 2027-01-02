"use client";

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2, Lock, Plus, Video, X } from "lucide-react";
import { saveVehicle } from "@/app/dashboard/vehicles/actions";
import { ImageUploader, type ImageItem } from "@/components/dashboard/ImageUploader";
import { Segmented } from "@/components/ui/segmented";
import { putWithProgress } from "@/lib/upload-client";
import {
  MAX_VIDEO_BYTES,
  MAX_VIDEO_SECONDS,
  type PresignedResponse,
} from "@/lib/validators/upload";
import {
  COMMON_BRANDS,
  CURRENCY_OPTIONS,
  FEATURE_SUGGESTIONS,
  FUEL_OPTIONS,
  STATUS_OPTIONS,
  TRANSMISSION_OPTIONS,
} from "@/lib/vehicle-ui";
import {
  firstErrors,
  PROMO_BADGE_VALUES,
  vehicleFormSchema,
  type CurrencyValue,
  type FuelValue,
  type StatusValue,
  type TransmissionValue,
} from "@/lib/validators/vehicle";

export interface VehicleFormInitial {
  brand: string;
  model: string;
  version: string;
  year: number;
  mileage: number;
  price: number;
  currency: CurrencyValue;
  transmission: TransmissionValue | null;
  fuelType: FuelValue | null;
  color: string;
  description: string;
  features: string[];
  status: StatusValue;
  isFeatured: boolean;
  promoBadge?: string | null;
  videoUrl?: string | null;
  images: ImageItem[];
}

interface VehicleFormProps {
  vehicleId: string;
  mode: "create" | "edit";
  initial?: VehicleFormInitial;
  defaultStatus?: StatusValue;
  maxImages?: number;
  allowVideo?: boolean;
  allowPromoBadge?: boolean;
  allowFeatured?: boolean;
}

interface FormValues {
  brand: string;
  model: string;
  version: string;
  year: string;
  mileage: string;
  price: string;
  currency: CurrencyValue;
  transmission: TransmissionValue | null;
  fuelType: FuelValue | null;
  color: string;
  description: string;
  features: string[];
  status: StatusValue;
  isFeatured: boolean;
}

type SectionKey = "basic" | "price" | "specs" | "photos" | "detail";

const SECTION_OF_FIELD: Record<string, SectionKey> = {
  brand: "basic",
  model: "basic",
  version: "basic",
  year: "basic",
  mileage: "basic",
  price: "price",
  currency: "price",
  status: "price",
  isFeatured: "price",
  transmission: "specs",
  fuelType: "specs",
  color: "specs",
  images: "photos",
  description: "detail",
  features: "detail",
};

const INPUT_CLASS =
  "h-12 w-full border border-neutral-300 bg-white px-4 outline-none focus:ring-4 focus:ring-neutral-900/10 focus:border-neutral-400 rounded-xl";

const digitsOnly = (value: string) => value.replace(/\D/g, "");
const formatThousands = (value: string) => {
  const digits = digitsOnly(value);
  return digits ? Number(digits).toLocaleString("es-AR") : "";
};
const toNumber = (value: string) => Number(digitsOnly(value) || "0");

function toFormValues(initial?: VehicleFormInitial, defaultStatus: StatusValue = "AVAILABLE"): FormValues {
  return {
    brand: initial?.brand ?? "",
    model: initial?.model ?? "",
    version: initial?.version ?? "",
    year: initial?.year ? String(initial.year) : "",
    mileage: initial ? formatThousands(String(initial.mileage)) : "",
    price: initial ? formatThousands(String(initial.price)) : "",
    currency: initial?.currency ?? "ARS",
    transmission: initial?.transmission ?? null,
    fuelType: initial?.fuelType ?? null,
    color: initial?.color ?? "",
    description: initial?.description ?? "",
    features: initial?.features ?? [],
    status: initial?.status ?? defaultStatus,
    isFeatured: initial?.isFeatured ?? false,
  };
}

function Section(props: {
  title: string;
  open: boolean;
  hasError: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section className="border border-neutral-200 rounded-xl">
      <button
        type="button"
        onClick={props.onToggle}
        aria-expanded={props.open}
        className="flex h-12 w-full items-center justify-between px-4 text-left"
      >
        <span>
          {props.title}
          {props.hasError ? <span className="ml-2">●</span> : null}
        </span>
        <ChevronDown className={`h-5 w-5 transition-transform ${props.open ? "rotate-180" : ""}`} />
      </button>
      {props.open ? (
        <div className="space-y-5 border-t border-neutral-200 p-4">{props.children}</div>
      ) : null}
    </section>
  );
}

function Field(props: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span>{props.label}</span>
      {props.children}
      {props.error ? <span className="block">{props.error}</span> : null}
    </label>
  );
}

export function VehicleForm({
  vehicleId,
  mode,
  initial,
  defaultStatus,
  maxImages,
  allowVideo = false,
  allowPromoBadge = false,
  allowFeatured = true,
}: VehicleFormProps) {
  const router = useRouter();
  const [stableId] = useState(vehicleId);
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState<FormValues>(() => toFormValues(initial, defaultStatus));
  const [promoBadge, setPromoBadge] = useState<string | null>(initial?.promoBadge ?? null);
  const [images, setImages] = useState<ImageItem[]>(initial?.images ?? []);
  const [videoUrl, setVideoUrl] = useState<string | null>(initial?.videoUrl ?? null);
  const [videoKey, setVideoKey] = useState<string | null>(null);
  const [removeVideo, setRemoveVideo] = useState(false);
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [featureDraft, setFeatureDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [open, setOpen] = useState<Record<SectionKey, boolean>>({
    basic: true,
    price: true,
    specs: false,
    photos: true,
    detail: false,
  });

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }));

  const uploading = videoBusy || images.some((item) => item.status === "compressing" || item.status === "uploading");

  async function handleVideoUpload(file: File) {
    setVideoError(null);
    if (file.size > MAX_VIDEO_BYTES) {
      setVideoError("El video pesa más de 15 MB. Probá recortarlo o bajar la calidad.");
      return;
    }

    setVideoBusy(true);
    const objectUrl = URL.createObjectURL(file);
    try {
      const duration = await new Promise<number>((resolve, reject) => {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.onloadedmetadata = () => resolve(video.duration);
        video.onerror = () => reject(new Error("No pudimos leer este archivo de video."));
        video.src = objectUrl;
      });

      if (Number.isFinite(duration) && duration > MAX_VIDEO_SECONDS + 0.5) {
        throw new Error(`El video dura ${Math.ceil(duration)}s. El máximo permitido es ${MAX_VIDEO_SECONDS} segundos.`);
      }

      const contentType = file.type || "video/mp4";
      const res = await fetch("/api/upload/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleId: stableId, contentType, size: file.size }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "No pudimos preparar la subida del video.");
      }
      const presigned = (await res.json()) as PresignedResponse;
      await putWithProgress(presigned.uploadUrl, file, presigned.headers, () => undefined);

      setVideoUrl(objectUrl);
      setVideoKey(presigned.key);
      setRemoveVideo(false);
    } catch (error) {
      URL.revokeObjectURL(objectUrl);
      setVideoError(error instanceof Error ? error.message : "Error al subir el video.");
    } finally {
      setVideoBusy(false);
    }
  }
  const sectionHasError = (section: SectionKey) =>
    Object.keys(errors).some((field) => SECTION_OF_FIELD[field] === section);

  function addFeature(raw: string) {
    const text = raw.trim();
    if (!text || values.features.length >= 30) return;
    if (values.features.some((feature) => feature.toLowerCase() === text.toLowerCase())) return;
    set("features", [...values.features, text.slice(0, 40)]);
    setFeatureDraft("");
  }

  function showErrors(found: Record<string, string>) {
    setErrors(found);
    setOpen((previous) => {
      const next = { ...previous };
      for (const field of Object.keys(found)) {
        const section = SECTION_OF_FIELD[field];
        if (section) next[section] = true;
      }
      return next;
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const payload = {
      id: stableId,
      brand: values.brand,
      model: values.model,
      version: values.version,
      year: toNumber(values.year),
      mileage: toNumber(values.mileage),
      price: toNumber(values.price),
      currency: values.currency,
      transmission: values.transmission,
      fuelType: values.fuelType,
      color: values.color,
      description: values.description,
      features: values.features,
      status: values.status,
      isFeatured: allowFeatured ? values.isFeatured : false,
      promoBadge: allowPromoBadge ? promoBadge : null,
      videoKey,
      removeVideo,
      images: images
        .filter((item) => item.status === "done" && item.key)
        .map((item) => ({ key: item.key as string, isCover: item.isCover })),
    };

    const parsed = vehicleFormSchema.safeParse(payload);
    if (!parsed.success) {
      showErrors(firstErrors(parsed.error));
      setFormError("Revisá los campos marcados.");
      return;
    }
    setErrors({});

    startTransition(async () => {
      const result = await saveVehicle(parsed.data);
      if (!result.ok) {
        showErrors(result.fieldErrors ?? {});
        setFormError(result.error);
        return;
      }
      router.push("/dashboard/vehicles");
      router.refresh();
    });
  }

  const unusedSuggestions = FEATURE_SUGGESTIONS.filter(
    (suggestion) => !values.features.some((feature) => feature.toLowerCase() === suggestion.toLowerCase()),
  );

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Section
        title="1. Datos del auto"
        open={open.basic}
        hasError={sectionHasError("basic")}
        onToggle={() => setOpen((previous) => ({ ...previous, basic: !previous.basic }))}
      >
        <Field label="Marca" error={errors.brand}>
          <input
            list="brand-options"
            value={values.brand}
            onChange={(event) => set("brand", event.target.value)}
            autoComplete="off"
            className={INPUT_CLASS}
            placeholder="Toyota"
          />
          <datalist id="brand-options">
            {COMMON_BRANDS.map((brand) => (
              <option key={brand} value={brand} />
            ))}
          </datalist>
        </Field>
        <Field label="Modelo" error={errors.model}>
          <input
            value={values.model}
            onChange={(event) => set("model", event.target.value)}
            className={INPUT_CLASS}
            placeholder="Corolla"
          />
        </Field>
        <Field label="Versión (opcional)" error={errors.version}>
          <input
            value={values.version}
            onChange={(event) => set("version", event.target.value)}
            className={INPUT_CLASS}
            placeholder="XEI 2.0 CVT"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Año" error={errors.year}>
            <input
              value={values.year}
              onChange={(event) => set("year", digitsOnly(event.target.value).slice(0, 4))}
              inputMode="numeric"
              className={INPUT_CLASS}
              placeholder="2021"
            />
          </Field>
          <Field label="Kilómetros" error={errors.mileage}>
            <input
              value={values.mileage}
              onChange={(event) => set("mileage", formatThousands(event.target.value))}
              inputMode="numeric"
              className={INPUT_CLASS}
              placeholder="48.500"
            />
          </Field>
        </div>
      </Section>

      <Section
        title="2. Precio y estado"
        open={open.price}
        hasError={sectionHasError("price")}
        onToggle={() => setOpen((previous) => ({ ...previous, price: !previous.price }))}
      >
        <Segmented
          label="Moneda"
          value={values.currency}
          options={CURRENCY_OPTIONS}
          onChange={(value) => set("currency", value)}
        />
        <Field label="Precio" error={errors.price}>
          <input
            value={values.price}
            onChange={(event) => set("price", formatThousands(event.target.value))}
            inputMode="numeric"
            className={INPUT_CLASS}
            placeholder={values.currency === "USD" ? "22.900" : "18.500.000"}
          />
        </Field>
        <Segmented
          label="Estado"
          value={values.status}
          options={STATUS_OPTIONS}
          columns={4}
          onChange={(value) => set("status", value)}
        />
        {allowFeatured ? (
          <button
            type="button"
            aria-pressed={values.isFeatured}
            onClick={() => set("isFeatured", !values.isFeatured)}
            className={`flex h-12 w-full items-center justify-between border px-4 ${ values.isFeatured ? "border-transparent transition-colors bg-white" : "border-neutral-200" } rounded-xl`}
          >
            <span>Destacar en el catálogo</span>
            <span>{values.isFeatured ? "Sí" : "No"}</span>
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
            <span>Destacar autos en catálogo</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#2F3437]">
              <Lock className="h-3 w-3" /> Plan Plus / Pro
            </span>
          </div>
        )}

        <div className="space-y-2 border-t border-[#D9E2E8] pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
              Etiqueta comercial (opcional)
            </span>
            {!allowPromoBadge ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F5F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#2F3437]">
                <Lock className="h-3 w-3" /> Plan Plus / Pro
              </span>
            ) : null}
          </div>
          {allowPromoBadge ? (
            <div className="flex flex-wrap gap-2">
              {PROMO_BADGE_VALUES.map((badge) => {
                const selected = promoBadge === badge;
                return (
                  <button
                    key={badge}
                    type="button"
                    onClick={() => setPromoBadge(selected ? null : badge)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      selected
                        ? "bg-[#050505] text-white"
                        : "border border-[#D9E2E8] bg-white text-[#2F3437] hover:border-[#050505]"
                    }`}
                  >
                    {badge}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
              Destacá ventajas como <strong>Acepta permuta</strong>, <strong>Financiación</strong> o <strong>Oportunidad</strong> en tus cards. Disponible desde Plan <strong>Plus</strong>.
            </p>
          )}
        </div>
      </Section>

      <Section
        title="3. Ficha técnica"
        open={open.specs}
        hasError={sectionHasError("specs")}
        onToggle={() => setOpen((previous) => ({ ...previous, specs: !previous.specs }))}
      >
        <Segmented
          label="Transmisión (opcional)"
          value={values.transmission}
          options={TRANSMISSION_OPTIONS}
          onChange={(value) => set("transmission", value)}
          onClear={() => set("transmission", null)}
        />
        <Segmented
          label="Combustible (opcional)"
          value={values.fuelType}
          options={FUEL_OPTIONS}
          columns={3}
          onChange={(value) => set("fuelType", value)}
          onClear={() => set("fuelType", null)}
        />
        <Field label="Color (opcional)" error={errors.color}>
          <input
            value={values.color}
            onChange={(event) => set("color", event.target.value)}
            className={INPUT_CLASS}
            placeholder="Gris plata"
          />
        </Field>
      </Section>

      <Section
        title="4. Fotos y video"
        open={open.photos}
        hasError={sectionHasError("photos")}
        onToggle={() => setOpen((previous) => ({ ...previous, photos: !previous.photos }))}
      >
        <ImageUploader vehicleId={stableId} images={images} onChange={setImages} disabled={pending} maxImages={maxImages} />
        {errors.images ? <p>{errors.images}</p> : null}

        <div className="space-y-2 border-t border-[#D9E2E8] pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
              Video corto (máx. {MAX_VIDEO_SECONDS} seg)
            </span>
            {!allowVideo ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F5F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#2F3437]">
                <Lock className="h-3 w-3" /> Plan Pro
              </span>
            ) : null}
          </div>

          {allowVideo ? (
            <div className="space-y-2">
              {videoUrl ? (
                <div className="space-y-2">
                  <video src={videoUrl} controls playsInline preload="metadata" className="max-h-60 w-full rounded-2xl bg-black" />
                  <button
                    type="button"
                    onClick={() => {
                      setVideoUrl(null);
                      setVideoKey(null);
                      setRemoveVideo(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  >
                    <X className="h-3.5 w-3.5" /> Quitar video
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={videoBusy || pending}
                  onClick={() => videoInputRef.current?.click()}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-[#2F3437] disabled:opacity-50"
                >
                  {videoBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
                  {videoBusy ? "Subiendo video…" : "Subir video (MP4/MOV, máx. 10s / 15MB)"}
                </button>
              )}
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleVideoUpload(f);
                  e.target.value = "";
                }}
              />
              {videoError ? <p role="alert" className="text-xs font-semibold text-red-600">{videoError}</p> : null}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
              Subí un video de hasta 10 segundos mostrando el auto en marcha. Exclusivo del plan <strong>Pro</strong>.
            </p>
          )}
        </div>
      </Section>

      <Section
        title="5. Equipamiento y descripción"
        open={open.detail}
        hasError={sectionHasError("detail")}
        onToggle={() => setOpen((previous) => ({ ...previous, detail: !previous.detail }))}
      >
        <div className="space-y-2">
          <span className="block">Equipamiento</span>
          {values.features.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {values.features.map((feature) => (
                <li key={feature}>
                  <button
                    type="button"
                    onClick={() => set("features", values.features.filter((item) => item !== feature))}
                    className="flex h-10 items-center gap-1 border border-transparent px-3 transition-colors rounded-xl bg-white"
                  >
                    {feature} <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex gap-2">
            <input
              value={featureDraft}
              onChange={(event) => setFeatureDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addFeature(featureDraft);
                }
              }}
              className={INPUT_CLASS}
              placeholder="Escribí y tocá +"
            />
            <button
              type="button"
              aria-label="Agregar equipamiento"
              onClick={() => addFeature(featureDraft)}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D9E2E8] bg-white text-[#050505] hover:border-black/30"
            >
              <Plus className="h-6 w-6" />
            </button>
          </div>
          {unusedSuggestions.length > 0 ? (
            <ul className="flex flex-wrap gap-2 pt-1">
              {unusedSuggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => addFeature(suggestion)}
                    className="h-9 rounded-full border border-[#D9E2E8] bg-white px-3.5 text-xs font-semibold text-[#151515] hover:border-black/30"
                  >
                    + {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {errors.features ? <p>{errors.features}</p> : null}
        </div>

        <Field label="Descripción (opcional)" error={errors.description}>
          <textarea
            value={values.description}
            onChange={(event) => set("description", event.target.value)}
            rows={4}
            className="w-full border border-neutral-300 bg-white p-4 outline-none focus:ring-4 focus:ring-neutral-900/10 focus:border-neutral-400 rounded-2xl shadow-sm"
            placeholder="Único dueño, service oficial al día…"
          />
        </Field>
      </Section>

      <div className="sticky bottom-20 z-10 space-y-2 border border-neutral-200 bg-white/70 p-3 md:bottom-4 backdrop-blur-xl rounded-2xl">
        {formError ? (
          <p role="alert" >
            {formError}
          </p>
        ) : null}
        {uploading ? <p>Esperá a que terminen de subir las fotos…</p> : null}
        <div className="grid grid-cols-[1fr_2fr] gap-3">
          <Link
            href="/dashboard/vehicles"
            className="flex h-12 items-center justify-center rounded-full border border-[#D9E2E8] bg-white text-sm font-semibold text-[#050505] hover:border-black/30"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={pending || uploading}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#050505] text-sm font-semibold text-white hover:bg-[#2F3437] disabled:opacity-50"
          >
            {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {mode === "create" ? "Publicar auto" : "Guardar cambios"}
          </button>
        </div>
      </div>
    </form>
  );
}
