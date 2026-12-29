import { z } from "zod";
import { passwordSchema } from "@/lib/validators/settings";

export const addTeamMemberSchema = z.object({
  name: z.string().trim().min(2, "Ingresá el nombre").max(60, "Máximo 60 caracteres"),
  email: z.string().trim().toLowerCase().email("Email inválido").max(120, "Máximo 120 caracteres"),
  password: passwordSchema,
});
