import type { BambooRecordDTO } from "@/lib/export-bamboos";

export const STATE_CHART_COLORS = [
  "#116B38", // Fundambiente verde oscuro
  "#6AB832", // Fundambiente verde lima
  "#0D9488", // Teal
  "#2563EB", // Azul
  "#D97706", // Ámbar
  "#7C3AED", // Violeta
  "#DB2777", // Rosa
  "#EA580C", // Naranja
  "#0891B2", // Cian
  "#4F46E5", // Índigo
  "#65A30D", // Oliva vivo
  "#BE123C", // Carmesí
  "#0284C7", // Celeste profundo
  "#9333EA", // Púrpura
  "#B45309", // Ocre
  "#059669", // Esmeralda
  "#E11D48", // Coral
  "#1D4ED8", // Azul rey
  "#CA8A04", // Dorado
  "#0F766E", // Pino
  "#7E22CE", // Mora
  "#C2410C", // Terracota
  "#0369A1", // Marino
  "#3F6212", // Musgo
];

export interface StateStatItem {
  rank: number;
  estado: string;
  count: number;
  percentage: number;
  color: string;
}

export function buildStateStatistics(
  records: BambooRecordDTO[]
): StateStatItem[] {
  if (records.length === 0) return [];

  const counts = new Map<string, number>();
  for (const record of records) {
    const key = record.estado?.trim() || "Sin especificar";
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const total = records.length;
  const sorted = [...counts.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0], "es");
  });

  return sorted.map(([estado, count], index) => ({
    rank: index + 1,
    estado,
    count,
    percentage: (count / total) * 100,
    color: STATE_CHART_COLORS[index % STATE_CHART_COLORS.length],
  }));
}
