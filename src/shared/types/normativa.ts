export type RiskLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type PredominantActivity =
  | "RESIDENCIAL_ADMINISTRATIVO"
  | "COMERCIAL_INDUSTRIAL_DEPOSITO"
  | "ESPECTACULOS_CULTURA";

export type VentilationType = "NATURAL" | "MECANICA";

export type BuildingStatus = "NUEVO" | "EXISTENTE";

export type FloorLevelType =
  | "PISO_BAJO"
  | "PISO_ALTO"
  | "PRIMER_SUBSUELO"
  | "SEGUNDO_SUBSUELO_O_INFERIOR"
  | "AIRE_LIBRE";

export type FireClass = "A" | "B" | "C" | "D" | "K";

export type OccupancyUseId =
  | "a"
  | "b"
  | "c"
  | "d"
  | "e"
  | "f"
  | "g"
  | "h"
  | "i"
  | "j"
  | "k"
  | "l"
  | "m";

export type ProtectionUseId =
  | "VIVIENDA_RESIDENCIA_COLECTIVA"
  | "BANCO_HOTEL"
  | "ACTIVIDADES_ADMINISTRATIVAS"
  | "LOCALES_COMERCIALES"
  | "GALERIA_COMERCIAL"
  | "SANIDAD_SALUBRIDAD"
  | "INDUSTRIA"
  | "DEPOSITO_GARRAFAS"
  | "DEPOSITOS"
  | "EDUCACION"
  | "CINE_TEATRO"
  | "TELEVISION"
  | "ESTADIO"
  | "ESPECTACULOS_OTROS"
  | "TEMPLOS"
  | "ACTIVIDADES_CULTURALES"
  | "ESTACION_SERVICIO_GARAJE"
  | "AUTOMOTORES_TALLER"
  | "AUTOMOTORES_COMERCIO_DEPOSITO"
  | "GUARDA_MECANIZADA"
  | "AIRE_LIBRE_DEPOSITOS_INDUSTRIA";

export interface MaterialCatalogItem {
  id: string;
  name: string;
  category:
    | "Maderas y Papel"
    | "Plásticos y Cauchos"
    | "Textiles y Cueros"
    | "Inflamables (1ª y 2ª Cat.)"
    | "Químicos y Pinturas"
    | "Alimentos y Aceites"
    | "Mobiliario y Oficina"
    | "Otros Combustibles";
  calorificValueMJ: number;
  calorificValueKcal: number;
  defaultRisk: RiskLevel;
  fireClass: FireClass;
  notes?: string;
}

export interface MaterialEntry {
  id: string;
  catalogId?: string;
  name: string;
  weightKg: number;
  calorificValueMJ: number;
  risk: RiskLevel;
  fireClass: FireClass;
}

export interface SectorInput {
  id: string;
  name: string;
  areaM2: number; // Superficie del sector de incendio (m2)
  floorAreaM2?: number; // Superficie de piso para factor de ocupación (si difiere del área)
  escapeFloorsCount?: number; // Cantidad de pisos de la zona para medios de escape (default 1)
  customOccupancyFactorX?: number; // Factor de ocupación manual opcional (m2/persona)
  predominantActivity: PredominantActivity;
  protectionUse: ProtectionUseId;
  occupancyUse: OccupancyUseId;
  ventilation: VentilationType;
  buildingStatus: BuildingStatus;
  applyExistingWidthException?: boolean; // Excepción Art. 3.1.1 (0,96 m para 2 u.a.s.) solo si edificio existente e imposibilidad técnica de ampliar
  existingWidthExceptionJustification?: string; // Justificación técnica y antigüedad de la edificación (Art. 3.1.1)
  floorLevel: FloorLevelType;
  buildingHeightM: number; // Altura total del edificio (m)
  upperFloorsCount: number; // Cantidad de pisos altos (sin contar piso bajo)
  totalAccumulatedFloorAreaM2?: number; // Superficie acumulada del edificio (para E11/E12)
  declaredOccupants?: number; // Para edificios industriales (3.1.2 inc. g)
  maxTravelDistanceM?: number; // Distancia máxima medida por línea de libre trayectoria
  isInteriorGroundFloor?: boolean; // Local interior en piso bajo (3.2.2)
  hasFuelDispensing?: boolean; // Solo para Estación de Servicio / Garaje (nota C8)
  hasFlammableLiquidOver1m2?: boolean; // Excepción Tabla 2 (4.2)
  hasLiquidStorageOver3000L?: boolean; // Para verificación C7
  surveyedExtinguishers?: number; // Matafuegos relevados existentes (para CUMPLE / NO CUMPLE)
  materials: MaterialEntry[];
}

export interface ProfessionalProfile {
  fullName: string;
  title: string; // Ej: Lic. en Higiene y Seguridad en el Trabajo
  registrationNumber: string; // Matrícula profesional
  companyName: string;
  email: string;
  phone: string;
  logoDataUrl?: string;
}

