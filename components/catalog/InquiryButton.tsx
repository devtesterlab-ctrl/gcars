import { MessageCircle } from "lucide-react";

interface InquiryButtonProps {
  whatsappUrl: string | null;
  priceLabel: string;
}

export function InquiryButton({ whatsappUrl, priceLabel }: InquiryButtonProps) {
  if (!whatsappUrl) {
    return (
      <p className="rounded-2xl border border-[#E4E4E7] bg-[#F2F2F2] p-3.5 text-center text-xs font-medium text-[#52525B]">
        Esta agencia todavía no configuró su número de WhatsApp.
      </p>
    );
  }

  return (
    <>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#B80F0A] px-5 text-sm font-semibold text-white hover:bg-[#990B08]"
      >
        <MessageCircle className="h-4 w-4" />
        Consultar por WhatsApp
      </a>

      {/* Barra fija en móvil para consultar rápido */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[#E4E4E7] bg-white px-4 py-3 lg:hidden">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">Precio</p>
          <p className="truncate text-lg font-bold text-[#0B0B0D] tabular-nums">
            {priceLabel}
          </p>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#B80F0A] px-5 text-sm font-semibold text-white hover:bg-[#990B08]"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </>
  );
}
