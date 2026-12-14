"use client";

import Image from "next/image";
import {
  ArrowLeft,
  Clock,
  GraduationCap,
  Lock,
  PlusCircle,
  Users,
} from "lucide-react";

interface BambooHeroBannerProps {
  onOpenRegister: () => void;
  registrationEnabled?: boolean;
}

export default function BambooHeroBanner({
  onOpenRegister,
  registrationEnabled = true,
}: BambooHeroBannerProps) {
  return (
    <section
      className="relative w-full overflow-hidden bg-[#263327]"
      aria-label="Manejo Sostenible y Registro del Bambú en Venezuela"
    >
      {/* Imagen de fondo estable */}
      <Image
        src="/images/bamboo-hero-banner.jpg"
        alt="Bosque de bambú en Venezuela"
        fill
        priority
        className="object-cover object-center"
      />

      {/* Degradado lateral equilibrado para resaltar el bosque y mantener lectura nítida */}
      <div className="absolute inset-0 bg-[#152218]/35" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#132216]/90 via-[#1b2e1f]/65 to-transparent" />

      {/* Contenido principal */}
      <div className="relative z-10 mx-auto max-w-6xl px-6 py-12 sm:px-10 sm:py-16 lg:py-20">
        <a
          href="#como-registrar"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Volver a Formación</span>
        </a>

        <div className="mt-4">
          <span className="inline-block rounded-full bg-[#3f8c46]/90 px-3 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            Virtual
          </span>
        </div>

        <h1 className="mt-3 max-w-2xl text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[42px]">
          Manejo Sostenible y Registro del Bambú en Venezuela
        </h1>

        <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-[15px]">
          Curso teórico-práctico que capacita en identificación, manejo
          sostenible y registro institucional del bambú, con jornada de práctica
          de campo en ABRAE del territorio nacional.
        </p>

        {/* Píldoras informativas inferiores */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white/95 backdrop-blur-md">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-white/85" />
            <span>Virtual</span>
          </span>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white/95 backdrop-blur-md">
            <Clock className="h-3.5 w-3.5 shrink-0 text-white/85" />
            <span>
              Teórico-práctico · Áreas Bajo Régimen de Administración Especial
              (ABRAE)
            </span>
          </span>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white/95 backdrop-blur-md">
            <Users className="h-3.5 w-3.5 shrink-0 text-white/85" />
            <span>MgSc. Arq° Mercedes María Medina Gamboa</span>
          </span>
        </div>

        {/* Botón principal para abrir la ficha */}
        <div className="mt-7">
          <button
            type="button"
            onClick={registrationEnabled ? onOpenRegister : undefined}
            disabled={!registrationEnabled}
            className={`inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold transition sm:text-base ${
              registrationEnabled
                ? "cursor-pointer bg-[#6AB832] text-[#072613] shadow-lg shadow-black/25 hover:bg-[#78cc3d] active:scale-[0.98]"
                : "cursor-not-allowed border border-white/20 bg-white/15 text-white/70"
            }`}
          >
            {registrationEnabled ? (
              <PlusCircle className="h-5 w-5" />
            ) : (
              <Lock className="h-5 w-5" />
            )}
            <span>
              {registrationEnabled
                ? "REGISTRAR BAMBÚ"
                : "REGISTRO DESHABILITADO"}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
