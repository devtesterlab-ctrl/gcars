"use client";

import { useState } from "react";
import { Calculator, ChevronDown } from "lucide-react";
import { BRAND_BUTTON_STYLE } from "@/components/catalog/brand-style";
import { formatPrice } from "@/lib/vehicle-ui";
import type { CurrencyValue } from "@/lib/validators/vehicle";

interface FinanceCalculatorProps {
  price: number;
  currency: CurrencyValue;
}

const QUICK_PERCENTAGES = [20, 30, 40, 50] as const;

export function FinanceCalculator({ price, currency }: FinanceCalculatorProps) {
  const step = currency === "USD" ? 100 : 50_000;
  const max = Math.max(step, Math.floor((price * 0.9) / step) * step);
  const roundToStep = (value: number) => Math.min(max, Math.max(0, Math.round(value / step) * step));

  const [downPayment, setDownPayment] = useState(() => roundToStep(price * 0.3));
  const [expanded, setExpanded] = useState(true);

  const remaining = Math.max(0, price - downPayment);
  const percentage = price > 0 ? Math.round((downPayment / price) * 100) : 0;

  return (
    <section
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
      aria-labelledby="finance-title"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between px-5 py-4 text-left sm:px-6"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
            <Calculator className="h-4 w-4" />
          </div>
          <h2 id="finance-title" >
            Simulador de anticipo
          </h2>
        </div>
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded ? (
        <div className="space-y-4 border-t border-slate-100 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="down-payment" >
                Entrega inicial
              </label>
              <output htmlFor="down-payment" >
                {formatPrice(downPayment, currency)}
              </output>
            </div>

            <input
              id="down-payment"
              type="range"
              min={0}
              max={max}
              step={step}
              value={downPayment}
              onChange={(event) => setDownPayment(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200"
              style={{ accentColor: "var(--brand-primary)" }}
            />

            <ul className="grid grid-cols-4 gap-2 pt-1">
              {QUICK_PERCENTAGES.map((value) => {
                const target = roundToStep((price * value) / 100);
                const selected = target === downPayment;
                return (
                  <li key={value}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDownPayment(target)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 transition-all hover:border-slate-300"
                      style={selected ? BRAND_BUTTON_STYLE : undefined}
                    >
                      {value}%
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <dl className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt>Anticipo</dt>
              <dd className="mt-0.5">{percentage}%</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt>Saldo restante</dt>
              <dd className="mt-0.5">
                {formatPrice(remaining, currency)}
              </dd>
            </div>
          </dl>

          <p>
            Cálculo orientativo sin carácter de oferta. Sujeto a evaluación crediticia y condiciones vigentes de la agencia.
          </p>
        </div>
      ) : null}
    </section>
  );
}
