import {
  ACTIVITY_LABELS,
  EXIT_WIDTH_TABLE_EXISTING,
  EXIT_WIDTH_TABLE_NEW,
  EXTINGUISHER_POTENTIAL_CLASS_A,
  EXTINGUISHER_POTENTIAL_CLASS_B,
  FIRE_LOAD_BAND_LABELS,
  MJ_PER_KCAL,
  OCCUPANCY_FACTOR_TABLE,
  RISK_DEFINITIONS,
  TABLE_2_1_PERMITTED_RISKS,
  TABLE_2_2_1_NATURAL,
  TABLE_2_2_2_MECHANICAL,
  WOOD_CALORIFIC_VALUE_MJ_KG,
  type FireLoadBand,
} from "@/shared/data/normativeTables";
import {
  CONDITION_DEFINITIONS,
  PROTECTION_TABLE,
} from "@/shared/data/protectionConditions";
import type {
  ConditionCode,
  ConditionComplianceStatus,
  ConditionDetail,
  FireClass,
  GeneralRequirementAlert,
  MaterialCalculationDetail,
  RiskLevel,
  SectorCalculationResult,
  SectorInput,
} from "@/shared/types/normativa";

export function getFireLoadBand(fireLoadKgM2: number): FireLoadBand {
  if (fireLoadKgM2 <= 15) return "0_15";
  if (fireLoadKgM2 <= 30) return "16_30";
  if (fireLoadKgM2 <= 60) return "31_60";
  if (fireLoadKgM2 <= 100) return "61_100";
  return "OVER_100";
}

export function calculateMinExitWidthMeters(
  units: number,
  buildingStatus: "NUEVO" | "EXISTENTE",
  applyExistingWidthException = false
): number {
  const safeUnits = Math.max(2, units);
  // Criterio general (Apartado 3.1.1): 1,10 m para 2 u.a.s. (tabla general).
  // El ancho reducido (0,96 m para 2 u.a.s.) es una excepción reglamentaria
  // aplicable únicamente a edificios existentes con imposibilidad técnica justificada de ampliación.
  const useReducedExistingTable =
    buildingStatus === "EXISTENTE" && applyExistingWidthException;

  if (!useReducedExistingTable) {
    if (EXIT_WIDTH_TABLE_NEW[safeUnits] !== undefined) {
      return EXIT_WIDTH_TABLE_NEW[safeUnits];
    }
    // 0,55 m las dos primeras + 0,45 m cada unidad adicional (Punto 3.1.1)
    return Number((1.1 + (safeUnits - 2) * 0.45).toFixed(2));
  }

  if (EXIT_WIDTH_TABLE_EXISTING[safeUnits] !== undefined) {
    return EXIT_WIDTH_TABLE_EXISTING[safeUnits];
  }
  return Number((2.8 + (safeUnits - 6) * 0.45).toFixed(2));
}

function isBasement(floorLevel: SectorInput["floorLevel"]): boolean {
  return (
    floorLevel === "PRIMER_SUBSUELO" ||
    floorLevel === "SEGUNDO_SUBSUELO_O_INFERIOR"
  );
}

function getFloorLevelLabel(floorLevel: SectorInput["floorLevel"]): string {
  switch (floorLevel) {
    case "PISO_BAJO":
      return "Planta Baja";
    case "PISO_ALTO":
      return "Piso Alto";
    case "PRIMER_SUBSUELO":
      return "1° Subsuelo";
    case "SEGUNDO_SUBSUELO_O_INFERIOR":
      return "Subsuelo inferior al 1°";
    case "AIRE_LIBRE":
      return "Al Aire Libre";
  }
}

