import type { ReactNode } from "react";
import Link from "next/link";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl space-y-6 px-6 py-10">
      <Link href="/" className="inline-flex h-11 items-center">
        ← Volver al inicio
      </Link>
      <header className="space-y-1">
        <h1>{title}</h1>
        <p>Última actualización: {updated}</p>
      </header>
      <div className="space-y-6">{children}</div>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
