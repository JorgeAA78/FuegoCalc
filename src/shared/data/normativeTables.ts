import type {
  OccupancyUseId,
  PredominantActivity,
  RiskLevel,
} from "@/shared/types/normativa";

/**
 * Constantes normativas del Punto 1.2 - Anexo VII - Capítulo 18 - Decreto Nº 351/79
 */
export const WOOD_CALORIFIC_VALUE_MJ_KG = 18.41;
export const WOOD_CALORIFIC_VALUE_KCAL_KG = 4400;
export const MJ_PER_KCAL = WOOD_CALORIFIC_VALUE_MJ_KG / WOOD_CALORIFIC_VALUE_KCAL_KG; // ~0.00418409

export type FireLoadBand = "0_15" | "16_30" | "31_60" | "61_100" | "OVER_100";

export const FIRE_LOAD_BAND_LABELS: Record<FireLoadBand, string> = {
  "0_15": "Hasta 15 kg/m²",
  "16_30": "Desde 16 hasta 30 kg/m²",
  "31_60": "Desde 31 hasta 60 kg/m²",
  "61_100": "Desde 61 hasta 100 kg/m²",
  OVER_100: "Más de 100 kg/m²",
};

/**
 * Definiciones de Riesgo 1 a 7 (Punto 1.5 y Notas Tabla 2.1)
 */
export const RISK_DEFINITIONS: Record<
  RiskLevel,
  { code: string; name: string; shortName: string; description: string }
> = {
  1: {
    code: "R1",
    name: "Riesgo 1 - Explosivo",
    shortName: "Explosivo",
    description:
      "Sustancia o mezcla susceptible de producir en forma súbita reacción exotérmica con generación de grandes cantidades de gases. Se considera solamente como fuente de ignición.",
  },
  2: {
    code: "R2",
    name: "Riesgo 2 - Inflamable",
    shortName: "Inflamable",
    description:
      "Líquidos inflamables de 1ª categoría (punto de inflamación <= 40 °C) y 2ª categoría (41 a 120 °C) que emiten vapores capaces de formar mezclas combustibles.",
  },
  3: {
    code: "R3",
    name: "Riesgo 3 - Muy Combustible",
    shortName: "Muy Combustible",
    description:
      "Materias que expuestas al aire pueden ser encendidas y continúan ardiendo una vez retirada la fuente de ignición (madera, papel, algodón, hidrocarburos pesados).",
  },
  4: {
    code: "R4",
    name: "Riesgo 4 - Combustible",
    shortName: "Combustible",
    description:
      "Materias que mantienen la combustión después de suprimida la fuente externa con abundante aflujo de aire (ciertos plásticos, cueros, lanas, madera tratada).",
  },
  5: {
    code: "R5",
    name: "Riesgo 5 - Poco Combustible",
    shortName: "Poco Combustible",
    description:
      "Materias que se encienden a altas temperaturas pero cuya combustión cesa invariablemente al apartar la fuente de calor (ej. celulosas artificiales).",
  },
  6: {
    code: "R6",
    name: "Riesgo 6 - Incombustible",
    shortName: "Incombustible",
    description:
      "Materias que sometidas al calor o llama directa pueden cambiar de estado físico sin formación de materia combustible alguna (hierro, plomo).",
  },
  7: {
    code: "R7",
    name: "Riesgo 7 - Refractarios",
    shortName: "Refractarios",
    description:
      "Materias que sometidas a temperaturas de hasta 1500 °C durante períodos prolongados no alteran sus características físicas ni químicas (ladrillos refractarios).",
  },
};

/**
 * TABLA 2.1 - Clasificación de Riesgos según Actividad Predominante
 * true = Permitido, false = NP (No Permitido)
 */
export const ACTIVITY_LABELS: Record<PredominantActivity, string> = {
  RESIDENCIAL_ADMINISTRATIVO: "Residencial / Administrativo",
  COMERCIAL_INDUSTRIAL_DEPOSITO: "Comercial / Industrial / Depósito",
  ESPECTACULOS_CULTURA: "Espectáculos / Cultura",
};

