"use client";

import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-950/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo Fundambiente */}
        <Link
          href="/"
          className="flex items-center gap-3 focus:outline-none"
          aria-label="Inicio Fundambiente"
        >
          <Image
            src="/images/logo-fundambiente.png"
            alt="Logo Fundambiente"
            width={210}
            height={52}
            priority
            className="h-9 w-auto object-contain sm:h-11"
          />
          <span className="hidden border-l border-emerald-900/15 pl-3 text-xs font-semibold tracking-wide text-emerald-800/80 uppercase md:inline-block">
            Colección Nacional de Bambú
          </span>
        </Link>

        {/* Acceso al panel de administrador */}
        <div className="flex items-center">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-800/20 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-[#116B38] transition hover:border-[#116B38]/40 hover:bg-emerald-100/80 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Ingresar como Administrador</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
