import { randomBytes, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { CarFront } from "lucide-react";
import { z } from "zod";
import { ServiceSelector } from "@/components/auth/ServiceSelector";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { emailVerificationEmail } from "@/lib/email-templates";
import { generateToken, hashToken } from "@/lib/password-reset";
import { STARTER_TRIAL_DAYS } from "@/lib/plan-config";
import { isRateLimited } from "@/lib/rate-limit";
import { getAppOrigin } from "@/lib/site-url";
import { verifyTurnstileToken } from "@/lib/turnstile";

const SERVICE_LABELS: Record<string, string> = {
  catalogo: "Catálogo Digital",
  cotizador: "Cotizador de Vehículos",
  ambos: "Combo Completo (Catálogo + Cotizador)",
};

const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  agencyName: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(8).max(128),
});

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "Revisá los datos: la contraseña necesita al menos 8 caracteres.",
  email: "Ya existe una cuenta con ese email.",
  invite: "El código de invitación no es válido.",
  rate: "Demasiados intentos. Probá de nuevo más tarde.",
  terms: "Tenés que aceptar los términos y la política de privacidad.",
  service: "Elegí al menos un servicio (Catálogo o Cotizador).",
  captcha: "Completá la verificación de seguridad antes de continuar.",
  server: "No pudimos crear la cuenta. Probá de nuevo.",
};

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

