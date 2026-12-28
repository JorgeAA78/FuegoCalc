"use client";

import { useEffect, useState } from "react";
import type { ProjectData, SectorInput } from "@/shared/types/normativa";

const PROJECT_STORAGE_KEY = "fuegocalc351_current_project_v1";

export const PRESET_SECTORS: Record<string, SectorInput> = {
  deposito: {
    id: "sector-deposito-1",
    name: "Depósito Principal",
    areaM2: 280,
    floorAreaM2: 280,
    predominantActivity: "COMERCIAL_INDUSTRIAL_DEPOSITO",
    protectionUse: "DEPOSITOS",
    occupancyUse: "m",
    ventilation: "NATURAL",
    buildingStatus: "EXISTENTE",
    floorLevel: "PISO_BAJO",
    buildingHeightM: 6,
    upperFloorsCount: 0,
    totalAccumulatedFloorAreaM2: 280,
    maxTravelDistanceM: 28,
    hasFuelDispensing: false,
    hasFlammableLiquidOver1m2: false,
    hasLiquidStorageOver3000L: false,
    materials: [
      {
        id: "mat-1",
        catalogId: "madera-dura",
        name: "Madera dura / muebles macizos / pallets",
        weightKg: 3500,
        calorificValueMJ: 17.58,
        risk: 3,
        fireClass: "A",
      },
      {
        id: "mat-2",
        catalogId: "carton-corrugado",
        name: "Cartón corrugado / cajas de embalaje",
        weightKg: 2400,
        calorificValueMJ: 16.74,
        risk: 3,
        fireClass: "A",
      },
      {
        id: "mat-3",
        catalogId: "polietileno-pe",
        name: "Polietileno (PE, bolsas, film stretch, bidones)",
        weightKg: 450,
        calorificValueMJ: 46.05,
        risk: 3,
        fireClass: "A",
      },
    ],
  },
  oficina: {
    id: "sector-oficina-1",
    name: "Oficinas Administrativas",
    areaM2: 140,
    floorAreaM2: 120,
    predominantActivity: "RESIDENCIAL_ADMINISTRATIVO",
    protectionUse: "ACTIVIDADES_ADMINISTRATIVAS",
    occupancyUse: "e",
    ventilation: "NATURAL",
    buildingStatus: "EXISTENTE",
    floorLevel: "PISO_ALTO",
    buildingHeightM: 9,
    upperFloorsCount: 2,
    totalAccumulatedFloorAreaM2: 420,
    maxTravelDistanceM: 22,
    materials: [
      {
        id: "mat-o1",
        catalogId: "mobiliario-oficina-mixto",
        name: "Mobiliario de oficina (escritorios madera/melamina + sillas)",
        weightKg: 950,
        calorificValueMJ: 18.84,
        risk: 3,
        fireClass: "A",
      },
      {
        id: "mat-o2",
        catalogId: "papel-oficina",
        name: "Papel (resmas, archivos, libros, documentación)",
        weightKg: 600,
        calorificValueMJ: 16.74,
        risk: 3,
        fireClass: "A",
      },
      {
        id: "mat-o3",
        catalogId: "equipos-informaticos",
        name: "Equipos informáticos / PCs / impresoras (fracción combustible)",
        weightKg: 180,
        calorificValueMJ: 20.93,
        risk: 4,
        fireClass: "C",
      },
    ],
  },
  comercio: {
    id: "sector-comercio-1",
    name: "Salón de Ventas Minorista",
    areaM2: 180,
    floorAreaM2: 165,
    predominantActivity: "COMERCIAL_INDUSTRIAL_DEPOSITO",
    protectionUse: "LOCALES_COMERCIALES",
    occupancyUse: "c",
    ventilation: "NATURAL",
    buildingStatus: "NUEVO",
    floorLevel: "PISO_BAJO",
    buildingHeightM: 4.5,
    upperFloorsCount: 0,
    totalAccumulatedFloorAreaM2: 180,
    maxTravelDistanceM: 18,
    materials: [
      {
        id: "mat-c1",
        catalogId: "algodon",
        name: "Algodón (telas, prendas, fardos)",
        weightKg: 1200,
        calorificValueMJ: 16.74,
        risk: 3,
        fireClass: "A",
      },
      {
        id: "mat-c2",
        catalogId: "aglomerado-mdf",
        name: "Madera aglomerada / MDF / melamina",
        weightKg: 1400,
        calorificValueMJ: 18.0,
        risk: 3,
        fireClass: "A",
      },
    ],
  },
  taller: {
    id: "sector-taller-1",
    name: "Taller Mecánico y Pintura",
    areaM2: 320,
    floorAreaM2: 320,
    predominantActivity: "COMERCIAL_INDUSTRIAL_DEPOSITO",
    protectionUse: "AUTOMOTORES_TALLER",
    occupancyUse: "g",
    ventilation: "NATURAL",
    buildingStatus: "EXISTENTE",
    floorLevel: "PISO_BAJO",
    buildingHeightM: 5.5,
    upperFloorsCount: 0,
    declaredOccupants: 12,
    maxTravelDistanceM: 26,
    materials: [
      {
        id: "mat-t1",
        catalogId: "aceite-mineral-lubricante",
        name: "Aceites minerales / lubricantes / grasas",
        weightKg: 350,
        calorificValueMJ: 41.86,
        risk: 3,
        fireClass: "B",
      },
      {
        id: "mat-t2",
        catalogId: "caucho-neumaticos",
        name: "Caucho / Goma / Neumáticos",
        weightKg: 600,
        calorificValueMJ: 41.86,
        risk: 3,
        fireClass: "A",
      },
      {
        id: "mat-t3",
        catalogId: "pintura-sintetica",
        name: "Pintura sintética / esmalte / barniz (base solvente)",
        weightKg: 120,
        calorificValueMJ: 29.3,
        risk: 2,
        fireClass: "B",
      },
    ],
  },
};

