import { Clock, Handshake, ShieldCheck } from "lucide-react";

const PILLARS = [
  {
    icon: Clock,
    title: "Tasación clara en el día",
    description:
      "Evaluamos tu vehículo con referencias reales de mercado para darte una respuesta ágil y concreta, sin hacerte perder tiempo.",
  },
  {
    icon: ShieldCheck,
    title: "Privacidad y seguridad en cada visita",
    description:
      "Trabajamos con atención personalizada y cita previa para que revises o entregues tu vehículo con total tranquilidad.",
  },
  {
    icon: Handshake,
    title: "Trato directo hasta cerrar la operación",
    description:
      "Hablás directamente con quienes deciden y te acompañamos en cada paso para que compres o vendas sin intermediarios.",
  },
];

export function AboutSection({ agencyName }: { agencyName: string }) {
  return (
    <section id="quienes-somos" className="scroll-mt-20 border-t border-[#E4E4E7] bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B80F0A]">
              Quiénes somos
            </p>
            <h2 className="mt-2 font-display text-3xl leading-[1.1] tracking-tight text-[#0B0B0D] sm:text-4xl">
              Una forma más directa y segura de{" "}
              <span className="font-serif tracking-wide text-[#B80F0A]">operar con tu auto</span>
            </h2>
            <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-[#52525B]">
              En <strong className="font-semibold text-[#0B0B0D]">{agencyName}</strong> nos alejamos
              del esquema frío e impersonal de las concesionarias abiertas. Priorizamos la atención
              personalizada, en un ambiente cuidado y tranquilo.
            </p>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#52525B]">
              Nuestra prioridad es la confianza: escuchamos lo que necesitás, trabajamos con
              transparencia y te acercamos propuestas reales sin presiones.
            </p>
          </div>

          <div className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7] lg:col-span-7">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-start gap-4 py-6">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#B80F0A]/10 text-[#B80F0A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0B0B0D]">{pillar.title}</h3>
                    <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-[#52525B] sm:text-base">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