export const TABLE_2_1_PERMITTED_RISKS: Record<
  PredominantActivity,
  Record<RiskLevel, "PERMITIDO" | "NP" | "SIN_EXIGENCIA">
> = {
  RESIDENCIAL_ADMINISTRATIVO: {
    1: "NP",
    2: "NP",
    3: "PERMITIDO",
    4: "PERMITIDO",
    5: "SIN_EXIGENCIA",
    6: "SIN_EXIGENCIA",
    7: "SIN_EXIGENCIA",
  },
  COMERCIAL_INDUSTRIAL_DEPOSITO: {
    1: "PERMITIDO",
    2: "PERMITIDO",
    3: "PERMITIDO",
    4: "PERMITIDO",
    5: "PERMITIDO",
    6: "PERMITIDO",
    7: "PERMITIDO",
  },
  ESPECTACULOS_CULTURA: {
    1: "NP",
    2: "NP",
    3: "PERMITIDO",
    4: "PERMITIDO",
    5: "SIN_EXIGENCIA",
    6: "SIN_EXIGENCIA",
    7: "SIN_EXIGENCIA",
  },
};

/**
 * CUADRO 2.2.1 - Resistencia al fuego (F) para locales con VENTILACIÓN NATURAL
 */
export const TABLE_2_2_1_NATURAL: Record<
  FireLoadBand,
  Record<1 | 2 | 3 | 4 | 5, string>
> = {
  "0_15": { 1: "—", 2: "F 60", 3: "F 30", 4: "F 30", 5: "—" },
  "16_30": { 1: "—", 2: "F 90", 3: "F 60", 4: "F 30", 5: "F 30" },
  "31_60": { 1: "—", 2: "F 120", 3: "F 90", 4: "F 60", 5: "F 30" },
  "61_100": { 1: "—", 2: "F 180", 3: "F 120", 4: "F 90", 5: "F 60" },
  OVER_100: { 1: "—", 2: "F 180", 3: "F 180", 4: "F 120", 5: "F 90" },
};

/**
 * CUADRO 2.2.2 - Resistencia al fuego (F) para locales con VENTILACIÓN MECÁNICA
 */
export const TABLE_2_2_2_MECHANICAL: Record<
  FireLoadBand,
  Record<1 | 2 | 3 | 4 | 5, string>
> = {
  "0_15": { 1: "—", 2: "NP", 3: "F 60", 4: "F 60", 5: "F 30" },
  "16_30": { 1: "—", 2: "NP", 3: "F 90", 4: "F 60", 5: "F 60" },
  "31_60": { 1: "—", 2: "NP", 3: "F 120", 4: "F 90", 5: "F 60" },
  "61_100": { 1: "—", 2: "NP", 3: "F 180", 4: "F 120", 5: "F 90" },
  OVER_100: { 1: "—", 2: "NP", 3: "NP", 4: "F 180", 5: "F 120" },
};

/**
 * Punto 3.1.1 - Ancho mínimo permitido según Unidades de Ancho de Salida (u.a.s.)
 */
export const EXIT_WIDTH_TABLE_EXISTING: Record<number, number> = {
  2: 0.96,
  3: 1.45,
  4: 1.85,
  5: 2.3,
  6: 2.8,
};

export const EXIT_WIDTH_TABLE_NEW: Record<number, number> = {
  2: 1.1,
  3: 1.55,
  4: 2.0,
  5: 2.45,
  6: 2.9,
};

/**
 * Punto 3.1.2 - Factor de Ocupación (x en m² por persona)
 */
export const OCCUPANCY_FACTOR_TABLE: Record<
  OccupancyUseId,
  { id: OccupancyUseId; label: string; xM2PerPerson: number; allowsDeclaredOccupants?: boolean }
