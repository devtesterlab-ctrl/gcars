import { ArrowDown } from "lucide-react";
import { QuoteForm } from "@/components/quoter/QuoteForm";

export function QuoterView({
  domain,
  agencyName,
  isFirst = true,
}: {
  domain: string;
  agencyName: string;
  isFirst?: boolean;
}) {
  return (
    <>
      <section
        className={`relative overflow-hidden bg-[#0B0B0D] text-white ${
          isFirst ? "pb-20 pt-28 sm:pb-24 sm:pt-32" : "pb-20 pt-16 sm:pb-24 sm:pt-20"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(184,15,10,0.28),transparent_72%)]"
        />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
            Cotizador online
          </p>
          {isFirst ? (
            <h1 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] tracking-tight text-white">
              ¿Querés vender tu auto rápido y sin vueltas?{" "}
              <span className="font-serif tracking-wide text-[#E6392E]">Cotizalo hoy.</span>
            </h1>
          ) : (
            <h2 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] tracking-tight text-white">
              ¿Querés vender tu auto rápido y sin vueltas?{" "}
              <span className="font-serif tracking-wide text-[#E6392E]">Cotizalo hoy.</span>
            </h2>
          )}
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-300">
            Completá los datos en 1 minuto y recibí una propuesta personalizada de {agencyName}.
          </p>
          <div className="mt-8 flex justify-center">
            <a
              href="#cotizar"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#B80F0A] px-7 py-3 text-sm font-semibold text-white hover:bg-[#990B08]"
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
