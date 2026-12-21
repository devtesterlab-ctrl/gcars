import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { passwordResetEmail } from "@/lib/email-templates";
import { generateToken, hashToken, RESET_TOKEN_TTL_MS } from "@/lib/password-reset";
import { isRateLimited } from "@/lib/rate-limit";
import { getAppOrigin } from "@/lib/site-url";

const emailSchema = z.string().trim().toLowerCase().email().max(120);

async function requestResetAction(formData: FormData) {
  "use server";

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
  const parsed = emailSchema.safeParse(formData.get("email"));

  // Siempre se responde lo mismo: así nadie puede averiguar qué emails están registrados.
  if (!parsed.success) redirect("/forgot-password?sent=1");
  const email = parsed.data;
  if (await isRateLimited(`forgot-ip:${ip}`, 5, 15 * 60 * 1000) || await isRateLimited(`forgot-email:${email}`, 3, 60 * 60 * 1000)) {
    redirect("/forgot-password?sent=1");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, tenant: { select: { isActive: true } } },
  });

  if (user && user.tenant.isActive) {
    const token = generateToken();
    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
      prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS) },
      }),
    ]);

    const link = `${getAppOrigin()}/reset-password?token=${token}`;
    await sendEmail({ to: email, ...passwordResetEmail({ name: user.name, link }) });
  }

  redirect("/forgot-password?sent=1");
}

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 text-sm text-[#0B0B0D] outline-none focus:border-[#B80F0A]";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; expired?: string }>;
}) {
  const { sent, expired } = await searchParams;
  const devHint = process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-black/5 bg-white p-7 shadow-sm sm:p-8">
        <header className="mb-6 space-y-2">
          <h1 className="font-display text-3xl text-[#0B0B0D]">Recuperar contraseña</h1>
          <p className="text-sm text-[#52525B]">
            Ingresá tu email y te mandamos un link para elegir una nueva.
          </p>
        </header>

        {expired ? (
          <p role="alert" className="mb-4 rounded-xl border border-[#E6392E]/30 bg-[#E6392E]/10 p-3 text-xs font-semibold text-[#B80F0A]">
            Ese link venció o ya se usó. Pedí uno nuevo.
          </p>
        ) : null}

        {sent ? (
          <div role="status" className="space-y-2 rounded-xl border border-[#E4E4E7] bg-[#F2F2F2] p-4 text-sm text-[#1C1C21]">
            <p className="font-semibold">Listo. Si el email está registrado, te enviamos un link válido por 60 minutos.</p>
            <p className="text-xs text-[#52525B]">Revisá también la carpeta de spam.</p>
            {devHint ? (
              <p className="text-xs font-medium text-[#B80F0A]">
                Modo desarrollo: sin RESEND_API_KEY el email aparece en la terminal donde corre <code>npm run dev</code>.
              </p>
            ) : null}
          </div>
        ) : (
          <form action={requestResetAction} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">Email</span>
              <input name="email" type="email" required autoComplete="email" inputMode="email" className={INPUT_CLASS} />
            </label>
            <button type="submit" className="h-11 w-full rounded-full bg-[#B80F0A] text-sm font-semibold text-white hover:bg-[#990B08]">
              Enviarme el link
            </button>
          </form>
        )}
      </div>

      <a href="/login" className="text-center text-xs font-semibold text-[#0B0B0D] underline underline-offset-4 hover:text-[#B80F0A]">
        Volver a ingresar
      </a>
    </main>
  );
}
