"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trash2, Flame } from "lucide-react";
import { MATERIALS_CATALOG } from "@/shared/data/materialsCatalog";
import type {
  FireClass,
  MaterialCatalogItem,
  MaterialEntry,
  RiskLevel,
  SectorCalculationResult,
} from "@/shared/types/normativa";
import { formatNumber, kcalToMJ, mjToKcal } from "@/shared/utils/formatters";

interface MaterialsManagerProps {
  materials: MaterialEntry[];
  calculation: SectorCalculationResult;
  onChangeMaterials: (materials: MaterialEntry[]) => void;
}

const CATEGORIES = [
  "Todas",
  ...Array.from(new Set(MATERIALS_CATALOG.map((m) => m.category))),
];

export function MaterialsManager({
  materials,
  calculation,
  onChangeMaterials,
}: MaterialsManagerProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [weightToAdd, setWeightToAdd] = useState<number>(500);
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Estado formulario material personalizado
  const [customName, setCustomName] = useState("");
  const [customWeight, setCustomWeight] = useState(250);
  const [customUnit, setCustomUnit] = useState<"MJ" | "KCAL">("KCAL");
  const [customCalorificInput, setCustomCalorificInput] = useState(4400);
  const [customRisk, setCustomRisk] = useState<RiskLevel>(3);
  const [customClass, setCustomClass] = useState<FireClass>("A");

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MATERIALS_CATALOG.filter((item) => {
      const matchesCat =
        selectedCategory === "Todas" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, selectedCategory]);

  const handleAddFromCatalog = (item: MaterialCatalogItem) => {
    const newEntry: MaterialEntry = {
      id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      catalogId: item.id,
      name: item.name,
      weightKg: Math.max(1, weightToAdd || 100),
      calorificValueMJ: item.calorificValueMJ,
      risk: item.defaultRisk,
      fireClass: item.fireClass,
    };
    onChangeMaterials([...materials, newEntry]);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const calorificMJ =
      customUnit === "MJ"
        ? Math.max(0, customCalorificInput)
        : kcalToMJ(Math.max(0, customCalorificInput));

    const newEntry: MaterialEntry = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      weightKg: Math.max(1, customWeight || 1),
      calorificValueMJ: calorificMJ,
      risk: customRisk,
      fireClass: customClass,
    };
    onChangeMaterials([...materials, newEntry]);
    setCustomName("");
    setShowCustomForm(false);
  };

  const updateMaterial = (id: string, patch: Partial<MaterialEntry>) => {
    onChangeMaterials(
      materials.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  };

  const removeMaterial = (id: string) => {
    onChangeMaterials(materials.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Tabla de materiales cargados */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Materiales Combustibles en el Sector ({materials.length})
            </h3>
            <p className="text-xs text-slate-500">
              Editá pesos en kg, poder calorífico o nivel de riesgo directamente en la tabla.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCustomForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Material personalizado
          </button>
        </div>

        {showCustomForm && (
          <form
            onSubmit={handleAddCustom}
            className="mb-5 rounded-xl border border-orange-200 bg-orange-50/50 p-4 space-y-3"
          >
            <div className="text-xs font-bold text-orange-900">
              Agregar material personalizado (conversión automática kcal/kg ↔ MJ/kg)
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Descripción del material
                </label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Ej: Bobinas de film termocontraíble"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Peso (kg)
                </label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={customWeight}
                  onChange={(e) => setCustomWeight(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Poder Calorífico ({customUnit === "MJ" ? "MJ/kg" : "kcal/kg"})
                </label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={customCalorificInput}
                    onChange={(e) => setCustomCalorificInput(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customUnit === "KCAL") {
                        setCustomCalorificInput(kcalToMJ(customCalorificInput));
                        setCustomUnit("MJ");
                      } else {
                        setCustomCalorificInput(mjToKcal(customCalorificInput));
                        setCustomUnit("KCAL");
                      }
                    }}
                    className="shrink-0 rounded-lg border border-slate-300 bg-slate-100 px-2 text-[10px] font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
                  >
                    {customUnit === "KCAL" ? "kcal" : "MJ"}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Riesgo (1.5)
                </label>
                <select
                  value={customRisk}
                  onChange={(e) => setCustomRisk(Number(e.target.value) as RiskLevel)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value={1}>R1 - Explosivo</option>
                  <option value={2}>R2 - Inflamable</option>
                  <option value={3}>R3 - Muy Combustible</option>
                  <option value={4}>R4 - Combustible</option>
                  <option value={5}>R5 - Poco Combustible</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Clase Fuego
                </label>
                <select
                  value={customClass}
                  onChange={(e) => setCustomClass(e.target.value as FireClass)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="A">Clase A</option>
                  <option value="B">Clase B</option>
                  <option value="C">Clase C</option>
                  <option value="D">Clase D</option>
                  <option value="K">Clase K</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-orange-700 cursor-pointer"
              >
                Agregar al sector
              </button>
            </div>
          </form>
        )}

        {materials.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
            Todavía no cargaste materiales en este sector. Seleccioná uno del catálogo debajo o cargá uno personalizado.
          </div>
        ) : (
          <>
            {/* Vista en tarjetas táctiles para mobile (<640px) */}
            <div className="space-y-3 sm:hidden">
              {materials.map((mat) => {
                const detail = calculation.materialsBreakdown.find(
                  (b) => b.id === mat.id
                );
                return (
                  <div
                    key={mat.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 leading-snug">
                          {mat.name}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {mjToKcal(mat.calorificValueMJ)} kcal/kg · Clase {mat.fireClass}
                          {detail ? ` · ${detail.percentageOfTotal}% del calor` : ""}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMaterial(mat.id)}
                        className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title="Eliminar material"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Peso (kg)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={mat.weightKg}
                          onChange={(e) =>
                            updateMaterial(mat.id, {
                              weightKg: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          PC (MJ/kg)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={mat.calorificValueMJ}
                          onChange={(e) =>
                            updateMaterial(mat.id, {
                              calorificValueMJ: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Riesgo
                        </label>
                        <select
                          value={mat.risk}
                          onChange={(e) =>
                            updateMaterial(mat.id, {
                              risk: Number(e.target.value) as RiskLevel,
                            })
                          }
                          className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-800"
                        >
                          <option value={1}>R1</option>
                          <option value={2}>R2</option>
                          <option value={3}>R3</option>
                          <option value={4}>R4</option>
                          <option value={5}>R5</option>
                          <option value={6}>R6</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-200/80 pt-2 text-xs">
                      <span className="text-slate-500">Madera equivalente:</span>
                      <span className="font-bold text-slate-900">
                        {detail ? `${formatNumber(detail.woodEquivalentKg, 1)} kg` : "0 kg"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Vista en tabla para tablet y desktop (>=640px) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-2 pr-3">Material</th>
                    <th className="py-2 px-2 w-24">Peso (kg)</th>
                    <th className="py-2 px-2 w-28">PC (MJ/kg)</th>
                    <th className="py-2 px-2 w-20">Riesgo</th>
                    <th className="py-2 px-2 text-right">Madera eq.</th>
                    <th className="py-2 pl-2 text-right w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {materials.map((mat) => {
                    const detail = calculation.materialsBreakdown.find(
                      (b) => b.id === mat.id
                    );
                    return (
                      <tr key={mat.id} className="hover:bg-slate-50/80">
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-slate-900">{mat.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {mjToKcal(mat.calorificValueMJ)} kcal/kg · Clase {mat.fireClass}
                            {detail ? ` · ${detail.percentageOfTotal}% del calor` : ""}
                          </div>
                        </td>
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={mat.weightKg}
                            onChange={(e) =>
                              updateMaterial(mat.id, {
                                weightKg: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-24 rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-900"
                          />
                        </td>
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={mat.calorificValueMJ}
                            onChange={(e) =>
                              updateMaterial(mat.id, {
                                calorificValueMJ: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-24 rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900"
                          />
                        </td>
                        <td className="py-2.5 px-2">
                          <select
                            value={mat.risk}
                            onChange={(e) =>
                              updateMaterial(mat.id, {
                                risk: Number(e.target.value) as RiskLevel,
                              })
                            }
                            className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-xs font-semibold text-slate-800"
                          >
                            <option value={1}>R1</option>
                            <option value={2}>R2</option>
                            <option value={3}>R3</option>
                            <option value={4}>R4</option>
                            <option value={5}>R5</option>
                            <option value={6}>R6</option>
                          </select>
                        </td>
                        <td className="py-2.5 px-2 text-right font-semibold text-slate-800 whitespace-nowrap">
                          {detail ? `${formatNumber(detail.woodEquivalentKg, 1)} kg` : "0 kg"}
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => removeMaterial(mat.id)}
                            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title="Eliminar material"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Buscador de Catálogo de Poderes Caloríficos */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-orange-600" />
              Catálogo de Poderes Caloríficos (50+ materiales)
            </h3>
            <p className="text-xs text-slate-500">
              Definí el peso inicial y hacé clic en &ldquo;+ Agregar&rdquo; para sumarlo al sector.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Peso a agregar (kg):
            </label>
            <input
              type="number"
              min={1}
              value={weightToAdd}
              onChange={(e) => setWeightToAdd(Math.max(1, Number(e.target.value) || 0))}
              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row mb-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar madera, cartón, polietileno, alcohol, nafta, neumáticos..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 rounded-lg border border-slate-200">
          {filteredCatalog.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-slate-50"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {item.name}
                </div>
                <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-2">
                  <span>{item.calorificValueMJ} MJ/kg ({item.calorificValueKcal} kcal/kg)</span>
                  <span>·</span>
                  <span className="font-medium text-slate-700">Riesgo {item.defaultRisk}</span>
                  <span>·</span>
                  <span>Clase {item.fireClass}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleAddFromCatalog(item)}
                className="shrink-0 inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
