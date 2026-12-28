"use client";

import type {
  BuildingStatus,
  FloorLevelType,
  OccupancyUseId,
  PredominantActivity,
  ProtectionUseId,
  SectorInput,
  VentilationType,
} from "@/shared/types/normativa";
import {
  ACTIVITY_LABELS,
  OCCUPANCY_FACTOR_TABLE,
} from "@/shared/data/normativeTables";
import { PROTECTION_USE_OPTIONS } from "@/shared/data/protectionConditions";

interface SectorFormProps {
  sector: SectorInput;
  onChange: (updater: (prev: SectorInput) => SectorInput) => void;
}

export function SectorForm({ sector, onChange }: SectorFormProps) {
  const update = <K extends keyof SectorInput>(key: K, value: SectorInput[K]) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  const occupancyEntry = OCCUPANCY_FACTOR_TABLE[sector.occupancyUse];
  const isGarageOrServiceStation =
    sector.protectionUse === "ESTACION_SERVICIO_GARAJE";

  // Agrupar usos del Cuadro de Protección por grupo para facilitar la búsqueda
  const groupedUses = PROTECTION_USE_OPTIONS.reduce<
    Record<string, typeof PROTECTION_USE_OPTIONS>
  >((acc, opt) => {
    if (!acc[opt.group]) acc[opt.group] = [];
    acc[opt.group].push(opt);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Identificación y Superficie */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          Identificación y Geometría del Sector de Incendio
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre del Sector
            </label>
            <input
              type="text"
              value={sector.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Ej: Depósito Principal"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Superficie del Sector — S (m²) *
            </label>
            <input
              type="number"
              min={1}
              step="any"
              value={sector.areaM2}
              onChange={(e) => update("areaM2", Math.max(1, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Usada para Carga de Fuego (Qf) y matafuegos (1 c/200 m²).
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Superficie de Piso (m², opcional)
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={sector.floorAreaM2 ?? ""}
              onChange={(e) =>
                update(
                  "floorAreaM2",
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              placeholder={`Por defecto: ${sector.areaM2} m²`}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Punto 1.12: descuenta medios de escape y sanitarios.
            </p>
          </div>
        </div>
      </div>

      {/* Clasificación Normativa */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          Clasificación Normativa (Tabla 2.1, Cuadro de Protección y Factor X)
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Actividad Predominante (Tabla 2.1)
            </label>
            <select
              value={sector.predominantActivity}
              onChange={(e) =>
                update("predominantActivity", e.target.value as PredominantActivity)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            >
              {Object.entries(ACTIVITY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Uso según Cuadro de Protección contra Incendio (S / C / E)
            </label>
            <select
              value={sector.protectionUse}
              onChange={(e) =>
                update("protectionUse", e.target.value as ProtectionUseId)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            >
              {Object.entries(groupedUses).map(([group, opts]) => (
                <optgroup key={group} label={group}>
                  {opts.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Uso para Factor de Ocupación — X (Punto 3.1.2)
            </label>
            <select
              value={sector.occupancyUse}
              onChange={(e) =>
                update("occupancyUse", e.target.value as OccupancyUseId)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            >
              {Object.values(OCCUPANCY_FACTOR_TABLE).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} — ({item.xM2PerPerson} m²/persona)
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-lg bg-slate-50 border border-slate-200 p-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Factor de ocupación manual (opcional)
              </label>
              <input
                type="number"
                min={0.5}
                step="any"
                value={sector.customOccupancyFactorX ?? ""}
                onChange={(e) =>
                  update(
                    "customOccupancyFactorX",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                placeholder={`Tabla: ${occupancyEntry.xM2PerPerson} m²/pers.`}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Vacío usa el valor oficial del Art. 3.1.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ocupantes declarados — N (opcional)
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={sector.declaredOccupants ?? ""}
                onChange={(e) =>
                  update(
                    "declaredOccupants",
                    e.target.value ? Math.max(1, Math.floor(Number(e.target.value))) : undefined
                  )
                }
                placeholder="Calculado automáticamente"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Reemplaza el cálculo S/X con N (declarados).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pisos de la zona (Medios de Escape)
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={sector.escapeFloorsCount ?? 1}
                onChange={(e) =>
                  update(
                    "escapeFloorsCount",
                    Math.max(1, Math.floor(Number(e.target.value) || 1))
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Multiplica la superficie para evacuar varios pisos.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Características Edilicias y Escape */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          Ventilación, Niveles y Condiciones Edilicias
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ventilación del Local (Cuadros 2.2.1 / 2.2.2)
            </label>
            <select
              value={sector.ventilation}
              onChange={(e) => update("ventilation", e.target.value as VentilationType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="NATURAL">Ventilación Natural (Cuadro 2.2.1)</option>
              <option value="MECANICA">Ventilación Mecánica (Cuadro 2.2.2)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tipo de Edificio (Ancho de Salida — Art. 3.1.1)
            </label>
            <select
              value={sector.buildingStatus}
              onChange={(e) => {
                const nextStatus = e.target.value as BuildingStatus;
                onChange((prev) => ({
                  ...prev,
                  buildingStatus: nextStatus,
                  applyExistingWidthException:
                    nextStatus === "NUEVO" ? false : prev.applyExistingWidthException,
                }));
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="NUEVO">Edificio Nuevo (criterio general — mín. 1,10 m)</option>
              <option value="EXISTENTE">Edificio Existente (criterio general — mín. 1,10 m)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ubicación / Nivel del Sector
            </label>
            <select
              value={sector.floorLevel}
              onChange={(e) => update("floorLevel", e.target.value as FloorLevelType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="PISO_BAJO">Planta Baja / Piso Bajo</option>
              <option value="PISO_ALTO">Piso Alto</option>
              <option value="PRIMER_SUBSUELO">1er. Subsuelo / Sótano</option>
              <option value="SEGUNDO_SUBSUELO_O_INFERIOR">
                2º Subsuelo o Inferior (duplica ocupantes)
              </option>
              <option value="AIRE_LIBRE">Al Aire Libre</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Altura Total del Edificio (m)
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={sector.buildingHeightM}
              onChange={(e) => update("buildingHeightM", Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Cantidad de Pisos Altos (sin contar PB)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={sector.upperFloorsCount}
              onChange={(e) =>
                update("upperFloorsCount", Math.max(0, Math.floor(Number(e.target.value) || 0)))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Distancia Máx. de Recorrido a Salida (m)
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={sector.maxTravelDistanceM ?? ""}
              onChange={(e) =>
                update(
                  "maxTravelDistanceM",
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              placeholder="Ej: 28 m (máx. 40 m / 20 m sótano)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Matafuegos Relevados en el Sector (opcional)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={sector.surveyedExtinguishers ?? ""}
              onChange={(e) =>
                update(
                  "surveyedExtinguishers",
                  e.target.value !== "" ? Math.max(0, Math.floor(Number(e.target.value) || 0)) : undefined
                )
              }
              placeholder="Ej: 2 (evalúa CUMPLE / NO CUMPLE)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          {sector.upperFloorsCount > 2 && (
            <div className="sm:col-span-2 lg:col-span-3 rounded-lg bg-amber-50 border border-amber-200 p-3">
              <label className="block text-xs font-semibold text-amber-900 mb-1">
                Superficie de piso acumulada total del edificio (m²) — para evaluar E 11 y E 12
              </label>
              <input
                type="number"
                min={0}
                value={sector.totalAccumulatedFloorAreaM2 ?? ""}
                onChange={(e) =>
                  update(
                    "totalAccumulatedFloorAreaM2",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                placeholder="Ej: 1200 m² (umbral normativo: > 900 m²)"
                className="w-full max-w-xs rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm text-slate-900"
              />
            </div>
          )}
        </div>

        {/* Checkboxes de reglas especiales */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-slate-100 pt-4">
          {sector.buildingStatus === "EXISTENTE" && (
            <div className="sm:col-span-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3 space-y-2.5">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(sector.applyExistingWidthException)}
                  onChange={(e) =>
                    update("applyExistingWidthException", e.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                <span className="text-xs text-slate-800">
                  <strong className="block text-amber-950">
                    Aplicar excepción reglamentaria de ancho reducido (0,96 m para 2 u.a.s. — Art. 3.1.1)
                  </strong>
                  Solo aplicable a edificios existentes verificando antigüedad de la edificación y
                  justificando técnicamente la imposibilidad de ampliar las salidas. Sin esta
                  excepción, se adopta el criterio general de 1,10 m.
                </span>
              </label>

              {sector.applyExistingWidthException && (
                <div>
                  <label className="block text-[11px] font-semibold text-amber-950 mb-1">
                    Justificación técnica / antigüedad de la edificación (opcional — se imprime en el informe)
                  </label>
                  <input
                    type="text"
                    maxLength={400}
                    value={sector.existingWidthExceptionJustification ?? ""}
                    onChange={(e) =>
                      update(
                        "existingWidthExceptionJustification",
                        e.target.value || undefined
                      )
                    }
                    placeholder="Ej: Edificio habilitado en 1985 con muros portantes laterales que impiden ensanche estructural."
                    className="w-full rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>
              )}
            </div>
          )}
          {isGarageOrServiceStation && (
            <label className="flex items-start gap-2.5 rounded-lg border border-orange-200 bg-orange-50/70 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(sector.hasFuelDispensing)}
                onChange={(e) => update("hasFuelDispensing", e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
              />
              <span className="text-xs text-slate-800">
                <strong className="block">Tiene expendio de combustible</strong>
                Nota al pie del cuadro: si es solo garaje sin expendio, queda exceptuado de la Condición C 8.
              </span>
            </label>
          )}

          {sector.floorLevel === "PISO_BAJO" && (
            <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={Boolean(sector.isInteriorGroundFloor)}
                onChange={(e) => update("isInteriorGroundFloor", e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
              />
              <span className="text-xs text-slate-700">
                <strong className="block text-slate-900">Local interior en piso bajo (3.2.2)</strong>
                Sin salida directa a vía pública (exige 2 puertas si supera 200 personas).
              </span>
            </label>
          )}

          <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={Boolean(sector.hasLiquidStorageOver3000L)}
              onChange={(e) => update("hasLiquidStorageOver3000L", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
            />
            <span className="text-xs text-slate-700">
              <strong className="block text-slate-900">Depósito de líquidos &gt; 3.000 litros (C 7)</strong>
              Activa verificación de estanqueidad / batea antiderrame.
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={Boolean(sector.hasFlammableLiquidOver1m2)}
              onChange={(e) => update("hasFlammableLiquidOver1m2", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
            />
            <span className="text-xs text-slate-700">
              <strong className="block text-slate-900">Líquidos inflamables con superficie &gt; 1 m² (4.2)</strong>
              Excepción de Tabla 2: requiere dimensionamiento especial Clase B.
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
