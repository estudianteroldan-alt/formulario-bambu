"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Droplets,
  Lock,
  MapPinned,
  PlusCircle,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import BambooHeroBanner from "@/components/BambooHeroBanner";
import BambooFormModal from "@/components/BambooFormModal";

export default function HomeClient() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lastRegisteredCode, setLastRegisteredCode] = useState<string | null>(
    null
  );
  const [registrationEnabled, setRegistrationEnabled] = useState(true);
  const [closedMessage, setClosedMessage] = useState(
    "El registro de fichas de bambú se encuentra temporalmente deshabilitado por el administrador."
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings/registration", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.enabled === "boolean") {
          setRegistrationEnabled(data.enabled);
          if (data.closedMessage) setClosedMessage(data.closedMessage);
        }
      })
      .catch(() => {
        // Mantiene estado habilitado si hay error transitorio de red
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenModal = () => {
    if (!registrationEnabled) return;
    setIsModalOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f8f5]">
      <Navbar
        onOpenRegister={handleOpenModal}
        registrationEnabled={registrationEnabled}
      />

      {/* Banner principal estable (reemplaza el carrusel anterior) */}
      <BambooHeroBanner
        onOpenRegister={handleOpenModal}
        registrationEnabled={registrationEnabled}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {!registrationEnabled && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950 shadow-sm">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Registro temporalmente cerrado</p>
              <p className="mt-0.5 text-amber-900">{closedMessage}</p>
            </div>
          </div>
        )}

        {lastRegisteredCode && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white px-5 py-3.5 shadow-sm">
            <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-950">
              <CheckCircle2 className="h-5 w-5 text-[#116B38]" />
              <span>
                Última ficha registrada en esta sesión:{" "}
                <strong className="font-mono text-[#116B38]">
                  {lastRegisteredCode}
                </strong>
              </span>
            </div>
            {registrationEnabled && (
              <button
                type="button"
                onClick={handleOpenModal}
                className="cursor-pointer text-xs font-semibold text-[#116B38] underline underline-offset-2 hover:text-[#0d562d]"
              >
                Registrar otra ficha
              </button>
            )}
          </div>
        )}

        {/* Sección informativa del proceso de registro comunitario */}
        <section
          id="como-registrar"
          className="mt-2 rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-10"
        >
          <div className="flex flex-col justify-between gap-6 border-b border-slate-100 pb-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="text-xs font-bold tracking-wider text-[#6AB832] uppercase">
                Participación Comunitaria · Fundambiente
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                ¿Cómo registrar un espécimen de bambú?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                Ayúdanos a mapear y documentar las poblaciones de bambú en las
                comunidades y áreas protegidas de Venezuela. El código de ficha
                y la fecha se generan de manera automática al abrir el
                formulario.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenModal}
              disabled={!registrationEnabled}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition ${
                registrationEnabled
                  ? "cursor-pointer bg-[#116B38] text-white shadow-md shadow-emerald-900/15 hover:bg-[#0d562d] active:scale-[0.98]"
                  : "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400"
              }`}
            >
              {registrationEnabled ? (
                <PlusCircle className="h-5 w-5" />
              ) : (
                <Lock className="h-5 w-5" />
              )}
              <span>
                {registrationEnabled ? "REGISTRAR BAMBÚ" : "REGISTRO CERRADO"}
              </span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-emerald-950/10 bg-[#f8fbf8] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#116B38]/10 text-[#116B38]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                1. Identificación Automática
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                La ficha asigna automáticamente un código único y la fecha actual
                junto a tus datos de participante y organización.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-950/10 bg-[#f8fbf8] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#116B38]/10 text-[#116B38]">
                <MapPinned className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                2. Territorio Venezolano
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Selecciona Estado, Municipio y Parroquia de Venezuela, además de
                localidad, sector y punto exacto en Google Maps.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-950/10 bg-[#f8fbf8] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#116B38]/10 text-[#116B38]">
                <Droplets className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                3. Entorno y Culmo
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Indica el cuerpo de agua cercano, distancia en metros, nombre
                común local y diámetros menor y mayor del culmo.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-950/10 bg-[#f8fbf8] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#116B38]/10 text-[#116B38]">
                <Camera className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                4. 9 Fotografías Guiadas
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Cada toma cuenta con instrucciones detalladas para documentar el
                espécimen y respaldar el inventario de Fundambiente.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-10 border-t border-emerald-950/10 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © 2026 Fundambiente · Sistema Comunitario de Registro de Bambú
          </p>
          <p>Venezuela · Inventario Botánico y Territorial</p>
        </div>
      </footer>

      {isModalOpen && registrationEnabled && (
        <BambooFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={(code) => setLastRegisteredCode(code)}
        />
      )}
    </div>
  );
}
