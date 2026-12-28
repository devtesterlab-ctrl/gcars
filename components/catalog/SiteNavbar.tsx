"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, X } from "lucide-react";

interface SiteNavbarProps {
  agencyName: string;
  city: string | null;
  logoUrl: string | null;
  hasCatalog: boolean;
  hasQuoter: boolean;
  whatsappUrl: string | null;
}

export function SiteNavbar({
  agencyName,
  city,
  logoUrl,
  hasCatalog,
  hasQuoter,
  whatsappUrl,
}: SiteNavbarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = !isHome || scrolled || menuOpen;

  const navLinks = [
    ...(hasQuoter ? [{ label: "Cotizá tu auto", href: "/#cotizar" }] : []),
    ...(hasCatalog ? [{ label: "Catálogo", href: "/#catalogo" }] : []),
    { label: "Quiénes somos", href: "/#quienes-somos" },
  ];

  return (
    <header
      className={`${isHome ? "fixed" : "sticky"} inset-x-0 top-0 z-40 text-white ${
        solid
          ? "border-b border-white/10 bg-[#0B0B0D]/95 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between gap-4 px-4 sm:h-28 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={agencyName}
              className="h-20 w-auto max-w-[360px] shrink-0 object-contain sm:h-24"
            />
          ) : (
            <div className="min-w-0">
              <span className="block truncate font-display text-xl tracking-wide text-white">
                {agencyName}
              </span>
              {city ? (
                <span className="block truncate text-[11px] font-medium text-zinc-400">
                  {city}
                </span>
              ) : null}
            </div>
          )}
        </Link>

        <div className="flex items-center gap-3">
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white hover:bg-[#1EBE5D]"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          ) : null}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-t border-white/10 bg-[#1C1C21] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navegación móvil">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
