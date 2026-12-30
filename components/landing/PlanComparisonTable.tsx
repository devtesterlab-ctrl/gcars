import Link from "next/link";
import { Check, Minus } from "lucide-react";

type CellValue = string | boolean;

interface ComparisonRow {
  feature: string;
  starter: CellValue;
  plus: CellValue;
  pro: CellValue;
}

const ROWS: ComparisonRow[] = [
  { feature: "Autos activos en catálogo", starter: "Hasta 6", plus: "Hasta 20", pro: "Hasta 45" },
  { feature: "Fotos por vehículo", starter: "Hasta 2", plus: "Hasta 5", pro: "Hasta 10 + Video 10s" },
  { feature: "Autos destacados", starter: false, plus: "Hasta 5", pro: "Sin límite" },
  { feature: "Etiquetas comerciales en cards", starter: false, plus: true, pro: true },
  { feature: "Cotizador (avisos por mail / día)", starter: "1 por día", plus: "5 por día", pro: "Hasta 20 por día" },
  { feature: "Código QR descargable para vidriera", starter: false, plus: true, pro: true },
  { feature: "Exportar consultas a CSV", starter: false, plus: true, pro: true },
  { feature: "Usuarios / vendedores", starter: "1", plus: "2", pro: "5" },
  { feature: "Prueba gratuita", starter: "5 días corridos", plus: false, pro: false },
  { feature: "Subdominio propio (.gzcars.com.ar)", starter: true, plus: true, pro: true },
  { feature: "Color de resalto personalizado", starter: true, plus: true, pro: true },
  { feature: "Logo propio en el encabezado", starter: false, plus: true, pro: true },
  { feature: "Imágenes de portada (Catálogo y Cotizador)", starter: false, plus: true, pro: true },
  { feature: "Instagram Business y placa Stories", starter: false, plus: false, pro: true },
  { feature: "Colores de fondo y texto libres", starter: false, plus: false, pro: true },
  { feature: "3 diseños de cards (Clásica, Minimal, Moderm)", starter: false, plus: false, pro: true },
  { feature: "Textos personalizados en ambos Heros", starter: false, plus: false, pro: true },
  { feature: "Quiénes somos y horarios editables", starter: false, plus: false, pro: true },
  { feature: "Marca blanca (sin pie GZCars)", starter: false, plus: false, pro: true },
  { feature: "Dominio propio (.com / .com.ar)*", starter: false, plus: false, pro: true },
];

function Cell({ value, highlight = false }: { value: CellValue; highlight?: boolean }) {
  if (typeof value === "boolean") {
    return value ? (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#151515] text-white">
        <Check className="h-3.5 w-3.5" />
      </span>
    ) : (
      <Minus className="mx-auto h-4 w-4 text-[#A6A6A6]" />
    );
  }
  return (
    <span className={`text-xs sm:text-sm ${highlight ? "font-semibold text-[#050505]" : "font-medium text-[#151515]"}`}>
      {value}
    </span>
  );
}

