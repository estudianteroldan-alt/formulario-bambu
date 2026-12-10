"use client";

import { useMemo, useState } from "react";
import {
  Award,
  FileSpreadsheet,
  FileText,
  Loader2,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  BambooRecordDTO,
  exportStateStatsToExcel,
  exportStateStatsToPdf,
} from "@/lib/export-bamboos";
import { buildStateStatistics } from "@/lib/state-stats";

interface StatePieChartCardProps {
  records: BambooRecordDTO[];
}

interface PieSlicePath {
  estado: string;
  count: number;
  percentage: number;
  color: string;
  rank: number;
  pathData: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeDonutSlice(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
): string {
  const startOuter = polarToCartesian(cx, cy, outerR, endAngle);
  const endOuter = polarToCartesian(cx, cy, outerR, startAngle);
  const startInner = polarToCartesian(cx, cy, innerR, endAngle);
  const endInner = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  return [
    "M",
    startOuter.x,
    startOuter.y,
    "A",
    outerR,
    outerR,
    0,
    largeArcFlag,
    0,
    endOuter.x,
    endOuter.y,
    "L",
    endInner.x,
    endInner.y,
    "A",
    innerR,
    innerR,
    0,
    largeArcFlag,
    1,
    startInner.x,
    startInner.y,
    "Z",
  ].join(" ");
}

export default function StatePieChartCard({ records }: StatePieChartCardProps) {
  const stats = useMemo(() => buildStateStatistics(records), [records]);
  const [hoveredEstado, setHoveredEstado] = useState<string | null>(null);
  const [exportingStats, setExportingStats] = useState<"pdf" | "excel" | null>(
    null
  );

  const topState = stats[0] || null;
  const activeItem =
    stats.find((s) => s.estado === hoveredEstado) || topState || null;

  const slices: PieSlicePath[] = useMemo(() => {
    if (stats.length <= 1 || records.length === 0) return [];
    let currentAngle = 0;
    return stats.map((item) => {
      const sliceDeg = (item.count / records.length) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sliceDeg;
      currentAngle = endAngle;
      return {
        ...item,
        pathData: describeDonutSlice(120, 120, 102, 54, startAngle, endAngle),
      };
    });
  }, [stats, records.length]);

  const handleExportPdf = async () => {
    if (records.length === 0) return;
    setExportingStats("pdf");
    try {
      await exportStateStatsToPdf(records);
    } finally {
      setExportingStats(null);
    }
  };

  const handleExportExcel = async () => {
    if (records.length === 0) return;
    setExportingStats("excel");
    try {
      await exportStateStatsToExcel(records);
    } finally {
      setExportingStats(null);
    }
  };

  return (
    <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#116B38]/10 text-[#116B38]">
              <PieChartIcon className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Inscripciones por Estado (Gráfico tipo Torta)
            </h2>
            {topState && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-[#116B38]">
                <Award className="h-3.5 w-3.5" />
                Mayor inscripción: {topState.estado} ({topState.count} ·{" "}
                {topState.percentage.toFixed(1)}%)
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Visualiza qué estado registra mayor participación comunitaria y
            descarga el reporte estadístico con el gráfico incluido.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={records.length === 0 || exportingStats !== null}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#116B38] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0d562d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exportingStats === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            <span>Reporte por Estados (PDF)</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={records.length === 0 || exportingStats !== null}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-emerald-700/30 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-[#116B38] transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exportingStats === "excel" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-3.5 w-3.5" />
            )}
            <span>Reporte por Estados (Excel)</span>
          </button>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-[#116B38]/50">
            <PieChartIcon className="h-8 w-8" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Sin datos por estado todavía
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            En cuanto se registre la primera ficha de bambú, aquí aparecerá el
            gráfico tipo torta mostrando el porcentaje de inscripciones por
            estado.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Gráfico SVG Torta / Dona */}
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <div className="relative h-64 w-64">
              <svg
                viewBox="0 0 240 240"
                className="h-full w-full overflow-visible"
                role="img"
                aria-label="Gráfico tipo torta de inscripciones por estado"
              >
                {stats.length === 1 ? (
                  <>
                    <circle
                      cx={120}
                      cy={120}
                      r={102}
                      fill={stats[0].color}
                      onMouseEnter={() => setHoveredEstado(stats[0].estado)}
                      onMouseLeave={() => setHoveredEstado(null)}
                      className="cursor-pointer transition-opacity hover:opacity-90"
                    />
                    <circle cx={120} cy={120} r={54} fill="#ffffff" />
                  </>
                ) : (
                  slices.map((slice) => {
                    const isHovered = hoveredEstado === slice.estado;
                    return (
                      <path
                        key={slice.estado}
                        d={slice.pathData}
                        fill={slice.color}
                        stroke="#ffffff"
                        strokeWidth={2.5}
                        onMouseEnter={() => setHoveredEstado(slice.estado)}
                        onMouseLeave={() => setHoveredEstado(null)}
                        onClick={() => setHoveredEstado(slice.estado)}
                        className="cursor-pointer transition-transform duration-200"
                        style={{
                          transform: isHovered ? "scale(1.04)" : "scale(1)",
                          transformOrigin: "120px 120px",
                          opacity:
                            hoveredEstado && !isHovered ? 0.65 : 1,
                        }}
                      />
                    );
                  })
                )}
              </svg>

              {/* Centro del gráfico mostrando el estado activo o líder */}
              {activeItem && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-12 text-center">
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    {hoveredEstado ? "Seleccionado" : "Líder"}
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-xs font-extrabold text-slate-900">
                    {activeItem.estado}
                  </span>
                  <span className="mt-0.5 text-lg font-black text-[#116B38]">
                    {activeItem.percentage.toFixed(1)}%
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {activeItem.count}{" "}
                    {activeItem.count === 1 ? "ficha" : "fichas"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Ranking y leyenda por estado */}
          <div className="lg:col-span-7">
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1 modal-scroll">
              {stats.map((item) => {
                const isActive = activeItem?.estado === item.estado;
                return (
                  <div
                    key={item.estado}
                    onMouseEnter={() => setHoveredEstado(item.estado)}
                    onMouseLeave={() => setHoveredEstado(null)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 transition ${
                      isActive
                        ? "border-emerald-300 bg-emerald-50/70"
                        : "border-slate-100 bg-[#f9fbf9] hover:border-emerald-200"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-6 text-xs font-bold text-slate-400">
                        #{item.rank}
                      </span>
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-sm font-bold text-slate-800">
                        {item.estado}
                      </span>
                      {item.rank === 1 && (
                        <span className="hidden rounded-full bg-[#116B38] px-2 py-0.5 text-[10px] font-bold text-white sm:inline-block">
                          Mayor inscripción
                        </span>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-slate-200 sm:block">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(4, item.percentage)}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                      <span className="min-w-[82px] text-right font-mono text-xs font-bold text-slate-900">
                        {item.count} ({item.percentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