function createInitialProject(): ProjectData {
  return {
    id: "proj-default",
    name: "Estudio de Carga de Fuego — Ejemplo",
    updatedAt: new Date().toISOString(),
    establishment: {
      reportNumber: `IF-FC-${new Date().getFullYear()}-001`,
      businessName: "Logística del Sur S.R.L.",
      cuit: "30-71234567-9",
      siteName: "Planta Principal",
      totalCoveredAreaM2: 280,
      address: "Av. Hipólito Yrigoyen 2450",
      postalCode: "1832",
      city: "Lomas de Zamora",
      province: "Buenos Aires",
      activityDescription: "Almacenamiento y distribución de mercadería general",
      artName: "Prevención ART",
      studyDate: new Date().toISOString().slice(0, 10),
    },
    professional: {
      fullName: "",
      title: "Lic. en Higiene y Seguridad en el Trabajo",
      registrationNumber: "",
      companyName: "",
      email: "",
      phone: "",
    },
    sectors: [structuredClone(PRESET_SECTORS.deposito)],
  };
}

export function useFireProject() {
  const [project, setProject] = useState<ProjectData>(createInitialProject);
  const [activeSectorIndex, setActiveSectorIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROJECT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProjectData;
        if (parsed && Array.isArray(parsed.sectors) && parsed.sectors.length > 0) {
          setProject(parsed);
        }
      }
    } catch {
      // fallback to initial
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        PROJECT_STORAGE_KEY,
        JSON.stringify({ ...project, updatedAt: new Date().toISOString() })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [project, hydrated]);

  const activeSector = project.sectors[activeSectorIndex] ?? project.sectors[0];

  const updateActiveSector = (updater: (prev: SectorInput) => SectorInput) => {
    setProject((prev) => ({
      ...prev,
      sectors: prev.sectors.map((sec, idx) =>
        idx === activeSectorIndex ? updater(sec) : sec
      ),
    }));
  };

  const addSector = (presetKey?: keyof typeof PRESET_SECTORS) => {
    const base = presetKey
      ? structuredClone(PRESET_SECTORS[presetKey])
      : structuredClone(PRESET_SECTORS.oficina);
    const newSector: SectorInput = {
      ...base,
      id: `sector-${Date.now()}`,
      name: presetKey ? base.name : `Sector ${project.sectors.length + 1}`,
    };
    setProject((prev) => ({
      ...prev,
      sectors: [...prev.sectors, newSector],
    }));
    setActiveSectorIndex(project.sectors.length);
  };

  const removeSector = (index: number) => {
    if (project.sectors.length <= 1) return;
    setProject((prev) => ({
      ...prev,
      sectors: prev.sectors.filter((_, i) => i !== index),
    }));
    setActiveSectorIndex((prev) => Math.max(0, Math.min(prev, project.sectors.length - 2)));
  };

  const loadPresetIntoActiveSector = (presetKey: keyof typeof PRESET_SECTORS) => {
    const preset = structuredClone(PRESET_SECTORS[presetKey]);
    updateActiveSector((prev) => ({ ...preset, id: prev.id }));
  };

  const updateEstablishment = (
    patch: Partial<ProjectData["establishment"]>
  ) => {
    setProject((prev) => ({
      ...prev,
      establishment: { ...prev.establishment, ...patch },
    }));
  };

  const updateProfessional = (patch: Partial<ProjectData["professional"]>) => {
    setProject((prev) => ({
      ...prev,
      professional: { ...prev.professional, ...patch },
    }));
  };

  const resetProject = () => {
    const fresh = createInitialProject();
    setProject(fresh);
    setActiveSectorIndex(0);
  };

  const replaceProject = (next: ProjectData) => {
    setProject(next);
    setActiveSectorIndex(0);
  };

  return {
    project,
    activeSector,
    activeSectorIndex,
    setActiveSectorIndex,
    updateActiveSector,
    addSector,
    removeSector,
    loadPresetIntoActiveSector,
    updateEstablishment,
    updateProfessional,
    resetProject,
    replaceProject,
  };
}
