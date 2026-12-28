import type { Metadata } from "next";
import Link from "next/link";
import {
  EXIT_WIDTH_TABLE_EXISTING,
  EXIT_WIDTH_TABLE_NEW,
  EXTINGUISHER_POTENTIAL_CLASS_A,
  EXTINGUISHER_POTENTIAL_CLASS_B,
  FIRE_LOAD_BAND_LABELS,
  OCCUPANCY_FACTOR_TABLE,
  TABLE_2_2_1_NATURAL,
  TABLE_2_2_2_MECHANICAL,
  type FireLoadBand,
} from "@/shared/data/normativeTables";
import { PROTECTION_TABLE } from "@/shared/data/protectionConditions";
import { Calculator } from "lucide-react";

export const metadata: Metadata = {
  title: "Tablas Oficiales Decreto 351/79 Anexo VII Cap. 18",
  description:
    "Consultá gratis los Cuadros 2.2.1 y 2.2.2 de Resistencia al Fuego, Factor de Ocupación X, Potencial Extintor y Cuadro de Protección S/C/E (Dec. 351/79).",
};

const BANDS: FireLoadBand[] = ["0_15", "16_30", "31_60", "61_100", "OVER_100"];

export default function TablasPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Tablas Oficiales — Decreto Nº 351/79 (Anexo VII, Cap. 18)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Referencia rápida digitalizada de todos los cuadros utilizados por nuestro motor de cálculo.
          </p>
        </div>
        <Link
          href="/calculadora"
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-500 shrink-0"
        >
          <Calculator className="h-4 w-4" />
          Ir a la Calculadora
        </Link>
      </div>

      {/* Cuadros 2.2.1 y 2.2.2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900 mb-1">
            Cuadro 2.2.1 — Resistencia al Fuego (Ventilación Natural)
          </h2>
          <p className="text-xs text-slate-500 mb-3">
            Exigencia mínima de resistencia estructural (F) en minutos.
          </p>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="p-2 border border-slate-700">Carga de Fuego</th>
                <th className="p-2 border border-slate-700 text-center">R1</th>
                <th className="p-2 border border-slate-700 text-center">R2</th>
                <th className="p-2 border border-slate-700 text-center">R3</th>
                <th className="p-2 border border-slate-700 text-center">R4</th>
                <th className="p-2 border border-slate-700 text-center">R5</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((band) => (
                <tr key={band} className="odd:bg-white even:bg-slate-50">
                  <td className="p-2 border border-slate-200 font-semibold">
                    {FIRE_LOAD_BAND_LABELS[band]}
                  </td>
                  {([1, 2, 3, 4, 5] as const).map((r) => (
                    <td key={r} className="p-2 border border-slate-200 text-center font-medium">
                      {TABLE_2_2_1_NATURAL[band][r]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900 mb-1">
            Cuadro 2.2.2 — Resistencia al Fuego (Ventilación Mecánica)
          </h2>
          <p className="text-xs text-slate-500 mb-3">
            N.P. = No Permitido.
          </p>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="p-2 border border-slate-700">Carga de Fuego</th>
                <th className="p-2 border border-slate-700 text-center">R1</th>
                <th className="p-2 border border-slate-700 text-center">R2</th>
                <th className="p-2 border border-slate-700 text-center">R3</th>
                <th className="p-2 border border-slate-700 text-center">R4</th>
                <th className="p-2 border border-slate-700 text-center">R5</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((band) => (
                <tr key={band} className="odd:bg-white even:bg-slate-50">
                  <td className="p-2 border border-slate-200 font-semibold">
                    {FIRE_LOAD_BAND_LABELS[band]}
                  </td>
                  {([1, 2, 3, 4, 5] as const).map((r) => {
                    const val = TABLE_2_2_2_MECHANICAL[band][r];
                    return (
                      <td
                        key={r}
                        className={`p-2 border border-slate-200 text-center font-medium ${
                          val === "NP" ? "text-rose-600 font-bold bg-rose-50/50" : ""
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {/* Tablas 1 y 2 Potencial Extintor */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Tabla 1 (4.1) — Potencial Extintor Mínimo Fuegos Clase A
          </h2>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="p-2 border border-slate-700">Carga de Fuego</th>
                <th className="p-2 border border-slate-700 text-center">R3</th>
                <th className="p-2 border border-slate-700 text-center">R4</th>
                <th className="p-2 border border-slate-700 text-center">R5</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((band) => (
                <tr key={band} className="odd:bg-white even:bg-slate-50">
                  <td className="p-2 border border-slate-200 font-semibold">
                    {FIRE_LOAD_BAND_LABELS[band]}
                  </td>
                  {band === "OVER_100" ? (
                    <td colSpan={3} className="p-2 border border-slate-200 text-center italic">
                      A determinar en cada caso
                    </td>
                  ) : (
                    ([3, 4, 5] as const).map((r) => (
                      <td key={r} className="p-2 border border-slate-200 text-center font-medium">
                        {EXTINGUISHER_POTENTIAL_CLASS_A[band][r]}
                      </td>
                    ))
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Tabla 2 (4.2) — Potencial Extintor Mínimo Fuegos Clase B
          </h2>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="p-2 border border-slate-700">Carga de Fuego</th>
                <th className="p-2 border border-slate-700 text-center">R2 (Inflam.)</th>
                <th className="p-2 border border-slate-700 text-center">R3 (Muy Comb.)</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((band) => (
                <tr key={band} className="odd:bg-white even:bg-slate-50">
                  <td className="p-2 border border-slate-200 font-semibold">
                    {FIRE_LOAD_BAND_LABELS[band]}
                  </td>
                  {band === "OVER_100" ? (
                    <td colSpan={2} className="p-2 border border-slate-200 text-center italic">
                      A determinar en cada caso
                    </td>
                  ) : (
                    ([2, 3] as const).map((r) => (
                      <td key={r} className="p-2 border border-slate-200 text-center font-medium">
                        {EXTINGUISHER_POTENTIAL_CLASS_B[band][r]}
                      </td>
                    ))
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {/* Factor de Ocupación y Anchos Mínimos */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Punto 3.1.2 — Factor de Ocupación (x en m² por persona)
          </h2>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="p-2 border border-slate-700">Uso del Establecimiento</th>
                <th className="p-2 border border-slate-700 text-center w-24">x (m²)</th>
              </tr>
            </thead>
            <tbody>
              {Object.values(OCCUPANCY_FACTOR_TABLE).map((row) => (
                <tr key={row.id} className="odd:bg-white even:bg-slate-50">
                  <td className="p-2 border border-slate-200">{row.label}</td>
                  <td className="p-2 border border-slate-200 text-center font-bold">
                    {row.xM2PerPerson}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Punto 3.1.1 — Ancho Mínimo Permitido
          </h2>
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="p-2 border border-slate-700">Unidades</th>
                <th className="p-2 border border-slate-700 text-center">Criterio General</th>
                <th className="p-2 border border-slate-700 text-center">Existentes (Excepción*)</th>
              </tr>
            </thead>
            <tbody>
              {[2, 3, 4, 5, 6].map((u) => (
                <tr key={u} className="odd:bg-white even:bg-slate-50">
                  <td className="p-2 border border-slate-200 font-semibold">{u} unidades</td>
                  <td className="p-2 border border-slate-200 text-center">
                    {EXIT_WIDTH_TABLE_NEW[u].toFixed(2)} m
                  </td>
                  <td className="p-2 border border-slate-200 text-center">
                    {EXIT_WIDTH_TABLE_EXISTING[u].toFixed(2)} m
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-slate-500">
            Fórmula: n = N / 100 (fracciones &gt;= 0,5 redondean por exceso; mínimo 2 u.a.s.). Hasta 3 u.a.s.: 1 salida (3.1.3.1); desde 4 u.a.s.: n/4 + 1 (3.1.3.2). *Excepción Art. 3.1.1 aplicable solo en edificios existentes verificando antigüedad e imposibilidad técnica de ampliación.
          </p>
        </section>
      </div>

      {/* Cuadro Completo de Protección contra Incendio */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
        <h2 className="text-base font-bold text-slate-900 mb-1">
          Cuadro de Protección contra Incendio (Condiciones Específicas S / C / E)
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          27 combinaciones oficiales Uso × Riesgo. Nota: Garaje no cumple C8 cuando no tiene expendio de combustible.
        </p>
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="p-2 border border-slate-700">Grupo</th>
              <th className="p-2 border border-slate-700">Uso</th>
              <th className="p-2 border border-slate-700 text-center">Riesgo</th>
              <th className="p-2 border border-slate-700">Situación (S)</th>
              <th className="p-2 border border-slate-700">Construcción (C)</th>
              <th className="p-2 border border-slate-700">Extinción (E)</th>
            </tr>
          </thead>
          <tbody>
            {PROTECTION_TABLE.map((row, idx) => (
              <tr key={`${row.useId}-${row.risk}-${idx}`} className="odd:bg-white even:bg-slate-50">
                <td className="p-2 border border-slate-200 text-slate-500">{row.group}</td>
                <td className="p-2 border border-slate-200 font-semibold text-slate-900">
                  {row.label}
                </td>
                <td className="p-2 border border-slate-200 text-center font-bold text-orange-700">
                  R{row.risk}
                </td>
                <td className="p-2 border border-slate-200">
                  {row.situacion.length > 0 ? row.situacion.join(", ") : "—"}
                </td>
                <td className="p-2 border border-slate-200">
                  {row.construccion.length > 0 ? row.construccion.join(", ") : "—"}
                </td>
                <td className="p-2 border border-slate-200">
                  {row.flammableDepositRule
                    ? "Cumplirá lo indicado en Depósito de Inflamables"
                    : row.extincion.length > 0
                    ? row.extincion.join(", ")
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
