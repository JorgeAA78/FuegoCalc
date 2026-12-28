import { describe, expect, it } from "vitest";
import { calculateSector } from "./index";
import type { SectorInput } from "@/shared/types/normativa";

describe("Motor de Cálculo de Carga de Fuego - Decreto 351/79 Anexo VII Cap. 18", () => {
  it("calcula correctamente un depósito comercial estándar con madera y cartón", () => {
    const sector: SectorInput = {
      id: "sec-1",
      name: "Depósito Principal",
      areaM2: 250,
      predominantActivity: "COMERCIAL_INDUSTRIAL_DEPOSITO",
      protectionUse: "DEPOSITOS",
      occupancyUse: "m",
      ventilation: "NATURAL",
      buildingStatus: "NUEVO",
      floorLevel: "PISO_BAJO",
      buildingHeightM: 6,
      upperFloorsCount: 0,
      maxTravelDistanceM: 28,
      materials: [
        {
          id: "m1",
          name: "Madera patrón",
          weightKg: 5000,
          calorificValueMJ: 18.41,
          risk: 3,
          fireClass: "A",
        },
        {
          id: "m2",
          name: "Cartón corrugado",
          weightKg: 2750,
          calorificValueMJ: 16.74,
          risk: 3,
          fireClass: "A",
        },
      ],
    };

    const res = calculateSector(sector);

    // 5000 kg madera = 5000 kg eq; 2750 * 16.74 / 18.41 = 2500.54 kg eq => total ~7500.54 / 250 = 30.00 kg/m2
    expect(res.totalWoodEquivalentKg).toBeCloseTo(7500.54, 1);
    expect(res.fireLoadKgM2).toBeCloseTo(30.0, 1);
    expect(res.dominantRisk).toBe(3);
    expect(res.isRiskPermittedInActivity).toBe(true);
    // 30.00 kg/m2 en R3 ventilación natural => F 60 (Cuadro 2.2.1: 16 a 30 kg/m2)
    expect(res.fireResistance).toBe("F 60");
    // Potencial extintor R3 16 a 30 kg/m2 => 2 A / 6 B
    expect(res.potentialClassA).toBe("2 A");
    expect(res.potentialClassB).toBe("6 B");
    // 250 m2 / 200 m2 => 2 matafuegos mínimos
    expect(res.minExtinguishersByArea).toBe(2);
    // Factor ocupación depósito x = 30 => ceil(250/30) = 9 personas => n = min 2 u.a.s. => 1.10 m (edificio nuevo)
    expect(res.occupantsCount).toBe(9);
    expect(res.exitWidthUnitsRequired).toBe(2);
    expect(res.minExitWidthMeters).toBe(1.1);
    expect(res.minExitCount).toBe(1);
    expect(res.travelDistanceCompliant).toBe(true);
    // Condiciones Depósitos R3: S2 | C1, C3, C7 | E3, E11, E12, E13
    expect(res.specificConditions.situacion.map((c) => c.code)).toEqual(["S2"]);
    expect(res.specificConditions.construccion.map((c) => c.code)).toEqual([
      "C1",
      "C3",
      "C7",
    ]);
    expect(res.specificConditions.extincion.map((c) => c.code)).toEqual([
      "E3",
      "E11",
      "E12",
      "E13",
    ]);
    // C3 aplica por Cuadro para Depósito R3 y CUMPLE por superficie (250 m² <= 1000 m²)
    const c3 = res.specificConditions.construccion.find((c) => c.code === "C3");
    expect(c3?.complianceStatus).toBe("CUMPLE");
    expect(c3?.appliesContextually).toBe(false);
  });

  it("detecta NP en actividad residencial/administrativa con inflamables (R2) y en Cuadro 2.2.2", () => {
    const sector: SectorInput = {
      id: "sec-2",
      name: "Oficina con solventes",
      areaM2: 100,
      predominantActivity: "RESIDENCIAL_ADMINISTRATIVO",
      protectionUse: "ACTIVIDADES_ADMINISTRATIVAS",
      occupancyUse: "e",
      ventilation: "MECANICA",
      buildingStatus: "EXISTENTE",
      floorLevel: "PISO_ALTO",
      buildingHeightM: 12,
      upperFloorsCount: 3,
      materials: [
        {
          id: "m1",
          name: "Alcohol etílico",
          weightKg: 200,
          calorificValueMJ: 29.3,
          risk: 2,
          fireClass: "B",
        },
      ],
    };

    const res = calculateSector(sector);
    expect(res.dominantRisk).toBe(2);
    expect(res.isRiskPermittedInActivity).toBe(false);
    expect(res.fireResistance).toBe("NP");
    // Criterio general Art. 3.1.1: incluso en edificio existente rige 1,10 m salvo excepción explícita
    expect(res.usesExistingWidthException).toBe(false);
    expect(res.minExitWidthMeters).toBe(1.1);

    // Con excepción reglamentaria Art. 3.1.1 explícita (imposibilidad técnica de ampliación) => 0,96 m
    const resExcepcion = calculateSector({
      ...sector,
      applyExistingWidthException: true,
      existingWidthExceptionJustification: "Muros portantes existentes impiden ampliación.",
    });
    expect(resExcepcion.usesExistingWidthException).toBe(true);
    expect(resExcepcion.minExitWidthMeters).toBe(0.96);
    expect(resExcepcion.generalAlerts.some((a) => a.article === "Punto 3.1.1")).toBe(true);
  });

  it("aplica redondeo de unidades de salida, fórmula n/4 + 1 y duplicación en 2º subsuelo", () => {
    const sector: SectorInput = {
      id: "sec-3",
      name: "Salón Subsuelo 2",
      areaM2: 300,
      predominantActivity: "ESPECTACULOS_CULTURA",
      protectionUse: "ESPECTACULOS_OTROS",
      occupancyUse: "a", // 1 m2/persona -> 300 personas -> x2 en 2º subsuelo = 600 personas
      ventilation: "NATURAL",
      buildingStatus: "NUEVO",
      floorLevel: "SEGUNDO_SUBSUELO_O_INFERIOR",
      buildingHeightM: 10,
      upperFloorsCount: 1,
      maxTravelDistanceM: 25, // Excede 20 m en sótano
      materials: [
        {
          id: "m1",
          name: "Mobiliario",
          weightKg: 1000,
          calorificValueMJ: 18.41,
          risk: 4,
          fireClass: "A",
        },
      ],
    };

    const res = calculateSector(sector);
    expect(res.occupantsDoubledByBasement).toBe(true);
    expect(res.occupantsCount).toBe(600);
    expect(res.exitWidthUnitsRequired).toBe(6);
    expect(res.minExitWidthMeters).toBe(2.9); // 6 u.a.s. edificio nuevo
    // n = 6 >= 4 => round(6/4 + 1) = round(2.5) = 3 salidas
    expect(res.minExitCount).toBe(3);
    expect(res.maxAllowedTravelDistanceM).toBe(20);
    expect(res.travelDistanceCompliant).toBe(false);
    // Debe alertar rociadores obligatorios en 2º subsuelo (7.1.3) y aberturas de ataque (6.1.4)
    expect(res.generalAlerts.some((a) => a.article === "Punto 7.1.3")).toBe(true);
    expect(res.generalAlerts.some((a) => a.article === "Punto 6.1.4")).toBe(true);
  });

  it("omite Condición C8 en Garaje sin expendio de combustible (nota al pie oficial)", () => {
    const garajeSinExpendio: SectorInput = {
      id: "sec-4",
      name: "Cochera Subterránea",
      areaM2: 400,
      predominantActivity: "COMERCIAL_INDUSTRIAL_DEPOSITO",
      protectionUse: "ESTACION_SERVICIO_GARAJE",
      occupancyUse: "m",
      ventilation: "NATURAL",
      buildingStatus: "NUEVO",
      floorLevel: "PISO_BAJO",
      buildingHeightM: 4,
      upperFloorsCount: 0,
      hasFuelDispensing: false,
      materials: [
        {
          id: "m1",
          name: "Neumáticos / combustibles vehículos",
          weightKg: 1500,
          calorificValueMJ: 41.86,
          risk: 3,
          fireClass: "A",
        },
      ],
    };

    const resSin = calculateSector(garajeSinExpendio);
    expect(resSin.specificConditions.construccion.map((c) => c.code)).toEqual([
      "C1",
    ]);

    const resCon = calculateSector({
      ...garajeSinExpendio,
      hasFuelDispensing: true,
    });
    expect(resCon.specificConditions.construccion.map((c) => c.code)).toEqual([
      "C1",
      "C8",
    ]);
  });

  it("activa regla de Depósito de Inflamables en Industria R2 y alertas por Qf > 100 kg/m²", () => {
    const sector: SectorInput = {
      id: "sec-5",
      name: "Nave de Solventes",
      areaM2: 100,
      predominantActivity: "COMERCIAL_INDUSTRIAL_DEPOSITO",
      protectionUse: "INDUSTRIA",
      occupancyUse: "g",
      ventilation: "NATURAL",
      buildingStatus: "NUEVO",
      floorLevel: "PISO_BAJO",
      buildingHeightM: 8,
      upperFloorsCount: 0,
      hasFlammableLiquidOver1m2: true,
      materials: [
        {
          id: "m1",
          name: "Thinner / Solventes",
          weightKg: 5000,
          calorificValueMJ: 41.86,
          risk: 2,
          fireClass: "B",
        },
      ],
    };

    const res = calculateSector(sector);
    expect(res.fireLoadKgM2).toBeGreaterThan(100);
    expect(res.fireResistance).toBe("F 180");
    expect(res.requiresCustomExtinguisherAnalysis).toBe(true);
    expect(res.flammableDepositRuleApplies).toBe(true);
    expect(res.specificConditions.construccion.map((c) => c.code)).toEqual([
      "C1",
      "C6",
      "C7",
      "C8",
    ]);
    expect(res.generalAlerts.some((a) => a.article === "Punto 4.2")).toBe(true);
  });

  it("dispara exigencias de altura (> 38 m) y presurización de caja de escaleras (>= 6 niveles)", () => {
    const sector: SectorInput = {
      id: "sec-6",
      name: "Torre Administrativa Piso 10",
      areaM2: 400,
      predominantActivity: "RESIDENCIAL_ADMINISTRATIVO",
      protectionUse: "ACTIVIDADES_ADMINISTRATIVAS",
      occupancyUse: "e",
      ventilation: "NATURAL",
      buildingStatus: "NUEVO",
      floorLevel: "PISO_ALTO",
      buildingHeightM: 42,
      upperFloorsCount: 12,
      totalAccumulatedFloorAreaM2: 4800,
      materials: [
        {
          id: "m1",
          name: "Mobiliario oficina",
          weightKg: 1200,
          calorificValueMJ: 18.84,
          risk: 3,
          fireClass: "A",
        },
      ],
    };

    const res = calculateSector(sector);
    expect(res.generalAlerts.some((a) => a.article === "Punto 3.3.12")).toBe(true);
    expect(res.generalAlerts.some((a) => a.article === "Punto 7.1.7 y 6.1.7")).toBe(true);
    // E11 debe marcarse exigible porque > 2 pisos altos y > 900 m2 acumulados
    const e11 = res.specificConditions.extincion.find((c) => c.code === "E11");
    expect(e11?.appliesContextually).toBe(true);
  });

  it("soporta factor de ocupación manual, múltiples pisos y ocupantes declarados en Medios de Escape", () => {
    const sector: SectorInput = {
      id: "sec-7",
      name: "Zona 1",
      areaM2: 250,
      escapeFloorsCount: 2,
      customOccupancyFactorX: 20,
      declaredOccupants: 23,
      predominantActivity: "COMERCIAL_INDUSTRIAL_DEPOSITO",
      protectionUse: "LOCALES_COMERCIALES",
      occupancyUse: "c",
      ventilation: "NATURAL",
      buildingStatus: "EXISTENTE",
      applyExistingWidthException: true,
      floorLevel: "SEGUNDO_SUBSUELO_O_INFERIOR",
      buildingHeightM: 6,
      upperFloorsCount: 0,
      materials: [],
    };

    const res = calculateSector(sector);
    expect(res.occupancyFactorX).toBe(20);
    expect(res.occupancyFactorIsManual).toBe(true);
    expect(res.escapeFloorsCount).toBe(2);
    expect(res.escapeAnalyzedAreaM2).toBe(500);
    expect(res.buildingStatusLabel).toContain("Existente");
    expect(res.usesExistingWidthException).toBe(true);
    expect(res.floorLevelLabel).toBe("Subsuelo inferior al 1°");
    expect(res.occupantsAreDeclared).toBe(true);
    expect(res.occupantsCount).toBe(23);
    expect(res.exitWidthUnitsRequired).toBe(2);
    expect(res.minExitWidthMeters).toBe(0.96);
    expect(res.escapeNotes.length).toBeGreaterThanOrEqual(2);
  });
});
