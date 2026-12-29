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

export function AboutSection({
  agencyName,
  aboutText = null,
  businessHours = null,
}: {
  agencyName: string;
  aboutText?: string | null;
  businessHours?: string | null;
}) {
  return (
    <section
      id="quienes-somos"
      className="scroll-mt-20 border-t border-black/10 py-20 sm:py-24"
      style={{ backgroundColor: "var(--site-bg, #ffffff)", color: "var(--site-text, #151515)" }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p
              className="text-xs font-bold uppercase tracking-[0.16em]"
              style={{ color: "var(--brand-primary, #2F3437)" }}
            >
              Quiénes somos
            </p>
            <h2 className="mt-2 font-display text-4xl leading-[1.08] tracking-tight sm:text-5xl">
              Una forma más directa y segura de{" "}
              <span className="font-serif italic" style={{ color: "var(--brand-primary, #2F3437)" }}>
                operar con tu auto
              </span>
            </h2>
            {aboutText ? (
              <p className="mt-5 max-w-[65ch] whitespace-pre-line text-base leading-relaxed opacity-85">
                {aboutText}
              </p>
            ) : (
              <>
                <p className="mt-5 max-w-[65ch] text-base leading-relaxed opacity-85">
                  En <strong className="font-semibold">{agencyName}</strong> nos alejamos
                  del esquema frío e impersonal de las concesionarias abiertas. Priorizamos la atención
                  personalizada, en un ambiente cuidado y tranquilo.
                </p>
                <p className="mt-4 max-w-[65ch] text-base leading-relaxed opacity-85">
                  Nuestra prioridad es la confianza: escuchamos lo que necesitás, trabajamos con
                  transparencia y te acercamos propuestas reales sin presiones.
                </p>
              </>
            )}
            {businessHours ? (
              <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-black/10 bg-black/[0.03] px-4 py-2.5 text-sm">
                <Clock className="h-4 w-4 shrink-0" style={{ color: "var(--brand-primary, #050505)" }} />
                <span>
                  <strong>Horarios:</strong> {businessHours}
                </span>
              </div>
            ) : null}
          </div>

          <div className="divide-y divide-black/10 border-y border-black/10 lg:col-span-7">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-start gap-4 py-6">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#050505] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold">{pillar.title}</h3>
                    <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed opacity-80 sm:text-base">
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
