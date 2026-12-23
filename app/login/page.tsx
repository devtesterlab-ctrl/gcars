import { AuthError } from "next-auth";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CarFront } from "lucide-react";
import { signIn } from "@/auth";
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
};

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 text-sm text-[#0B0B0D] outline-none focus:border-[#B80F0A]";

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
          <Link href="/" className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#52525B] hover:text-[#B80F0A]">
            <CarFront className="h-4 w-4 text-[#B80F0A]" /> GZCars
          </Link>
          <h1 className="font-display text-3xl text-[#0B0B0D]">Ingresar al panel</h1>
          <p className="text-sm text-[#52525B]">Administrá tu catálogo de vehículos.</p>
        </header>

        {notice && NOTICES[notice] ? (
          <p role="status" className="mb-4 rounded-xl border border-[#E4E4E7] bg-[#F2F2F2] p-3 text-xs font-medium text-[#1C1C21]">
            {NOTICES[notice]}
          </p>
        ) : null}

        <form action={loginAction} className="space-y-4">
          <input type="hidden" name="callbackUrl" value={callbackUrl ?? "/dashboard"} />

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">Email</span>
            <input name="email" type="email" required autoComplete="email" inputMode="email" className={INPUT_CLASS} />
          </label>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">Contraseña</span>
              <a href="/forgot-password" className="text-xs font-semibold text-[#52525B] hover:text-[#B80F0A]">
                ¿La olvidaste?
              </a>
            </div>
            <PasswordInput name="password" required minLength={8} autoComplete="current-password" className={INPUT_CLASS} />
          </label>

          {error ? (
            <p role="alert" className="rounded-xl border border-[#E6392E]/30 bg-[#E6392E]/10 p-3 text-xs font-semibold text-[#B80F0A]">
              {error === "rate" ? "Demasiados intentos. Probá de nuevo en unos minutos." : "Email o contraseña incorrectos."}
            </p>
          ) : null}

          <button type="submit" className="mt-2 h-11 w-full rounded-full bg-[#B80F0A] text-sm font-semibold text-white hover:bg-[#990B08]">
            Entrar
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-[#52525B]">
        ¿Todavía no tenés agencia?{" "}
        <a href="/register" className="font-semibold text-[#0B0B0D] underline underline-offset-4 hover:text-[#B80F0A]">
          Crear cuenta
        </a>
      </p>
    </main>
  );
}
