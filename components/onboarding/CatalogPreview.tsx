import { readableTextColor, safeBrandColor } from "@/lib/color";

interface CatalogPreviewProps {
  name: string;
  logoUrl: string | null;
  color: string;
  city: string;
  hasWhatsapp: boolean;
}

export function CatalogPreview({ name, logoUrl, color, city, hasWhatsapp }: CatalogPreviewProps) {
  const brand = safeBrandColor(color);
  const foreground = readableTextColor(brand);
  const displayName = name.trim() || "Tu agencia";
  const brandStyle = { backgroundColor: brand, color: foreground, borderColor: brand };

  return (
    <div
      aria-label="Vista previa del catálogo"
      className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border border-slate-200/90 shadow-sm bg-white"
    >
      <div className="h-1" style={{ backgroundColor: brand }} />

      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-white p-3">
        <div className="flex min-w-0 items-center gap-2">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" className="h-7 w-7 shrink-0 rounded-lg border border-slate-200/80 bg-white object-contain p-0.5" />
          ) : (
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={brandStyle}>
              {displayName.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="truncate">{displayName}</span>
        </div>
        {hasWhatsapp ? (
          <span className="shrink-0 rounded-full px-2.5 py-0.5" style={brandStyle}>
            WhatsApp
          </span>
        ) : null}
      </div>

      <div className="space-y-3 p-3.5">
        <div>
          <p>Vehículos disponibles</p>
          <p>
            {city.trim() ? `Unidades en ${city.trim()}. ` : ""}Consultá por WhatsApp.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs">
          <div className="relative aspect-[16/10] bg-slate-200/70">
            <span className="absolute left-2.5 top-2 rounded-full px-2 py-0.5" style={brandStyle}>
              DESTACADO
            </span>
          </div>
          <div className="space-y-2 p-3">
            <div>
              <p>Toyota Corolla</p>
              <p>
                2021 · 48.500 km · Automática
              </p>
            </div>
            <div className="border-t border-slate-100 pt-2">
              <p>USD 22.900</p>
            </div>
            <span className="block rounded-lg py-1.5 text-center" style={brandStyle}>
              Consultar por WhatsApp
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
