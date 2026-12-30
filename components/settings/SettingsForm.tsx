"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ImagePlus, Loader2, Lock, X } from "lucide-react";
import { updateTenantSettings } from "@/app/dashboard/settings/actions";
import { checkSlugAvailability, type SlugStatus } from "@/app/onboarding/actions";
import { CatalogPreview } from "@/components/onboarding/CatalogPreview";
import {
  canCustomizeAbout,
  canCustomizeCardStyle,
  canCustomizeHero,
  canCustomizeHeroText,
  canCustomizeLogo,
  canCustomizeTheme,
  type PlanValue,
} from "@/lib/plan-config";
import { slugSchema } from "@/lib/slug";
import { putWithProgress } from "@/lib/upload-client";
import { normalizeArgentineWhatsapp } from "@/lib/validators/onboarding";
import { settingsSchema, type CardStyle } from "@/lib/validators/settings";
import { MAX_HERO_BYTES, MAX_LOGO_BYTES, type PresignedResponse } from "@/lib/validators/upload";
import { firstErrors } from "@/lib/validators/vehicle";

interface SettingsFormProps {
  rootDomain: string;
  customDomain: string | null;
  plan: PlanValue;
  initial: {
    name: string;
    slug: string;
    whatsappNumber: string;
    city: string;
    address: string;
    instagramHandle: string;
    primaryColor: string;
    logoUrl: string | null;
    catalogHeroUrl: string | null;
    quoterHeroUrl: string | null;
    catalogHeroTitle: string;
    quoterHeroTitle: string;
    aboutText: string;
    businessHours: string;
    backgroundColor: string;
    textColor: string;
    cardStyle: CardStyle;
    notifyNewLeads: boolean;
    notifyEmail: string;
  };
}

type SlugState = { status: "idle" | "checking" | SlugStatus; message: string };
type LogoStatus = "idle" | "processing" | "uploading" | "done" | "error";
type Message = { type: "ok" | "error"; text: string } | null;

const COLOR_PRESETS = ["#2F3437", "#050505", "#B80F0A", "#EA580C", "#CA8A04", "#16A34A", "#0F766E", "#0284C7", "#4F46E5", "#9333EA"];
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#D9E2E8] bg-white px-3.5 text-sm text-[#050505] outline-none focus:border-[#2F3437]";

const CARD_STYLE_OPTIONS: { value: CardStyle; label: string; desc: string }[] = [
  { value: "classic", label: "Clásica", desc: "Foto arriba y ficha técnica debajo sobre tarjeta blanca." },
  { value: "minimal", label: "Minimalista", desc: "Texto y precio superpuestos sobre la imagen." },
  { value: "glass", label: "Moderm", desc: "Panel blanco superpuesto, etiquetas en recuadro y botón rectangular." },
];

function PlanBadge({ required }: { required: "Plus" | "Pro" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F5F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#2F3437]">
      <Lock className="h-3 w-3" /> Plan {required}
    </span>
  );
}

function Field(props: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">{props.label}</span>
      {props.children}
      {props.error ? (
        <span className="block text-xs font-semibold text-red-600">{props.error}</span>
      ) : props.hint ? (
        <span className="block text-xs text-[#52525B]">{props.hint}</span>
      ) : null}
    </label>
  );
}

function Section(props: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
      <h2 className="font-display text-xl text-[#0B0B0D]">{props.title}</h2>
      {props.children}
    </section>
  );
}

