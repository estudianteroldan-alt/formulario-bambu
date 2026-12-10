"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Loader2,
  Lock,
  MapPin,
  Ruler,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  BAMBOO_PHOTO_SPECS,
  PROTECTED_AREA_OPTIONS,
  WATER_BODY_OPTIONS,
} from "@/data/bamboos";
import {
  getMunicipalities,
  getParishes,
  getStates,
} from "@/lib/venezuela";

interface BambooFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (recordCode: string) => void;
}

interface PhotoSlot {
  slotIndex: number;
  code: string;
  previewUrl: string | null;
  fileName: string | null;
}

const INITIAL_PHOTO_SLOTS: PhotoSlot[] = BAMBOO_PHOTO_SPECS.map((spec) => ({
  slotIndex: spec.slotIndex,
  code: spec.code,
  previewUrl: null,
  fileName: null,
}));

function formatTodayDisplay(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Formato de imagen inválido."));
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function BambooFormModal({
  isOpen,
  onClose,
  onSuccess,
}: BambooFormModalProps) {
  const statesList = useMemo(() => getStates(), []);

  const [codigoFicha, setCodigoFicha] = useState("BAMBÚ-001");
  const [loadingCode, setLoadingCode] = useState(true);
  const [fechaDisplay, setFechaDisplay] = useState(() =>
    formatTodayDisplay(new Date())
  );
  const [fechaIso, setFechaIso] = useState(() => new Date().toISOString());

  const [nombreParticipante, setNombreParticipante] = useState("");
  const [organizacion, setOrganizacion] = useState("");
  const [numeroCedula, setNumeroCedula] = useState("");
  const [telefonoCelular, setTelefonoCelular] = useState("");
  const [areaProtegida, setAreaProtegida] = useState("");
  const [abraeOInstitucion, setAbraeOInstitucion] = useState("");

  const [estado, setEstado] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [parroquia, setParroquia] = useState("");
  const [localidad, setLocalidad] = useState("");
  const [sector, setSector] = useState("");

  const [cuerpoAgua, setCuerpoAgua] = useState<string>("Ninguno");
  const [distanciaAgua, setDistanciaAgua] = useState("0");
  const [nombreComunBambu, setNombreComunBambu] = useState("");
  const [diametroMenor, setDiametroMenor] = useState("");
  const [diametroMayor, setDiametroMayor] = useState("");
  const [ubicacionMaps, setUbicacionMaps] = useState("");
  const [estaturaPersonaEscala, setEstaturaPersonaEscala] = useState("");

  const [photoSlots, setPhotoSlots] = useState<PhotoSlot[]>(INITIAL_PHOTO_SLOTS);
  const [expandedSlots, setExpandedSlots] = useState<Record<number, boolean>>(
    () =>
      Object.fromEntries(
        BAMBOO_PHOTO_SPECS.map((spec) => [spec.slotIndex, true])
      )
  );
  const [locatingGps, setLocatingGps] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    code: string;
    persisted: boolean;
    message: string;
  } | null>(null);

  const municipalitiesList = useMemo(
    () => (estado ? getMunicipalities(estado) : []),
    [estado]
  );

  const parishesList = useMemo(
    () => (estado && municipio ? getParishes(estado, municipio) : []),
    [estado, municipio]
  );

  const uploadedCount = useMemo(
    () => photoSlots.filter((slot) => Boolean(slot.previewUrl)).length,
    [photoSlots]
  );

  const requiredUploadedCount = useMemo(
    () =>
      BAMBOO_PHOTO_SPECS.filter(
        (spec) =>
          spec.required &&
          Boolean(
            photoSlots.find((s) => s.slotIndex === spec.slotIndex)?.previewUrl
          )
      ).length,
    [photoSlots]
  );

  const totalRequiredPhotos = useMemo(
    () => BAMBOO_PHOTO_SPECS.filter((spec) => spec.required).length,
    []
  );

  // Al abrir el modal: consultar automáticamente el siguiente código de ficha
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    fetch("/api/bamboos/next-code")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.nextCode) {
          setCodigoFicha(data.nextCode);
        }
      })
      .catch(() => {
        // Mantiene código por defecto si aún no hay conexión a BD
      })
      .finally(() => {
        if (!cancelled) setLoadingCode(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Cierre con tecla Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, submitting]);

  const resetForm = () => {
    setNombreParticipante("");
    setOrganizacion("");
    setNumeroCedula("");
    setTelefonoCelular("");
    setAreaProtegida("");
    setAbraeOInstitucion("");
    setEstado("");
    setMunicipio("");
    setParroquia("");
    setLocalidad("");
    setSector("");
    setCuerpoAgua("Ninguno");
    setDistanciaAgua("0");
    setNombreComunBambu("");
    setDiametroMenor("");
    setDiametroMayor("");
    setUbicacionMaps("");
    setEstaturaPersonaEscala("");
    setPhotoSlots(INITIAL_PHOTO_SLOTS);
    setErrorMessage(null);
  };

  const toggleSlotExpanded = (slotIndex: number) => {
    setExpandedSlots((prev) => ({ ...prev, [slotIndex]: !prev[slotIndex] }));
  };

  const handleStateChange = (newState: string) => {
    setEstado(newState);
    setMunicipio("");
    setParroquia("");
  };

  const handleMunicipalityChange = (newMunicipality: string) => {
    setMunicipio(newMunicipality);
    setParroquia("");
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setErrorMessage("Tu navegador no soporta geolocalización automática.");
      return;
    }
    setLocatingGps(true);
    setErrorMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setUbicacionMaps(`https://maps.google.com/?q=${lat},${lng}`);
        setLocatingGps(false);
      },
      () => {
        setErrorMessage(
          "No se pudo obtener el GPS. Pega manualmente el enlace de Google Maps."
        );
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSlotFileChange = async (
    slotIndex: number,
    file: File | undefined
  ) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Solo se permiten archivos de imagen (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage("Cada fotografía debe pesar máximo 8 MB.");
      return;
    }

    try {
      const compressed = await compressImageToDataUrl(file);
      setPhotoSlots((prev) =>
        prev.map((slot) =>
          slot.slotIndex === slotIndex
            ? { ...slot, previewUrl: compressed, fileName: file.name }
            : slot
        )
      );
      setErrorMessage(null);
    } catch {
      setErrorMessage("No se pudo procesar la fotografía seleccionada.");
    }
  };

  const handleRemoveSlot = (slotIndex: number) => {
    setPhotoSlots((prev) =>
      prev.map((slot) =>
        slot.slotIndex === slotIndex
          ? { ...slot, previewUrl: null, fileName: null }
          : slot
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const cedulaRegex = /^[VEve]-?\d{5,9}$/;
    if (!cedulaRegex.test(numeroCedula.trim())) {
      setErrorMessage(
        "El número de cédula debe tener el formato V-12345678 o E-12345678."
      );
      return;
    }

    const menor = Number(diametroMenor);
    const mayor = Number(diametroMayor);
    if (Number.isNaN(menor) || menor <= 0 || Number.isNaN(mayor) || mayor <= 0) {
      setErrorMessage("Los diámetros del culmo deben ser mayores a 0.");
      return;
    }
    if (mayor < menor) {
      setErrorMessage(
        "El diámetro mayor (cm) no puede ser menor al diámetro menor (cm)."
      );
      return;
    }

    const isNoWaterBody = cuerpoAgua === "Ninguno";
    const dist = isNoWaterBody ? 0 : Number(distanciaAgua);
    if (!isNoWaterBody && (distanciaAgua.trim() === "" || Number.isNaN(dist) || dist < 0)) {
      setErrorMessage("La distancia al agua debe ser un número igual o mayor a 0.");
      return;
    }

    if (!ubicacionMaps.trim().startsWith("http")) {
      setErrorMessage(
        "Ingresa un enlace válido de Google Maps (ej. https://maps.google.com/?q=...)."
      );
      return;
    }

    const missingRequired = BAMBOO_PHOTO_SPECS.filter((spec) => {
      if (!spec.required) return false;
      const slot = photoSlots.find((s) => s.slotIndex === spec.slotIndex);
      return !slot?.previewUrl;
    });

    if (missingRequired.length > 0) {
      setExpandedSlots((prev) => {
        const next = { ...prev };
        for (const spec of missingRequired) {
          next[spec.slotIndex] = true;
        }
        return next;
      });
      setErrorMessage(
        `Faltan fotografías obligatorias: ${missingRequired
          .map((s) => `Foto ${s.code}`)
          .join(", ")}. (Solo la Foto 3b es opcional).`
      );
      return;
    }

    setSubmitting(true);
    try {
      const fotosPayload = photoSlots
        .filter((s) => s.previewUrl)
        .map((s) => {
          const spec = BAMBOO_PHOTO_SPECS.find(
            (item) => item.slotIndex === s.slotIndex
          );
          return {
            slotIndex: s.slotIndex,
            codigoFoto: s.code,
            url: s.previewUrl as string,
            etiqueta: spec?.title || `Fotografía ${s.code}`,
          };
        });

      const res = await fetch("/api/bamboos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigoFicha,
          fechaRegistro: fechaIso,
          nombreParticipante: nombreParticipante.trim(),
          organizacion: organizacion.trim(),
          numeroCedula: numeroCedula.trim().toUpperCase(),
          telefonoCelular: telefonoCelular.trim(),
          areaProtegida,
          abraeOInstitucion: abraeOInstitucion.trim(),
          estado,
          municipio,
          parroquia,
          localidad: localidad.trim(),
          sector: sector.trim(),
          cuerpoAgua,
          distanciaAgua: dist,
          nombreComunBambu: nombreComunBambu.trim(),
          diametroMenor: menor,
          diametroMayor: mayor,
          ubicacionMaps: ubicacionMaps.trim(),
          estaturaPersonaEscala: estaturaPersonaEscala.trim() || null,
          fotos: fotosPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(
          data?.error || "Ocurrió un error al guardar el registro de bambú."
        );
        return;
      }

      const finalCode = data?.record?.codigoFicha || codigoFicha;
      setSuccessInfo({
        code: finalCode,
        persisted: Boolean(data?.persisted),
        message:
          data?.message ||
          "Registro de bambú procesado correctamente en la colección de Fundambiente.",
      });
      onSuccess?.(finalCode);
      resetForm();
    } catch {
      setErrorMessage(
        "No se pudo conectar con el servidor para guardar la ficha."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const inputBase =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#116B38] focus:outline-none focus:ring-2 focus:ring-[#116B38]/15";
  const readOnlyBase =
    "w-full rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-2.5 text-sm font-semibold text-emerald-950 cursor-not-allowed";
  const labelBase = "mb-1.5 block text-sm font-semibold text-slate-800";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title-bambu"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      {/* Ventana emergente con fondo blanco */}
      <div className="modal-scroll relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2
              id="modal-title-bambu"
              className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              Registra tu Bambú
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Contribuye a la colección institucional de{" "}
              <span className="font-semibold text-[#116B38]">Fundambiente</span>.
              Completa los campos obligatorios (
              <span className="font-bold text-red-600">*</span>) y adjunta las
              fotografías del espécimen (8 obligatorias y 1 opcional).
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cerrar ventana"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Vista de éxito tras enviar */}
        {successInfo ? (
          <div className="my-8 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center sm:p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#116B38] text-white">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              ¡Ficha registrada: {successInfo.code}!
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-700">
              {successInfo.message}
            </p>
            {!successInfo.persisted && (
              <p className="mx-auto mt-3 max-w-md rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Nota: Los datos se validaron correctamente en modo demostración
                porque aún no se ha configurado la variable{" "}
                <code>DATABASE_URL</code> de PostgreSQL.
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSuccessInfo(null);
                  const now = new Date();
                  setFechaDisplay(formatTodayDisplay(now));
                  setFechaIso(now.toISOString());
                }}
                className="cursor-pointer rounded-full bg-[#116B38] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d562d]"
              >
                Registrar otro bambú
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Volver al inicio
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {errorMessage && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {errorMessage}
              </div>
            )}

            {/* Campos Automáticos: Código de ficha y Fecha */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="codigoFicha" className={labelBase}>
                  Código de ficha <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    id="codigoFicha"
                    name="codigoFicha"
                    type="text"
                    value={loadingCode ? "Generando..." : codigoFicha}
                    readOnly
                    required
                    className={`${readOnlyBase} pr-10 font-mono`}
                  />
                  <Lock className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Se auto-genera automáticamente al abrir el formulario.
                </p>
              </div>

              <div>
                <label htmlFor="fechaRegistro" className={labelBase}>
                  Fecha <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    id="fechaRegistro"
                    name="fechaRegistro"
                    type="text"
                    value={fechaDisplay}
                    readOnly
                    required
                    className={`${readOnlyBase} pr-10`}
                  />
                  <Calendar className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Fecha automática del registro actual.
                </p>
              </div>
            </div>

            {/* Datos del participante */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="nombreParticipante" className={labelBase}>
                  Nombre del participante{" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  id="nombreParticipante"
                  type="text"
                  required
                  value={nombreParticipante}
                  onChange={(e) => setNombreParticipante(e.target.value)}
                  placeholder="Nombre y apellido"
                  className={inputBase}
                />
              </div>

              <div>
                <label htmlFor="organizacion" className={labelBase}>
                  Organización <span className="text-red-600">*</span>
                </label>
                <input
                  id="organizacion"
                  type="text"
                  required
                  value={organizacion}
                  onChange={(e) => setOrganizacion(e.target.value)}
                  placeholder="INPARQUES, Universidad, ONG, Consejo Comunal..."
                  className={inputBase}
                />
              </div>

              <div>
                <label htmlFor="numeroCedula" className={labelBase}>
                  Número de cédula <span className="text-red-600">*</span>
                </label>
                <input
                  id="numeroCedula"
                  type="text"
                  required
                  value={numeroCedula}
                  onChange={(e) => setNumeroCedula(e.target.value)}
                  placeholder="V-12345678"
                  className={inputBase}
                />
                <p className="mt-1 text-xs text-slate-500">
                  Formato: V-12345678 o E-12345678
                </p>
              </div>

              <div>
                <label htmlFor="telefonoCelular" className={labelBase}>
                  Teléfono celular <span className="text-red-600">*</span>
                </label>
                <input
                  id="telefonoCelular"
                  type="tel"
                  required
                  value={telefonoCelular}
                  onChange={(e) => setTelefonoCelular(e.target.value)}
                  placeholder="Ej: 0412 1234567"
                  className={inputBase}
                />
              </div>
            </div>

            {/* Área Protegida y ABRAE */}
            <div className="space-y-4">
              <div>
                <label htmlFor="areaProtegida" className={labelBase}>
                  Área Protegida <span className="text-red-600">*</span>
                </label>
                <select
                  id="areaProtegida"
                  required
                  value={areaProtegida}
                  onChange={(e) => setAreaProtegida(e.target.value)}
                  className={inputBase}
                >
                  <option value="">Seleccione una opción...</option>
                  {PROTECTED_AREA_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="abraeOInstitucion" className={labelBase}>
                  ABRAE o Institución <span className="text-red-600">*</span>
                </label>
                <input
                  id="abraeOInstitucion"
                  type="text"
                  required
                  value={abraeOInstitucion}
                  onChange={(e) => setAbraeOInstitucion(e.target.value)}
                  placeholder="Nombre de ABRAE o Institución (o N/A si no aplica)"
                  className={inputBase}
                />
              </div>
            </div>

            {/* Ubicación geográfica de Venezuela (Estado -> Municipio -> Parroquia) */}
            <div className="space-y-4 border-t border-slate-100 pt-5">
              <h3 className="text-base font-bold text-slate-900">
                Ubicación geográfica (Venezuela)
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="estado" className={labelBase}>
                    Estado <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="estado"
                    required
                    value={estado}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className={inputBase}
                  >
                    <option value="">Seleccione un estado...</option>
                    {statesList.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="municipio" className={labelBase}>
                    Municipio <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="municipio"
                    required
                    disabled={!estado}
                    value={municipio}
                    onChange={(e) => handleMunicipalityChange(e.target.value)}
                    className={`${inputBase} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
                  >
                    <option value="">
                      {estado
                        ? "Seleccione un municipio..."
                        : "Primero seleccione un estado..."}
                    </option>
                    {municipalitiesList.map((mun) => (
                      <option key={mun} value={mun}>
                        {mun}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="parroquia" className={labelBase}>
                  Parroquia <span className="text-red-600">*</span>
                </label>
                <select
                  id="parroquia"
                  required
                  disabled={!municipio}
                  value={parroquia}
                  onChange={(e) => setParroquia(e.target.value)}
                  className={`${inputBase} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
                >
                  <option value="">
                    {municipio
                      ? "Seleccione una parroquia..."
                      : "Primero seleccione un municipio..."}
                  </option>
                  {parishesList.map((par) => (
                    <option key={par} value={par}>
                      {par}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="localidad" className={labelBase}>
                    Localidad <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="localidad"
                    type="text"
                    required
                    value={localidad}
                    onChange={(e) => setLocalidad(e.target.value)}
                    placeholder="Ej: El Hatillo, La Guaira..."
                    className={inputBase}
                  />
                </div>

                <div>
                  <label htmlFor="sector" className={labelBase}>
                    Sector <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="sector"
                    type="text"
                    required
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    placeholder="Ej: Sector La Cortada, Cuenca del río Guaire"
                    className={inputBase}
                  />
                </div>
              </div>
            </div>

            {/* Datos ecológicos y del bambú */}
            <div className="space-y-4 border-t border-slate-100 pt-5">
              <div>
                <span className={labelBase}>
                  Cuerpo de agua cercano <span className="text-red-600">*</span>
                </span>
                <div className="mt-2 flex flex-wrap gap-2.5">
                  {WATER_BODY_OPTIONS.map((option) => {
                    const selected = cuerpoAgua === option;
                    return (
                      <label
                        key={option}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                          selected
                            ? "border-[#116B38] bg-[#e5f4e8] text-[#116B38]"
                            : "border-slate-200 bg-emerald-50/40 text-slate-700 hover:border-emerald-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="cuerpoAgua"
                          value={option}
                          checked={selected}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCuerpoAgua(val);
                            if (val === "Ninguno") {
                              setDistanciaAgua("0");
                            } else if (distanciaAgua === "0") {
                              setDistanciaAgua("");
                            }
                          }}
                          className="h-4 w-4 accent-[#116B38]"
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="distanciaAgua" className={labelBase}>
                    Distancia al agua (metros){" "}
                    {cuerpoAgua !== "Ninguno" ? (
                      <span className="text-red-600">*</span>
                    ) : (
                      <span className="text-xs font-normal text-slate-400">
                        (No aplica)
                      </span>
                    )}
                  </label>
                  <input
                    id="distanciaAgua"
                    type="number"
                    min="0"
                    step="0.1"
                    disabled={cuerpoAgua === "Ninguno"}
                    required={cuerpoAgua !== "Ninguno"}
                    value={cuerpoAgua === "Ninguno" ? "0" : distanciaAgua}
                    onChange={(e) => setDistanciaAgua(e.target.value)}
                    placeholder="Ej: 15"
                    className={`${inputBase} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
                  />
                </div>

                <div>
                  <label htmlFor="nombreComunBambu" className={labelBase}>
                    Nombre común local del bambú{" "}
                    <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="nombreComunBambu"
                    type="text"
                    required
                    value={nombreComunBambu}
                    onChange={(e) => setNombreComunBambu(e.target.value)}
                    placeholder="Ej: Bambú criollo, Guadua..."
                    className={inputBase}
                  />
                </div>
              </div>

              {/* Diámetro del culmo */}
              <div>
                <p className="mb-2 text-sm font-bold text-slate-900">
                  Diámetro del culmo (cm) <span className="text-red-600">*</span>
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="diametroMenor" className={labelBase}>
                      Diámetro menor (cm) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="diametroMenor"
                      type="number"
                      min="0.1"
                      step="0.01"
                      required
                      value={diametroMenor}
                      onChange={(e) => setDiametroMenor(e.target.value)}
                      placeholder="Ej: 4.8"
                      className={inputBase}
                    />
                  </div>

                  <div>
                    <label htmlFor="diametroMayor" className={labelBase}>
                      Diámetro mayor (cm) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="diametroMayor"
                      type="number"
                      min="0.1"
                      step="0.01"
                      required
                      value={diametroMayor}
                      onChange={(e) => setDiametroMayor(e.target.value)}
                      placeholder="Ej: 5.2"
                      className={inputBase}
                    />
                  </div>
                </div>
              </div>

              {/* Ubicación Google Maps */}
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="ubicacionMaps"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                  >
                    <MapPin className="h-4 w-4 text-[#116B38]" />
                    <span>
                      Ubicación (Google Maps){" "}
                      <span className="text-red-600">*</span>
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={handleUseGps}
                    disabled={locatingGps}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#116B38] transition hover:bg-emerald-100"
                  >
                    {locatingGps ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Compass className="h-3.5 w-3.5" />
                    )}
                    <span>Usar ubicación GPS actual</span>
                  </button>
                </div>
                <input
                  id="ubicacionMaps"
                  type="url"
                  required
                  value={ubicacionMaps}
                  onChange={(e) => setUbicacionMaps(e.target.value)}
                  placeholder="https://maps.google.com/?q=..."
                  className={inputBase}
                />
              </div>
            </div>

            {/* Sección de 9 fotografías guiadas del espécimen */}
            <div className="space-y-4 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-base font-bold text-slate-900">
                    Fotografías del espécimen (9 tomas){" "}
                    <span className="text-red-600">*</span>
                  </span>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Obligatorias completadas:{" "}
                    <span className="font-bold text-[#116B38]">
                      {requiredUploadedCount} / {totalRequiredPhotos}
                    </span>{" "}
                    · Total subidas:{" "}
                    <span className="font-semibold text-slate-800">
                      {uploadedCount} / 9
                    </span>{" "}
                    · Solo la <strong>Foto 3b</strong> es opcional.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {BAMBOO_PHOTO_SPECS.map((spec) => {
                  const slot = photoSlots.find(
                    (s) => s.slotIndex === spec.slotIndex
                  );
                  const isExpanded = expandedSlots[spec.slotIndex] ?? true;
                  const hasPhoto = Boolean(slot?.previewUrl);

                  return (
                    <div
                      key={spec.code}
                      className={`overflow-hidden rounded-2xl border transition ${
                        hasPhoto
                          ? "border-emerald-300 bg-[#eff8ef]"
                          : "border-emerald-900/10 bg-[#f4f9f4]"
                      }`}
                    >
                      {/* Cabecera tipo acordeón */}
                      <button
                        type="button"
                        onClick={() => toggleSlotExpanded(spec.slotIndex)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-emerald-950/[0.03]"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {spec.title}
                          </span>
                          {spec.required ? (
                            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
                              Obligatoria *
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                              Opcional
                            </span>
                          )}
                          {hasPhoto && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#116B38] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                              <CheckCircle2 className="h-3 w-3" />
                              Cargada
                            </span>
                          )}
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-[#116B38]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-[#116B38]" />
                        )}
                      </button>

                      {/* Contenido desplegable */}
                      {isExpanded && (
                        <div className="space-y-3 border-t border-emerald-900/10 px-4 pt-3 pb-4">
                          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                            {spec.description}
                          </p>

                          {/* Campo especial de estatura dentro de Foto 2 */}
                          {spec.hasPersonHeightField && (
                            <div className="rounded-xl border border-emerald-200 bg-white p-3">
                              <label
                                htmlFor="estaturaPersonaEscala"
                                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800 sm:text-sm"
                              >
                                <Ruler className="h-4 w-4 text-[#116B38]" />
                                <span>
                                  Estatura de la persona en la foto{" "}
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                                    Opcional
                                  </span>
                                </span>
                              </label>
                              <input
                                id="estaturaPersonaEscala"
                                type="text"
                                value={estaturaPersonaEscala}
                                onChange={(e) =>
                                  setEstaturaPersonaEscala(e.target.value)
                                }
                                placeholder="Ej: 1.72 m (o 172 cm)"
                                className={inputBase}
                              />
                            </div>
                          )}

                          {/* Carga / vista previa de la foto */}
                          {hasPhoto && slot?.previewUrl ? (
                            <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-white p-3 sm:flex-row sm:items-center">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={slot.previewUrl}
                                alt={spec.title}
                                className="h-28 w-full rounded-lg object-cover sm:w-36"
                              />
                              <div className="flex-1 space-y-2">
                                <p className="truncate text-xs font-semibold text-slate-800">
                                  {slot.fileName || `Foto ${spec.code}`}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-[#116B38] transition hover:bg-emerald-100">
                                    <Upload className="h-3.5 w-3.5" />
                                    <span>Cambiar foto</span>
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp,image/gif"
                                      className="hidden"
                                      onChange={(e) =>
                                        handleSlotFileChange(
                                          spec.slotIndex,
                                          e.target.files?.[0]
                                        )
                                      }
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveSlot(spec.slotIndex)
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Quitar</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <label className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border-2 border-dashed border-emerald-700/30 bg-white px-4 py-4 text-center transition hover:border-[#116B38] hover:bg-emerald-50/40">
                              <Camera className="h-5 w-5 text-[#116B38]" />
                              <span className="text-xs font-semibold text-[#116B38] sm:text-sm">
                                Seleccionar fotografía ({spec.code})
                              </span>
                              <span className="text-[11px] text-slate-400">
                                · JPG, PNG o WEBP
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                className="hidden"
                                onChange={(e) =>
                                  handleSlotFileChange(
                                    spec.slotIndex,
                                    e.target.files?.[0]
                                  )
                                }
                              />
                            </label>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Botón de envío */}
            <div className="flex justify-center pt-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full max-w-sm cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1b6d24] px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-[#14581b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Guardando ficha...</span>
                  </>
                ) : (
                  <span>Registrar Bambú</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
