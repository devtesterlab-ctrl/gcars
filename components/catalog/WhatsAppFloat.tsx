import { MessageCircle } from "lucide-react";

export function WhatsAppFloat({ href, agencyName }: { href: string; agencyName: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Consultar por WhatsApp con ${agencyName}`}
      className="fixed bottom-20 right-4 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:bg-[#1EBE5D] active:scale-95 sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