> = {
  a: {
    id: "a",
    label: "a) Sitios de asambleas, auditorios, salas de conciertos, salas de baile",
    xM2PerPerson: 1,
  },
  b: {
    id: "b",
    label: "b) Edificios educacionales, templos",
    xM2PerPerson: 2,
  },
  c: {
    id: "c",
    label: "c) Lugares de trabajo, locales, patios y terrazas destinados a comercio, mercados, ferias, exposiciones, restaurantes",
    xM2PerPerson: 3,
  },
  d: {
    id: "d",
    label: "d) Salones de billares, canchas de bolos y bochas, gimnasios, pistas de patinaje, refugios nocturnos de caridad",
    xM2PerPerson: 5,
  },
  e: {
    id: "e",
    label: "e) Edificio de escritorios y oficinas, bancos, bibliotecas, clínicas, asilos, internados, casas de baile",
    xM2PerPerson: 8,
  },
  f: {
    id: "f",
    label: "f) Viviendas privadas y colectivas",
    xM2PerPerson: 12,
  },
  g: {
    id: "g",
    label: "g) Edificios industriales (declarado por propietario; en su defecto 16 m²)",
    xM2PerPerson: 16,
    allowsDeclaredOccupants: true,
  },
  h: {
    id: "h",
    label: "h) Salas de juego",
    xM2PerPerson: 2,
  },
  i: {
    id: "i",
    label: "i) Grandes tiendas, supermercados, planta baja y 1er. subsuelo",
    xM2PerPerson: 3,
  },
  j: {
    id: "j",
    label: "j) Grandes tiendas, supermercados, pisos superiores",
    xM2PerPerson: 8,
  },
  k: {
    id: "k",
    label: "k) Hoteles, planta baja y restaurantes",
    xM2PerPerson: 3,
  },
  l: {
    id: "l",
    label: "l) Hoteles, pisos superiores",
    xM2PerPerson: 20,
  },
  m: {
    id: "m",
    label: "m) Depósitos",
    xM2PerPerson: 30,
  },
};

/**
 * Punto 4.1 - TABLA 1 - Potencial extintor mínimo para fuegos CLASE A
 */
export const EXTINGUISHER_POTENTIAL_CLASS_A: Record<
  FireLoadBand,
  Record<1 | 2 | 3 | 4 | 5, string>
> = {
  "0_15": { 1: "—", 2: "—", 3: "1 A", 4: "1 A", 5: "1 A" },
  "16_30": { 1: "—", 2: "—", 3: "2 A", 4: "1 A", 5: "1 A" },
  "31_60": { 1: "—", 2: "—", 3: "3 A", 4: "2 A", 5: "1 A" },
  "61_100": { 1: "—", 2: "—", 3: "6 A", 4: "4 A", 5: "3 A" },
  OVER_100: {
    1: "A determinar en cada caso",
    2: "A determinar en cada caso",
    3: "A determinar en cada caso",
    4: "A determinar en cada caso",
    5: "A determinar en cada caso",
  },
};

/**
 * Punto 4.2 - TABLA 2 - Potencial extintor mínimo para fuegos CLASE B
 */
export const EXTINGUISHER_POTENTIAL_CLASS_B: Record<
  FireLoadBand,
  Record<1 | 2 | 3 | 4 | 5, string>
> = {
  "0_15": { 1: "—", 2: "6 B", 3: "4 B", 4: "—", 5: "—" },
  "16_30": { 1: "—", 2: "8 B", 3: "6 B", 4: "—", 5: "—" },
  "31_60": { 1: "—", 2: "10 B", 3: "8 B", 4: "—", 5: "—" },
  "61_100": { 1: "—", 2: "20 B", 3: "10 B", 4: "—", 5: "—" },
  OVER_100: {
    1: "A determinar en cada caso",
    2: "A determinar en cada caso",
    3: "A determinar en cada caso",
    4: "A determinar en cada caso",
    5: "A determinar en cada caso",
  },
};
