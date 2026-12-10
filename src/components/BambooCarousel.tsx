"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  Lock,
  MapPin,
  PlusCircle,
  Ruler,
  Sparkles,
} from "lucide-react";
import { BAMBOO_SLIDES } from "@/data/bamboos";

interface BambooCarouselProps {
  onOpenRegister: () => void;
  registrationEnabled?: boolean;
}

export default function BambooCarousel({
  onOpenRegister,
  registrationEnabled = true,
}: BambooCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BAMBOO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const current = BAMBOO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? BAMBOO_SLIDES.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % BAMBOO_SLIDES.length);
  };

  return (
    <section
      className="relative w-full overflow-hidden rounded-3xl border border-emerald-950/10 bg-[#0d2415] shadow-2xl"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Carrusel informativo de especies de bambú"
    >
      {/* Contenedor visual del carrusel */}
      <div className="relative min-h-[540px] w-full sm:min-h-[580px] lg:min-h-[600px]">
        {BAMBOO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-700 ease-out ${
              idx === activeIndex
                ? "scale-100 opacity-100"
                : "pointer-events-none scale-105 opacity-0"
            }`}
          >
            <Image
              src={slide.image}
              alt={`${slide.commonName} (${slide.scientificName})`}
              fill
              priority={idx === 0}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07190e] via-[#07190e]/65 to-[#07190e]/25" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#07190e]/90 via-[#07190e]/50 to-transparent" />
          </div>
        ))}

        {/* Contenido informativo superpuesto */}
        <div className="relative z-10 flex min-h-[540px] flex-col justify-between p-6 sm:min-h-[580px] sm:p-10 lg:min-h-[600px] lg:p-12">
          {/* Fila superior: insignia + controles */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-400/35 bg-[#116B38]/85 px-4 py-1.5 text-xs font-semibold tracking-wide text-lime-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-lime-300" />
              {current.badge}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Diapositiva anterior"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Siguiente diapositiva"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Bloque principal de información de la especie */}
          <div className="my-auto max-w-3xl py-6">
            <p className="text-sm font-semibold tracking-wider text-lime-300 uppercase">
              Inventario Comunitario de Bambú • Venezuela
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {current.commonName}
            </h1>
            <p className="mt-1.5 text-base font-medium italic text-emerald-200 sm:text-lg">
              {current.scientificName}
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              {current.description}
            </p>

            {/* Métricas rápidas de la especie */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-semibold text-lime-300 uppercase">
                  <MapPin className="h-3.5 w-3.5" />
                  Distribución
                </div>
                <p className="mt-1 text-xs font-medium text-white sm:text-sm">
                  {current.region}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-semibold text-lime-300 uppercase">
                  <Ruler className="h-3.5 w-3.5" />
                  Diámetro y Altura
                </div>
                <p className="mt-1 text-xs font-medium text-white sm:text-sm">
                  {current.culmDiameter} · {current.maxHeight}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-semibold text-lime-300 uppercase">
                  <Leaf className="h-3.5 w-3.5" />
                  Aporte Ecológico
                </div>
                <p className="mt-1 text-xs font-medium text-white sm:text-sm">
                  {current.ecologicalRole}
                </p>
              </div>
            </div>
          </div>

          {/* Barra inferior: botón principal REGISTRAR BAMBÚ + indicadores */}
          <div className="flex flex-col gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={registrationEnabled ? onOpenRegister : undefined}
              disabled={!registrationEnabled}
              className={`inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-base font-bold transition ${
                registrationEnabled
                  ? "cursor-pointer bg-[#6AB832] text-[#072613] shadow-lg shadow-lime-500/25 hover:bg-[#78cc3d] active:scale-[0.98]"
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

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="flex items-center gap-2">
                {BAMBOO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Ver ${slide.commonName}`}
                    className={`h-2.5 cursor-pointer rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-8 bg-[#6AB832]"
                        : "w-2.5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-xs text-emerald-100/80">
                0{activeIndex + 1} / 0{BAMBOO_SLIDES.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
