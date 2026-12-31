import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Instagram, MapPin, Phone } from "lucide-react";
import { SiteNavbar } from "@/components/catalog/SiteNavbar";
import { readableTextColor, safeBrandColor } from "@/lib/color";
import { canCustomizeLogo, canCustomizeTheme, hasFooterMap, isWhiteLabel } from "@/lib/plan-config";
import { getTenantOrigin } from "@/lib/site-url";
import { getTenantByDomain } from "@/lib/tenant";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "@/lib/whatsapp";

type LayoutParams = { params: Promise<{ domain: string }> };

export async function generateMetadata({ params }: LayoutParams): Promise<Metadata> {
  const { domain } = await params;
  const tenant = await getTenantByDomain(domain);
  if (!tenant) return { title: "Catálogo no encontrado" };

  const origin = getTenantOrigin(tenant);
  const title = `${tenant.name} · Autos usados`;
  const description = `Catálogo de autos usados de ${tenant.name}${tenant.city ? ` en ${tenant.city}` : ""}. Consultá por WhatsApp.`;

  return {
    metadataBase: new URL(origin),
    title: { default: title, template: `%s · ${tenant.name}` },
    description,
    icons: tenant.logoUrl ? { icon: tenant.logoUrl } : undefined,
    openGraph: {
      type: "website",
      siteName: tenant.name,
      locale: "es_AR",
      url: origin,
      title,
      description,
      images: tenant.logoUrl ? [{ url: tenant.logoUrl }] : undefined,
    },
  };
}

export async function generateViewport({ params }: LayoutParams): Promise<Viewport> {
  const { domain } = await params;
  const tenant = await getTenantByDomain(domain);
  return { themeColor: safeBrandColor(tenant?.primaryColor) };
}

export default async function SiteLayout({ children, params }: { children: ReactNode } & LayoutParams) {
  const { domain } = await params;
  const tenant = await getTenantByDomain(domain);
  if (!tenant) notFound();

  const brand = safeBrandColor(tenant.primaryColor);
  const customTheme = canCustomizeTheme(tenant.plan);
  const customBg = customTheme && tenant.backgroundColor ? tenant.backgroundColor : "#F3F5F7";
  const customText = customTheme && tenant.textColor ? tenant.textColor : "#151515";
  const style = {
    "--brand-primary": brand,
    "--brand-primary-foreground": readableTextColor(brand),
    "--site-bg": customBg,
    "--site-text": customText,
    backgroundColor: customBg,
    color: customText,
  } as CSSProperties;

  const whatsappNumber = normalizeWhatsappNumber(tenant.whatsappNumber);
  const whatsappUrl = whatsappNumber
    ? buildWhatsappUrl(whatsappNumber, `Hola ${tenant.name}! Vi su catálogo y quiero hacer una consulta.`)
    : null;

  const instagram = (tenant.instagramHandle ?? "").replace(/^@/, "").replace(/[^A-Za-z0-9._]/g, "");
  const mapsQuery = [tenant.address, tenant.city].filter(Boolean).join(", ");
  const showFooterMap = hasFooterMap(tenant.plan) && Boolean(mapsQuery);

  return (
    <div style={style} className="flex min-h-dvh flex-col">
      <SiteNavbar
        agencyName={tenant.name}
        city={tenant.city}
        logoUrl={canCustomizeLogo(tenant.plan) ? tenant.logoUrl : null}
        hasCatalog={tenant.hasCatalog}
        hasQuoter={tenant.hasQuoter}
        whatsappUrl={whatsappUrl}
      />

      <div className="flex-1">{children}</div>

      <footer className="border-t border-white/10 bg-[#0B0B0D] text-zinc-300">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6">
          <div className={`grid gap-10 ${showFooterMap ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
            <div>
              <Link href="/" className="font-display text-2xl tracking-tight text-white">
                {tenant.name}
              </Link>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">
                Catálogo digital y atención directa{tenant.city ? ` en ${tenant.city}` : ""}.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Navegación</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/" className="hover:text-white">
                    Inicio
                  </Link>
                </li>
                {tenant.hasQuoter ? (
                  <li>
                    <Link href="/#cotizar" className="hover:text-white">
                      Cotizá tu auto
                    </Link>
                  </li>
                ) : null}
                {tenant.hasCatalog ? (
                  <li>
                    <Link href="/#catalogo" className="hover:text-white">
                      Catálogo
                    </Link>
                  </li>
                ) : null}
                <li>
                  <Link href="/#quienes-somos" className="hover:text-white">
                    Quiénes somos
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Contacto</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
                {mapsQuery ? (
                  <li>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(mapsQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-2 hover:text-white"
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--brand-primary, #A6A6A6)" }} />
                      <span>{mapsQuery}</span>
                    </a>
                  </li>
                ) : null}
                {tenant.whatsappNumber ? (
                  <li className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0" style={{ color: "var(--brand-primary, #A6A6A6)" }} />
                    {whatsappUrl ? (
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                        {tenant.whatsappNumber}
                      </a>
                    ) : (
                      <span>{tenant.whatsappNumber}</span>
                    )}
                  </li>
                ) : null}
                {instagram ? (
                  <li className="flex items-center gap-2">
                    <Instagram className="h-4 w-4 shrink-0" style={{ color: "var(--brand-primary, #A6A6A6)" }} />
                    <a
                      href={`https://instagram.com/${instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white"
                    >
                      @{instagram}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>

            {showFooterMap ? (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Ubicación</h3>
                <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
                  <iframe
                    title={`Mapa de ${tenant.name}`}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(mapsQuery)}&output=embed`}
                    className="h-44 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
            <p className="tabular-nums">
              © {new Date().getFullYear()} {tenant.name}. Todos los derechos reservados.
            </p>
            {!isWhiteLabel(tenant.plan) ? (
              <p>
                Impulsado por{" "}
                <a href="https://gzcars.com.ar" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  GZCars
                </a>
              </p>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
}
