import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[50dvh] items-center justify-center">
      <Loader2 className="h-7 w-7 animate-spin text-[#050505]" aria-label="Cargando…" />
    </div>
  );
}
