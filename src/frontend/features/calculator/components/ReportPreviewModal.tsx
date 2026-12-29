"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FileDown, FileText, Lock, X, Eye } from "lucide-react";
import type { ProjectData, SectorCalculationResult } from "@/shared/types/normativa";
import { cn, formatInteger, formatNumber, mjToKcal } from "@/shared/utils/formatters";
import { WOOD_CALORIFIC_VALUE_MJ_KG } from "@/shared/data/normativeTables";

const IRAM_NORMS = [
  "Ley Nacional Nº 19.587 – Decreto Reglamentario Nº 351/79 – Seguridad e Higiene en el Trabajo",
  "Decreto Nº 351/79 – Anexo VII, Capítulo 18 – Protección contra Incendios (Secciones 1 a 7)",
  "Decreto Nº 351/79 – Anexo VII, Capítulo 18, Sección 3 – Medios de Escape",
  "Art. 3.1.1 / 3.1.2 – Ancho mínimo de salida (criterio general 1,10 m) y factor de ocupación",
  "Art. 3.1.3.1 / 3.1.3.2 – Número de medios de escape (1 salida hasta 3 u.a.s.; n/4 + 1 para n ≥ 4)",
  "Art. 3.2.1 / 3.2.2 – Disposición de salidas y distancias máximas de recorrido",
  "Art. 3.2.3 – Requisitos para pisos altos, escaleras y subsuelos",
  "IRAM 3523 – Extintores a base de polvo bajo presión, manuales",
  "IRAM 3550 – Extintores a base de polvo bajo presión, sobre ruedas",
  "IRAM 3509 – Extintores a base de CO₂, manuales",
  "IRAM 3565 – Extintores a base de CO₂, sobre ruedas",
  "IRAM 3525 – Extintores a base de agua bajo presión, manuales",
  "IRAM 3542 – Ensayo de Potencial extintor clase A",
  "IRAM 3543 – Ensayo de Potencial extintor clase B",
];

interface ReportPreviewModalProps {
  open: boolean;
  onClose: () => void;
  project: ProjectData;
  results: SectorCalculationResult[];
  canExportPro: boolean;
  canExportWord: boolean;
  canUseCustomLogo: boolean;
  willConsumeCredit: boolean;
  exporting: "pdf" | "word" | null;
  onDownloadPdf: () => void;
  onDownloadWord: () => void;
}

