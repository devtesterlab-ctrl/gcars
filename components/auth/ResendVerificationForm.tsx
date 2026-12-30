"use client";

import { useActionState } from "react";
import { Loader2, Mail } from "lucide-react";
import { resendVerificationEmailAction } from "@/app/verify-email/actions";

export function ResendVerificationForm({ compact = false }: { compact?: boolean }) {
  const [state, formAction, pending] = useActionState(resendVerificationEmailAction, null);

  return (
    <form action={formAction} className={compact ? "space-y-2.5" : "space-y-3"}>
      <label className="block space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
          Reenviar email de confirmación
        </span>
        <div className="flex gap-2">
          <input
            name="email"
            type="email"
            required
            placeholder="tu@email.com"
            className="h-10 min-w-0 flex-1 rounded-xl border border-[#D9E2E8] bg-white px-3 text-sm text-[#050505] outline-none focus:border-[#2F3437]"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#050505] px-4 text-xs font-semibold text-white hover:bg-[#2F3437] disabled:opacity-50"
          >
            {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
            Reenviar
          </button>
        </div>
      </label>

      {state ? (
        <p
          role={state.sent ? "status" : "alert"}
          className={`rounded-xl p-2.5 text-xs font-medium ${
            state.sent ? "bg-[#F3F5F7] text-[#151515]" : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