export function SettingsForm({ initial, rootDomain, customDomain, plan }: SettingsFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const allowLogo = canCustomizeLogo(plan);
  const allowHero = canCustomizeHero(plan);
  const allowTheme = canCustomizeTheme(plan);
  const allowCardStyle = canCustomizeCardStyle(plan);
  const allowHeroText = canCustomizeHeroText(plan);
  const allowAbout = canCustomizeAbout(plan);

  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [slugState, setSlugState] = useState<SlugState>({ status: "available", message: "" });
  const [savedSlug, setSavedSlug] = useState(initial.slug);

  const [whatsapp, setWhatsapp] = useState(initial.whatsappNumber);
  const [city, setCity] = useState(initial.city);
  const [address, setAddress] = useState(initial.address);
  const [instagram, setInstagram] = useState(initial.instagramHandle);

  const [color, setColor] = useState(initial.primaryColor);
  const [currentLogoUrl, setCurrentLogoUrl] = useState<string | null>(initial.logoUrl);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoKey, setLogoKey] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoStatus, setLogoStatus] = useState<LogoStatus>("idle");
  const [logoProgress, setLogoProgress] = useState(0);
  const [logoError, setLogoError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [notifyNewLeads, setNotifyNewLeads] = useState(initial.notifyNewLeads);
  const [notifyEmail, setNotifyEmail] = useState(initial.notifyEmail);

  const [currentCatalogHero, setCurrentCatalogHero] = useState<string | null>(initial.catalogHeroUrl);
  const [catalogHeroPreview, setCatalogHeroPreview] = useState<string | null>(null);
  const [catalogHeroKey, setCatalogHeroKey] = useState<string | null>(null);
  const [removeCatalogHero, setRemoveCatalogHero] = useState(false);
  const [catalogHeroBusy, setCatalogHeroBusy] = useState(false);
  const catalogHeroRef = useRef<HTMLInputElement>(null);

  const [currentQuoterHero, setCurrentQuoterHero] = useState<string | null>(initial.quoterHeroUrl);
  const [quoterHeroPreview, setQuoterHeroPreview] = useState<string | null>(null);
  const [quoterHeroKey, setQuoterHeroKey] = useState<string | null>(null);
  const [removeQuoterHero, setRemoveQuoterHero] = useState(false);
  const [quoterHeroBusy, setQuoterHeroBusy] = useState(false);
  const [sameHeroForBoth, setSameHeroForBoth] = useState(
    Boolean(initial.catalogHeroUrl && initial.catalogHeroUrl === initial.quoterHeroUrl),
  );
  const quoterHeroRef = useRef<HTMLInputElement>(null);
  const [heroError, setHeroError] = useState<string | null>(null);

  const [backgroundColor, setBackgroundColor] = useState(initial.backgroundColor);
  const [textColor, setTextColor] = useState(initial.textColor);
  const [cardStyle, setCardStyle] = useState<CardStyle>(initial.cardStyle);
  const [catalogHeroTitle, setCatalogHeroTitle] = useState(initial.catalogHeroTitle);
  const [quoterHeroTitle, setQuoterHeroTitle] = useState(initial.quoterHeroTitle);
  const [aboutText, setAboutText] = useState(initial.aboutText);
  const [businessHours, setBusinessHours] = useState(initial.businessHours);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    if (slug === savedSlug) {
      setSlugState({ status: "available", message: "" });
      return;
    }
    const parsed = slugSchema.safeParse(slug);
    if (!parsed.success) {
      setSlugState({ status: "invalid", message: parsed.error.issues[0]?.message ?? "Subdominio inválido" });
      return;
    }

    setSlugState({ status: "checking", message: "Verificando…" });
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const result = await checkSlugAvailability(parsed.data);
      if (cancelled) return;
      setSlugState(result.ok ? result.data : { status: "invalid", message: result.error });
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [slug, savedSlug]);

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  const colorValid = HEX_COLOR.test(color);
  const normalizedWhatsapp = normalizeArgentineWhatsapp(whatsapp);
  const logoBusy = logoStatus === "processing" || logoStatus === "uploading";
  const displayedLogo = allowLogo ? (logoPreview ?? (removeLogo ? null : currentLogoUrl)) : null;
  const displayedCatalogHero = catalogHeroPreview ?? (removeCatalogHero ? null : currentCatalogHero);
  const displayedQuoterHero = sameHeroForBoth
    ? displayedCatalogHero
    : (quoterHeroPreview ?? (removeQuoterHero ? null : currentQuoterHero));
  const slugChanged = slug !== savedSlug;

  async function handleHeroUpload(file: File, target: "catalog" | "quoter") {
    setHeroError(null);
    if (target === "catalog") setCatalogHeroBusy(true);
    else setQuoterHeroBusy(true);

    try {
      const { compressImageWithFallback } = await import("@/lib/image-input");
      const { file: compressed, contentType } = await compressImageWithFallback(file, {
        maxWidthOrHeight: 1920,
        initialQuality: 0.85,
        maxSizeMB: 1.5,
        maxBytes: MAX_HERO_BYTES,
      });

      const response = await fetch("/api/upload/hero", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType, size: compressed.size }),
      });
      if (!response.ok) throw new Error("No pudimos preparar la subida de la imagen");
      const presigned = (await response.json()) as PresignedResponse;
      await putWithProgress(presigned.uploadUrl, compressed, presigned.headers, () => undefined);

      const preview = URL.createObjectURL(compressed);
      if (target === "catalog") {
        setCatalogHeroPreview(preview);
        setCatalogHeroKey(presigned.key);
        setRemoveCatalogHero(false);
      } else {
        setQuoterHeroPreview(preview);
        setQuoterHeroKey(presigned.key);
        setRemoveQuoterHero(false);
      }
    } catch (error) {
      setHeroError(error instanceof Error ? error.message : "Error al subir la imagen");
    } finally {
      if (target === "catalog") setCatalogHeroBusy(false);
      else setQuoterHeroBusy(false);
    }
  }

  async function handleLogo(file: File) {
    setLogoError(null);
    setLogoStatus("processing");
    try {
      const { compressImageWithFallback } = await import("@/lib/image-input");
      const { file: compressed, contentType } = await compressImageWithFallback(file, {
        maxWidthOrHeight: 512,
        initialQuality: 0.9,
        maxSizeMB: 0.5,
        maxBytes: MAX_LOGO_BYTES,
        preferPngFallback: true,
      });

      setLogoPreview(URL.createObjectURL(compressed));
      setLogoStatus("uploading");
      setLogoProgress(0);

      const response = await fetch("/api/upload/logo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType, size: compressed.size }),
      });
      if (!response.ok) throw new Error("No pudimos preparar la subida del logo");
      const presigned = (await response.json()) as PresignedResponse;

      await putWithProgress(presigned.uploadUrl, compressed, presigned.headers, setLogoProgress);
      setLogoKey(presigned.key);
      setRemoveLogo(false);
      setLogoStatus("done");
    } catch (error) {
      setLogoPreview(null);
      setLogoKey(null);
      setLogoStatus("error");
      setLogoError(error instanceof Error ? error.message : "No pudimos subir el logo");
    }
  }

  function discardLogo() {
    setLogoPreview(null);
    setLogoKey(null);
    setLogoStatus("idle");
    if (currentLogoUrl) setRemoveLogo(true);
  }

  function save() {
    setMessage(null);
    setErrors({});

    const payload = {
      name,
      slug,
      whatsappNumber: whatsapp,
      city,
      address,
      instagramHandle: instagram,
      primaryColor: color,
      logoAction: logoKey ? "replace" : removeLogo ? "remove" : "keep",
      logoKey,
      catalogHeroAction: catalogHeroKey ? "replace" : removeCatalogHero ? "remove" : "keep",
      catalogHeroKey,
      quoterHeroAction: sameHeroForBoth
        ? "same_as_catalog"
        : quoterHeroKey
          ? "replace"
          : removeQuoterHero
            ? "remove"
            : "keep",
      quoterHeroKey,
      backgroundColor: backgroundColor.trim(),
      textColor: textColor.trim(),
      cardStyle,
      catalogHeroTitle: catalogHeroTitle.trim(),
      quoterHeroTitle: quoterHeroTitle.trim(),
      aboutText: aboutText.trim(),
      businessHours: businessHours.trim(),
      notifyNewLeads,
      notifyEmail,
    };

    const parsed = settingsSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error));
      setMessage({ type: "error", text: "Revisá los campos marcados." });
      return;
    }
    if (slugChanged && slugState.status !== "available") {
      setErrors({ slug: slugState.message || "Elegí otro subdominio." });
      return;
    }
    if (
      slugChanged &&
      !window.confirm("Si cambiás la dirección web, los links que ya compartiste dejan de funcionar. ¿Querés continuar?")
    ) {
      return;
    }

    startTransition(async () => {
      const result = await updateTenantSettings(payload);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        setMessage({ type: "error", text: result.error });
        return;
      }
      setSavedSlug(result.data.slug);
      setCurrentLogoUrl(result.data.logoUrl);
      setCurrentCatalogHero(result.data.catalogHeroUrl);
      setCurrentQuoterHero(result.data.quoterHeroUrl);
      setLogoPreview(null);
      setLogoKey(null);
      setRemoveLogo(false);
      setLogoStatus("idle");
      setCatalogHeroPreview(null);
      setCatalogHeroKey(null);
      setRemoveCatalogHero(false);
      setQuoterHeroPreview(null);
      setQuoterHeroKey(null);
      setRemoveQuoterHero(false);
      setMessage({ type: "ok", text: "Cambios guardados. Tu catálogo público ya está actualizado." });
      router.refresh();
    });
  }

  const slugColor =
    slugState.status === "available"
      ? ""
      : slugState.status === "checking" || slugState.status === "idle"
        ? ""
        : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Section title="Agencia">
          <Field label="Nombre de la agencia" error={errors.name}>
            <input value={name} onChange={(event) => setName(event.target.value)} className={INPUT_CLASS} autoComplete="organization" />
          </Field>

          <Field label="Dirección web" error={errors.slug}>
            <div className="flex items-stretch">
              <input
                value={slug}
                onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                maxLength={30}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className={`${INPUT_CLASS} min-w-0 border-r-0`}
              />
              <span className="flex items-center border border-neutral-200 bg-neutral-100 px-3 rounded-xl">
                .{rootDomain}
              </span>
            </div>
          </Field>
          {slugChanged ? (
            <p role="status" aria-live="polite" className={`flex items-center gap-2 ${slugColor}`}>
              {slugState.status === "checking" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {slugState.status === "available" ? <Check className="h-4 w-4" /> : null}
              {slugState.status === "available" ? "¡Disponible! Al guardar, la dirección anterior deja de funcionar." : slugState.message}
            </p>
          ) : null}
          {customDomain ? (
            <p>
              Dominio propio activo: <strong>{customDomain}</strong>. Para cambiarlo, escribinos.
            </p>
          ) : null}
        </Section>

        <Section title="Contacto">
          <Field
            label="WhatsApp comercial"
            error={errors.whatsappNumber}
            hint={normalizedWhatsapp ? `Se guarda como ${normalizedWhatsapp}` : "Formato internacional: +54 9 11 5555 1234"}
          >
            <input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} type="tel" inputMode="tel" className={INPUT_CLASS} />
          </Field>
          <Field label="Ciudad" error={errors.city}>
            <input value={city} onChange={(event) => setCity(event.target.value)} className={INPUT_CLASS} />
          </Field>
          <Field label="Dirección del local (opcional)" error={errors.address}>
            <input value={address} onChange={(event) => setAddress(event.target.value)} className={INPUT_CLASS} />
          </Field>
          <Field label="Instagram (opcional)" error={errors.instagramHandle}>
            <input value={instagram} onChange={(event) => setInstagram(event.target.value)} autoCapitalize="none" autoCorrect="off" className={INPUT_CLASS} placeholder="@miagencia" />
          </Field>
        </Section>

        <Section title="Marca y personalización">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">Logo</span>
              {!allowLogo ? <PlanBadge required="Plus" /> : null}
            </div>
            {allowLogo ? (
              <>
                <div className="flex items-center gap-4">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-[#D9E2E8] bg-white">
                    {displayedLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={displayedLogo} alt="Logo" className="h-full w-full object-contain p-1" />
                    ) : (
                      <ImagePlus className="h-8 w-8 text-[#2F3437]" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={logoBusy}
                      onClick={() => logoInputRef.current?.click()}
                      className="flex h-10 items-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-[#2F3437] disabled:opacity-50"
                    >
                      {logoBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                      {logoStatus === "processing" ? "Optimizando…" : logoStatus === "uploading" ? `Subiendo ${logoProgress}%` : displayedLogo ? "Cambiar logo" : "Subir logo"}
                    </button>
                    {displayedLogo && !logoBusy ? (
                      <button type="button" onClick={discardLogo} className="flex h-9 items-center gap-1 text-xs font-semibold text-[#2F3437] hover:underline">
                        <X className="h-4 w-4" /> Quitar
                      </button>
                    ) : null}
                  </div>
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void handleLogo(file);
                    event.target.value = "";
                  }}
                />
                {logoError ? <p role="alert" className="text-xs font-semibold text-red-700">{logoError}</p> : null}
                {errors.logoKey ? <p className="text-xs font-semibold text-red-700">{errors.logoKey}</p> : null}
              </>
            ) : (
              <p className="rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
                Tu plan Starter muestra el nombre de tu agencia en el encabezado. Actualizá a <strong>Plus</strong> o <strong>Pro</strong> para subir tu logo.
              </p>
            )}
          </div>

          <div className="space-y-3">
            <span className="block">Color principal</span>
            <ul className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {COLOR_PRESETS.map((preset) => (
                <li key={preset}>
                  <button
                    type="button"
                    aria-label={`Color ${preset}`}
                    aria-pressed={color.toUpperCase() === preset}
                    onClick={() => setColor(preset)}
                    className={`h-12 w-full ${color.toUpperCase() === preset ? "border-2 border-neutral-900" : "border border-neutral-200"} rounded-xl`}
                    style={{ backgroundColor: preset }}
                  />
                </li>
              ))}
            </ul>
            <div className="flex gap-3">
              <input
                type="color"
                aria-label="Elegir otro color"
                value={colorValid ? color : "#111111"}
                onChange={(event) => setColor(event.target.value.toUpperCase())}
                className="h-12 w-20 cursor-pointer border border-neutral-300 bg-white p-1 rounded-xl"
              />
              <input value={color} onChange={(event) => setColor(event.target.value.trim())} maxLength={7} spellCheck={false} className={INPUT_CLASS} aria-label="Código de color" />
            </div>
            {errors.primaryColor ? <p>{errors.primaryColor}</p> : null}
          </div>

          <div className="space-y-3 border-t border-[#D9E2E8] pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
                Imágenes de portada (Hero)
              </span>
              {!allowHero ? <PlanBadge required="Plus" /> : null}
            </div>
            {allowHero ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 rounded-2xl border border-[#D9E2E8] bg-[#F3F5F7] p-3">
                    <p className="text-xs font-semibold text-[#050505]">Hero del Catálogo</p>
                    {displayedCatalogHero ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={displayedCatalogHero} alt="Hero catálogo" className="h-24 w-full rounded-xl object-cover" />
                    ) : (
                      <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-[#D9E2E8] bg-white text-xs text-[#2F3437]">
                        Sin imagen
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={catalogHeroBusy}
                        onClick={() => catalogHeroRef.current?.click()}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#050505] px-4 text-xs font-semibold text-white hover:bg-[#2F3437] disabled:opacity-50"
                      >
                        {catalogHeroBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                        {displayedCatalogHero ? "Cambiar" : "Subir"}
                      </button>
                      {displayedCatalogHero ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCatalogHeroPreview(null);
                            setCatalogHeroKey(null);
                            setRemoveCatalogHero(true);
                          }}
                          className="text-xs font-semibold text-[#2F3437] hover:underline"
                        >
                          Quitar
                        </button>
                      ) : null}
                    </div>
                    <input
                      ref={catalogHeroRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleHeroUpload(f, "catalog");
                        e.target.value = "";
                      }}
                    />
                  </div>

                  <div className="space-y-2 rounded-2xl border border-[#D9E2E8] bg-[#F3F5F7] p-3">
                    <p className="text-xs font-semibold text-[#050505]">Hero del Cotizador</p>
                    {displayedQuoterHero ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={displayedQuoterHero} alt="Hero cotizador" className="h-24 w-full rounded-xl object-cover" />
                    ) : (
                      <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-[#D9E2E8] bg-white text-xs text-[#2F3437]">
                        Sin imagen
                      </div>
                    )}
                    {!sameHeroForBoth ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={quoterHeroBusy}
                          onClick={() => quoterHeroRef.current?.click()}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#050505] px-4 text-xs font-semibold text-white hover:bg-[#2F3437] disabled:opacity-50"
                        >
                          {quoterHeroBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                          {displayedQuoterHero ? "Cambiar" : "Subir"}
                        </button>
                        {displayedQuoterHero ? (
                          <button
                            type="button"
                            onClick={() => {
                              setQuoterHeroPreview(null);
                              setQuoterHeroKey(null);
                              setRemoveQuoterHero(true);
                            }}
                            className="text-xs font-semibold text-[#2F3437] hover:underline"
                          >
                            Quitar
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                    <input
                      ref={quoterHeroRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleHeroUpload(f, "quoter");
                        e.target.value = "";
                      }}
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#151515]">
                  <input
                    type="checkbox"
                    checked={sameHeroForBoth}
                    onChange={(e) => setSameHeroForBoth(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D9E2E8]"
                  />
                  Usar la misma imagen del catálogo para el cotizador
                </label>
                {heroError ? <p role="alert" className="text-xs font-semibold text-red-700">{heroError}</p> : null}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
                Actualizá a <strong>Plus</strong> o <strong>Pro</strong> para personalizar las imágenes de portada de tu catálogo y cotizador.
              </p>
            )}
          </div>

          <div className="space-y-3 border-t border-[#D9E2E8] pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
                Colores de fondo y texto + Diseño de cards
              </span>
              {!allowTheme && !allowCardStyle ? <PlanBadge required="Pro" /> : null}
            </div>
            {allowTheme && allowCardStyle ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[#151515]">Color de fondo del sitio</span>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={HEX_COLOR.test(backgroundColor) ? backgroundColor : "#F3F5F7"}
                        onChange={(e) => setBackgroundColor(e.target.value.toUpperCase())}
                        className="h-11 w-14 cursor-pointer rounded-xl border border-[#D9E2E8] bg-white p-1"
                      />
                      <input
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value.trim())}
                        placeholder="#F3F5F7"
                        maxLength={7}
                        className={INPUT_CLASS}
                      />
                      {backgroundColor ? (
                        <button
                          type="button"
                          onClick={() => setBackgroundColor("")}
                          className="shrink-0 rounded-xl border border-[#D9E2E8] px-3 text-xs font-semibold text-[#2F3437]"
                        >
                          Reset
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[#151515]">Color de texto principal</span>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={HEX_COLOR.test(textColor) ? textColor : "#151515"}
                        onChange={(e) => setTextColor(e.target.value.toUpperCase())}
                        className="h-11 w-14 cursor-pointer rounded-xl border border-[#D9E2E8] bg-white p-1"
                      />
                      <input
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value.trim())}
                        placeholder="#151515"
                        maxLength={7}
                        className={INPUT_CLASS}
                      />
                      {textColor ? (
                        <button
                          type="button"
                          onClick={() => setTextColor("")}
                          className="shrink-0 rounded-xl border border-[#D9E2E8] px-3 text-xs font-semibold text-[#2F3437]"
                        >
                          Reset
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#151515]">Diseño de las tarjetas de vehículos</span>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {CARD_STYLE_OPTIONS.map((opt) => {
                      const active = cardStyle === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setCardStyle(opt.value)}
                          className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition-colors ${
                            active
                              ? "border-[#050505] bg-[#050505] text-white"
                              : "border-[#D9E2E8] bg-[#F3F5F7] text-[#050505] hover:border-[#2F3437]"
                          }`}
                        >
                          <div className="mb-3 w-full">
                            {opt.value === "classic" ? (
                              <div className="overflow-hidden rounded-xl border border-black/10 bg-white p-1.5 text-[#050505]">
                                <div className="h-14 rounded-lg bg-[#D9E2E8]" />
                                <div className="space-y-1 p-1.5">
                                  <div className="h-1.5 w-10 rounded bg-[#2F3437]" />
                                  <div className="h-2 w-16 rounded bg-[#050505]" />
                                  <div className="flex items-center justify-between pt-1">
                                    <div className="h-2 w-10 rounded bg-[#050505]" />
                                    <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: colorValid ? color : "#050505" }} />
                                  </div>
                                </div>
                              </div>
                            ) : opt.value === "minimal" ? (
                              <div className="relative h-[106px] overflow-hidden rounded-xl bg-[#2F3437]">
                                <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/30 to-transparent" />
                                <div className="absolute inset-x-2 bottom-2 space-y-1">
                                  <div className="h-1.5 w-9 rounded bg-[#D9E2E8]" />
                                  <div className="h-2 w-16 rounded bg-white" />
                                  <div className="flex items-center justify-between pt-0.5">
                                    <div className="h-2 w-10 rounded bg-white" />
                                    <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: colorValid ? color : "#ffffff" }} />
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
                                <div className="h-12 bg-[#2F3437]" />
                                <div className="-mt-2.5 rounded-t-xl bg-white p-2 text-[#050505]">
                                  <div className="h-2 w-16 rounded bg-[#050505]" />
                                  <div className="mt-1 flex gap-1">
                                    <div className="h-2 w-6 rounded border border-[#D9E2E8]" />
                                    <div className="h-2 w-8 rounded border border-[#D9E2E8]" />
                                  </div>
                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <div className="h-2.5 w-9 rounded bg-[#050505]" />
                                    <div
                                      className="h-4 w-12 rounded-md"
                                      style={{ backgroundColor: colorValid ? color : "#151515" }}
                                    />
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{opt.label}</p>
                            <p className={`mt-0.5 text-[11px] leading-snug ${active ? "text-[#D9E2E8]" : "text-[#2F3437]"}`}>
                              {opt.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
                Exclusivo del plan <strong>Pro</strong>: elegí color de fondo y texto libre, y seleccioná entre 3 diseños de tarjetas (Clásica, Minimalista y Moderm).
              </p>
            )}
          </div>

          <div className="space-y-3 border-t border-[#D9E2E8] pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
                Textos de los Heros
              </span>
              {!allowHeroText ? <PlanBadge required="Pro" /> : null}
            </div>
            {allowHeroText ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Título del Hero del Catálogo" error={errors.catalogHeroTitle} hint="Dejalo vacío para usar el texto por defecto.">
                  <input
                    value={catalogHeroTitle}
                    onChange={(e) => setCatalogHeroTitle(e.target.value)}
                    maxLength={120}
                    placeholder="Buscá tu nuevo usado."
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Título del Hero del Cotizador" error={errors.quoterHeroTitle} hint="Dejalo vacío para usar el texto por defecto.">
                  <input
                    value={quoterHeroTitle}
                    onChange={(e) => setQuoterHeroTitle(e.target.value)}
                    maxLength={140}
                    placeholder="¿Querés vender tu auto rápido y sin vueltas? Cotizalo hoy."
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
                Exclusivo del plan <strong>Pro</strong>: personalizá el título principal de la portada del Catálogo y del Cotizador.
              </p>
            )}
          </div>

          <div className="space-y-3 border-t border-[#D9E2E8] pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
                Quiénes somos y horarios
              </span>
              {!allowAbout ? <PlanBadge required="Pro" /> : null}
            </div>
            {allowAbout ? (
              <div className="space-y-3">
                <Field label="Horarios de atención (opcional)" error={errors.businessHours} hint="Ej: Lun a Vie 9 a 19 hs · Sáb 9 a 13 hs">
                  <input
                    value={businessHours}
                    onChange={(e) => setBusinessHours(e.target.value)}
                    maxLength={140}
                    placeholder="Lun a Vie 9 a 19 hs · Sáb 9 a 13 hs"
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Texto de Quiénes somos (opcional)" error={errors.aboutText} hint="Dejalo vacío para usar el texto por defecto.">
                  <textarea
                    value={aboutText}
                    onChange={(e) => setAboutText(e.target.value)}
                    maxLength={800}
                    rows={4}
                    placeholder="Contale a tus clientes la historia, trayectoria y forma de trabajo de tu agencia..."
                    className="w-full rounded-xl border border-[#D9E2E8] bg-white p-3.5 text-sm text-[#050505] outline-none focus:border-[#2F3437]"
                  />
                </Field>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
                Exclusivo del plan <strong>Pro</strong>: escribí tu propio texto en Quiénes somos y mostrá tus horarios de atención.
              </p>
            )}
          </div>
        </Section>

        <Section title="Notificaciones">
          <button
            type="button"
            role="switch"
            aria-checked={notifyNewLeads}
            onClick={() => setNotifyNewLeads((value) => !value)}
            className={`flex h-12 w-full items-center justify-between rounded-xl border px-4 text-sm font-semibold ${
              notifyNewLeads
                ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                : "border-[#E4E4E7] bg-white text-[#1C1C21]"
            }`}
          >
            <span>Avisarme por email cuando entra una consulta</span>
            <span>{notifyNewLeads ? "Sí" : "No"}</span>
          </button>
          {notifyNewLeads ? (
            <Field label="Enviar a (opcional)" error={errors.notifyEmail} hint="Si lo dejás vacío, el aviso le llega a los dueños de la agencia.">
              <input value={notifyEmail} onChange={(event) => setNotifyEmail(event.target.value)} type="email" inputMode="email" className={INPUT_CLASS} placeholder="ventas@miagencia.com" />
            </Field>
          ) : null}
        </Section>

        {message ? (
          <p role={message.type === "error" ? "alert" : "status"} className={`${message.type === "error" ? "" : ""}`}>
            {message.text}
          </p>
        ) : null}

        <button
          type="button"
          onClick={save}
          disabled={pending || logoBusy || catalogHeroBusy || quoterHeroBusy || !colorValid || (slugChanged && slugState.status === "checking")}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#050505] px-6 text-sm font-semibold text-white hover:bg-[#2F3437] disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
          Guardar cambios
        </button>
      </div>

      <aside className="space-y-3" aria-label="Vista previa">
        <p>Así se ve tu catálogo</p>
        <CatalogPreview name={name} logoUrl={displayedLogo} color={color} city={city} hasWhatsapp={normalizedWhatsapp !== null} />
      </aside>
    </div>
  );
}