function evaluateConditionContext(
  code: ConditionCode,
  input: SectorInput,
  dominantRisk: RiskLevel
): {
  complianceStatus: ConditionComplianceStatus;
  appliesContextually: boolean;
  contextualNote?: string;
} {
  const floorArea = input.floorAreaM2 && input.floorAreaM2 > 0 ? input.floorAreaM2 : input.areaM2;
  const accumulatedArea = input.totalAccumulatedFloorAreaM2 ?? floorArea;
  const basement = isBasement(input.floorLevel);
  const inUpperOrBasement = input.floorLevel !== "PISO_BAJO" && input.floorLevel !== "AIRE_LIBRE";

  switch (code) {
    case "C3":
      if (floorArea > 2000) {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: `Superficie (${floorArea} m²) supera 2.000 m²: obliga a subdividir con muros cortafuego en sectores ≤ 1.000 m².`,
        };
      }
      if (floorArea > 1000) {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: `Superficie (${floorArea} m²) supera 1.000 m²: subdividir con muro cortafuego o proteger toda el área con rociadores automáticos (hasta 2.000 m²).`,
        };
      }
      return {
        complianceStatus: "CUMPLE",
        appliesContextually: false,
        contextualNote: `Condición aplicable por Cuadro de Protección. Cumple el requisito dimensional (${floorArea} m² ≤ 1.000 m²): no requiere subdivisiones con muros cortafuego.`,
      };

    case "C4":
      if (input.areaM2 > 3000) {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: `Superficie cubierta (${input.areaM2} m²) supera 3.000 m²: obliga a colocar muro cortafuego (sectores ≤ 1.500 m²).`,
        };
      }
      if (input.areaM2 > 1500) {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: `Superficie cubierta (${input.areaM2} m²) supera 1.500 m²: colocar muro cortafuego o rociadores automáticos (hasta 3.000 m²).`,
        };
      }
      return {
        complianceStatus: "CUMPLE",
        appliesContextually: false,
        contextualNote: `Condición aplicable por Cuadro de Protección. Cumple el requisito dimensional (${input.areaM2} m² ≤ 1.500 m²): no requiere muros cortafuego ni rociadores.`,
      };

    case "C7":
      if (input.hasLiquidStorageOver3000L) {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: "Declarado depósito de líquidos > 3.000 L: exigir recinto/batea estanca antiderrame.",
        };
      }
      return {
        complianceStatus: "CUMPLE",
        appliesContextually: false,
        contextualNote: "Condición aplicable por Cuadro de Protección. Sin depósito de líquidos > 3.000 L declarado: no requiere batea de contención adicional.",
      };

    case "C8":
      if (basement) {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: "ALERTA: Condición C 8 prohíbe expresamente la construcción de subsuelos.",
        };
      }
      if (input.upperFloorsCount > 1 && input.protectionUse !== "ESTACION_SERVICIO_GARAJE") {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: `ALERTA: Se declararon ${input.upperFloorsCount} pisos altos; C 8 permite como máximo 1 piso alto con salida independiente.`,
        };
      }
      return {
        complianceStatus: "EXIGIBLE",
        appliesContextually: true,
        contextualNote: "Verificar límite de 1 piso alto con salida independiente y ausencia de subsuelos.",
      };

    case "E3": {
      const limit = basement ? 300 : 600;
      const triggered = floorArea > limit;
      return {
        complianceStatus: triggered ? "EXIGIBLE" : "CUMPLE",
        appliesContextually: triggered,
        contextualNote: triggered
          ? `Superficie (${floorArea} m²) excede ${limit} m² (${basement ? "subsuelo" : "planta"}) → exige Condición E 1 (servicio de agua contra incendio).`
          : `Condición aplicable por Cuadro de Protección. Cumple por superficie (${floorArea} m² ≤ ${limit} m²): no dispara exigencia de servicio de agua E 1.`,
      };
    }

    case "E4": {
      const limit = basement ? 500 : 1000;
      const triggered = floorArea > limit;
      return {
        complianceStatus: triggered ? "EXIGIBLE" : "CUMPLE",
        appliesContextually: triggered,
        contextualNote: triggered
          ? `Superficie (${floorArea} m²) excede ${limit} m² (${basement ? "subsuelo" : "planta"}) → exige Condición E 1 (servicio de agua contra incendio).`
          : `Condición aplicable por Cuadro de Protección. Cumple por superficie (${floorArea} m² ≤ ${limit} m²): no dispara exigencia de servicio de agua E 1.`,
      };
    }

    case "E7": {
      const limit = inUpperOrBasement ? 150 : 500;
      const triggered = floorArea > limit;
      return {
        complianceStatus: triggered ? "EXIGIBLE" : "CUMPLE",
        appliesContextually: triggered,
        contextualNote: triggered
          ? `Superficie (${floorArea} m²) excede ${limit} m² → exige Condición E 1 (servicio de agua contra incendio).`
          : `Condición aplicable por Cuadro de Protección. Cumple por superficie (${floorArea} m² ≤ ${limit} m²): no dispara exigencia de servicio de agua E 1.`,
      };
    }

    case "E8": {
      const limit = basement ? 800 : 1500;
      const triggered = floorArea > limit;
      return {
        complianceStatus: triggered ? "EXIGIBLE" : "CUMPLE",
        appliesContextually: triggered,
        contextualNote: triggered
          ? `Superficie (${floorArea} m²) excede ${limit} m² → exige Condición E 1 + boca de impulsión.`
          : `Condición aplicable por Cuadro de Protección. Cumple por superficie (${floorArea} m² ≤ ${limit} m²): no dispara exigencia de servicio de agua E 1.`,
      };
    }

    case "E9": {
      const limit = dominantRisk === 2 ? 600 : dominantRisk === 3 ? 1000 : 1500;
      const triggered = input.areaM2 > limit;
      return {
        complianceStatus: triggered ? "EXIGIBLE" : "CUMPLE",
        appliesContextually: triggered,
        contextualNote: triggered
          ? `Predio al aire libre (${input.areaM2} m²) supera ${limit} m² para Riesgo ${dominantRisk} → exige Condición E 1.`
          : `Condición aplicable por Cuadro de Protección. Cumple por superficie del predio (${input.areaM2} m² ≤ ${limit} m² para R${dominantRisk}): no dispara E 1.`,
      };
    }

    case "E10": {
      const triggered = input.floorLevel === "SEGUNDO_SUBSUELO_O_INFERIOR";
      return {
        complianceStatus: triggered ? "EXIGIBLE" : "CUMPLE",
        appliesContextually: triggered,
        contextualNote: triggered
          ? "Garaje en 2º subsuelo o inferior → exige instalación de rociadores automáticos."
          : "Condición aplicable por Cuadro de Protección. Sector fuera de 2º subsuelo o inferior: no dispara exigencia de rociadores automáticos.",
      };
    }

    case "E11": {
      const triggered = input.upperFloorsCount > 2 && accumulatedArea > 900;
      return {
        complianceStatus: triggered ? "EXIGIBLE" : "CUMPLE",
        appliesContextually: triggered,
        contextualNote: triggered
          ? `Más de 2 pisos altos (${input.upperFloorsCount}) y superficie acumulada (${accumulatedArea} m²) > 900 m² → exige detectores/avisadores automáticos.`
          : "Condición aplicable por Cuadro de Protección. Cumple por configuración edilicia actual (no supera 2 pisos altos ni 900 m² acumulados): no dispara detectores automáticos.",
      };
    }

    case "E12": {
      const triggered = input.upperFloorsCount > 2 && accumulatedArea > 900;
      return {
        complianceStatus: triggered ? "EXIGIBLE" : "CUMPLE",
        appliesContextually: triggered,
        contextualNote: triggered
          ? `Más de 2 pisos altos (${input.upperFloorsCount}) y superficie acumulada (${accumulatedArea} m²) > 900 m² → exige rociadores automáticos.`
          : "Condición aplicable por Cuadro de Protección. Cumple por configuración edilicia actual (no supera 2 pisos altos ni 900 m² acumulados): no dispara rociadores automáticos.",
      };
    }

    case "E13": {
      if (input.areaM2 > 250) {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: `Superficie (${input.areaM2} m²) > 250 m²: estiba a 1 m de ejes divisorios, camino de ronda en muros y entre estibas, máx. 200 m² por estiba y 0,25 m a luminarias.`,
        };
      }
      if (input.areaM2 > 100) {
        return {
          complianceStatus: "EXIGIBLE",
          appliesContextually: true,
          contextualNote: `Superficie (${input.areaM2} m²) > 100 m²: la estiba debe distar al menos 1 m de ejes divisorios y respetar 0,25 m respecto a luminarias.`,
        };
      }
      return {
        complianceStatus: "CUMPLE",
        appliesContextually: false,
        contextualNote: `Condición aplicable por Cuadro de Protección. Cumple por superficie actual (${input.areaM2} m² ≤ 100 m²): sin exigencia obligatoria de camino de ronda.`,
      };
    }

    default:
      return { complianceStatus: "EXIGIBLE", appliesContextually: true };
  }
}

