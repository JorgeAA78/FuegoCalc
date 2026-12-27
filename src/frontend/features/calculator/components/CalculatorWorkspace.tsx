"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  Building2,
  Crown,
  FileSpreadsheet,
  Flame,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { calculateSector } from "@/shared/engine/fireLoadEngine";
import { PRESET_SECTORS, useFireProject } from "@/frontend/hooks/useFireProject";
import { usePlan } from "@/frontend/hooks/usePlan";
import { cn, formatNumber } from "@/shared/utils/formatters";
import { SectorForm } from "./SectorForm";
import { MaterialsManager } from "./MaterialsManager";
import { ReportMetadataForm } from "./ReportMetadataForm";
import { ResultsPanel } from "./ResultsPanel";
import { CloudProjectsBar } from "./CloudProjectsBar";

type ActiveTab = "sector" | "materials" | "metadata";

export function CalculatorWorkspace() {
  const { isPro, plan, hasActiveSubscription } = usePlan();
  const {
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
  } = useFireProject();

  const [activeTab, setActiveTab] = useState<ActiveTab>("sector");
  const [sectorLimitMsg, setSectorLimitMsg] = useState(false);

  const canUseMultiSector = isPro || Boolean(project.isProUnlocked);
  const maxSectorsAllowed = canUseMultiSector
    ? Math.max(plan.limits.maxSectorsPerProject, 50)
    : plan.limits.maxSectorsPerProject;

  const allResults = useMemo(
    () => project.sectors.map((sec) => calculateSector(sec)),
    [project.sectors]
  );

  const activeResult = allResults[activeSectorIndex] ?? allResults[0];

  const handleAddSectorClick = () => {
    if (project.sectors.length >= maxSectorsAllowed) {
      setSectorLimitMsg(true);
      return;
    }
    setSectorLimitMsg(false);
    addSector();
  };

  const handleProjectUnlocked = (patch: {
    id: string;
    isProUnlocked: boolean;
    unlockedBusinessName?: string;
    unlockedCuit?: string;
  }) => {
    replaceProject({
      ...project,
      id: patch.id,
      isProUnlocked: patch.isProUnlocked,
      unlockedBusinessName: patch.unlockedBusinessName,
      unlockedCuit: patch.unlockedCuit,
    });
  };

  const scrollToResults = () => {
    document
      .getElementById("resultados-panel")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 lg:pb-8 sm:px-6 lg:px-8">
      {/* Encabezado + Presets rápidos */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Calculadora de Carga de Fuego — Decreto Nº 351/79
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Anexo VII · Capítulo 18 (Protección contra Incendios). Resultados automáticos en tiempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Cargar ejemplo:</span>
          {(
            [
              ["deposito", "Depósito"],
              ["oficina", "Oficinas"],
              ["comercio", "Comercio"],
              ["taller", "Taller / Pintura"],
            ] as [keyof typeof PRESET_SECTORS, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => loadPresetIntoActiveSector(key)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 transition-colors cursor-pointer"
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={resetProject}
            title="Restablecer proyecto de ejemplo"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        </div>
      </div>

      {/* Barra de guardado en Supabase */}
      <CloudProjectsBar
        project={project}
        onLoadProject={replaceProject}
        onHydrateProfile={updateProfessional}
        onNewProject={resetProject}
      />

      {/* Barra Multi-Sector (Free = 1 sector, Pro = ilimitados) */}
      <div className="mb-5 rounded-xl border border-slate-200 bg-white p-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {project.sectors.map((sec, idx) => {
            const isActive = idx === activeSectorIndex;
            const res = allResults[idx];
            return (
              <div
                key={sec.id}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all",
                  isActive
                    ? "border-orange-500 bg-orange-50 text-orange-900"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveSectorIndex(idx)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <span>{sec.name}</span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-700 border border-slate-200">
                    {res.fireLoadKgM2} kg/m² · {res.fireResistance}
                  </span>
                </button>
                {project.sectors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSector(idx)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    title="Eliminar sector"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleAddSectorClick}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              canUseMultiSector
                ? "border-slate-300 text-slate-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700"
                : "border-amber-300 bg-amber-50/70 text-amber-800 hover:bg-amber-100"
            )}
          >
            {canUseMultiSector ? <Plus className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            Agregar Sector {!canUseMultiSector && "(Pro)"}
          </button>
        </div>

        {sectorLimitMsg && !canUseMultiSector && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
            <span className="flex items-center gap-1.5">
              <Crown className="h-4 w-4 text-amber-600 shrink-0" />
              El Plan Gratuito incluye <strong>1 sector de incendio</strong>. Activá Pro (o probá el botón &ldquo;Probar Pro&rdquo; arriba) para proyectos multi-sector consolidados.
            </span>
            <Link
              href="/planes"
              className="font-bold text-orange-700 underline hover:text-orange-800"
            >
              Ver Planes →
            </Link>
          </div>
        )}
      </div>

      {/* Layout Principal 2 Columnas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Columna Izquierda: Formulario por pasos */}
        <div className="lg:col-span-7 space-y-5">
          {/* Sub-tabs */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 rounded-xl bg-slate-200/70 p-1">
            {(
              [
                {
                  id: "sector",
                  shortLabel: "1. Sector",
                  fullLabel: "1. Sector y Edificio",
                  icon: Building2,
                },
                {
                  id: "materials",
                  shortLabel: `2. Mat. (${activeSector.materials.length})`,
                  fullLabel: `2. Materiales (${activeSector.materials.length})`,
                  icon: Flame,
                },
                {
                  id: "metadata",
                  shortLabel: "3. Informe",
                  fullLabel: "3. Carátula e Informe",
                  icon: FileSpreadsheet,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-2 sm:px-3 py-2 text-xs font-bold transition-all cursor-pointer",
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  <Icon className={cn("h-4 w-4 shrink-0", active && "text-orange-600")} />
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline truncate">{tab.fullLabel}</span>
                </button>
              );
            })}
          </div>

          {activeTab === "sector" && (
            <SectorForm sector={activeSector} onChange={updateActiveSector} />
          )}

          {activeTab === "materials" && (
            <MaterialsManager
              materials={activeSector.materials}
              calculation={activeResult}
              onChangeMaterials={(materials) =>
                updateActiveSector((prev) => ({ ...prev, materials }))
              }
            />
          )}

          {activeTab === "metadata" && (
            <ReportMetadataForm
              establishment={project.establishment}
              professional={project.professional}
              isUnlockedByCredit={Boolean(project.isProUnlocked) && !hasActiveSubscription}
              onChangeEstablishment={updateEstablishment}
              onChangeProfessional={updateProfessional}
            />
          )}
        </div>

        {/* Columna Derecha: Resultados Normativos en Vivo */}
        <div id="resultados-panel" className="lg:col-span-5 lg:sticky lg:top-20 scroll-mt-20">
          <ResultsPanel
            project={project}
            activeResult={activeResult}
            allResults={allResults}
            onProjectUnlocked={handleProjectUnlocked}
          />
        </div>
      </div>

      {/* Barra flotante inferior en mobile y tablet para ver resultados en vivo sin scrollear */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-700/80 bg-slate-900/95 px-4 py-2.5 text-white shadow-2xl backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Carga Qf
              </div>
              <div className="text-sm font-extrabold leading-tight">
                {formatNumber(activeResult.fireLoadKgM2, 2)}{" "}
                <span className="text-[11px] font-normal text-slate-300">kg/m²</span>
              </div>
            </div>
            <div className="h-7 w-px bg-slate-700" />
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Resistencia
              </div>
              <div
                className={cn(
                  "text-sm font-extrabold leading-tight",
                  activeResult.fireResistance === "NP" || !activeResult.isRiskPermittedInActivity
                    ? "text-rose-400"
                    : "text-orange-400"
                )}
              >
                {activeResult.fireResistance}{" "}
                <span className="text-[11px] font-semibold text-slate-300">
                  · R{activeResult.dominantRisk}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToResults}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-500 active:scale-[0.98] transition-all cursor-pointer"
          >
            Ver resultado
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