function formatDateLong(iso?: string): string {
  if (!iso) return new Date().toLocaleDateString("es-AR", { dateStyle: "long" });
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function ReportPreviewModal({
  open,
  onClose,
  project,
  results,
  canExportPro,
  canExportWord,
  canUseCustomLogo,
  willConsumeCredit,
  exporting,
  onDownloadPdf,
  onDownloadWord,
}: ReportPreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const est = project.establishment;
  const prof = project.professional;
  const reportNumber =
    est.reportNumber?.trim() || `IF-FC-${new Date().getFullYear()}-001`;
  const formattedDate = formatDateLong(est.studyDate);
  const totalArea = results.reduce((acc, r) => acc + r.areaM2, 0);
  const totalOccupants = results.reduce((acc, r) => acc + r.occupantsCount, 0);
  const totalExtinguishers = results.reduce((acc, r) => acc + r.minExtinguishersByArea, 0);
  const sectorNames = results.map((r) => r.sectorName).join(", ");
  const fullAddress = [
    est.address,
    est.city,
    est.province,
    est.postalCode ? `CP ${est.postalCode}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const sheetClass =
    "relative mx-auto w-full max-w-[794px] bg-white shadow-lg border border-slate-300 rounded-sm p-6 sm:p-10 text-slate-800 overflow-hidden";

  const renderWatermark = () =>
    !canExportPro ? (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <span className="-rotate-35 text-3xl sm:text-5xl font-extrabold tracking-widest text-slate-300/45 whitespace-nowrap">
          VERSIÓN GRATUITA — PrecisoHyS
        </span>
      </div>
    ) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-900/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Vista previa del informe técnico"
    >
      {/* Barra superior fija con acciones de descarga */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 bg-slate-900 px-4 py-3 text-white shadow-md">
        <div className="flex items-center gap-2 min-w-0">
          <Eye className="h-4 w-4 text-orange-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold truncate">
              Vista Previa del Informe Técnico — {reportNumber}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Revisá todos los datos antes de descargar{" "}
              {willConsumeCredit ? "· Al descargar PDF se consumirá 1 crédito" : ""}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-500 transition-colors cursor-pointer disabled:opacity-60"
          >
            <FileDown className="h-4 w-4" />
            {exporting === "pdf"
              ? "Generando PDF..."
              : willConsumeCredit
              ? "Descargar PDF (usa 1 crédito)"
              : canExportPro
              ? "Descargar PDF"
              : "Descargar PDF (Gratuito)"}
          </button>

          {canExportWord ? (
            <button
              type="button"
              disabled={exporting !== null}
              onClick={onDownloadWord}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-60"
            >
              <FileText className="h-4 w-4 text-blue-600" />
              {exporting === "word" ? "Generando .docx..." : "Descargar Word (.docx)"}
            </button>
          ) : (
            <Link
              href="/planes"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
            >
              <Lock className="h-3.5 w-3.5" />
              Word + Logo (Pro)
            </Link>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
            title="Cerrar vista previa (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Lienzo desplazable con hojas estilo A4 */}
      <div className="flex-1 overflow-y-auto bg-slate-200/90 p-4 sm:p-8 space-y-8">
        {/* HOJA 1: PORTADA */}
        <article className={sheetClass}>
          {renderWatermark()}
          <div className="relative z-10 space-y-6">
            <div className="text-center space-y-2">
              {canExportPro && canUseCustomLogo && prof.logoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={prof.logoDataUrl}
                  alt="Logo del estudio"
                  className="mx-auto max-h-14 max-w-[180px] object-contain mb-3"
                />
              ) : (
                <div className="mx-auto h-2 w-12 rounded-full bg-orange-600 mb-3" />
              )}
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Cálculo de Carga de Fuego y Medios de Escape
              </h2>
              <p className="text-xs text-slate-600">
                Decreto Nº 351/79 – Anexo VII, Capítulo 18 (Secciones 1 a 7) · Ley Nacional Nº 19.587
              </p>
              <div className="text-xs font-bold text-orange-600">{reportNumber}</div>
              <hr className="border-t-2 border-slate-900 pt-1" />
            </div>

            {/* Datos del establecimiento */}
            <div>
              <div className="bg-slate-800 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                Datos del Establecimiento
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <tbody>
                    <tr className="border border-slate-300">
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300 w-1/5">Razón social</td>
                      <td className="p-2 border-r border-slate-300 w-3/10">{est.businessName || "No especificada"}</td>
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300 w-1/6">CUIT</td>
                      <td className="p-2">{est.cuit || "S/D"}</td>
                    </tr>
                    <tr className="border border-slate-300">
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300">Dirección</td>
                      <td className="p-2 border-r border-slate-300">{est.address || "S/D"}</td>
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300">Localidad</td>
                      <td className="p-2">{est.city || "S/D"}</td>
                    </tr>
                    <tr className="border border-slate-300">
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300">Provincia</td>
                      <td className="p-2 border-r border-slate-300">{est.province || "S/D"}</td>
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300">CP</td>
                      <td className="p-2">{est.postalCode || "S/D"}</td>
                    </tr>
                    <tr className="border border-slate-300">
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300">Establecimiento</td>
                      <td className="p-2 border-r border-slate-300">{est.siteName || "Sede Única"}</td>
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300">Sup. cubierta</td>
                      <td className="p-2">
                        {est.totalCoveredAreaM2
                          ? `${formatNumber(est.totalCoveredAreaM2, 0)} m²`
                          : `${formatNumber(totalArea, 0)} m²`}
                      </td>
                    </tr>
                    <tr className="border border-slate-300">
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300">Actividad</td>
                      <td className="p-2 border-r border-slate-300">{est.activityDescription || "No especificada"}</td>
                      <td className="bg-slate-50 p-2 font-bold border-r border-slate-300">Fecha</td>
                      <td className="p-2 font-semibold">{formattedDate}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <div className="bg-slate-800 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                Objetivo
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                El presente informe técnico tiene como objetivo determinar la carga de fuego, la
                resistencia al fuego de los elementos constructivos (F), la cantidad y tipo de
                extintores necesarios (potencial extintor), las unidades de ancho de salida y
                cantidad de medios de escape, y las condiciones específicas de situación (S),
                construcción (C) y extinción (E), conforme al Decreto Nº 351/79, reglamentario de
                la Ley Nacional Nº 19.587 (Anexo VII, Capítulo 18).
              </p>
            </div>

            <div>
              <div className="bg-slate-800 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                Alcance
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                El estudio abarca el relevamiento y cuantificación de materiales combustibles y
                vías de evacuación en <strong>{results.length} sector(es)</strong> ({sectorNames}),
                con una superficie total analizada de{" "}
                <strong>{formatNumber(totalArea, 2)} m²</strong> y{" "}
                <strong>{totalOccupants} ocupante(s)</strong>, aplicando madera patrón de{" "}
                {WOOD_CALORIFIC_VALUE_MJ_KG} MJ/kg (4.400 kcal/kg) y Sección 3 (Arts. 3.1 y 3.2).
              </p>
            </div>

            <div className="pt-10 flex justify-end">
              <div className="w-56 border-t border-slate-700 pt-2 text-center text-[11px]">
                <div className="font-bold text-slate-900">
                  {prof.fullName || prof.title || "Lic. en Higiene y Seguridad"}
                </div>
                <div className="text-slate-600">
                  MAT. {prof.registrationNumber || "___________"}
                </div>
                {prof.companyName && (
                  <div className="text-slate-600">{prof.companyName}</div>
                )}
                <div className="text-slate-500">Firma y aclaración</div>
              </div>
            </div>
          </div>
        </article>

        {/* HOJA 2: INTRODUCCIÓN, NORMAS IRAM Y UBICACIÓN + CROQUIS */}
        <article className={sheetClass}>
          {renderWatermark()}
          <div className="relative z-10 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-3">
              <div>
                <div className="text-base font-extrabold text-slate-900">
                  Informe Técnico — {reportNumber}
                </div>
                <div className="text-xs text-slate-600">
                  Carga de Fuego y Medios de Escape · Dec. 351/79 Anexo VII Cap. 18
                </div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">
                  {est.businessName || project.name}
                  {est.siteName ? ` · ${est.siteName}` : ""}
                </div>
              </div>
              <div className="text-right text-[11px] text-slate-600 leading-snug">
                {prof.companyName && <div className="font-semibold text-slate-800">{prof.companyName}</div>}
                <div>{prof.fullName || prof.title}</div>
                {prof.registrationNumber && <div>MAT. {prof.registrationNumber}</div>}
                <div>Fecha: {formattedDate}</div>
              </div>
            </div>

            <div>
              <h3 className="border-b border-slate-900 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Introducción
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                La carga de fuego se define como el peso en madera por unidad de superficie (kg/m²)
                capaz de desarrollar una cantidad de calor equivalente a la de los materiales
                contenidos en el sector de incendio (patrón madera 18,41 MJ/kg = 4.400 kcal/kg).
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                Los medios de escape son todas aquellas vías de circulación que permiten a los
                ocupantes evacuar en forma segura hacia la vía pública o a un lugar seguro
                (Decreto Nº 351/79, Anexo VII, Capítulo 18, Sección 3). El número de ocupantes (N)
                se determina dividiendo la superficie por el factor de ocupación (Art. 3.1.2),
                obteniéndose las unidades de ancho de salida (n = N/100, redondeando al entero
                superior si la fracción ≥ 0,5; mínimo 2 u.a.s.) y el ancho mínimo de salida
                (criterio general 1,10 m para 2 u.a.s., admitiéndose 0,96 m únicamente como
                excepción reglamentaria del Art. 3.1.1 en edificios existentes con imposibilidad
                técnica justificada de ampliación). La cantidad de medios de escape responde al
                Art. 3.1.3.1 (1 salida hasta 3 u.a.s., salvo exigencia de situación del Art. 3.2)
                y al Art. 3.1.3.2 (expresión n/4 + 1 con redondeo para 4 o más u.a.s.).
              </p>
            </div>

            <div>
              <h3 className="border-b border-slate-900 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Legislación y Normativas
              </h3>
              <ul className="mt-2 list-disc pl-5 space-y-0.5 text-xs text-slate-700">
                {IRAM_NORMS.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="border-b border-slate-900 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Ubicación del Predio, Descripción y Croquis
              </h3>
              <table className="mt-2 w-full border-collapse text-xs">
                <tbody>
                  <tr className="border border-slate-300">
                    <td className="bg-slate-50 p-1.5 font-bold border-r border-slate-300 w-44">Dirección completa</td>
                    <td className="p-1.5">{fullAddress || "S/D"}</td>
                  </tr>
                  <tr className="border border-slate-300">
                    <td className="bg-slate-50 p-1.5 font-bold border-r border-slate-300">Sectores analizados</td>
                    <td className="p-1.5">{results.length} sector(es): {sectorNames}</td>
                  </tr>
                  <tr className="border border-slate-300">
                    <td className="bg-slate-50 p-1.5 font-bold border-r border-slate-300">Total de ocupantes (N)</td>
                    <td className="p-1.5">{totalOccupants} persona(s)</td>
                  </tr>
                </tbody>
              </table>

              <div className="mt-3">
                {est.sketchDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={est.sketchDataUrl}
                    alt="Croquis del predio"
                    className="mx-auto max-h-60 w-full rounded border border-slate-300 object-contain bg-white p-1"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center rounded border-2 border-dashed border-slate-300 bg-slate-50 text-xs italic text-slate-500 text-center px-4">
                    Espacio reservado para croquis / plano de ubicación, matafuegos y vías de evacuación
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>

        {/* HOJAS DE DESARROLLO POR SECTOR */}
        {results.map((res, idx) => {
          const allConds = [
            ...res.specificConditions.situacion,
            ...res.specificConditions.construccion,
            ...res.specificConditions.extincion,
          ];
          return (
            <article key={res.sectorId} className={sheetClass}>
              {renderWatermark()}
              <div className="relative z-10 space-y-5">
                <div className="bg-slate-800 px-3 py-2 text-xs font-bold uppercase text-white">
                  Sector {idx + 1}: {res.sectorName} — Superficie: {formatNumber(res.areaM2, 1)} m²
                </div>

                {/* Materiales */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-slate-900 text-white">
                        <th className="p-1.5 text-left">Elemento combustible</th>
                        <th className="p-1.5 text-right">Peso (kg)</th>
                        <th className="p-1.5 text-right">Kcal/kg</th>
                        <th className="p-1.5 text-right">Kcal total</th>
                        <th className="p-1.5 text-right">Madera eq.</th>
                        <th className="p-1.5 text-center">Riesgo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {res.materialsBreakdown.map((m) => (
                        <tr key={m.id} className="border-b border-slate-200">
                          <td className="p-1.5">{m.name}</td>
                          <td className="p-1.5 text-right">{formatNumber(m.weightKg, 1)}</td>
                          <td className="p-1.5 text-right">{formatInteger(mjToKcal(m.calorificValueMJ))}</td>
                          <td className="p-1.5 text-right">{formatInteger(m.totalHeatKcal)}</td>
                          <td className="p-1.5 text-right">{formatNumber(m.woodEquivalentKg, 1)} kg</td>
                          <td className="p-1.5 text-center font-semibold">R{m.risk}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Resumen KPI del sector */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
                  <div className="rounded border border-slate-300 bg-slate-50 p-2">
                    <div className="text-[10px] text-slate-500">Qf</div>
                    <div className="font-extrabold">{formatNumber(res.fireLoadKgM2, 2)}</div>
                  </div>
                  <div className="rounded border border-slate-300 bg-slate-50 p-2">
                    <div className="text-[10px] text-slate-500">Resistencia</div>
                    <div className="font-extrabold text-orange-700">{res.fireResistance}</div>
                  </div>
                  <div className="rounded border border-slate-300 bg-slate-50 p-2">
                    <div className="text-[10px] text-slate-500">Potencial A / B</div>
                    <div className="font-extrabold">{res.potentialClassA} / {res.potentialClassB}</div>
                  </div>
                  <div className="rounded border border-slate-300 bg-slate-50 p-2">
                    <div className="text-[10px] text-slate-500">Matafuegos</div>
                    <div className="font-extrabold">{res.minExtinguishersByArea} u.</div>
                  </div>
                  <div className="rounded border border-slate-300 bg-slate-50 p-2">
                    <div className="text-[10px] text-slate-500">Ocupantes</div>
                    <div className="font-extrabold">{res.occupantsCount} pers.</div>
                  </div>
                  <div className="rounded border border-slate-300 bg-slate-50 p-2">
                    <div className="text-[10px] text-slate-500">Salida mín.</div>
                    <div className="font-extrabold">{formatNumber(res.minExitWidthMeters, 2)} m</div>
                  </div>
                </div>

                {/* Ficha detallada Medios de Escape (Sección 3 — modelo por zona) */}
                <div className="border border-slate-300 rounded-sm overflow-hidden">
                  <div className="bg-slate-800 px-3 py-1.5 text-[11px] font-bold uppercase text-white">
                    Medios de Escape — Zona {idx + 1}: {res.sectorName} — {formatNumber(res.floorAreaM2, 0)} m²
                    {res.escapeFloorsCount > 1 ? ` · ${res.escapeFloorsCount} pisos` : ""}
                  </div>
                  <table className="w-full border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-300 text-slate-700">
                        <th className="p-1.5 text-left font-bold w-2/5 border-r border-slate-200">Parámetro</th>
                        <th className="p-1.5 text-left font-bold">Valor</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-200">
                        <td className="p-1.5 border-r border-slate-200">Uso del local</td>
                        <td className="p-1.5">{res.occupancyUseLabel}</td>
                      </tr>
                      <tr className="border-b border-slate-200">
                        <td className="p-1.5 border-r border-slate-200">Factor de ocupación</td>
                        <td className="p-1.5">
                          {res.occupancyFactorX} m²/persona{" "}
                          {res.occupancyFactorIsManual ? "(manual)" : "(tabla Art. 3.1)"}
                        </td>
                      </tr>
                      <tr className="border-b border-slate-200">
                        <td className="p-1.5 border-r border-slate-200">Superficie analizada</td>
                        <td className="p-1.5">
                          {res.escapeFloorsCount > 1
                            ? `${formatNumber(res.escapeAnalyzedAreaM2, 0)} m² (${formatNumber(res.floorAreaM2, 0)} m² × ${res.escapeFloorsCount} pisos)`
                            : `${formatNumber(res.escapeAnalyzedAreaM2, 0)} m²`}
                        </td>
                      </tr>
                      <tr className="border-b border-slate-200">
                        <td className="p-1.5 border-r border-slate-200">Tipo de edificio</td>
                        <td className="p-1.5">
                          {res.buildingStatusLabel} · {res.floorLevelLabel}
                        </td>
                      </tr>
                      <tr className="border-b border-slate-200 font-bold">
                        <td className="p-1.5 border-r border-slate-200">Ocupantes calculados (N)</td>
                        <td className="p-1.5 font-mono">
                          {res.occupantsCount}
                          {res.occupantsAreDeclared
                            ? " (declarados)"
                            : res.occupantsDoubledByBasement
                            ? " (duplicado en 2º subsuelo)"
                            : ""}
                        </td>
                      </tr>
                      <tr className="border-b border-slate-200 font-bold">
                        <td className="p-1.5 border-r border-slate-200">Unidades de ancho de salida</td>
                        <td className="p-1.5 font-mono">{res.exitWidthUnitsRequired}</td>
                      </tr>
                      <tr className="border-b border-slate-200 font-bold">
                        <td className="p-1.5 border-r border-slate-200">Ancho mínimo requerido</td>
                        <td className="p-1.5 font-mono">{formatNumber(res.minExitWidthMeters, 2)} m</td>
                      </tr>
                      <tr className="border-b border-slate-200 font-bold">
                        <td className="p-1.5 border-r border-slate-200">Medios de escape requeridos</td>
                        <td className="p-1.5 font-mono">{res.minExitCount}</td>
                      </tr>
                      {res.escapeNotes.map((note, nIdx) => (
                        <tr key={`esc-note-${nIdx}`} className="border-t border-amber-200 bg-amber-50/90">
                          <td colSpan={2} className="px-2 py-1.5 text-[11px] text-amber-800">
                            ⚠ {note}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Condiciones S/C/E */}
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-800 mb-2">
                    Condiciones de Situación (S), Construcción (C) y Extinción (E)
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-slate-800 text-white">
                          <th className="p-1.5 w-14">Cód.</th>
                          <th className="p-1.5 w-24 text-left">Tipo</th>
                          <th className="p-1.5 text-left">Descripción normativa</th>
                          <th className="p-1.5 w-20">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allConds.map((c, cIdx) => {
                          const locked = !canExportPro && cIdx >= 2;
                          return (
                            <tr key={c.code} className="border-b border-slate-200">
                              <td className="p-1.5 text-center font-bold">{c.code}</td>
                              <td className="p-1.5">
                                {c.type === "SITUACION"
                                  ? "Situación"
                                  : c.type === "CONSTRUCCION"
                                  ? "Construcción"
                                  : "Extinción"}
                              </td>
                              <td className={cn("p-1.5", locked && "italic text-slate-400 select-none")}>
                                {locked ? (
                                  "Texto reglamentario completo disponible al desbloquear este estudio."
                                ) : (
                                  <>
                                    <div>{c.text}</div>
                                    {c.contextualNote && (
                                      <div className="mt-0.5 text-[10px] font-medium text-slate-600">
                                        Observación: {c.contextualNote}
                                      </div>
                                    )}
                                  </>
                                )}
                              </td>
                              <td
                                className={cn(
                                  "p-1.5 text-center font-bold whitespace-nowrap",
                                  c.complianceStatus === "EXIGIBLE"
                                    ? "text-orange-700"
                                    : "text-emerald-700"
                                )}
                              >
                                {c.complianceStatus === "EXIGIBLE"
                                  ? "APLICA · EXIGIBLE"
                                  : "APLICA · CUMPLE"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {/* HOJA FINAL: RESULTADOS CONSOLIDADOS Y CONCLUSIONES */}
        <article className={sheetClass}>
          {renderWatermark()}
          <div className="relative z-10 space-y-5">
            <h3 className="border-b border-slate-900 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Resultados del Estudio
            </h3>

            {/* Tabla 1: Carga de Fuego y Extintores */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 border border-slate-300">
                    <th className="p-2 text-left">Sector</th>
                    <th className="p-2 text-center">m²</th>
                    <th className="p-2 text-center">Qf (kg/m²)</th>
                    <th className="p-2 text-center">Tramo</th>
                    <th className="p-2 text-center">F</th>
                    <th className="p-2 text-center">Pot. A / B</th>
                    <th className="p-2 text-center">Mataf. req.</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.sectorId} className="border border-slate-300">
                      <td className="p-2 font-semibold">{r.sectorName}</td>
                      <td className="p-2 text-center">{formatNumber(r.areaM2, 0)}</td>
                      <td className="p-2 text-center">{formatNumber(r.fireLoadKgM2, 2)}</td>
                      <td className="p-2 text-center">{r.fireLoadRangeLabel}</td>
                      <td className="p-2 text-center font-bold">{r.fireResistance}</td>
                      <td className="p-2 text-center">
                        {r.potentialClassA} / {r.potentialClassB}
                      </td>
                      <td className="p-2 text-center font-bold">{r.minExtinguishersByArea}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold border border-slate-300">
                    <td colSpan={6} className="p-2 text-right">
                      TOTAL MATAFUEGOS REQUERIDOS SEGÚN CÁLCULO
                    </td>
                    <td className="p-2 text-center">{totalExtinguishers}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Tabla 2: Medios de Escape (Sección 3) */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 border border-slate-300">
                    <th className="p-2 text-left">Zona / Sector</th>
                    <th className="p-2 text-center">Ocupantes (N)</th>
                    <th className="p-2 text-center">Unidades ancho</th>
                    <th className="p-2 text-center">Ancho mínimo</th>
                    <th className="p-2 text-center">Medios de escape</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={`esc-sum-${r.sectorId}`} className="border border-slate-300">
                      <td className="p-2 font-semibold">{r.sectorName}</td>
                      <td className="p-2 text-center">{r.occupantsCount}</td>
                      <td className="p-2 text-center">{r.exitWidthUnitsRequired}</td>
                      <td className="p-2 text-center font-mono">
                        {formatNumber(r.minExitWidthMeters, 2)} m
                      </td>
                      <td className="p-2 text-center font-bold">{r.minExitCount}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold border border-slate-300">
                    <td className="p-2">TOTAL OCUPANTES</td>
                    <td className="p-2 text-center">{totalOccupants}</td>
                    <td className="p-2 text-center">—</td>
                    <td className="p-2 text-center">—</td>
                    <td className="p-2 text-center">—</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="border-b border-slate-900 pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-900 pt-2">
              Conclusiones
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <tbody>
                  {results.map((r, idx) => {
                    const surveyed = project.sectors[idx]?.surveyedExtinguishers;
                    const extCompliance =
                      surveyed !== undefined
                        ? surveyed >= r.minExtinguishersByArea
                          ? `CUMPLE (${surveyed} relevados / req. ${r.minExtinguishersByArea})`
                          : `NO CUMPLE (${surveyed} relevados / req. ${r.minExtinguishersByArea})`
                        : `Requerido: ${r.minExtinguishersByArea} matafuego(s) (${r.potentialClassA} / ${r.potentialClassB})`;
                    return (
                      <tr key={`conc-ext-${r.sectorId}`} className="border border-slate-300">
                        <td className="p-2 font-bold border-r border-slate-300 w-1/2">
                          Cantidad de extintores — {r.sectorName} (Art. 7.1.1)
                        </td>
                        <td className="p-2 text-center font-bold">{extCompliance}</td>
                      </tr>
                    );
                  })}
                  {results.map((r) => (
                    <tr key={`conc-esc-${r.sectorId}`} className="border border-slate-300">
                      <td className="p-2 font-bold border-r border-slate-300 w-1/2">
                        Medios de escape — {r.sectorName} (Art. 3.1.3 / 3.2.1)
                      </td>
                      <td className="p-2 text-center font-bold">
                        {r.minExitCount} medio(s) · Ancho mínimo: {formatNumber(r.minExitWidthMeters, 2)} m
                      </td>
                    </tr>
                  ))}
                  {results.flatMap((r) => {
                    const fmt = (
                      items: SectorCalculationResult["specificConditions"]["situacion"]
                    ) => {
                      if (items.length === 0) return null;
                      const ex = items.filter((c) => c.complianceStatus === "EXIGIBLE").map((c) => c.code);
                      const cu = items.filter((c) => c.complianceStatus === "CUMPLE").map((c) => c.code);
                      return [
                        ex.length ? `${ex.join(", ")} (Exigible)` : "",
                        cu.length ? `${cu.join(", ")} (Cumple)` : "",
                      ]
                        .filter(Boolean)
                        .join(" · ");
                    };
                    const rows: Array<{ key: string; label: string; value: string }> = [];
                    const s = fmt(r.specificConditions.situacion);
                    const c = fmt(r.specificConditions.construccion);
                    const e = fmt(r.specificConditions.extincion);
                    if (s) rows.push({ key: `s-${r.sectorId}`, label: `Condiciones de Situación (S) — ${r.sectorName}`, value: s });
                    if (c) rows.push({ key: `c-${r.sectorId}`, label: `Condiciones de Construcción (C) — ${r.sectorName}`, value: c });
                    if (e) rows.push({ key: `e-${r.sectorId}`, label: `Condiciones de Extinción (E) — ${r.sectorName}`, value: e });
                    return rows.map((row) => (
                      <tr key={row.key} className="border border-slate-300">
                        <td className="p-2 font-bold border-r border-slate-300 w-1/2">{row.label}</td>
                        <td className="p-2 text-center font-bold">{row.value}</td>
                      </tr>
                    ));
                  })}
                </tbody>
              </table>
            </div>

            <p className="text-xs leading-relaxed text-slate-700">
              El estudio comprende <strong>{results.length} zona(s)/sector(es)</strong> con un total
              de <strong>{totalOccupants} ocupante(s)</strong> y{" "}
              <strong>{totalExtinguishers} matafuego(s)</strong> requeridos.{" "}
              {results.map((r) => (
                <span key={`narr-${r.sectorId}`}>
                  El sector <strong>{r.sectorName}</strong> requiere{" "}
                  <strong>{r.minExitCount} medio(s)</strong> de escape con un ancho mínimo de{" "}
                  <strong>{formatNumber(r.minExitWidthMeters, 2)} m</strong> ({r.occupantsCount}{" "}
                  ocupantes, {r.exitWidthUnitsRequired} unidades de ancho).{" "}
                </span>
              ))}
            </p>

            <p className="text-[11px] italic text-slate-500">
              El presente informe determina los requerimientos mínimos según Decreto Nº 351/79. La
              verificación final in situ y la firma del profesional matriculado certifican la
              adecuación del establecimiento a la normativa vigente.
            </p>

            <div className="pt-8 grid grid-cols-2 gap-8 text-center text-[11px]">
              <div className="border-t border-slate-700 pt-2">
                <div className="font-bold text-slate-900">
                  {prof.fullName || prof.title || "Lic. en Higiene y Seguridad"}
                </div>
                <div className="text-slate-600">MAT. {prof.registrationNumber || "___________"}</div>
              </div>
              <div className="border-t border-slate-700 pt-2">
                <div className="font-bold text-slate-900">Responsable del Establecimiento</div>
                <div className="text-slate-600">{est.businessName || "Firma y aclaración"}</div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
