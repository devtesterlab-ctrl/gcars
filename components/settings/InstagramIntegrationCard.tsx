"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Instagram, Loader2, Unlink } from "lucide-react";

interface InstagramIntegrationCardProps {
  connected: boolean;
  username: string | null;
  accountId: string | null;
  expiresAt: string | null;
  notice?: "connected" | null;
  errorMessage?: string | null;
}

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "medium",
  timeZone: "America/Argentina/Buenos_Aires",
});

export function InstagramIntegrationCard({
  connected,
  username,
  accountId,
  expiresAt,
  notice,
  errorMessage,
}: InstagramIntegrationCardProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [localError, setLocalError] = useState<string | null>(null);
  const [disconnected, setDisconnected] = useState(false);

  const isConnected = connected && !disconnected;
  const expiryDate = expiresAt ? new Date(expiresAt) : null;
  const isExpired = Boolean(expiryDate && expiryDate.getTime() <= Date.now());
  const expiresSoon = Boolean(
    expiryDate && !isExpired && expiryDate.getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000,
  );

  function disconnect() {
    if (!window.confirm("¿Desconectar la cuenta de Instagram de esta agencia?")) return;
    setLocalError(null);
    startTransition(async () => {
      try {
        const res = await fetch("/api/integrations/instagram/disconnect", { method: "POST" });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setLocalError(data.error ?? "No pudimos desconectar Instagram.");
          return;
        }
        setDisconnected(true);
        router.refresh();
      } catch {
        setLocalError("Sin conexión al servidor.");
      }
    });
  }

  return (
    <section
      id="integraciones"
      aria-labelledby="integrations-title"
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 id="integrations-title" className="flex items-center gap-2">
            <Instagram className="h-5 w-5" /> Integraciones · Instagram Business
          </h2>
          <p>
            Conectá la cuenta profesional de Instagram de tu agencia para publicar vehículos al feed en 1 clic.
          </p>
        </div>

        {isConnected ? (
          <span
            className={`rounded-full px-3 py-1 ${ isExpired ? "bg-[#B80F0A]/15" : "bg-emerald-100" }`}
          >
            {isExpired ? "Conexión vencida" : "Conectado"}
          </span>
        ) : null}
      </div>

      {notice === "connected" ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Instagram Business conectado correctamente.
        </p>
      ) : null}

      {errorMessage || localError ? (
        <p
          role="alert"
          className="rounded-xl border border-[#B80F0A]/30 bg-[#B80F0A]/10 p-3"
        >
          {localError ?? errorMessage}
        </p>
      ) : null}

      {isConnected ? (
        <div className="space-y-4 rounded-xl border border-neutral-200 p-4">
          <div className="space-y-1">
            <p>
              {username ? `@${username.replace(/^@/, "")}` : "Cuenta de Instagram Business"}
            </p>
            {accountId ? (
              <p>ID de cuenta: {accountId}</p>
            ) : null}
            {expiryDate ? (
              <p
                className={`${ isExpired || expiresSoon ? "" : "" }`}
              >
                {isExpired
                  ? `El permiso venció el ${dateFormatter.format(expiryDate)}. Reconectá la cuenta para seguir publicando.`
                  : `Token válido hasta el ${dateFormatter.format(expiryDate)}.`}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/integrations/instagram/connect"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#0B0B0D] hover:border-black/30"
            >
              <ExternalLink className="h-4 w-4" />
              {isExpired || expiresSoon ? "Reconectar cuenta" : "Cambiar cuenta"}
            </a>
            <button
              type="button"
              disabled={pending}
              onClick={disconnect}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#B80F0A]/40 bg-white px-4 text-xs font-semibold text-[#B80F0A] hover:bg-[#B80F0A]/10 disabled:opacity-50"
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlink className="h-4 w-4" />}
              Desconectar
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Requiere una cuenta de Instagram Business o Creator vinculada a una Página de Facebook de tu agencia.
          </p>
          <a
            href="/api/integrations/instagram/connect"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#B80F0A] px-6 text-sm font-semibold text-white hover:bg-[#990B08]"
          >
            <Instagram className="h-4 w-4" />
            Conectar Instagram Business
          </a>
        </div>
      )}
    </section>
  );
}
