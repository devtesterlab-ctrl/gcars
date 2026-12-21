import Link from "next/link";
import { CarFront } from "lucide-react";

export default function SiteNotFound() {
  return (
    <main className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <CarFront className="h-7 w-7" />
      </div>
      <h1>
        No encontramos este vehículo
      </h1>
      <p>
        Puede que ya se haya vendido o que el enlace esté incompleto.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex h-11 items-center rounded-xl px-6 shadow-2xs transition-opacity hover:opacity-90"
      >
        Ver todos los vehículos
      </Link>
    </main>
  );
}
