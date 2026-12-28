"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, Car, CheckCircle2, Loader2, Lock, Send, User } from "lucide-react";
import { CAR_BRANDS, getModelSuggestions } from "@/lib/car-suggestions";
import { quoteSchema } from "@/lib/quote-schema";
import { AutocompleteInput } from "@/components/quoter/AutocompleteInput";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";

interface QuoteFormProps {
  domain: string;
  agencyName: string;
}

interface FormState {
  nombre: string;
  telefono: string;
  email: string;
  marca: string;
  modelo: string;
  anio: string;
  km: string;
  detalles: string;
  aceptaTerminos: boolean;
  website: string;
}

const INITIAL_STATE: FormState = {
  nombre: "",
  telefono: "",
  email: "",
  marca: "",
  modelo: "",
  anio: "",
  km: "0",
  detalles: "",
  aceptaTerminos: false,
  website: "",
};

const INPUT_BASE =
  "min-h-[46px] w-full rounded-xl border bg-[#F4F4F5] px-3.5 py-3 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:bg-white focus:outline-none";
const INPUT_NORMAL = "border-[#D9E2E8] focus:border-[#2F3437]";
const INPUT_ERROR = "border-red-500 focus:border-red-600";

export function QuoteForm({ domain, agencyName }: QuoteFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [success, setSuccess] = useState<{
    solicitudId: string;
    marca: string;
    modelo: string;
    anio: string;
  } | null>(null);

  const modelSuggestions = useMemo(() => getModelSuggestions(form.marca), [form.marca]);

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setServerError(null);
    setFieldErrors((prev) => {
      if (!prev[field] && !(field === "telefono" || field === "email")) return prev;
      const next = { ...prev };
      delete next[field];
      if (field === "telefono" || field === "email") {
        delete next.telefono;
        delete next.email;
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    const parsed = quoteSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/cotizar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, turnstileToken, ...parsed.data }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        solicitudId?: string;
        message?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setServerError(data.message || "Ocurrió un error al enviar tu solicitud. Intentá nuevamente.");
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      setSuccess({
        solicitudId: data.solicitudId ?? "GZ-RECIBIDA",
        marca: parsed.data.marca,
        modelo: parsed.data.modelo,
        anio: parsed.data.anio,
      });
      setForm(INITIAL_STATE);
      setTurnstileResetKey((k) => k + 1);
    } catch {
      setServerError("No pudimos conectarnos con el servidor. Verificá tu conexión.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="cotizar"
      className="scroll-mt-20 py-14 sm:py-20"
      style={{ backgroundColor: "var(--site-bg, #F3F5F7)", color: "var(--site-text, #151515)" }}
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="font-display text-4xl tracking-tight sm:text-5xl">
            Cotizá tu vehículo{" "}
            <span className="font-serif italic" style={{ color: "var(--brand-primary, #2F3437)" }}>
              en 1 minuto
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm opacity-80 sm:text-base">
            Completá los datos de tu auto y el equipo de {agencyName} te contacta con una propuesta personalizada.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-black/5 bg-white text-[#151515] shadow-sm">
          <div className="h-1.5 w-full" style={{ backgroundColor: "var(--brand-primary, #050505)" }} />

          {success ? (
            <div className="p-8 text-center sm:p-12">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-5">
                ¡Solicitud recibida!
              </h3>
              <p className="mx-auto mt-2.5 max-w-md">
                Recibimos los datos de tu{" "}
                <span>
                  {success.marca} {success.modelo} ({success.anio})
                </span>
                . En breve te vamos a contactar desde {agencyName}.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#E7E5E4] px-4 py-1.5 bg-white">
                Código de solicitud: <span>{success.solicitudId}</span>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setSuccess(null)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#E4E4E7] bg-white px-6 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:border-black/30"
                >
                  Cotizar otro vehículo
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-8 p-6 sm:p-10">
              <div aria-hidden="true" className="hidden">
                <label htmlFor="website">Sitio web</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                />
              </div>

              <div>
                <div className="mb-5 flex items-center gap-2.5 border-b border-[#E4E4E7] pb-3">
                  <User className="h-5 w-5 shrink-0 text-[#050505]" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#0B0B0D]">
                    1. Tus datos de contacto
                  </h3>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="nombre" className="mb-1.5 block text-xs font-semibold text-[#1C1C21]">
                      Nombre y apellido <span style={{ color: "var(--brand-primary, #050505)" }}>*</span>
                    </label>
                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      required
                      value={form.nombre}
                      onChange={(e) => updateField("nombre", e.target.value)}
                      placeholder="Ej: Martín González"
                      className={`${INPUT_BASE} ${fieldErrors.nombre ? INPUT_ERROR : INPUT_NORMAL}`}
                    />
                    {fieldErrors.nombre && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.nombre}</p>}
                  </div>

                  <div>
                    <label htmlFor="telefono" className="mb-1.5 block text-xs font-semibold text-[#1C1C21]">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      id="telefono"
                      name="telefono"
                      type="tel"
                      inputMode="tel"
                      value={form.telefono}
                      onChange={(e) => updateField("telefono", e.target.value)}
                      placeholder="Ej: 11 5555-1234"
                      className={`${INPUT_BASE} ${fieldErrors.telefono ? INPUT_ERROR : INPUT_NORMAL}`}
                    />
                    {fieldErrors.telefono && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.telefono}</p>}
                  </div>

                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-[#1C1C21]">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="Ej: martin@correo.com"
                      className={`${INPUT_BASE} ${fieldErrors.email ? INPUT_ERROR : INPUT_NORMAL}`}
                    />
                    {fieldErrors.email && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.email}</p>}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-5 flex items-center gap-2.5 border-b border-[#E4E4E7] pb-3">
                  <Car className="h-5 w-5 shrink-0 text-[#050505]" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#0B0B0D]">
                    2. Datos del vehículo
                  </h3>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <AutocompleteInput
                    id="marca"
                    name="marca"
                    label="Marca"
                    value={form.marca}
                    placeholder="Ej: Volkswagen"
                    suggestions={CAR_BRANDS}
                    required
                    error={fieldErrors.marca}
                    onChange={(next) => updateField("marca", next)}
                  />

                  <AutocompleteInput
                    id="modelo"
                    name="modelo"
                    label="Modelo"
                    value={form.modelo}
                    placeholder="Ej: Golf"
                    suggestions={modelSuggestions}
                    required
                    error={fieldErrors.modelo}
                    onChange={(next) => updateField("modelo", next)}
                  />

                  <div>
                    <label htmlFor="anio" className="mb-1.5 block text-xs font-semibold text-[#1C1C21]">
                      Año <span style={{ color: "var(--brand-primary, #050505)" }}>*</span>
                    </label>
                    <input
                      id="anio"
                      name="anio"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      value={form.anio}
                      onChange={(e) => updateField("anio", e.target.value.replace(/\D/g, ""))}
                      placeholder="Ej: 2020"
                      className={`${INPUT_BASE} ${fieldErrors.anio ? INPUT_ERROR : INPUT_NORMAL}`}
                    />
                    {fieldErrors.anio && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.anio}</p>}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2">
                      <label htmlFor="km" className="text-xs font-semibold text-[#1C1C21]">
                        Kilometraje aproximado <span style={{ color: "var(--brand-primary, #050505)" }}>*</span>
                      </label>
                      <span className="text-sm font-bold tabular-nums" style={{ color: "var(--brand-primary, #050505)" }}>
                        {Number(form.km || 0).toLocaleString("es-AR")} km
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] px-3.5 py-2.5">
                      <input
                        id="km"
                        name="km"
                        type="range"
                        min={0}
                        max={300000}
                        step={5000}
                        value={Number(form.km || 0)}
                        onChange={(e) => updateField("km", e.target.value)}
                        style={{ accentColor: "var(--brand-primary, #050505)" }}
                        className="h-2 w-full cursor-pointer"
                      />
                      <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#52525B] tabular-nums">
                        <span>0 km</span>
                        <span>150.000 km</span>
                        <span>300.000 km</span>
                      </div>
                    </div>
                    {fieldErrors.km && <p className="mt-1.5 text-xs font-semibold text-red-600">{fieldErrors.km}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="detalles" className="mb-1.5 block text-xs font-semibold text-[#1C1C21]">
                      Versión / estado general (opcional)
                    </label>
                    <textarea
                      id="detalles"
                      name="detalles"
                      rows={3}
                      value={form.detalles}
                      onChange={(e) => updateField("detalles", e.target.value)}
                      placeholder="Ej: Versión Highline, único dueño, cubiertas nuevas..."
                      className={`${INPUT_BASE} resize-y ${fieldErrors.detalles ? INPUT_ERROR : INPUT_NORMAL}`}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-[#E4E4E7] pt-6">
                <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#52525B]">
                  <input
                    id="aceptaTerminos"
                    name="aceptaTerminos"
                    type="checkbox"
                    checked={form.aceptaTerminos}
                    onChange={(e) => updateField("aceptaTerminos", e.target.checked)}
                    style={{ accentColor: "var(--brand-primary, #050505)" }}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded"
                  />
                  <span>
                    Acepto los{" "}
                    <Link href="/terminos" target="_blank" className="font-semibold text-[#0B0B0D] underline underline-offset-4">
                      términos y condiciones
                    </Link>{" "}
                    y autorizo a {agencyName} a contactarme con la cotización.
                  </span>
                </label>
                {fieldErrors.aceptaTerminos && (
                  <p className="text-xs font-semibold text-red-600">{fieldErrors.aceptaTerminos}</p>
                )}

                {serverError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{serverError}</span>
                  </div>
                )}

                <TurnstileWidget resetKey={turnstileResetKey} onToken={setTurnstileToken} />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    backgroundColor: "var(--brand-primary, #050505)",
                    color: "var(--brand-primary-foreground, #ffffff)",
                  }}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Enviando solicitud...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Solicitar cotización
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-center">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  Tus datos se envían directo a {agencyName} sin compromiso.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
