"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink, Lock, MessageCircle, Share2 } from "lucide-react";

interface ShareCatalogProps {
  url: string;
  agencyName: string;
  /** false si el dominio de producción todavía no está configurado (la dirección sería de prueba). */
  configured: boolean;
  canDownloadQr?: boolean;
}

type ToDataURL = (
  text: string,
  options?: { width?: number; margin?: number; color?: { dark?: string; light?: string } },
) => Promise<string>;

const BUTTON_CLASS =
  "flex h-11 items-center justify-center gap-2 rounded-full border border-[#D9E2E8] bg-white px-4 text-xs font-semibold text-[#050505] hover:border-black/30";

export function ShareCatalog({ url, agencyName, configured, canDownloadQr = true }: ShareCatalogProps) {
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [canShare, setCanShare] = useState(false);

  const message = `Mirá los autos de ${agencyName}: ${url}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const mod = (await import("qrcode")) as unknown as { toDataURL?: ToDataURL; default?: { toDataURL?: ToDataURL } };
        const toDataURL = mod.toDataURL ?? mod.default?.toDataURL;
        if (!toDataURL) return;
        const dataUrl = await toDataURL(url, { width: 512, margin: 2, color: { dark: "#141312", light: "#ffffff" } });
        if (!cancelled) setQr(dataUrl);
      } catch (error) {
        console.error("[qr] No se pudo generar el código", error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copiá este link:", url);
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: agencyName, text: message, url });
    } catch {
      // El usuario cerró el menú de compartir: no hay nada que hacer.
    }
  }

  return (
    <section
      aria-labelledby="share-title"
      className="space-y-5 rounded-3xl border border-black/5 bg-white p-6 shadow-sm"
    >
      <div className="space-y-1">
        <h2 id="share-title" className="font-display text-xl text-[#050505]">
          Tu catálogo público
        </h2>
        <p className="text-sm text-[#2F3437]">
          Este es el link que tenés que compartir con tus clientes. Muestra solo los autos disponibles y reservados.
        </p>
      </div>

      {!configured ? (
        <p role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
          Esta dirección es de prueba: todavía no está configurado tu dominio de producción. Revisá la variable
          NEXT_PUBLIC_ROOT_DOMAIN en Vercel y volvé a desplegar.
        </p>
      ) : null}

      <div className="flex gap-2">
        <input
          readOnly
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          aria-label="Link de tu catálogo"
          className="h-11 min-w-0 flex-1 rounded-xl border border-[#D9E2E8] bg-[#F3F5F7] px-4 text-sm text-[#050505] outline-none focus:border-[#2F3437]"
        />
        <button
          type="button"
          onClick={() => void copy()}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#1C1C21] px-5 text-xs font-semibold text-white hover:bg-[#0B0B0D]"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={BUTTON_CLASS}>
          <MessageCircle className="h-4 w-4 text-[#25D366]" /> Enviar por WhatsApp
        </a>
        {canShare ? (
          <button type="button" onClick={() => void nativeShare()} className={BUTTON_CLASS}>
            <Share2 className="h-4 w-4 text-[#050505]" /> Compartir…
          </button>
        ) : null}
        <a href={url} target="_blank" rel="noopener noreferrer" className={BUTTON_CLASS}>
          <ExternalLink className="h-4 w-4 text-[#050505]" /> Abrir catálogo
        </a>
      </div>

      {canDownloadQr && qr ? (
        <div className="flex items-center gap-4 rounded-2xl border border-[#D9E2E8] bg-[#F3F5F7]/60 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Código QR de tu catálogo" className="h-28 w-28 shrink-0 rounded-xl bg-white p-1" />
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#050505]">Código QR</p>
            <p className="text-xs leading-relaxed text-[#2F3437]">
              Imprimilo y pegalo en la vidriera, en el mostrador o en tus tarjetas: quien lo escanea con el celular
              abre tu catálogo.
            </p>
            <a href={qr} download="qr-catalogo.png" className={`${BUTTON_CLASS} w-fit`}>
              <Download className="h-4 w-4" /> Descargar QR
            </a>
          </div>
        </div>
      ) : !canDownloadQr ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-4 text-xs text-[#2F3437]">
          <span>
            El <strong>código QR descargable</strong> para vidriera y mostrador está disponible desde Plan <strong>Plus</strong>.
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2F3437]">
            <Lock className="h-3 w-3" /> Plan Plus / Pro
          </span>
        </div>
      ) : null}
    </section>
  );
}
