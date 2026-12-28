import { ArrowDown } from "lucide-react";
import { QuoteForm } from "@/components/quoter/QuoteForm";

export function QuoterView({
  domain,
  agencyName,
  isFirst = true,
  heroImageUrl = null,
  heroTitle = null,
}: {
  domain: string;
  agencyName: string;
  isFirst?: boolean;
  heroImageUrl?: string | null;
  heroTitle?: string | null;
}) {
  const titleNode = heroTitle?.trim() || "¿Querés vender tu auto rápido y sin vueltas? Cotizalo hoy.";

  return (
    <>
      <section
        className={`relative flex min-h-[420px] items-center overflow-hidden bg-[#050505] text-white sm:min-h-[460px] ${
          isFirst ? "pb-20 pt-28 sm:pb-24 sm:pt-32" : "pb-20 pt-20 sm:pb-24 sm:pt-24"
        }`}
      >
        {heroImageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImageUrl}
              alt={`Cotizador de ${agencyName}`}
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
            Cotizador online
          </p>
          {isFirst ? (
            <h1 className="mx-auto mt-3 max-w-4xl font-display text-[clamp(1.85rem,4vw,3.25rem)] leading-[1.08] tracking-tight text-white">
              {titleNode}
            </h1>
          ) : (
            <h2 className="mx-auto mt-3 max-w-4xl font-display text-[clamp(1.85rem,4vw,3.25rem)] leading-[1.08] tracking-tight text-white">
              {titleNode}
            </h2>
          )}
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#D9E2E8]/85">
            Completá los datos en 1 minuto y recibí una propuesta personalizada de {agencyName}.
          </p>
          <div className="mt-8 flex justify-center">
            <a
              href="#cotizar"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--brand-primary, #ffffff)",
                color: "var(--brand-primary-foreground, #050505)",
              }}
            >
              Cotizar mi auto
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <QuoteForm domain={domain} agencyName={agencyName} />
    </>
  );
}
