import { ArrowDown, BadgeDollarSign, Handshake, RefreshCw, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { AboutSection } from "@/components/catalog/AboutSection";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { QuoterView } from "@/components/quoter/QuoterSection";
import {
  canCustomizeAbout,
  canCustomizeCardStyle,
  canCustomizeHero,
  canCustomizeHeroText,
  canCustomizeTheme,
} from "@/lib/plan-config";
import { getPublicVehicles } from "@/lib/public-vehicle";
import { getTenantByDomain } from "@/lib/tenant";
import type { CardStyle } from "@/lib/validators/settings";

/**
 * No lee searchParams ni headers: el filtrado ocurre en el cliente sobre la lista completa,
 * así la página puede cachearse y servirse estática hasta que la agencia edite algo.
 */
export default async function SiteHomePage({ params }: { params: Promise<{ domain: string }> }) {
  const { domain } = await params;
  const tenant = await getTenantByDomain(domain);
  if (!tenant) notFound();

  if (!tenant.hasCatalog && !tenant.hasQuoter) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-3xl border border-black/5 bg-white p-8 shadow-sm">
          <h1 className="font-display text-2xl text-[#0B0B0D]">{tenant.name}</h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Este sitio todavía no tiene módulos públicos habilitados.
          </p>
        </div>
      </main>
    );
  }

  const vehicles = tenant.hasCatalog ? await getPublicVehicles(tenant.id) : [];
  const catalogIsFirst = tenant.hasCatalog && !tenant.hasQuoter;
  const allowHero = canCustomizeHero(tenant.plan);
  const allowAbout = canCustomizeAbout(tenant.plan);
  const aboutText = allowAbout ? tenant.aboutText?.trim() || null : null;
  const businessHours = allowAbout ? tenant.businessHours?.trim() || null : null;
  const allowHeroText = canCustomizeHeroText(tenant.plan);
  const catalogHeroUrl = allowHero ? tenant.catalogHeroUrl : null;
  const quoterHeroUrl = allowHero ? (tenant.quoterHeroUrl ?? tenant.catalogHeroUrl) : null;
  const catalogHeroTitle = allowHeroText ? tenant.catalogHeroTitle?.trim() || null : null;
  const quoterHeroTitle = allowHeroText ? tenant.quoterHeroTitle?.trim() || null : null;
  const cardStyle = (canCustomizeCardStyle(tenant.plan) ? tenant.cardStyle : "classic") as CardStyle;
  const customTheme = canCustomizeTheme(tenant.plan);

  const catalogTitleNode = catalogHeroTitle ?? "Buscá tu nuevo usado.";

  return (
    <main style={customTheme && tenant.backgroundColor ? { backgroundColor: tenant.backgroundColor } : undefined}>
      {tenant.hasQuoter ? (
        <QuoterView
          domain={domain}
          agencyName={tenant.name}
          isFirst={true}
          heroImageUrl={quoterHeroUrl}
          heroTitle={quoterHeroTitle}
        />
      ) : null}

      {tenant.hasCatalog ? (
        <>
          <section
            className={`relative flex min-h-[420px] items-center overflow-hidden bg-[#050505] text-white sm:min-h-[460px] ${
              catalogIsFirst ? "pb-20 pt-28 sm:pb-24 sm:pt-32" : "pb-20 pt-20 sm:pb-24 sm:pt-24"
            }`}
          >
            {catalogHeroUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={catalogHeroUrl}
                  alt={`Catálogo de ${tenant.name}`}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#050505]/70" />
              </>
            ) : (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(166,166,166,0.18),transparent_72%)]"
              />
            )}
            <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6A6A6]">
                Stock seleccionado
              </p>
              {catalogIsFirst ? (
                <h1 className="mx-auto mt-3 max-w-4xl font-display text-[clamp(1.85rem,4vw,3.25rem)] leading-[1.08] tracking-tight text-white">
                  {catalogTitleNode}
                </h1>
              ) : (
                <h2 className="mx-auto mt-3 max-w-4xl font-display text-[clamp(1.85rem,4vw,3.25rem)] leading-[1.08] tracking-tight text-white">
                  {catalogTitleNode}
                </h2>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <a
                  href="#catalogo"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--brand-primary, #ffffff)",
                    color: "var(--brand-primary-foreground, #050505)",
                  }}
                >
                  Ver vehículos
                  <ArrowDown className="h-4 w-4" />
                </a>
                {tenant.hasQuoter ? (
                  <a
                    href="#cotizar"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/25 bg-white/5 px-7 py-3 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    Cotizá tu auto
                  </a>
                ) : null}
              </div>
            </div>
          </section>

          {/* Barra de pilares superpuesta estilo showroom */}
          <div className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:px-6">
            <div className="grid gap-4 rounded-3xl border border-black/5 bg-white p-5 shadow-md sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B0B0D]">Usados seleccionados</h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">Documentación al día y revisión mecánica.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
                  <RefreshCw className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B0B0D]">Tomamos tu usado</h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">Cotización transparente como parte de pago.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
                  <BadgeDollarSign className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B0B0D]">Financiación a medida</h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">Créditos prendarios y cuotas flexibles.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
                  <Handshake className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B0B0D]">Consignaciones</h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">Gestionamos la venta de tu vehículo.</p>
                </div>
              </div>
            </div>
          </div>

          <section id="catalogo" className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
            <CatalogBrowser vehicles={vehicles} cardStyle={cardStyle} />
          </section>
        </>
      ) : null}

      <AboutSection agencyName={tenant.name} aboutText={aboutText} businessHours={businessHours} />
    </main>
  );
}