export function calculateSector(input: SectorInput): SectorCalculationResult {
  const areaM2 = Math.max(0.01, input.areaM2);
  const floorAreaM2 =
    input.floorAreaM2 && input.floorAreaM2 > 0 ? input.floorAreaM2 : areaM2;

  // =========================================================================
  // 1. CÁLCULO DE CARGA DE FUEGO (Punto 1.2)
  // =========================================================================
  const validMaterials = input.materials.filter((m) => m.weightKg > 0 && m.calorificValueMJ >= 0);

  let totalHeatMJ = 0;
  for (const mat of validMaterials) {
    totalHeatMJ += mat.weightKg * mat.calorificValueMJ;
  }

  const totalHeatKcal = totalHeatMJ / MJ_PER_KCAL;
  const totalWoodEquivalentKg = totalHeatMJ / WOOD_CALORIFIC_VALUE_MJ_KG;
  const fireLoadKgM2 = Number((totalWoodEquivalentKg / areaM2).toFixed(2));
  const fireLoadBand = getFireLoadBand(fireLoadKgM2);

  const materialsBreakdown: MaterialCalculationDetail[] = validMaterials.map((mat) => {
    const heatMJ = mat.weightKg * mat.calorificValueMJ;
    const heatKcal = heatMJ / MJ_PER_KCAL;
    const woodEq = heatMJ / WOOD_CALORIFIC_VALUE_MJ_KG;
    const pct = totalHeatMJ > 0 ? (heatMJ / totalHeatMJ) * 100 : 0;
    return {
      ...mat,
      totalHeatMJ: Number(heatMJ.toFixed(2)),
      totalHeatKcal: Number(heatKcal.toFixed(0)),
      woodEquivalentKg: Number(woodEq.toFixed(2)),
      percentageOfTotal: Number(pct.toFixed(1)),
    };
  });

  // =========================================================================
  // 2. RIESGO PREDOMINANTE Y RESISTENCIA AL FUEGO (Tabla 2.1, Cuadros 2.2.1/2.2.2)
  // =========================================================================
  const protectionRowsForUse = PROTECTION_TABLE.filter(
    (row) => row.useId === input.protectionUse
  );
  const defaultRiskForUse: RiskLevel = protectionRowsForUse[0]?.risk ?? 3;

  // El riesgo dominante corresponde al material de mayor peligrosidad (menor número R1..R7)
  const dominantRisk: RiskLevel =
    validMaterials.length > 0
      ? (Math.min(...validMaterials.map((m) => m.risk)) as RiskLevel)
      : defaultRiskForUse;

  const activityRiskStatus =
    TABLE_2_1_PERMITTED_RISKS[input.predominantActivity][dominantRisk];
  const isRiskPermittedInActivity = activityRiskStatus !== "NP";

  let fireResistance = "—";
  const fireResistanceTableUsed =
    input.ventilation === "NATURAL"
      ? "Cuadro 2.2.1 (Ventilación Natural)"
      : "Cuadro 2.2.2 (Ventilación Mecánica)";

  if (dominantRisk <= 5) {
    const riskKey = dominantRisk as 1 | 2 | 3 | 4 | 5;
    fireResistance =
      input.ventilation === "NATURAL"
        ? TABLE_2_2_1_NATURAL[fireLoadBand][riskKey]
        : TABLE_2_2_2_MECHANICAL[fireLoadBand][riskKey];
  }

  // =========================================================================
  // 3. FACTOR DE OCUPACIÓN Y MEDIOS DE ESCAPE (Sección 3)
  // =========================================================================
  const occupancyEntry = OCCUPANCY_FACTOR_TABLE[input.occupancyUse];
  const occupancyFactorIsManual =
    input.customOccupancyFactorX !== undefined &&
    input.customOccupancyFactorX > 0;
  const occupancyFactorX = occupancyFactorIsManual
    ? input.customOccupancyFactorX!
    : occupancyEntry.xM2PerPerson;

  const escapeFloorsCount =
    input.escapeFloorsCount !== undefined && input.escapeFloorsCount >= 1
      ? Math.floor(input.escapeFloorsCount)
      : 1;
  const escapeAnalyzedAreaM2 = Number((floorAreaM2 * escapeFloorsCount).toFixed(2));
  const usesExistingWidthException =
    input.buildingStatus === "EXISTENTE" &&
    Boolean(input.applyExistingWidthException);
  const existingWidthExceptionJustification =
    usesExistingWidthException && input.existingWidthExceptionJustification?.trim()
      ? input.existingWidthExceptionJustification.trim()
      : undefined;

  const buildingStatusLabel =
    input.buildingStatus === "NUEVO"
      ? "Nuevo (criterio general 1,10 m)"
      : usesExistingWidthException
      ? "Existente (excepción reglamentaria Art. 3.1.1 — 0,96 m)"
      : "Existente (criterio general 1,10 m)";
  const floorLevelLabel = getFloorLevelLabel(input.floorLevel);

  const occupantsAreDeclared =
    input.declaredOccupants !== undefined && input.declaredOccupants > 0;

  let baseOccupants: number;
  if (occupantsAreDeclared) {
    baseOccupants = Math.ceil(input.declaredOccupants!);
  } else {
    baseOccupants = Math.max(1, Math.ceil(escapeAnalyzedAreaM2 / occupancyFactorX));
  }

  // 3.1.2: En subsuelos a partir del 2º se duplica el número de ocupantes calculados
  const occupantsDoubledByBasement =
    !occupantsAreDeclared &&
    input.floorLevel === "SEGUNDO_SUBSUELO_O_INFERIOR";
  const occupantsCount = occupantsDoubledByBasement
    ? baseOccupants * 2
    : baseOccupants;

  // 3.1.1: n = N / 100 (fracciones >= 0,5 redondean por exceso; mínimo 2 u.a.s.)
  const exitWidthUnitsRaw = occupantsCount / 100;
  const exitWidthUnitsRounded = Math.floor(exitWidthUnitsRaw + 0.5);
  const exitWidthUnitsRequired = Math.max(2, exitWidthUnitsRounded);
  const minExitWidthMeters = calculateMinExitWidthMeters(
    exitWidthUnitsRequired,
    input.buildingStatus,
    usesExistingWidthException
  );

  // 3.1.3: Cantidad de medios de escape
  let minExitCount =
    exitWidthUnitsRequired <= 3
      ? 1
      : Math.floor(exitWidthUnitsRequired / 4 + 1 + 0.5);

  const basement = isBasement(input.floorLevel);
  const maxAllowedTravelDistanceM = basement ? 20 : 40;
  const travelDistanceCompliant =
    input.maxTravelDistanceM !== undefined && input.maxTravelDistanceM > 0
      ? input.maxTravelDistanceM <= maxAllowedTravelDistanceM
      : null;

  // Reglas de situación que pueden elevar el mínimo de salidas (3.2)
  const generalAlerts: GeneralRequirementAlert[] = [];

  if (!isRiskPermittedInActivity) {
    generalAlerts.push({
      article: "Tabla 2.1",
      category: "NORMATIVA",
      severity: "critical",
      title: `${RISK_DEFINITIONS[dominantRisk].name} NO PERMITIDO en ${ACTIVITY_LABELS[input.predominantActivity]}`,
      description:
        "Según Tabla 2.1, la actividad predominante seleccionada no admite materiales explosivos (R1) ni inflamables (R2). Debe reubicarse el material o reclasificarse la actividad.",
    });
  }

  if (dominantRisk === 1) {
    generalAlerts.push({
      article: "Nota Tabla 2.1",
      category: "NORMATIVA",
      severity: "warning",
      title: "Riesgo 1 (Explosivo) considerado como fuente de ignición",
      description:
        "La normativa indica que el Riesgo 1 'Explosivo' se considera solamente como fuente de ignición y requiere evaluación específica de explosividad y reglamentación especial.",
    });
  }

  if (fireResistance === "NP") {
    generalAlerts.push({
      article: "Cuadro 2.2.2",
      category: "CONSTRUCCION",
      severity: "critical",
      title: "Combinación NO PERMITIDA con ventilación mecánica",
      description: `Para ${RISK_DEFINITIONS[dominantRisk].code} y carga de fuego ${FIRE_LOAD_BAND_LABELS[fireLoadBand]}, el Cuadro 2.2.2 indica NP (No Permitido) con ventilación mecánica. Se debe proveer ventilación natural o reducir el riesgo/carga de fuego.`,
    });
  }

  // 3.2.1: Piso bajo > 300 personas y distancia > 40 m -> mín. 2 salidas
  if (
    input.floorLevel === "PISO_BAJO" &&
    occupantsCount > 300 &&
    input.maxTravelDistanceM !== undefined &&
    input.maxTravelDistanceM > 40
  ) {
    minExitCount = Math.max(minExitCount, 2);
    generalAlerts.push({
      article: "Punto 3.2.1",
      category: "ESCAPE",
      severity: "warning",
      title: "Mínimo 2 medios de escape exigidos en piso bajo",
      description:
        "Unidad de uso en piso bajo con ocupación > 300 personas y distancia > 40 m debe contar por lo menos con dos medios de escape.",
    });
  }

  // 3.2.2: Locales interiores en piso bajo > 200 personas -> mín. 2 puertas alejadas
  if (
    input.floorLevel === "PISO_BAJO" &&
    input.isInteriorGroundFloor &&
    occupantsCount > 200
  ) {
    minExitCount = Math.max(minExitCount, 2);
    generalAlerts.push({
      article: "Punto 3.2.2",
      category: "ESCAPE",
      severity: "warning",
      title: "Local interior en piso bajo (> 200 ocupantes)",
      description:
        "Debe contar por lo menos con dos puertas lo más alejadas posibles una de otra que conduzcan a un lugar seguro, con distancia máxima de 40 m.",
    });
  }

  // 3.2.3.1: Pisos altos / sótanos > 2500 m² o > 600 m² en comercio/industria
  if (input.floorLevel === "PISO_ALTO" || basement) {
    if (floorAreaM2 > 2500) {
      minExitCount = Math.max(minExitCount, 2);
      generalAlerts.push({
        article: "Punto 3.2.3.1",
        category: "ESCAPE",
        severity: "warning",
        title: "Superficie > 2.500 m² fuera de planta baja",
        description:
          "Cada unidad de uso independiente deberá disponer por lo menos de dos medios de escape.",
      });
    } else if (
      input.predominantActivity === "COMERCIAL_INDUSTRIAL_DEPOSITO" &&
      floorAreaM2 > 600
    ) {
      minExitCount = Math.max(minExitCount, 2);
      generalAlerts.push({
        article: "Punto 3.2.3.1",
        category: "ESCAPE",
        severity: "warning",
        title: "Comercio/Industria > 600 m² fuera de planta baja",
        description:
          "Deberá contar con dos medios de escape conformando 'caja de escalera' (pudiendo ser una de ellas auxiliar exterior).",
      });
    }
  }

  if (travelDistanceCompliant === false) {
    generalAlerts.push({
      article: basement ? "Punto 3.2.3.2 / 6.1.4" : "Punto 3.2.1 / 3.2.3.2",
      category: "ESCAPE",
      severity: "critical",
      title: `Distancia de recorrido excede el máximo de ${maxAllowedTravelDistanceM} m`,
      description: `Se indicó una trayectoria de ${input.maxTravelDistanceM} m, superando el máximo reglamentario de ${maxAllowedTravelDistanceM} m para ${basement ? "sótanos/subsuelos" : "este nivel"}. Debe agregarse una salida o caja de escalera adicional.`,
    });
  }

  // 3.3.12: Presurización de caja de escaleras en >= 6 niveles (PB + >= 5 pisos altos)
  if (input.upperFloorsCount >= 5) {
    generalAlerts.push({
      article: "Punto 3.3.12",
      category: "ESCAPE",
      severity: "warning",
      title: "Presurización de caja de escaleras (6 o más niveles)",
      description:
        "Las cajas de escalera que sirvan a 6 o más niveles deberán ser presurizadas para garantizar estanqueidad al humo (excepto si se logra ventilación cruzada adecuada).",
    });
  }

  // =========================================================================
  // 4. POTENCIAL EXTINTOR Y DOTACIÓN DE MATAFUEGOS (Sección 4 y 7.1.1)
  // =========================================================================
  let potentialClassA = "—";
  let potentialClassB = "—";

  if (dominantRisk <= 5) {
    const riskKey = dominantRisk as 1 | 2 | 3 | 4 | 5;
    potentialClassA = EXTINGUISHER_POTENTIAL_CLASS_A[fireLoadBand][riskKey];
    potentialClassB = EXTINGUISHER_POTENTIAL_CLASS_B[fireLoadBand][riskKey];
  }

  const requiresCustomExtinguisherAnalysis = fireLoadKgM2 > 100;
  const minExtinguishersByArea = Math.max(1, Math.ceil(areaM2 / 200));

  const fireClassesSet = new Set<FireClass>();
  for (const mat of validMaterials) {
    fireClassesSet.add(mat.fireClass);
  }
  if (fireClassesSet.size === 0) {
    fireClassesSet.add("A");
  }
  const presentFireClasses = Array.from(fireClassesSet);

  let recommendedExtinguisherSummary = `Mínimo ${minExtinguishersByArea} matafuego(s) por superficie (1 c/200 m² o fracción, Punto 7.1.1). `;
  if (requiresCustomExtinguisherAnalysis) {
    recommendedExtinguisherSummary +=
      "Carga de fuego > 100 kg/m²: el potencial extintor debe determinarse mediante análisis específico para este caso.";
  } else {
    const parts: string[] = [];
    if (potentialClassA !== "—") parts.push(`Clase A: ${potentialClassA}`);
    if (potentialClassB !== "—") parts.push(`Clase B: ${potentialClassB}`);
    recommendedExtinguisherSummary +=
      parts.length > 0
        ? `Potencial mínimo exigido: ${parts.join(" / ")} (respetando mínimo general 1A y 5BC por piso).`
        : "Potencial mínimo general de edificio: 1A y 5BC por piso.";
  }

  if (requiresCustomExtinguisherAnalysis) {
    generalAlerts.push({
      article: "Tablas 1 y 2 (Sec. 4)",
      category: "EXTINCION",
      severity: "warning",
      title: "Carga de fuego superior a 100 kg/m²",
      description:
        "Las Tablas 1 y 2 establecen que para cargas de fuego mayores a 100 kg/m² el potencial extintor deberá determinarse en cada caso particular con justificación técnica profesional.",
    });
  }

  if (input.hasFlammableLiquidOver1m2) {
    generalAlerts.push({
      article: "Punto 4.2",
      category: "EXTINCION",
      severity: "warning",
      title: "Líquidos inflamables con superficie > 1 m²",
      description:
        "La Tabla 2 exceptúa fuegos de líquidos inflamables con superficie mayor a 1 m²; se requiere dimensionamiento especial (espuma / polvo químico de alta capacidad / instalación fija).",
    });
  }

  // =========================================================================
  // 5. CONDICIONES ESPECÍFICAS S, C y E (Cuadro pág. 19)
  // =========================================================================
  let matchedRow = protectionRowsForUse.find((r) => r.risk === dominantRisk);
  if (!matchedRow && protectionRowsForUse.length > 0) {
    // Elegir la fila más exigente (menor riesgo) o más cercana disponible para ese uso en la tabla oficial
    matchedRow = protectionRowsForUse.reduce((prev, curr) =>
      Math.abs(curr.risk - dominantRisk) < Math.abs(prev.risk - dominantRisk)
        ? curr
        : prev
    );
  }

  const effectiveProtectionRisk = matchedRow?.risk ?? dominantRisk;
  const flammableDepositRuleApplies = Boolean(matchedRow?.flammableDepositRule);

  const buildDetails = (codes: ConditionCode[]): ConditionDetail[] =>
    codes.map((code) => {
      const def = CONDITION_DEFINITIONS[code];
      const ctx = evaluateConditionContext(code, input, dominantRisk);
      return {
        ...def,
        complianceStatus: ctx.complianceStatus,
        appliesContextually: ctx.appliesContextually,
        contextualNote: ctx.contextualNote,
      };
    });

  let construccionCodes = [...(matchedRow?.construccion ?? [])];

  // Nota al pie oficial del cuadro: GARAJE no cumple C8 cuando no tiene expendio de combustible
  if (
    input.protectionUse === "ESTACION_SERVICIO_GARAJE" &&
    !input.hasFuelDispensing
  ) {
    construccionCodes = construccionCodes.filter((c) => c !== "C8");
    generalAlerts.push({
      article: "Nota al pie Cuadro de Protección",
      category: "CONSTRUCCION",
      severity: "info",
      title: "Excepción de Condición C 8 aplicada (Garaje sin expendio)",
      description:
        "Conforme a la nota del Cuadro de Protección contra Incendio, el garaje sin expendio de combustible queda exceptuado de cumplir la Condición C 8.",
    });
  }

  if (flammableDepositRuleApplies) {
    generalAlerts.push({
      article: "Cuadro de Protección (Riesgo 2)",
      category: "EXTINCION",
      severity: "critical",
      title: "Cumplirá lo indicado en Depósito de Inflamables",
      description:
        "Para este uso con Riesgo 2 (Inflamables), el cuadro establece que las exigencias de extinción deben ajustarse a la reglamentación específica de Depósito de Inflamables.",
    });
  }

  // =========================================================================
  // 6. CONDICIONES GENERALES DE CONSTRUCCIÓN Y EXTINCIÓN (6.1 y 7.1)
  // =========================================================================
  if (basement && floorAreaM2 >= 65) {
    const attackOpenings = Math.ceil(floorAreaM2 / 65);
    generalAlerts.push({
      article: "Punto 6.1.4",
      category: "CONSTRUCCION",
      severity: "warning",
      title: `Aberturas de ataque en techo de sótano (${attackOpenings} u.)`,
      description: `Sótano con superficie >= 65 m² (${floorAreaM2} m²): instalar ${attackOpenings} abertura(s) de ataque de Ø 0,25 m en el techo (1 cada 65 m²), fácilmente identificables en el piso superior.`,
    });
  }

  if (basement && input.upperFloorsCount > 0) {
    generalAlerts.push({
      article: "Punto 6.1.5",
      category: "CONSTRUCCION",
      severity: "info",
      title: "Antecámara obligatoria para ascensor en subsuelo",
      description:
        "Existiendo pisos altos, el acceso al ascensor desde subsuelos no podrá ser directo sino a través de antecámara con puerta de doble contacto, cierre automático y resistencia al fuego.",
    });
  }

  if (input.floorLevel === "SEGUNDO_SUBSUELO_O_INFERIOR" && dominantRisk <= 4) {
    generalAlerts.push({
      article: "Punto 7.1.3",
      category: "EXTINCION",
      severity: "critical",
      title: "Rociadores automáticos obligatorios desde 2º subsuelo",
      description:
        "Salvo para riesgos 5 a 7, desde el segundo subsuelo inclusive hacia abajo se deberá colocar un sistema de rociadores automáticos conforme a normas aprobadas.",
    });
  }

  if (input.buildingHeightM > 38) {
    generalAlerts.push({
      article: "Punto 7.1.7 y 6.1.7",
      category: "EXTINCION",
      severity: "critical",
      title: "Edificio > 38 m de altura: E 1 + Rociadores + Ascensor contra incendio",
      description:
        "Superando 38 m de altura debe cumplir Condición E 1, boca de impulsión, proteger medios de escape con rociadores automáticos y detectores/avisadores, y contar con al menos un ascensor contra incendio (> 25 m).",
    });
  } else if (input.buildingHeightM > 25) {
    generalAlerts.push({
      article: "Punto 7.1.6 y 6.1.7",
      category: "EXTINCION",
      severity: "warning",
      title: "Edificio > 25 m y hasta 38 m: Cañería seca/húmeda + Ascensor contra incendio",
      description:
        "Debe llevar cañería de Ø 63,5 mm con llave de incendio de 45 mm por piso conectada al tanque sanitario y boca de impulsión en entrada, además de al menos un ascensor contra incendio.",
    });
  }

  generalAlerts.push({
    article: "Punto 6.1.6",
    category: "CONSTRUCCION",
    severity: "info",
    title: "Corte general de suministros (< 5 m de Línea Municipal)",
    description:
      "Disponer corte de gas, electricidad u otros fluidos inflamables a menos de 5,00 m de la Línea Municipal y asegurar alimentación independiente para bombas, iluminación y señalización de emergencia.",
  });

  const escapeNotes: string[] = [
    "Distancia máxima a una salida: 40 m (20 m en sótanos) — Art. 3.2.2 y 3.2.3.2.",
  ];
  if (usesExistingWidthException) {
    const justifSuffix = existingWidthExceptionJustification
      ? ` Justificación: ${existingWidthExceptionJustification}`
      : " Corresponde verificar antigüedad de la edificación y adjuntar justificación técnica de imposibilidad de ampliación.";
    escapeNotes.push(
      `Excepción reglamentaria Art. 3.1.1 aplicada (ancho mínimo reducido en edificio existente).${justifSuffix}`
    );
    generalAlerts.push({
      article: "Punto 3.1.1",
      category: "ESCAPE",
      severity: "warning",
      title: "Excepción de ancho mínimo reducido en edificio existente",
      description: `Se adoptó la tabla reducida de edificios existentes (${minExitWidthMeters.toFixed(2)} m). Conforme al Apartado 3.1.1, requiere verificar la antigüedad de la edificación y justificar técnicamente la imposibilidad de ampliar las salidas.${existingWidthExceptionJustification ? ` Justificación registrada: ${existingWidthExceptionJustification}` : ""}`,
    });
  }
  if (input.floorLevel === "SEGUNDO_SUBSUELO_O_INFERIOR") {
    escapeNotes.push(
      "Subsuelo inferior al 1°: distancia máxima a caja de escalera reducida a 20 m — Art. 3.2.3.2."
    );
  } else if (input.floorLevel === "PRIMER_SUBSUELO") {
    escapeNotes.push(
      "1° Subsuelo / Sótano: distancia máxima a caja de escalera reducida a 20 m — Art. 3.2.3.2."
    );
  }
  if (travelDistanceCompliant === false && input.maxTravelDistanceM !== undefined) {
    escapeNotes.push(
      `Recorrido relevado (${input.maxTravelDistanceM} m) supera el máximo de ${maxAllowedTravelDistanceM} m — requiere salida adicional.`
    );
  }
  if (occupantsCount > 300) {
    escapeNotes.push(
      `Ocupación superior a 300 personas (${occupantsCount}): requiere mínimo 2 medios de escape independientes — Art. 3.2.1.`
    );
  }

  return {
    sectorId: input.id,
    sectorName: input.name,
    areaM2,
    floorAreaM2,

    totalHeatMJ: Number(totalHeatMJ.toFixed(2)),
    totalHeatKcal: Number(totalHeatKcal.toFixed(0)),
    totalWoodEquivalentKg: Number(totalWoodEquivalentKg.toFixed(2)),
    fireLoadKgM2: Number(fireLoadKgM2.toFixed(2)),
    fireLoadRangeLabel: FIRE_LOAD_BAND_LABELS[fireLoadBand],
    materialsBreakdown,

    dominantRisk,
    dominantRiskLabel: RISK_DEFINITIONS[dominantRisk].name,
    isRiskPermittedInActivity,
    fireResistance,
    fireResistanceTableUsed,

    occupancyFactorX,
    occupancyFactorIsManual,
    occupancyUseLabel: occupancyEntry.label,
    escapeFloorsCount,
    escapeAnalyzedAreaM2,
    buildingStatusLabel,
    usesExistingWidthException,
    existingWidthExceptionJustification,
    floorLevelLabel,
    occupantsCount,
    occupantsAreDeclared,
    occupantsDoubledByBasement,
    exitWidthUnitsRaw: Number(exitWidthUnitsRaw.toFixed(2)),
    exitWidthUnitsRequired,
    minExitWidthMeters,
    minExitCount,
    maxAllowedTravelDistanceM,
    travelDistanceCompliant,
    escapeNotes,

    potentialClassA,
    potentialClassB,
    requiresCustomExtinguisherAnalysis,
    minExtinguishersByArea,
    presentFireClasses,
    recommendedExtinguisherSummary,

    protectionUseLabel: matchedRow?.label ?? input.protectionUse,
    effectiveProtectionRisk,
    flammableDepositRuleApplies,
    specificConditions: {
      situacion: buildDetails(matchedRow?.situacion ?? []),
      construccion: buildDetails(construccionCodes),
      extincion: buildDetails(matchedRow?.extincion ?? []),
    },
    generalAlerts,
  };
}
