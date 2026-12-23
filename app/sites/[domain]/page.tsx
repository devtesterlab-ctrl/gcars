import { ArrowDown, BadgeDollarSign, Handshake, RefreshCw, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { AboutSection } from "@/components/catalog/AboutSection";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { QuoterView } from "@/components/quoter/QuoterSection";
import { getPublicVehicles } from "@/lib/public-vehicle";
import { getTenantByDomain } from "@/lib/tenant";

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

  return (
    <main className="bg-[#F2F2F2]">
      {tenant.hasQuoter ? (
        <QuoterView domain={domain} agencyName={tenant.name} isFirst={true} />
      ) : null}

      {tenant.hasCatalog ? (
        <>
          <section
            className={`relative overflow-hidden bg-[#0B0B0D] text-white ${
              catalogIsFirst ? "pb-24 pt-28 sm:pb-28 sm:pt-32" : "pb-24 pt-16 sm:pb-28 sm:pt-20"
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(184,15,10,0.28),transparent_72%)]"
            />
            <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Stock seleccionado
              </p>
              {catalogIsFirst ? (
                <h1 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] tracking-tight text-white">
                  Buscá tu nuevo <span className="font-serif tracking-wide text-[#E6392E]">usado.</span>
                </h1>
              ) : (
                <h2 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] tracking-tight text-white">
                  Buscá tu nuevo <span className="font-serif tracking-wide text-[#E6392E]">usado.</span>
                </h2>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <a
                  href="#catalogo"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#B80F0A] px-7 py-3 text-sm font-semibold text-white hover:bg-[#990B08]"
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
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#B80F0A]/10 text-[#B80F0A]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B0B0D]">Usados seleccionados</h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">Documentación al día y revisión mecánica.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#B80F0A]/10 text-[#B80F0A]">
                  <RefreshCw className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B0B0D]">Tomamos tu usado</h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">Cotización transparente como parte de pago.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#B80F0A]/10 text-[#B80F0A]">
                  <BadgeDollarSign className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B0B0D]">Financiación a medida</h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">Créditos prendarios y cuotas flexibles.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#B80F0A]/10 text-[#B80F0A]">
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
            <CatalogBrowser vehicles={vehicles} />
          </section>
        </>
      ) : null}

      <AboutSection agencyName={tenant.name} />
    </main>
  );
}