export function PlanComparisonTable() {
  const priceStarter = process.env.NEXT_PUBLIC_PRICE_STARTER ?? "$35.000";
  const pricePlus = process.env.NEXT_PUBLIC_PRICE_PLUS ?? "$55.000";
  const pricePro = process.env.NEXT_PUBLIC_PRICE_PRO ?? "$85.000";

  return (
    <section aria-labelledby="comparativa-planes" className="mt-14 sm:mt-16">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2F3437]">
          Comparativa de planes (Combo Catálogo + Cotizador)
        </p>
        <h3 id="comparativa-planes" className="mt-2 font-display text-2xl text-[#050505] sm:text-3xl">
          Elegí el plan según el tamaño de tu agencia
        </h3>
      </div>

      {/* Vista móvil: tarjetas apiladas sin scroll horizontal */}
      <div className="space-y-4 md:hidden">
        {(
          [
            { key: "starter", name: "Starter", price: priceStarter, sub: "6 autos · 5 días gratis", dark: false },
            { key: "plus", name: "Plus", price: pricePlus, sub: "20 autos", dark: false },
            { key: "pro", name: "Pro", price: pricePro, sub: "45 autos · Full", dark: true },
          ] as const
        ).map((tier) => (
          <article
            key={tier.key}
            className={`overflow-hidden rounded-3xl border shadow-sm ${
              tier.dark ? "border-[#050505] bg-[#050505] text-white" : "border-[#D9E2E8] bg-white text-[#050505]"
            }`}
          >
            <div className={`flex items-baseline justify-between gap-3 border-b px-5 py-4 ${tier.dark ? "border-white/15" : "border-[#D9E2E8] bg-[#F3F5F7]"}`}>
              <div>
                <h4 className="font-display text-xl">{tier.name}</h4>
                <p className={`text-xs ${tier.dark ? "text-[#D9E2E8]" : "text-[#2F3437]"}`}>{tier.sub}</p>
              </div>
              <p className="text-lg font-bold tabular-nums">{tier.price} <span className="text-xs font-normal opacity-75">/ mes</span></p>
            </div>
            <ul className={`divide-y px-5 py-2 text-xs ${tier.dark ? "divide-white/10" : "divide-[#D9E2E8]"}`}>
              {ROWS.map((row) => {
                const val = row[tier.key];
                return (
                  <li key={row.feature} className="flex items-center justify-between gap-3 py-2.5">
                    <span className={tier.dark ? "text-[#D9E2E8]" : "text-[#151515]"}>{row.feature}</span>
                    <span className="shrink-0 font-semibold">
                      {typeof val === "boolean" ? (
                        val ? (
                          <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${tier.dark ? "bg-white text-[#050505]" : "bg-[#151515] text-white"}`}>
                            <Check className="h-3 w-3" />
                          </span>
                        ) : (
                          <Minus className="h-4 w-4 text-[#A6A6A6]" />
                        )
                      ) : (
                        val
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
        <div className="space-y-3 rounded-3xl border border-[#D9E2E8] bg-white p-5 text-center">
          <p className="text-xs text-[#2F3437]">
            * El dominio propio (.com / .com.ar) está a cargo del cliente. Desde GZCars te asesoramos en la compra y configuración DNS.
          </p>
          <Link
            href="/register"
            className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[#050505] px-6 text-xs font-semibold text-white hover:bg-[#2F3437]"
          >
            Probar 5 días gratis en Starter
          </Link>
        </div>
      </div>

      {/* Vista escritorio: tabla comparativa */}
      <div className="hidden overflow-x-auto rounded-3xl border border-[#D9E2E8] bg-white shadow-sm md:block">
        <table className="w-full min-w-[600px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#D9E2E8] bg-[#F3F5F7]">
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
                Funcionalidad
              </th>
              <th className="px-4 py-4 text-center">
                <span className="block font-display text-lg text-[#050505]">Starter</span>
                <span className="mt-0.5 block text-base font-bold text-[#050505] tabular-nums">{priceStarter} / mes</span>
                <span className="text-[11px] font-medium text-[#2F3437]">6 autos · 5 días gratis</span>
              </th>
              <th className="px-4 py-4 text-center">
                <span className="block font-display text-lg text-[#050505]">Plus</span>
                <span className="mt-0.5 block text-base font-bold text-[#050505] tabular-nums">{pricePlus} / mes</span>
                <span className="text-[11px] font-medium text-[#2F3437]">20 autos</span>
              </th>
              <th className="bg-[#050505] px-4 py-4 text-center text-white">
                <span className="block font-display text-lg">Pro</span>
                <span className="mt-0.5 block text-base font-bold text-white tabular-nums">{pricePro} / mes</span>
                <span className="text-[11px] font-medium text-[#D9E2E8]">45 autos · Full</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D9E2E8]">
            {ROWS.map((row) => (
              <tr key={row.feature} className="hover:bg-[#F3F5F7]/50">
                <td className="px-6 py-3.5 text-xs font-medium text-[#151515] sm:text-sm">{row.feature}</td>
                <td className="px-4 py-3.5 text-center">
                  <Cell value={row.starter} />
                </td>
                <td className="px-4 py-3.5 text-center">
                  <Cell value={row.plus} />
                </td>
                <td className="bg-[#F3F5F7]/70 px-4 py-3.5 text-center">
                  <Cell value={row.pro} highlight />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-[#D9E2E8] bg-[#F3F5F7]/60">
              <td className="px-6 py-4 text-xs text-[#2F3437]">
                * El dominio propio (.com / .com.ar) está a cargo del cliente. Desde GZCars te asesoramos en la compra y configuración DNS.
              </td>
              <td className="px-4 py-4 text-center" colSpan={3}>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[#050505] px-6 text-xs font-semibold text-white hover:bg-[#2F3437]"
                >
                  Probar 5 días gratis en Starter
                </Link>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
