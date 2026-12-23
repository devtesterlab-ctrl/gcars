"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Trash2 } from "lucide-react";
import {
  deleteTenantPermanently,
  sendOwnerPasswordReset,
  setTenantActive,
  setTenantCustomDomain,
  setTenantModules,
  setTenantPlan,
  updateTenantAdminNotes,
} from "@/app/admin/actions";
import { canUseCustomDomain, PLAN_LIMITS, type PlanValue } from "@/lib/plan-config";

interface TenantAdminActionsProps {
  tenantId: string;
  slug: string;
  plan: PlanValue;
  isActive: boolean;
  hasCatalog: boolean;
  hasQuoter: boolean;
  customDomain: string | null;
  adminNotes: string | null;
  planExpiresAt: string | null;
  hasOwner: boolean;
  isSelf: boolean;
}

type Message = { type: "ok" | "error"; text: string } | null;

const INPUT_CLASS =
  "h-12 w-full border border-neutral-300 bg-white px-3 outline-none focus:ring-4 focus:ring-neutral-900/10 focus:border-neutral-400 rounded-xl";

export function TenantAdminActions({
  tenantId,
  slug,
  plan,
  isActive,
  hasCatalog: initialHasCatalog,
  hasQuoter: initialHasQuoter,
  customDomain,
  adminNotes: initialNotes,
  planExpiresAt: initialExpiresAt,
  hasOwner,
  isSelf,
}: TenantAdminActionsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<Message>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanValue>(plan);
  const [hasCatalog, setHasCatalog] = useState(initialHasCatalog);
  const [hasQuoter, setHasQuoter] = useState(initialHasQuoter);
  const [domain, setDomain] = useState(customDomain ?? "");
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt ? initialExpiresAt.slice(0, 10) : "");
  const [showDelete, setShowDelete] = useState(false);
  const [confirmSlug, setConfirmSlug] = useState("");

  function run(action: () => Promise<{ ok: boolean; error?: string }>, success: string) {
    setMessage(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setMessage({ type: "error", text: result.error ?? "No se pudo completar la acción." });
        return;
      }
      setMessage({ type: "ok", text: success });
      router.refresh();
    });
  }

  function changePlan() {
    if (selectedPlan === plan) return;
    const downgradeNote = canUseCustomDomain(plan) && !canUseCustomDomain(selectedPlan) && customDomain
      ? " Se le va a quitar el dominio propio."
      : "";
    if (!window.confirm(`¿Cambiar el plan de ${PLAN_LIMITS[plan].label} a ${PLAN_LIMITS[selectedPlan].label}?${downgradeNote}`)) return;
    run(() => setTenantPlan({ tenantId, plan: selectedPlan }), "Plan actualizado.");
  }

  function toggleActive() {
    const next = !isActive;
    const text = next
      ? "¿Reactivar esta agencia?"
      : "¿Suspender esta agencia? Su equipo no va a poder ingresar y su catálogo público deja de verse.";
    if (!window.confirm(text)) return;
    run(() => setTenantActive({ tenantId, active: next }), next ? "Agencia reactivada." : "Agencia suspendida.");
  }

  function saveDomain() {
    run(() => setTenantCustomDomain({ tenantId, domain: domain.trim() ? domain.trim() : null }), "Dominio actualizado.");
  }

  function saveModules(nextCatalog: boolean, nextQuoter: boolean) {
    setHasCatalog(nextCatalog);
    setHasQuoter(nextQuoter);
    run(
      () => setTenantModules({ tenantId, hasCatalog: nextCatalog, hasQuoter: nextQuoter }),
      "Módulos habilitados actualizados.",
    );
  }

  function saveNotes() {
    run(
      () =>
        updateTenantAdminNotes({
          tenantId,
          adminNotes: notes.trim() ? notes.trim() : null,
          planExpiresAt: expiresAt ? expiresAt : null,
        }),
      "Notas y vencimiento guardados.",
    );
  }

  function sendReset() {
    if (!window.confirm("¿Enviar un email de recuperación de contraseña al dueño de esta agencia?")) return;
    setMessage(null);
    startTransition(async () => {
      const result = await sendOwnerPasswordReset({ tenantId });
      if (!result.ok) {
        setMessage({ type: "error", text: result.error });
        return;
      }
      setMessage({ type: "ok", text: `Link de recuperación enviado a ${result.data.email}.` });
      router.refresh();
    });
  }

  function deleteForever() {
    setMessage(null);
    startTransition(async () => {
      const result = await deleteTenantPermanently({ tenantId, confirmSlug });
      if (!result.ok) {
        setMessage({ type: "error", text: result.error });
        return;
      }
      router.push("/admin");
      router.refresh();
    });
  }

  return (
    <section className="space-y-6 border border-neutral-200 p-4 rounded-2xl bg-white" aria-labelledby="admin-actions">
      <h2 id="admin-actions" >
        Acciones
      </h2>

      <div className="space-y-2">
        <label htmlFor="plan-select" >
          Plan
        </label>
        <div className="flex gap-2">
          <select id="plan-select" value={selectedPlan} onChange={(event) => setSelectedPlan(event.target.value as PlanValue)} className={INPUT_CLASS}>
            {(Object.keys(PLAN_LIMITS) as PlanValue[]).map((value) => (
              <option key={value} value={value}>
                {PLAN_LIMITS[value].label} · {PLAN_LIMITS[value].maxActiveVehicles} autos · {PLAN_LIMITS[value].maxUsers} usuario(s)
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={changePlan}
            disabled={pending || selectedPlan === plan}
            className="h-11 shrink-0 rounded-full bg-[#1C1C21] px-5 text-xs font-semibold text-white hover:bg-[#0B0B0D] disabled:opacity-40"
          >
            Cambiar
          </button>
        </div>
        <p>
          Si la agencia ya tiene más autos activos que el límite del nuevo plan, los conserva; solo no puede publicar más.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="domain-input" >
          Dominio propio
        </label>
        <div className="flex gap-2">
          <input
            id="domain-input"
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            disabled={!canUseCustomDomain(plan)}
            placeholder={canUseCustomDomain(plan) ? "www.miagencia.com" : "El plan no lo incluye"}
            autoCapitalize="none"
            spellCheck={false}
            className={`${INPUT_CLASS} disabled:opacity-50`}
          />
          <button
            type="button"
            onClick={saveDomain}
            disabled={pending || !canUseCustomDomain(plan) || domain.trim() === (customDomain ?? "")}
            className="h-11 shrink-0 rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-semibold text-[#0B0B0D] hover:border-black/30 disabled:opacity-40"
          >
            Guardar
          </button>
        </div>
        <p>
          Dejalo vacío y guardá para quitarlo. El DNS del dominio hay que apuntarlo aparte (ver guía de deploy).
        </p>
      </div>

      <div className="space-y-3 border-t border-neutral-200 pt-4">
        <h3>
          Productos habilitados
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            role="switch"
            aria-checked={hasCatalog}
            disabled={pending}
            onClick={() => saveModules(!hasCatalog, hasQuoter)}
            className={`flex h-12 items-center justify-between rounded-xl border px-4 text-sm font-semibold ${
              hasCatalog
                ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                : "border-[#E4E4E7] bg-white text-[#1C1C21]"
            }`}
          >
            <span>Servicio A · Catálogo</span>
            <span>{hasCatalog ? "Activo" : "Inactivo"}</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={hasQuoter}
            disabled={pending}
            onClick={() => saveModules(hasCatalog, !hasQuoter)}
            className={`flex h-12 items-center justify-between rounded-xl border px-4 text-sm font-semibold ${
              hasQuoter
                ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                : "border-[#E4E4E7] bg-white text-[#1C1C21]"
            }`}
          >
            <span>Servicio B · Cotizador</span>
            <span>{hasQuoter ? "Activo" : "Inactivo"}</span>
          </button>
        </div>
      </div>

      <div className="space-y-3 border-t border-neutral-200 pt-4">
        <h3>
          Notas internas y vencimiento
        </h3>
        <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
          <label className="block space-y-1">
            <span>Vencimiento del plan</span>
            <input
              type="date"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="block space-y-1">
            <span>Nota interna (solo visible para admins)</span>
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={1000}
              placeholder="Ej: Pagó transferencia hasta el 15/01..."
              className={INPUT_CLASS}
            />
          </label>
        </div>
        <button
          type="button"
          onClick={saveNotes}
          disabled={pending}
          className="h-10 rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-semibold text-[#0B0B0D] hover:border-black/30 disabled:opacity-40"
        >
          Guardar notas
        </button>
      </div>

      <div className="space-y-2 border-t border-neutral-200 pt-4">
        <h3>
          Soporte al dueño
        </h3>
        <button
          type="button"
          onClick={sendReset}
          disabled={pending || !hasOwner}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#0B0B0D] hover:border-black/30 disabled:opacity-40"
        >
          <Mail className="h-4 w-4" />
          Enviar link de recuperación de contraseña
        </button>
      </div>

      <div className="space-y-3 border-t border-neutral-200 pt-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggleActive}
            disabled={pending || (isActive && isSelf)}
            className={`flex h-11 items-center gap-2 rounded-full border px-5 text-xs font-semibold disabled:opacity-40 ${
              isActive
                ? "border-[#B80F0A]/40 bg-white text-[#B80F0A] hover:bg-[#B80F0A]/10"
                : "border-[#1C1C21] bg-[#1C1C21] text-white hover:bg-[#0B0B0D]"
            }`}
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isActive ? "Suspender agencia" : "Reactivar agencia"}
          </button>

          {!isActive && !isSelf ? (
            <button
              type="button"
              onClick={() => setShowDelete((prev) => !prev)}
              disabled={pending}
              className="flex h-11 items-center gap-2 rounded-full border border-[#B80F0A]/40 bg-white px-5 text-xs font-semibold text-[#B80F0A] hover:bg-[#B80F0A]/10 disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" />
              Eliminar agencia definitivamente
            </button>
          ) : null}
        </div>

        {showDelete && !isActive && !isSelf ? (
          <div className="space-y-3 rounded-xl border border-[#B80F0A]/30 bg-[#B80F0A]/10 p-4">
            <p>
              Se van a eliminar todos los usuarios, vehículos, leads y fotos en R2 de esta agencia. Esta acción no se puede deshacer.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={confirmSlug}
                onChange={(event) => setConfirmSlug(event.target.value)}
                placeholder={`Escribí "${slug}" para confirmar`}
                autoCapitalize="none"
                spellCheck={false}
                className={INPUT_CLASS}
              />
              <button
                type="button"
                disabled={pending || confirmSlug.trim().toLowerCase() !== slug.toLowerCase()}
                onClick={deleteForever}
                className="h-11 shrink-0 rounded-full bg-[#B80F0A] px-5 text-xs font-semibold text-white hover:bg-[#990B08] disabled:opacity-40"
              >
                Confirmar eliminación
              </button>
            </div>
          </div>
        ) : null}

        {isActive && isSelf ? (
          <p>Esta es tu propia agencia: no se puede suspender ni eliminar desde acá.</p>
        ) : null}
      </div>

      {message ? (
        <p role={message.type === "error" ? "alert" : "status"} className={`${message.type === "error" ? "" : ""}`}>
          {message.text}
        </p>
      ) : null}
    </section>
  );
}
