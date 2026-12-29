"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { addTeamMember, removeTeamMember } from "@/app/dashboard/settings/actions";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { addTeamMemberSchema } from "@/lib/validators/team";
import { firstErrors } from "@/lib/validators/vehicle";

export interface TeamMemberItem {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "SELLER";
}

interface TeamSectionProps {
  members: TeamMemberItem[];
  maxUsers: number;
  currentUserId: string;
  isOwner: boolean;
}

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#D9E2E8] bg-white px-3.5 text-sm text-[#050505] outline-none focus:border-[#2F3437]";

export function TeamSection({ members, maxUsers, currentUserId, isOwner }: TeamSectionProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const atLimit = members.length >= maxUsers;

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    setErrors({});

    const form = e.currentTarget;
    const password = String(new FormData(form).get("password") ?? "");
    const parsed = addTeamMemberSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error));
      return;
    }

    startTransition(async () => {
      const res = await addTeamMember(parsed.data);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setMessage({ type: "error", text: res.error });
        return;
      }
      setName("");
      setEmail("");
      form.reset();
      setMessage({ type: "ok", text: "Vendedor agregado al equipo. Ya puede ingresar con su email y contraseña." });
      router.refresh();
    });
  }

  function handleRemove(member: TeamMemberItem) {
    if (!window.confirm(`¿Eliminar a ${member.name} (${member.email}) del equipo?`)) return;
    setMessage(null);
    startTransition(async () => {
      const res = await removeTeamMember(member.id);
      if (!res.ok) {
        setMessage({ type: "error", text: res.error });
        return;
      }
      setMessage({ type: "ok", text: `${member.name} fue eliminado del equipo.` });
      router.refresh();
    });
  }

  return (
    <section aria-labelledby="team-title" className="max-w-2xl space-y-5 rounded-3xl border border-[#D9E2E8] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3F5F7] text-[#050505]">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <h2 id="team-title" className="font-display text-xl text-[#050505]">
              Equipo de la agencia
            </h2>
            <p className="text-xs text-[#2F3437]">
              Usuarios con acceso al panel de inventario y consultas
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#F3F5F7] px-3 py-1 text-xs font-semibold text-[#050505] tabular-nums">
          {members.length} / {maxUsers} {maxUsers === 1 ? "usuario" : "usuarios"}
        </span>
      </div>

      <ul className="space-y-2">
        {members.map((member) => {
          const isMemberOwner = member.role === "OWNER";
          const isMe = member.id === currentUserId;
          return (
            <li
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9E2E8] bg-[#F3F5F7]/60 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-[#050505]">{member.name}</p>
                  {isMe ? (
                    <span className="rounded-full border border-[#D9E2E8] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#2F3437]">
                      Vos
                    </span>
                  ) : null}
                </div>
                <p className="truncate text-xs text-[#2F3437]">{member.email}</p>
              </div>

              <div className="flex items-center gap-2">
                {isMemberOwner ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#050505] px-3 py-1 text-[11px] font-semibold text-white">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Administrador (Dueño)
                  </span>
                ) : (
                  <span className="rounded-full border border-[#D9E2E8] bg-white px-3 py-1 text-[11px] font-semibold text-[#2F3437]">
                    Vendedor
                  </span>
                )}

                {isOwner && !isMemberOwner && !isMe ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleRemove(member)}
                    aria-label={`Eliminar a ${member.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D9E2E8] bg-white text-[#2F3437] hover:border-red-300 hover:text-red-600 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      {isOwner ? (
        maxUsers <= 1 ? (
          <p className="flex items-center gap-2 rounded-xl border border-dashed border-[#D9E2E8] bg-[#F3F5F7] p-3 text-xs text-[#2F3437]">
            <Lock className="h-4 w-4 shrink-0" />
            Tu plan Starter incluye 1 usuario (Administrador). Solicitá el plan <strong>Plus</strong> (2) o <strong>Pro</strong> (5) para sumar vendedores.
          </p>
        ) : atLimit ? (
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-900">
            Alcanzaste el límite de {maxUsers} usuarios de tu plan. Eliminá un vendedor o pasate a Pro para sumar más.
          </p>
        ) : (
          <form onSubmit={handleAdd} className="space-y-3 border-t border-[#D9E2E8] pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2F3437]">
              Agregar vendedor
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#2F3437]">Nombre</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Sofía Gómez"
                  className={INPUT_CLASS}
                />
                {errors.name ? <span className="block text-xs font-semibold text-red-600">{errors.name}</span> : null}
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#2F3437]">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vendedor@miagencia.com"
                  className={INPUT_CLASS}
                />
                {errors.email ? <span className="block text-xs font-semibold text-red-600">{errors.email}</span> : null}
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#2F3437]">Contraseña inicial (mín. 8 caracteres)</span>
              <PasswordInput
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Mínimo 8 caracteres"
                className={INPUT_CLASS}
              />
              {errors.password ? <span className="block text-xs font-semibold text-red-600">{errors.password}</span> : null}
            </label>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#050505] px-5 text-xs font-semibold text-white hover:bg-[#2F3437] disabled:opacity-50"
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Dar de alta vendedor
            </button>
          </form>
        )
      ) : (
        <p className="text-xs text-[#2F3437]">
          Solo el <strong>Administrador (Dueño)</strong> puede dar de alta o eliminar usuarios del equipo.
        </p>
      )}

      {message ? (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`rounded-xl p-3 text-xs font-semibold ${
            message.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {message.text}
        </p>
      ) : null}
    </section>
  );
}