async function registerAction(formData: FormData) {
  "use server";

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
  if (await isRateLimited(`register:${ip}`, 5, 60 * 60 * 1000)) redirect("/register?error=rate");

  if (!(await verifyTurnstileToken(String(formData.get("cf-turnstile-response") ?? ""), ip))) {
    redirect("/register?error=captcha");
  }

  const inviteCode = process.env.REGISTRATION_INVITE_CODE;
  if (inviteCode && !safeEqual(String(formData.get("inviteCode") ?? ""), inviteCode)) {
    redirect("/register?error=invite");
  }

  if (formData.get("acceptTerms") !== "on") redirect("/register?error=terms");

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    agencyName: formData.get("agencyName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect("/register?error=invalid");

  const { name, agencyName, email, password } = parsed.data;
  const hasCatalog = formData.get("hasCatalog") === "on";
  const hasQuoter = formData.get("hasQuoter") === "on";
  if (!hasCatalog && !hasQuoter) redirect("/register?error=service");

  const serviceLabel =
    hasCatalog && hasQuoter
      ? SERVICE_LABELS.ambos
      : hasCatalog
        ? SERVICE_LABELS.catalogo
        : SERVICE_LABELS.cotizador;
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const token = generateToken();
    const tenant = await prisma.tenant.create({
      data: {
        name: agencyName,
        slug: `agencia-${randomBytes(4).toString("hex")}`,
        plan: "STARTER",
        trialEndsAt: new Date(Date.now() + STARTER_TRIAL_DAYS * 86_400_000),
        hasCatalog,
        hasQuoter,
        adminNotes: `Servicio elegido al registrarse: ${serviceLabel}`,
        users: {
          create: {
            email,
            name,
            passwordHash,
            role: "OWNER",
            emailVerifiedAt: null,
          },
        },
      },
      select: { users: { select: { id: true } } },
    });

    const userId = tenant.users[0]?.id;
    if (userId) {
      await prisma.emailVerificationToken.create({
        data: {
          userId,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
      const link = `${getAppOrigin()}/verify-email?token=${token}`;
      await sendEmail({ to: email, ...emailVerificationEmail({ name, link }), category: "VERIFICATION" });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect("/register?error=email");
    }
    console.error("[register]", error);
    redirect("/register?error=server");
  }

  redirect("/login?notice=verify-sent");
}

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#D9E2E8] bg-white px-3.5 text-sm text-[#050505] outline-none focus:border-[#2F3437]";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; servicio?: string }>;
}) {
  const { error, servicio } = await searchParams;
  const selectedService = servicio && SERVICE_LABELS[servicio] ? servicio : "";
  const initialCatalog = selectedService === "cotizador" ? false : true;
  const initialQuoter = selectedService === "catalogo" ? false : true;
  const inviteRequired = Boolean(process.env.REGISTRATION_INVITE_CODE);
  const whatsappDigits = (process.env.NEXT_PUBLIC_UPGRADE_WHATSAPP ?? "").replace(/\D/g, "");
  const inviteWhatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        selectedService
          ? `Hola! Quiero pedir un código de invitación para crear mi cuenta en GZCars (${SERVICE_LABELS[selectedService]}).`
          : "Hola! Quiero pedir un código de invitación para crear mi cuenta en GZCars.",
      )}`
    : null;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-black/5 bg-white p-7 shadow-sm sm:p-8">
        <header className="mb-6 space-y-2">
          <Link href="/" className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2F3437] hover:text-[#050505]">
            <CarFront className="h-4 w-4 text-[#2F3437]" /> GZCars
          </Link>
          <h1 className="font-display text-4xl text-[#050505]">Crear cuenta</h1>
          <p className="text-sm text-[#2F3437]">Tu catálogo y cotizador en menos de 2 minutos.</p>
          {selectedService ? (
            <p className="inline-block rounded-full bg-[#050505]/10 px-3 py-1 text-xs font-semibold text-[#2F3437]">
              Servicio elegido: {SERVICE_LABELS[selectedService]}
            </p>
          ) : null}
        </header>

        <form action={registerAction} className="space-y-4">
          <ServiceSelector initialCatalog={initialCatalog} initialQuoter={initialQuoter} />
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">Tu nombre</span>
            <input name="name" required autoComplete="name" className={INPUT_CLASS} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">Nombre de la agencia</span>
            <input name="agencyName" required autoComplete="organization" className={INPUT_CLASS} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">Email</span>
            <input name="email" type="email" required autoComplete="email" inputMode="email" className={INPUT_CLASS} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">Contraseña</span>
            <PasswordInput name="password" required minLength={8} autoComplete="new-password" className={INPUT_CLASS} />
          </label>
          {inviteRequired ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">Código de invitación</span>
              <input name="inviteCode" required autoComplete="off" className={INPUT_CLASS} />
              {inviteWhatsappHref ? (
                <span className="block text-xs text-[#2F3437]">
                  ¿No tenés código?{" "}
                  <a
                    href={inviteWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#2F3437] underline underline-offset-2"
                  >
                    Pedilo por WhatsApp
                  </a>
                </span>
              ) : null}
            </label>
          ) : null}

          <label className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#2F3437]">
            <input type="checkbox" name="acceptTerms" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#050505]" />
            <span>
              Acepto los{" "}
              <a href="/terminos" target="_blank" className="font-semibold text-[#050505] underline underline-offset-4">
                términos y condiciones
              </a>{" "}
              y la{" "}
              <a href="/privacidad" target="_blank" className="font-semibold text-[#050505] underline underline-offset-4">
                política de privacidad
              </a>
              .
            </span>
          </label>

          {error ? (
            <p role="alert" className="rounded-xl border border-[#2F3437]/30 bg-[#050505]/10 p-3 text-xs font-semibold text-[#2F3437]">
              {ERROR_MESSAGES[error] ?? ERROR_MESSAGES.server}
            </p>
          ) : null}

          <TurnstileWidget fieldName="cf-turnstile-response" />

          <button type="submit" className="mt-2 h-11 w-full rounded-full bg-[#050505] text-sm font-semibold text-white hover:bg-[#2F3437]">
            Crear mi cuenta
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-[#2F3437]">
        ¿Ya tenés cuenta?{" "}
        <a href="/login" className="font-semibold text-[#050505] underline underline-offset-4 hover:text-[#050505]">
          Ingresar
        </a>
      </p>
    </main>
  );
}
