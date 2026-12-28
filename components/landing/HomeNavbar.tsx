"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/landing/LogoMark";

export function HomeNavbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 text-white ${
        scrolled
          ? "border-b border-white/10 bg-[#050505]/95 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-24 max-w-6xl items-center justify-between px-4 sm:h-28 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark />
        </Link>

        <nav className="flex items-center" aria-label="Principal">
          <Link
            href="/login"
            className="rounded-full bg-[#2F3437] px-5 py-2 text-sm font-semibold text-white hover:bg-[#151515] border border-white/15"
          >
            Ingresar
          </Link>
        </nav>
      </div>
    </header>
  );
}
