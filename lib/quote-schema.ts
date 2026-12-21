import { z } from "zod";

const MAX_YEAR = new Date().getFullYear() + 1;

function parseNumericInput(raw: string): number {
  const cleaned = raw.replace(/[.\s,]/g, "");
  if (!/^\d+$/.test(cleaned)) {
    return Number.NaN;
  }
  return Number.parseInt(cleaned, 10);
}

export const quoteSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(2, "Ingresá tu nombre (mínimo 2 caracteres).")
      .max(100, "El nombre es demasiado largo."),
    telefono: z
      .string()
      .trim()
      .max(40, "El teléfono es demasiado largo.")
      .optional()
      .default(""),
    email: z
      .string()
      .trim()
      .max(120, "El email es demasiado largo.")
      .optional()
      .default(""),
    marca: z
      .string()
      .trim()
      .min(2, "Indicá la marca del vehículo.")
      .max(60, "La marca es demasiado larga."),
    modelo: z
      .string()
      .trim()
      .min(1, "Indicá el modelo del vehículo.")
      .max(80, "El modelo es demasiado largo."),
    anio: z
      .string()
      .trim()
      .min(4, "Ingresá el año (4 dígitos).")
      .refine((val) => {
        const num = parseNumericInput(val);
        return Number.isInteger(num) && num >= 1950 && num <= MAX_YEAR;
      }, `Ingresá un año válido entre 1950 y ${MAX_YEAR}.`),
    km: z
      .string()
      .trim()
      .min(1, "Ingresá el kilometraje aproximado.")
      .refine((val) => {
        const num = parseNumericInput(val);
        return Number.isInteger(num) && num >= 0 && num <= 2_000_000;
      }, "Ingresá un kilometraje válido (entre 0 y 2.000.000 km)."),
    detalles: z
      .string()
      .trim()
      .max(1000, "Máximo 1000 caracteres.")
      .optional()
      .default(""),
    aceptaTerminos: z
      .boolean()
      .refine((val) => val === true, "Debés aceptar los términos y condiciones para continuar."),
    website: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    const hasPhone = data.telefono.length > 0;
    const hasEmail = data.email.length > 0;

    if (!hasPhone && !hasEmail) {
      const msg = "Dejanos al menos un teléfono o un email para contactarte.";
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: msg, path: ["telefono"] });
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: msg, path: ["email"] });
    }

    if (hasPhone) {
      const digitsOnly = data.telefono.replace(/\D/g, "");
      if (digitsOnly.length < 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Ingresá un teléfono válido (al menos 6 dígitos).",
          path: ["telefono"],
        });
      }
    }

    if (hasEmail) {
      const emailCheck = z.string().email().safeParse(data.email);
      if (!emailCheck.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Ingresá un email válido.",
          path: ["email"],
        });
      }
    }
  });

export type QuotePayload = z.infer<typeof quoteSchema>;

export function normalizeKilometers(rawKm: string): number {
  return parseNumericInput(rawKm);
}
