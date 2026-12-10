import venezuelaData from "@/data/venezuela.json";

export interface VenezuelaMunicipality {
  municipio: string;
  capital: string;
  parroquias: string[];
}

export interface VenezuelaState {
  iso_31662: string;
  estado: string;
  capital: string;
  id_estado: number;
  municipios: VenezuelaMunicipality[];
  ciudades?: string[];
}

const states = venezuelaData as VenezuelaState[];

export function getStates(): string[] {
  return states.map((item) => item.estado).sort((a, b) => a.localeCompare(b, "es"));
}

export function getMunicipalities(estado: string): string[] {
  const found = states.find((item) => item.estado === estado);
  if (!found) return [];
  return found.municipios
    .map((m) => m.municipio)
    .sort((a, b) => a.localeCompare(b, "es"));
}

export function getParishes(estado: string, municipio: string): string[] {
  const foundState = states.find((item) => item.estado === estado);
  if (!foundState) return [];
  const foundMunicipality = foundState.municipios.find(
    (m) => m.municipio === municipio
  );
  if (!foundMunicipality) return [];

  if (foundMunicipality.parroquias && foundMunicipality.parroquias.length > 0) {
    return [...foundMunicipality.parroquias].sort((a, b) =>
      a.localeCompare(b, "es")
    );
  }

  // Respaldo territorial si un municipio en el JSON no lista parroquias separadas (ej. Bolívar -> Marigüitar)
  const fallbackName = foundMunicipality.capital || foundMunicipality.municipio;
  return fallbackName ? [fallbackName] : [];
}
