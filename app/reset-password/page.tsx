import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { findValidResetToken } from "@/lib/password-reset";
import { passwordSchema } from "@/lib/validators/settings";

async function resetPasswordAction(formData: FormData) {
  "use server";

  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const back = (error: string) => `/reset-password?token=${encodeURIComponent(token)}&error=${error}`;

  if (password !== confirm) redirect(back("mismatch"));
  if (!passwordSchema.safeParse(password).success) redirect(back("weak"));

  const record = await findValidResetToken(token);
  if (!record) redirect("/forgot-password?expired=1");

  // El link se "reclama" de forma atómica: si dos pedidos llegan juntos, solo uno lo consigue.
  const claimed = await prisma.passwordResetToken.updateMany({
    where: { id: record.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  if (claimed.count === 0) redirect("/forgot-password?expired=1");

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.$transaction([
    // sessionVersion + 1 cierra todas las sesiones abiertas con la contraseña anterior.
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash, sessionVersion: { increment: 1 } },
    }),
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
  ]);

  redirect("/login?notice=reset");
}

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 text-sm text-[#0B0B0D] outline-none focus:border-[#B80F0A]";

const ERRORS: Record<string, string> = {
  mismatch: "Las contraseñas no coinciden.",
  weak: "La contraseña necesita al menos 8 caracteres.",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token = "", error } = await searchParams;
  const valid = token ? await findValidResetToken(token) : null;

  if (!valid) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-4 py-10 sm:px-6">
        <div className="space-y-4 rounded-3xl border border-black/5 bg-white p-7 shadow-sm sm:p-8">
          <h1 className="font-display text-3xl text-[#0B0B0D]">Link inválido</h1>
          <p className="text-sm text-[#52525B]">El link venció o ya se usó. Pedí uno nuevo y probá de nuevo.</p>
          <a href="/forgot-password" className="flex h-11 items-center justify-center rounded-full bg-[#B80F0A] text-sm font-semibold text-white hover:bg-[#990B08]">
            Pedir un link nuevo
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-black/5 bg-white p-7 shadow-sm sm:p-8">
        <header className="mb-6 space-y-1">
          <h1 className="font-display text-3xl text-[#0B0B0D]">Nueva contraseña</h1>
          <p className="text-sm text-[#52525B]">Elegí una contraseña de al menos 8 caracteres.</p>
        </header>

        <form action={resetPasswordAction} className="space-y-4">
          <input type="hidden" name="token" value={token} />
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">Nueva contraseña</span>
            <input name="password" type="password" required minLength={8} autoComplete="new-password" className={INPUT_CLASS} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">Repetila</span>
            <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={INPUT_CLASS} />
          </label>

          {error ? (
            <p role="alert" className="rounded-xl border border-[#E6392E]/30 bg-[#E6392E]/10 p-3 text-xs font-semibold text-[#B80F0A]">
              {ERRORS[error] ?? ERRORS.weak}
            </p>
          ) : null}

          <button type="submit" className="h-11 w-full rounded-full bg-[#B80F0A] text-sm font-semibold text-white hover:bg-[#990B08]">
            Guardar contraseña
          </button>
        </form>
      </div>
    </main>
  );
}
