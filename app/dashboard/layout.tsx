import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { isPlatformAdminEmail } from "@/lib/admin";
import { requireTenant } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { tenant, user } = await requireTenant();
  if (!tenant.onboardingCompleted) redirect("/onboarding");

  const showAdmin = isPlatformAdminEmail(user.email);

  return (
    <div className="min-h-dvh bg-[#F2F2F2] pb-24 text-[#1C1C21] md:pb-10">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0B0B0D] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate font-display text-lg tracking-tight text-white">
              {tenant.name}
            </span>
          </div>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            <DashboardNav variant="top" showAdmin={showAdmin} />
          </nav>
        </div>
      </header>

      {children}

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-20 grid h-16 border-t border-[#E4E4E7] bg-white md:hidden"
        style={{ gridTemplateColumns: `repeat(${showAdmin ? 4 : 3}, minmax(0, 1fr))` }}
      >
        <DashboardNav variant="bottom" showAdmin={showAdmin} />
      </nav>
    </div>
  );
}
