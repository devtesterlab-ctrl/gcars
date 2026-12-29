"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Instagram, Loader2, Lock, Unlink } from "lucide-react";

interface InstagramIntegrationCardProps {
  allowInstagram?: boolean;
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
  allowInstagram = true,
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

  if (!allowInstagram) {
    return (
      <section className="space-y-3 rounded-3xl border border-[#D9E2E8] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
              <Instagram className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg text-[#050505]">Instagram Business</h2>
              <p className="text-xs text-[#2F3437]">Publicación directa de autos en tu feed</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F5F7] px-3 py-1 text-[11px] font-semibold text-[#2F3437]">
            <Lock className="h-3 w-3" /> Plan Pro
          </span>
        </div>
        <p className="rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
          La integración con <strong>Instagram Business</strong> es exclusiva del plan <strong>Pro</strong>. Solicitá el upgrade desde el cartel superior para habilitarla.
        </p>
      </section>
    );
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
            className={`rounded-full px-3 py-1 ${ isExpired ? "bg-[#050505]/15" : "bg-emerald-100" }`}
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
          className="rounded-xl border border-[#2F3437]/30 bg-[#050505]/10 p-3"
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
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-black/30"
            >
              <ExternalLink className="h-4 w-4" />
              {isExpired || expiresSoon ? "Reconectar cuenta" : "Cambiar cuenta"}
            </a>
            <button
              type="button"
              disabled={pending}
              onClick={disconnect}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#2F3437]/40 bg-white px-4 text-xs font-semibold text-[#2F3437] hover:bg-[#050505]/10 disabled:opacity-50"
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
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#050505] px-6 text-sm font-semibold text-white hover:bg-[#2F3437]"
          >
            <Instagram className="h-4 w-4" />
            Conectar Instagram Business
          </a>
        </div>
      )}
    </section>
  );
}
