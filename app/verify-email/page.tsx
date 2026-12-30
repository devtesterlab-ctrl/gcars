import Link from "next/link";
import { CarFront, CheckCircle2, XCircle } from "lucide-react";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/password-reset";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  let verified = false;
  if (token && token.length >= 16 && token.length <= 200) {
    const tokenHash = hashToken(token);
    const record = await prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expiresAt: true },
    });

    if (record && record.expiresAt > new Date()) {
      await prisma.$transaction([
        prisma.user.update({
          where: { id: record.userId },
          data: { emailVerifiedAt: new Date() },
        }),
        prisma.emailVerificationToken.deleteMany({ where: { userId: record.userId } }),
      ]);
      verified = true;
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-[#D9E2E8] bg-white p-7 shadow-sm sm:p-8">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2F3437] hover:text-[#050505]"
        >
          <CarFront className="h-4 w-4" /> GZCars
        </Link>

        {verified ? (
          <div className="space-y-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="font-display text-3xl text-[#050505]">¡Email confirmado!</h1>
            <p className="text-sm text-[#2F3437]">
              Tu cuenta ya está activa. Ingresá con tu email y contraseña para configurar tu agencia.
            </p>
            <Link
              href="/login?notice=verified"
              className="mt-2 flex h-11 w-full items-center justify-center rounded-full bg-[#050505] text-sm font-semibold text-white hover:bg-[#2F3437]"
            >
              Ingresar al panel
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-700">
              <XCircle className="h-6 w-6" />
            </div>
            <h1 className="font-display text-3xl text-[#050505]">Link inválido o vencido</h1>
            <p className="text-sm text-[#2F3437]">
              Este enlace de verificación ya se usó o expiró (dura 24 horas). Pedí uno nuevo abajo o ingresá directamente si ya confirmaste tu cuenta.
            </p>
            <ResendVerificationForm />
            <Link
              href="/login"
              className="mt-2 flex h-11 w-full items-center justify-center rounded-full border border-[#D9E2E8] bg-white text-sm font-semibold text-[#050505] hover:border-[#2F3437]"
            >
              Ir a ingresar
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
