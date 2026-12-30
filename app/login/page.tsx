import { AuthError } from "next-auth";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CarFront } from "lucide-react";
import { signIn } from "@/auth";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { isRateLimited } from "@/lib/rate-limit";

function safeCallback(value: string): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

async function loginAction(formData: FormData) {
  "use server";
  const redirectTo = safeCallback(String(formData.get("callbackUrl") ?? ""));
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (await isRateLimited(`login:${ip}:${email}`, 8, 15 * 60 * 1000)) redirect("/login?error=rate");

  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect(`/login?error=1&callbackUrl=${encodeURIComponent(redirectTo)}`);
    }
    throw error;
  }
}

const NOTICES: Record<string, string> = {
  changed: "Contraseña actualizada. Ingresá con la nueva.",
  reset: "Listo. Ya podés ingresar con tu nueva contraseña.",
  session: "Tu sesión terminó o la agencia está suspendida. Ingresá de nuevo.",
  "verify-sent": "Te enviamos un email para confirmar tu cuenta. Revisá tu casilla (o spam) y hacé clic en el link para ingresar.",
  verified: "¡Email confirmado! Ya podés ingresar al panel.",
};

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#D9E2E8] bg-white px-3.5 text-sm text-[#050505] outline-none focus:border-[#2F3437]";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string; notice?: string }>;
}) {
  const { error, callbackUrl, notice } = await searchParams;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-black/5 bg-white p-7 shadow-sm sm:p-8">
        <header className="mb-6 space-y-2">
          <Link href="/" className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2F3437] hover:text-[#050505]">
            <CarFront className="h-4 w-4 text-[#2F3437]" /> GZCars
          </Link>
          <h1 className="font-display text-4xl text-[#050505]">Ingresar al panel</h1>
          <p className="text-sm text-[#2F3437]">Administrá tu catálogo de vehículos.</p>
        </header>

        {notice && NOTICES[notice] ? (
          <p role="status" className="mb-4 rounded-xl border border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs font-medium text-[#151515]">
            {NOTICES[notice]}
          </p>
        ) : null}

        <form action={loginAction} className="space-y-4">
          <input type="hidden" name="callbackUrl" value={callbackUrl ?? "/dashboard"} />

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">Email</span>
            <input name="email" type="email" required autoComplete="email" inputMode="email" className={INPUT_CLASS} />
          </label>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">Contraseña</span>
              <a href="/forgot-password" className="text-xs font-semibold text-[#2F3437] hover:text-[#050505]">
                ¿La olvidaste?
              </a>
            </div>
            <PasswordInput name="password" required minLength={8} autoComplete="current-password" className={INPUT_CLASS} />
          </label>

          {error ? (
            <p role="alert" className="rounded-xl border border-[#2F3437]/30 bg-[#050505]/10 p-3 text-xs font-semibold text-[#2F3437]">
              {error === "rate"
                ? "Demasiados intentos. Probá de nuevo en unos minutos."
                : "Email o contraseña incorrectos, o tu cuenta todavía no fue confirmada por email."}
            </p>
          ) : null}

          <button type="submit" className="mt-2 h-11 w-full rounded-full bg-[#050505] text-sm font-semibold text-white hover:bg-[#2F3437]">
            Entrar
          </button>
        </form>

        <div className="mt-5 border-t border-[#D9E2E8] pt-4">
          <ResendVerificationForm compact />
        </div>
      </div>

      <p className="text-center text-xs text-[#2F3437]">
        ¿Todavía no tenés agencia?{" "}
        <a href="/register" className="font-semibold text-[#050505] underline underline-offset-4 hover:text-[#050505]">
          Crear cuenta
        </a>
      </p>
    </main>
  );
}
