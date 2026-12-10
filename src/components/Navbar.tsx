"use client";

import Image from "next/image";
import Link from "next/link";
import { Lock, PlusCircle, ShieldCheck } from "lucide-react";

interface NavbarProps {
  onOpenRegister?: () => void;
  showRegisterButton?: boolean;
  registrationEnabled?: boolean;
}

export default function Navbar({
  onOpenRegister,
  showRegisterButton = true,
  registrationEnabled = true,
}: NavbarProps) {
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

        {/* Acciones del otro lado del Navbar */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {showRegisterButton && onOpenRegister && (
            <button
              type="button"
              onClick={registrationEnabled ? onOpenRegister : undefined}
              disabled={!registrationEnabled}
              title={
                registrationEnabled
                  ? "Abrir ficha de registro de bambú"
                  : "El registro está temporalmente deshabilitado por administración"
              }
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-sm transition sm:px-5 ${
                registrationEnabled
                  ? "cursor-pointer bg-[#116B38] text-white hover:bg-[#0d562d] active:scale-[0.98]"
                  : "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400"
              }`}
            >
              {registrationEnabled ? (
                <PlusCircle className="h-4 w-4 shrink-0" />
              ) : (
                <Lock className="h-4 w-4 shrink-0" />
              )}
              <span>
                {registrationEnabled ? "Registrar Bambú" : "Registro Cerrado"}
              </span>
            </button>
          )}

          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-800/20 bg-emerald-50/70 px-4 py-2.5 text-sm font-semibold text-[#116B38] transition hover:border-[#116B38]/40 hover:bg-emerald-100/80 sm:px-5"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Panel de Administrador</span>
            <span className="sm:hidden">Admin</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
