import type { ReactNode } from "react";
import Link from "next/link";
import { requirePlatformAdmin } from "@/lib/admin";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { user } = await requirePlatformAdmin();

  return (
    <div className="min-h-dvh bg-[#F3F5F7] text-[#151515]">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0B0B0D] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/admin" className="font-display text-lg tracking-tight text-white">
            GZ<span className="text-[#A6A6A6]">Cars</span> · Administración
          </Link>
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link href="/admin" className="text-zinc-200 hover:text-white">
              Agencias
            </Link>
            <Link href="/admin/estado" className="text-zinc-200 hover:text-white">
              Estado
            </Link>
            <span className="hidden max-w-[16rem] truncate text-xs text-zinc-400 sm:inline">{user.email}</span>
            <Link
              href="/dashboard"
              className="rounded-full bg-[#050505] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2F3437]"
            >
              Mi panel
            </Link>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