export interface EstablishmentInfo {
  reportNumber: string; // Nº de informe (ej: IF-FC-2026-001)
  businessName: string; // Razón social
  cuit: string;
  siteName: string; // Establecimiento / Planta
  totalCoveredAreaM2?: number; // Superficie total cubierta del establecimiento (m2)
  address: string;
  postalCode: string; // Código postal (CP)
  city: string;
  province: string;
  activityDescription: string;
  artName: string; // ART (Aseguradora de Riesgos del Trabajo)
  studyDate: string; // YYYY-MM-DD
  sketchDataUrl?: string; // Croquis / plano / mapa de ubicación del predio
}

export interface ProjectData {
  id: string;
  name: string;
  updatedAt: string;
  isProUnlocked?: boolean;
  unlockedBusinessName?: string;
  unlockedCuit?: string;
  establishment: EstablishmentInfo;
  professional: ProfessionalProfile;
  sectors: SectorInput[];
}

export type ConditionCode =
  | "S1"
  | "S2"
  | "C1"
  | "C2"
  | "C3"
  | "C4"
  | "C5"
  | "C6"
  | "C7"
  | "C8"
  | "C9"
  | "C10"
  | "C11"
  | "E1"
  | "E2"
  | "E3"
  | "E4"
  | "E5"
  | "E6"
  | "E7"
  | "E8"
  | "E9"
  | "E10"
  | "E11"
  | "E12"
  | "E13";

export type ConditionComplianceStatus = "EXIGIBLE" | "CUMPLE";

export interface ConditionDetail {
  code: ConditionCode;
  type: "SITUACION" | "CONSTRUCCION" | "EXTINCION";
  title: string;
  text: string;
  complianceStatus: ConditionComplianceStatus;
  appliesContextually?: boolean;
  contextualNote?: string;
}

export interface GeneralRequirementAlert {
  article: string;
  category: "SITUACION" | "CONSTRUCCION" | "EXTINCION" | "ESCAPE" | "NORMATIVA";
  severity: "info" | "warning" | "critical";
  title: string;
  description: string;
}

export interface MaterialCalculationDetail extends MaterialEntry {
  totalHeatMJ: number;
  totalHeatKcal: number;
  woodEquivalentKg: number;
  percentageOfTotal: number;
}

export interface SectorCalculationResult {
  sectorId: string;
  sectorName: string;
  areaM2: number;
  floorAreaM2: number;

  // 1. Carga de fuego (Punto 1.2)
  totalHeatMJ: number;
  totalHeatKcal: number;
  totalWoodEquivalentKg: number;
  fireLoadKgM2: number; // Qf
  fireLoadRangeLabel: string;
  materialsBreakdown: MaterialCalculationDetail[];

  // 2. Riesgo y Resistencia al fuego (Tabla 2.1, Cuadros 2.2.1 y 2.2.2)
  dominantRisk: RiskLevel;
  dominantRiskLabel: string;
  isRiskPermittedInActivity: boolean;
  fireResistance: string; // Ej: "F 60", "NP", "—"
  fireResistanceTableUsed: "Cuadro 2.2.1 (Ventilación Natural)" | "Cuadro 2.2.2 (Ventilación Mecánica)";

  // 3. Medios de Escape y Factor de Ocupación (Sección 3)
  occupancyFactorX: number;
  occupancyFactorIsManual: boolean;
  occupancyUseLabel: string;
  escapeFloorsCount: number;
  escapeAnalyzedAreaM2: number;
  buildingStatusLabel: string;
  usesExistingWidthException: boolean;
  existingWidthExceptionJustification?: string;
  floorLevelLabel: string;
  occupantsCount: number; // N
  occupantsAreDeclared: boolean;
  occupantsDoubledByBasement: boolean;
  exitWidthUnitsRaw: number; // N / 100
  exitWidthUnitsRequired: number; // n (mínimo 2)
  minExitWidthMeters: number;
  minExitCount: number;
  maxAllowedTravelDistanceM: number;
  travelDistanceCompliant: boolean | null;
  escapeNotes: string[];

  // 4. Potencial Extintor y Dotación (Sección 4 y 7.1.1)
  potentialClassA: string;
  potentialClassB: string;
  requiresCustomExtinguisherAnalysis: boolean; // Qf > 100 kg/m2
  minExtinguishersByArea: number; // 1 cada 200 m2 o fracción
  presentFireClasses: FireClass[];
  recommendedExtinguisherSummary: string;

  // 5. Condiciones Específicas y Generales (Secciones 5, 6, 7 y Cuadro pág. 19)
  protectionUseLabel: string;
  effectiveProtectionRisk: RiskLevel;
  flammableDepositRuleApplies: boolean;
  specificConditions: {
    situacion: ConditionDetail[];
    construccion: ConditionDetail[];
    extincion: ConditionDetail[];
  };
  generalAlerts: GeneralRequirementAlert[];
}
