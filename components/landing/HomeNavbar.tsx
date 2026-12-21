"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CarFront } from "lucide-react";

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
          ? "border-b border-white/10 bg-[#0B0B0D]/95 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B80F0A] text-white">
            <CarFront className="h-4 w-4" />
          </span>
          <span className="font-display text-xl tracking-wide text-white">
            G<span className="text-[#E6392E]">Cars</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3" aria-label="Principal">
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10 hover:text-white"
          >
            Ingresar
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-[#B80F0A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#990B08]"
          >
            Crear cuenta
          </Link>
        </nav>
      </div>
    </header>
  );
}
