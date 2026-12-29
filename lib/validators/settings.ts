import { z } from "zod";
import { brandingStepSchema, contactStepSchema, nameStepSchema } from "@/lib/validators/onboarding";

export const passwordSchema = z
  .string()
  .min(8, "Mínimo 8 caracteres")
  .max(128, "Máximo 128 caracteres");

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Ingresá tu nombre").max(60, "Máximo 60 caracteres"),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Ingresá tu contraseña actual").max(128),
  newPassword: passwordSchema,
});

export const CARD_STYLES = ["classic", "minimal", "glass"] as const;
export type CardStyle = (typeof CARD_STYLES)[number];

const optionalHexColor = z
  .string()
  .trim()
  .refine((v) => v === "" || /^#[0-9a-fA-F]{6}$/.test(v), "Color inválido")
  .transform((v) => (v ? v.toUpperCase() : null))
  .nullable()
  .optional();

export const settingsSchema = z
  .object({
    ...nameStepSchema.shape,
    ...contactStepSchema.shape,
    primaryColor: brandingStepSchema.shape.primaryColor,
    logoAction: z.enum(["keep", "remove", "replace"]),
    logoKey: z.string().max(300).nullable(),
    catalogHeroAction: z.enum(["keep", "remove", "replace"]).default("keep"),
    catalogHeroKey: z.string().max(300).nullable().default(null),
    quoterHeroAction: z.enum(["keep", "remove", "replace", "same_as_catalog"]).default("keep"),
    quoterHeroKey: z.string().max(300).nullable().default(null),
    backgroundColor: optionalHexColor,
    textColor: optionalHexColor,
    cardStyle: z.enum(CARD_STYLES).default("classic"),
    catalogHeroTitle: z.string().trim().max(120, "Máximo 120 caracteres").optional().default(""),
    quoterHeroTitle: z.string().trim().max(140, "Máximo 140 caracteres").optional().default(""),
    aboutText: z.string().trim().max(800, "Máximo 800 caracteres").optional().default(""),
    businessHours: z.string().trim().max(140, "Máximo 140 caracteres").optional().default(""),
    notifyNewLeads: z.boolean(),
    notifyEmail: z
      .string()
      .trim()
      .max(120, "Máximo 120 caracteres")
      .refine((value) => value === "" || z.string().email().safeParse(value).success, "Email inválido"),
  })
  .refine((data) => data.logoAction !== "replace" || Boolean(data.logoKey), {
    message: "Subí el logo de nuevo",
    path: ["logoKey"],
  });
