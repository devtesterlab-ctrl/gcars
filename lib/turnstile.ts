/**
 * Verificación de Cloudflare Turnstile en servidor.
 * Si TURNSTILE_SECRET_KEY no está configurada, devuelve true para no bloquear desarrollo local.
 */
export function isTurnstileEnabled(): boolean {
  return Boolean(
    process.env.TURNSTILE_SECRET_KEY?.trim() &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim(),
  );
}

export async function verifyTurnstileToken(token: string | null | undefined, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()) {
    return true;
  }

  const trimmed = (token ?? "").trim();
  if (!trimmed || trimmed.length > 2048) return false;

  try {
    const body = new URLSearchParams({ secret, response: trimmed });
    if (ip && ip !== "unknown") body.set("remoteip", ip);

    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;

    const data = (await response.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error("[turnstile] Error verificando token:", error);
    return false;
  }
}
