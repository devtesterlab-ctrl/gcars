"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, Home, Settings, Shield, type LucideIcon } from "lucide-react";

interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export function DashboardNav({ variant, showAdmin }: { variant: "top" | "bottom"; showAdmin: boolean }) {
  const pathname = usePathname();

  const links: NavLink[] = [
    { href: "/dashboard", label: "Inicio", icon: Home, exact: true },
    { href: "/dashboard/vehicles", label: "Vehículos", icon: Car },
    { href: "/dashboard/settings", label: "Ajustes", icon: Settings },
    ...(showAdmin ? [{ href: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  return (
    <>
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);

        if (variant === "top") {
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium ${
                active ? "bg-[#2F3437] text-white" : "text-[#D9E2E8]/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Link>
          );
        }

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 text-xs font-medium ${
              active ? "text-[#050505]" : "text-[#2F3437]"
            }`}
          >
            <span
              className={`flex h-7 w-12 items-center justify-center rounded-full ${
                active ? "bg-[#050505]/10" : ""
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </>
  );
}
