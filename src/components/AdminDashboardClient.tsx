"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Power,
  RefreshCw,
  Search,
  ShieldCheck,
  Unlock,
  X,
  ZoomIn,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import StatePieChartCard from "@/components/StatePieChartCard";
import {
  BambooPhotoDTO,
  BambooRecordDTO,
  exportAllRecordsToPdf,
  exportBambooRecordToPdf,
  exportRecordsToExcel,
} from "@/lib/export-bamboos";

function formatDateDisplay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export default function AdminDashboardClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [records, setRecords] = useState<BambooRecordDTO[]>([]);
  const [loadingData, setLoadingData] = useState(initialAuthenticated);
  const [dataError, setDataError] = useState<string | null>(null);

  const [registrationEnabled, setRegistrationEnabled] = useState(true);
  const [closedMessage, setClosedMessage] = useState("");
  const [togglingRegistration, setTogglingRegistration] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<BambooRecordDTO | null>(
    null
  );
  const [zoomedPhoto, setZoomedPhoto] = useState<BambooPhotoDTO | null>(null);
  const [exportingType, setExportingType] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    try {
      const [recordsRes, settingRes] = await Promise.all([
        fetch("/api/bamboos", { cache: "no-store" }),
        fetch("/api/settings/registration", { cache: "no-store" }),
      ]);

      if (recordsRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      if (recordsRes.ok) {
        const recJson = await recordsRes.json();
        setRecords(Array.isArray(recJson.records) ? recJson.records : []);
        setDataError(null);
      } else {
        setDataError("No se pudieron cargar las fichas registradas.");
      }

      if (settingRes.ok) {
        const setJson = await settingRes.json();
        setRegistrationEnabled(Boolean(setJson.enabled));
        setClosedMessage(setJson.closedMessage || "");
      }
    } catch {
      setDataError("Error de conexión al cargar los datos del panel.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    await loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;
    Promise.all([
      fetch("/api/bamboos", { cache: "no-store" }),
      fetch("/api/settings/registration", { cache: "no-store" }),
    ])
      .then(async ([recordsRes, settingRes]) => {
        if (cancelled) return;
        if (recordsRes.status === 401) {
          setAuthenticated(false);
          return;
        }
        if (recordsRes.ok) {
          const recJson = await recordsRes.json();
          setRecords(Array.isArray(recJson.records) ? recJson.records : []);
          setDataError(null);
        } else {
          setDataError("No se pudieron cargar las fichas registradas.");
        }
        if (settingRes.ok) {
          const setJson = await settingRes.json();
          setRegistrationEnabled(Boolean(setJson.enabled));
          setClosedMessage(setJson.closedMessage || "");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDataError("Error de conexión al cargar los datos del panel.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || "Clave incorrecta.");
        return;
      }
      setPassword("");
      setLoadingData(true);
      setAuthenticated(true);
    } catch {
      setAuthError("No se pudo conectar para validar la clave.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setRecords([]);
    setSelectedRecord(null);
  };

  const handleToggleRegistration = async () => {
    setTogglingRegistration(true);
    setDataError(null);
    try {
      const nextState = !registrationEnabled;
      const res = await fetch("/api/settings/registration", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: nextState,
          closedMessage: closedMessage.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDataError(data?.error || "No se pudo cambiar el estado.");
        return;
      }
      setRegistrationEnabled(Boolean(data.enabled));
      setClosedMessage(data.closedMessage || "");
    } catch {
      setDataError("Error de red al actualizar el botón de registro.");
    } finally {
      setTogglingRegistration(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) =>
      [
        r.codigoFicha,
        r.nombreParticipante,
        r.organizacion,
        r.estado,
        r.municipio,
        r.parroquia,
        r.nombreComunBambu,
      ].some((field) => field?.toLowerCase().includes(q))
    );
  }, [records, searchQuery]);

  const totalPhotosCount = useMemo(
    () => records.reduce((acc, r) => acc + (r.fotos?.length || 0), 0),
    [records]
  );

  const uniqueStatesCount = useMemo(
    () => new Set(records.map((r) => r.estado)).size,
    [records]
  );

  const handleExportPdfAll = async () => {
    if (filteredRecords.length === 0) return;
    setExportingType("pdf-all");
    try {
      await exportAllRecordsToPdf(filteredRecords);
    } finally {
      setExportingType(null);
    }
  };

  const handleExportExcelAll = async () => {
    if (filteredRecords.length === 0) return;
    setExportingType("excel-all");
    try {
      await exportRecordsToExcel(filteredRecords);
    } finally {
      setExportingType(null);
    }
  };

  const handleExportSinglePdf = async (record: BambooRecordDTO) => {
    setExportingType(`pdf-${record.id}`);
    try {
      await exportBambooRecordToPdf(record);
    } finally {
      setExportingType(null);
    }
  };

  const handleExportSingleExcel = async (record: BambooRecordDTO) => {
    setExportingType(`excel-${record.id}`);
    try {
      await exportRecordsToExcel(
        [record],
        `${record.codigoFicha}_Fundambiente.xlsx`
      );
    } finally {
      setExportingType(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f8f5]">
      <Navbar showRegisterButton={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#116B38] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a la pantalla principal
          </Link>

          {authenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Cerrar sesión</span>
            </button>
          )}
        </div>

        {/* Pantalla de acceso con clave */}
        {!authenticated ? (
          <div className="mx-auto mt-8 max-w-md rounded-3xl border border-emerald-950/10 bg-white p-8 shadow-lg">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#116B38]/10 text-[#116B38]">
                <Lock className="h-7 w-7" />
              </div>
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                Panel de Administrador
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Ingresa la clave institucional para consultar las fichas,
                habilitar o deshabilitar registros y exportar reportes.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              {authError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
                  {authError}
                </div>
              )}

              <div>
                <label
                  htmlFor="adminPassword"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Clave de acceso
                </label>
                <div className="relative">
                  <input
                    id="adminPassword"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresa la clave..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-11 pl-4 text-sm text-slate-900 focus:border-[#116B38] focus:outline-none focus:ring-2 focus:ring-[#116B38]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Mostrar u ocultar clave"
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#116B38] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#0d562d] disabled:opacity-60"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verificando...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Ingresar al Panel</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Encabezado y métricas rápidas */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
              <div className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#116B38]/10 text-[#116B38]">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                      Gestión de Registro de Bambú
                    </h1>
                    <p className="text-xs text-slate-600 sm:text-sm">
                      Visualiza fichas completas, controla las fechas de cierre y
                      exporta reportes con fotografías.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-emerald-950/10 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Fichas Registradas
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#116B38]">
                  {records.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {uniqueStatesCount} estado(s) de Venezuela
                </p>
              </div>

              <div className="rounded-3xl border border-emerald-950/10 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Fotografías Totales
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#116B38]">
                  {totalPhotosCount}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Evidencia botánica almacenada
                </p>
              </div>
            </div>

            {/* Gráfico tipo torta por estados + reporte estadístico */}
            <StatePieChartCard records={records} />

            {/* Control 2: Habilitar / Deshabilitar botón Registrar Bambú */}
            <div className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div className="max-w-2xl space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-slate-900">
                      Control del botón &ldquo;Registrar Bambú&rdquo;
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        registrationEnabled
                          ? "bg-emerald-100 text-[#116B38]"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {registrationEnabled ? (
                        <>
                          <Unlock className="h-3.5 w-3.5" />
                          HABILITADO
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          DESHABILITADO
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    Deshabilita el formulario cuando culmine la jornada o fecha
                    límite de registro. Mientras esté deshabilitado, ningún
                    usuario podrá abrir ni enviar nuevas fichas.
                  </p>
                  <input
                    type="text"
                    value={closedMessage}
                    onChange={(e) => setClosedMessage(e.target.value)}
                    placeholder="Mensaje mostrado al cerrar el registro..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-700 focus:border-[#116B38] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleToggleRegistration}
                  disabled={togglingRegistration}
                  className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-md transition disabled:opacity-60 ${
                    registrationEnabled
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-[#116B38] hover:bg-[#0d562d]"
                  }`}
                >
                  {togglingRegistration ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Power className="h-4 w-4" />
                  )}
                  <span>
                    {registrationEnabled
                      ? "Deshabilitar Registrar Bambú"
                      : "Habilitar Registrar Bambú"}
                  </span>
                </button>
              </div>
            </div>

            {dataError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">
                {dataError}
              </div>
            )}

            {/* Barra de búsqueda y Exportación PDF / Excel */}
            <div className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center">
                <div className="relative w-full lg:max-w-md">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por código, participante, estado, municipio o bambú..."
                    className="w-full rounded-full border border-slate-200 bg-slate-50/60 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-[#116B38] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={fetchDashboardData}
                    disabled={loadingData}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        loadingData ? "animate-spin" : ""
                      }`}
                    />
                    <span>Actualizar</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportPdfAll}
                    disabled={
                      filteredRecords.length === 0 || exportingType !== null
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#116B38] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0d562d] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {exportingType === "pdf-all" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FileText className="h-3.5 w-3.5" />
                    )}
                    <span>Exportar PDF (con fotos)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportExcelAll}
                    disabled={
                      filteredRecords.length === 0 || exportingType !== null
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-emerald-700/30 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-[#116B38] transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {exportingType === "excel-all" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                    )}
                    <span>Exportar Excel (.xlsx)</span>
                  </button>
                </div>
              </div>

              {/* Listado de fichas */}
              {loadingData ? (
                <div className="flex items-center justify-center py-16 text-sm text-slate-500">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#116B38]" />
                  Cargando fichas de registro...
                </div>
              ) : filteredRecords.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-base font-semibold text-slate-700">
                    {records.length === 0
                      ? "Aún no hay fichas registradas en la base de datos."
                      : "No se encontraron fichas con ese criterio de búsqueda."}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Las fichas enviadas desde el botón &ldquo;Registrar Bambú&rdquo;
                    aparecerán aquí automáticamente.
                  </p>
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                        <th className="py-3 pr-4">Código / Fecha</th>
                        <th className="py-3 pr-4">Participante</th>
                        <th className="py-3 pr-4">Ubicación (Venezuela)</th>
                        <th className="py-3 pr-4">Bambú / Culmo</th>
                        <th className="py-3 pr-4">Fotos</th>
                        <th className="py-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRecords.map((rec) => {
                        const firstPhoto = rec.fotos?.[0]?.url;
                        return (
                          <tr
                            key={rec.id}
                            className="transition hover:bg-emerald-50/40"
                          >
                            <td className="py-4 pr-4 align-top">
                              <span className="inline-block rounded-lg bg-emerald-100/80 px-2.5 py-1 font-mono text-xs font-bold text-[#116B38]">
                                {rec.codigoFicha}
                              </span>
                              <p className="mt-1 text-xs text-slate-500">
                                {formatDateDisplay(rec.fechaRegistro)}
                              </p>
                            </td>
                            <td className="py-4 pr-4 align-top">
                              <p className="font-semibold text-slate-900">
                                {rec.nombreParticipante}
                              </p>
                              <p className="text-xs text-slate-500">
                                {rec.numeroCedula} · {rec.organizacion}
                              </p>
                            </td>
                            <td className="py-4 pr-4 align-top">
                              <p className="font-medium text-slate-800">
                                {rec.estado} · {rec.municipio}
                              </p>
                              <p className="text-xs text-slate-500">
                                Pq. {rec.parroquia} ({rec.sector})
                              </p>
                            </td>
                            <td className="py-4 pr-4 align-top">
                              <p className="font-semibold text-slate-900">
                                {rec.nombreComunBambu}
                              </p>
                              <p className="text-xs text-slate-500">
                                Ø {rec.diametroMenor} – {rec.diametroMayor} cm
                              </p>
                            </td>
                            <td className="py-4 pr-4 align-top">
                              <div className="flex items-center gap-2">
                                {firstPhoto ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={firstPhoto}
                                    alt={rec.codigoFicha}
                                    className="h-10 w-12 rounded-lg border border-slate-200 object-cover"
                                  />
                                ) : (
                                  <div className="flex h-10 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                                    <Camera className="h-4 w-4" />
                                  </div>
                                )}
                                <span className="text-xs font-semibold text-slate-700">
                                  {rec.fotos?.length || 0} / 9
                                </span>
                              </div>
                            </td>
                            <td className="py-4 text-right align-top">
                              <div className="inline-flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedRecord(rec)}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#116B38] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0d562d]"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  <span>Ver Ficha</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleExportSinglePdf(rec)}
                                  disabled={exportingType !== null}
                                  title="Descargar ficha en PDF con fotos grandes"
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>PDF</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modal de Ficha Completa + Galería de las 9 fotografías */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedRecord(null);
          }}
        >
          <div className="modal-scroll relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-[#116B38]">
                  {selectedRecord.codigoFicha} ·{" "}
                  {formatDateDisplay(selectedRecord.fechaRegistro)}
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                  {selectedRecord.nombreComunBambu}
                </h2>
                <p className="text-sm text-slate-600">
                  Registrado por{" "}
                  <strong>{selectedRecord.nombreParticipante}</strong> (
                  {selectedRecord.organizacion})
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExportSinglePdf(selectedRecord)}
                  disabled={exportingType !== null}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#116B38] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0d562d]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>PDF con fotos</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportSingleExcel(selectedRecord)}
                  disabled={exportingType !== null}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-700/30 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#116B38] transition hover:bg-emerald-100"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  aria-label="Cerrar detalle"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Datos completos de la ficha */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Participante", selectedRecord.nombreParticipante],
                ["Cédula", selectedRecord.numeroCedula],
                ["Teléfono celular", selectedRecord.telefonoCelular],
                ["Organización", selectedRecord.organizacion],
                ["Área Protegida", selectedRecord.areaProtegida],
                ["ABRAE o Institución", selectedRecord.abraeOInstitucion],
                ["Estado", selectedRecord.estado],
                ["Municipio", selectedRecord.municipio],
                ["Parroquia", selectedRecord.parroquia],
                ["Localidad", selectedRecord.localidad],
                ["Sector", selectedRecord.sector],
                [
                  "Cuerpo de agua cercano",
                  `${selectedRecord.cuerpoAgua} (${selectedRecord.distanciaAgua} m)`,
                ],
                [
                  "Diámetro del culmo",
                  `Menor: ${selectedRecord.diametroMenor} cm · Mayor: ${selectedRecord.diametroMayor} cm`,
                ],
                [
                  "Estatura escala (Foto 2)",
                  selectedRecord.estaturaPersonaEscala || "No registrada",
                ],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-slate-100 bg-[#f8fbf8] p-3.5"
                >
                  <p className="text-[11px] font-bold text-[#116B38] uppercase">
                    {label}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {val}
                  </p>
                </div>
              ))}

              <div className="rounded-2xl border border-slate-100 bg-[#f8fbf8] p-3.5 sm:col-span-2 lg:col-span-3">
                <p className="text-[11px] font-bold text-[#116B38] uppercase">
                  Ubicación (Google Maps)
                </p>
                <a
                  href={selectedRecord.ubicacionMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#116B38] underline break-all"
                >
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>{selectedRecord.ubicacionMaps}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            </div>

            {/* Galería completa de las 9 fotografías */}
            <div className="mt-7 border-t border-slate-100 pt-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CheckCircle2 className="h-5 w-5 text-[#116B38]" />
                <span>
                  Fotografías del espécimen ({selectedRecord.fotos?.length || 0}
                  )
                </span>
              </h3>

              {!selectedRecord.fotos || selectedRecord.fotos.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  Esta ficha no tiene fotografías adjuntas.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[...selectedRecord.fotos]
                    .sort((a, b) => a.slotIndex - b.slotIndex)
                    .map((photo) => (
                      <div
                        key={photo.slotIndex}
                        className="group overflow-hidden rounded-2xl border border-emerald-950/10 bg-[#f4f9f4]"
                      >
                        <button
                          type="button"
                          onClick={() => setZoomedPhoto(photo)}
                          className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-slate-100"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.url}
                            alt={photo.etiqueta || `Foto ${photo.codigoFoto}`}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          <span className="absolute top-2 left-2 rounded-full bg-[#116B38]/90 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            Foto {photo.codigoFoto}
                          </span>
                          <span className="absolute right-2 bottom-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition group-hover:opacity-100">
                            <ZoomIn className="h-4 w-4" />
                          </span>
                        </button>
                        <div className="p-3">
                          <p className="text-xs font-semibold text-slate-800">
                            {photo.etiqueta || `Fotografía ${photo.codigoFoto}`}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox para ampliar una fotografía */}
      {zoomedPhoto && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoomedPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-4 px-1">
              <span className="text-sm font-bold text-slate-900">
                {zoomedPhoto.etiqueta || `Foto ${zoomedPhoto.codigoFoto}`}
              </span>
              <button
                type="button"
                onClick={() => setZoomedPhoto(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={zoomedPhoto.url}
              alt={zoomedPhoto.etiqueta || `Foto ${zoomedPhoto.codigoFoto}`}
              className="max-h-[78vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
