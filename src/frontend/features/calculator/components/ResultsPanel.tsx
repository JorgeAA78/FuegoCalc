"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Crown,
  DoorOpen,
  Eye,
  FileDown,
  FileText,
  Flame,
  Info,
  Lock,
  Send,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { ProjectData, SectorCalculationResult } from "@/shared/types/normativa";
import { usePlan } from "@/frontend/hooks/usePlan";
import { cn, formatInteger, formatNumber } from "@/shared/utils/formatters";
import { generatePdfReport } from "@/frontend/services/reportGenerator/pdfReport";
import { generateWordReport } from "@/frontend/services/reportGenerator/wordReport";
import {
  consumeReportCreditRequest,
  submitEquipmentLeadRequest,
} from "@/frontend/api/client";
import { ReportPreviewModal } from "./ReportPreviewModal";

interface ResultsPanelProps {
  project: ProjectData;
  activeResult: SectorCalculationResult;
  allResults: SectorCalculationResult[];
  onProjectUnlocked: (patch: {
    id: string;
    isProUnlocked: boolean;
    unlockedBusinessName?: string;
    unlockedCuit?: string;
  }) => void;
}

export function ResultsPanel({
  project,
  activeResult,
  allResults,
  onProjectUnlocked,
}: ResultsPanelProps) {
  const {
    user,
    isPro,
    hasActiveSubscription,
    subscription,
    isDemoModeAllowed,
    refreshSubscription,
  } = usePlan();
  const [exporting, setExporting] = useState<"pdf" | "word" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showLeadBox, setShowLeadBox] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadStatus, setLeadStatus] = useState<string | null>(null);

  const isLocalDemoPro =
    isDemoModeAllowed &&
    isPro &&
    !hasActiveSubscription &&
    subscription.reportCredits === 0;

  const canExportProForThisProject =
    hasActiveSubscription ||
    Boolean(project.isProUnlocked) ||
    subscription.reportCredits > 0 ||
    isLocalDemoPro;

  // Word editable (.docx) y Logo empresarial son exclusivos de Pro Mensual / Estudio Anual
  const canExportWord = hasActiveSubscription || isLocalDemoPro;
  const canUseCustomLogo = hasActiveSubscription || isLocalDemoPro;

  // En Plan Gratuito mostramos las 2 primeras condiciones S/C/E y difuminamos el resto para evitar copy-paste masivo
  const showFullConditionsText = canExportProForThisProject;

  const willConsumeCredit =
    !hasActiveSubscription &&
    !project.isProUnlocked &&
    !isLocalDemoPro &&
    subscription.reportCredits > 0;

  const authorizeProExport = async (format: "pdf" | "word"): Promise<boolean> => {
    setExportError(null);
    if (isLocalDemoPro) return true;
    if (format === "pdf" && (hasActiveSubscription || project.isProUnlocked)) return true;

    if (!user) {
      setExportError("Iniciá sesión para utilizar tu crédito de estudio o tu Plan Pro.");
      return false;
    }

    const { ok, data } = await consumeReportCreditRequest(
      {
        id: project.id,
        name: project.name,
        establishment: project.establishment,
        sectors: project.sectors,
      },
      format
    );

    if (!ok || !data.allowed) {
      setExportError(
        data.error ||
          "No tenés créditos disponibles para desbloquear este estudio."
      );
      await refreshSubscription();
      return false;
    }

    if (data.projectId) {
      onProjectUnlocked({
        id: data.projectId,
        isProUnlocked: true,
        unlockedBusinessName: data.unlockedBusinessName,
        unlockedCuit: data.unlockedCuit,
      });
    }
    await refreshSubscription();
    return true;
  };

  const handleExportPdf = async () => {
    setExportError(null);
    if (!canExportProForThisProject) {
      generatePdfReport({ project, results: allResults, isPro: false });
      return;
    }

    setExporting("pdf");
    try {
      const ok = await authorizeProExport("pdf");
      if (!ok) return;
      generatePdfReport({
        project,
        results: allResults,
        isPro: true,
        allowCustomLogo: canUseCustomLogo,
      });
    } finally {
      setExporting(null);
    }
  };

  const handleExportWord = async () => {
    if (!canExportWord) return;
    setExporting("word");
    try {
      const ok = await authorizeProExport("word");
      if (!ok) return;
      await generateWordReport(project, allResults);
    } finally {
      setExporting(null);
    }
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadStatus("Enviando...");
    try {
      const needsSprinklers = activeResult.specificConditions.extincion.some(
        (c) => (c.code === "E10" || c.code === "E12") && c.appliesContextually
      );
      const needsDetectors = activeResult.specificConditions.extincion.some(
        (c) => c.code === "E11" && c.appliesContextually
      );

      const { ok, data } = await submitEquipmentLeadRequest({
        contactName: leadName,
        contactEmail: leadEmail,
        contactPhone: leadPhone,
        city: project.establishment.city,
        province: project.establishment.province,
        extinguishersQty: activeResult.minExtinguishersByArea,
        fireResistanceReq: activeResult.fireResistance,
        needsSprinklers,
        needsDetectors,
        notes: `Sector ${activeResult.sectorName} (${activeResult.areaM2} m², Qf=${activeResult.fireLoadKgM2} kg/m²)`,
      });
      if (ok && data.ok) {
        setLeadStatus(data.message ?? "Solicitud enviada correctamente.");
        setLeadName("");
        setLeadEmail("");
        setLeadPhone("");
      } else {
        setLeadStatus(data.error ?? "No se pudo enviar la solicitud.");
      }
    } catch {
      setLeadStatus("Error de conexión al enviar la solicitud.");
    }
  };

  const isInvalidConfig =
    !activeResult.isRiskPermittedInActivity || activeResult.fireResistance === "NP";

  return (
    <div className="space-y-5">
      {/* Tarjeta principal de KPIs normativos */}
      <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white shadow-md">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-orange-400">
              Resultado en Vivo · Dec. 351/79
            </span>
            <h2 className="text-lg font-bold text-white leading-snug">
              {activeResult.sectorName}
            </h2>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
              isInvalidConfig
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
            )}
          >
            {isInvalidConfig ? (
              <>
                <ShieldAlert className="h-3.5 w-3.5" /> No Permitido (NP)
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5" /> Riesgo R{activeResult.dominantRisk}
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              Carga de Fuego (Qf)
            </div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight">
              {formatNumber(activeResult.fireLoadKgM2, 2)}{" "}
              <span className="text-xs font-medium text-slate-300">kg/m²</span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              {activeResult.fireLoadRangeLabel}
            </div>
          </div>

          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-[11px] text-slate-300">Resistencia al Fuego</div>
            <div
              className={cn(
                "mt-1 text-2xl font-extrabold tracking-tight",
                activeResult.fireResistance === "NP" ? "text-rose-400" : "text-orange-400"
              )}
            >
              {activeResult.fireResistance}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400 truncate">
              {activeResult.fireResistanceTableUsed}
            </div>
          </div>

          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1">
              <DoorOpen className="h-3.5 w-3.5 text-sky-400" />
              Medios de Escape
            </div>
            <div className="mt-1 text-xl font-bold">
              {activeResult.exitWidthUnitsRequired} u.a.s.{" "}
              <span className="text-sm font-semibold text-sky-300">
                ({formatNumber(activeResult.minExitWidthMeters, 2)} m)
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              N = {activeResult.occupantsCount} pers. · Mín. {activeResult.minExitCount} salida(s)
            </div>
          </div>

          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-[11px] text-slate-300">Potencial Extintor</div>
            <div className="mt-1 text-xl font-bold text-emerald-300">
              {activeResult.potentialClassA} / {activeResult.potentialClassB}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              Mín. {activeResult.minExtinguishersByArea} matafuego(s) (1 c/200 m²)
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-lg bg-slate-800/90 px-3 py-2 text-[11px] text-slate-300 flex flex-wrap justify-between gap-2">
          <span>
            Calor total: <strong>{formatNumber(activeResult.totalHeatMJ, 1)} MJ</strong> (
            {formatInteger(activeResult.totalHeatKcal)} kcal)
          </span>
          <span>
            Madera equiv.: <strong>{formatNumber(activeResult.totalWoodEquivalentKg, 1)} kg</strong>
          </span>
        </div>

        {/* Botón de Vista Previa antes de descargar */}
        <button
          type="button"
          onClick={() => setShowPreview(true)}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <Eye className="h-4 w-4 text-orange-400 shrink-0" />
          Vista Previa del Informe (antes de descargar)
        </button>

        {/* Botones de Exportación (Freemium vs Pro / Crédito por estudio) */}
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportPdf}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-500 transition-colors cursor-pointer disabled:opacity-60"
          >
            <FileDown className="h-4 w-4 shrink-0" />
            {exporting === "pdf"
              ? "Generando PDF..."
              : willConsumeCredit
              ? "PDF Marca Blanca (usa 1 crédito)"
              : canExportProForThisProject
              ? "Descargar PDF Marca Blanca"
              : "Descargar PDF (Gratuito)"}
          </button>

          {canExportWord ? (
            <button
              type="button"
              onClick={handleExportWord}
              disabled={exporting !== null}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-60"
            >
              <FileText className="h-4 w-4 text-blue-600 shrink-0" />
              {exporting === "word" ? "Generando .docx..." : "Descargar Word (.docx)"}
            </button>
          ) : (
            <Link
              href="/planes"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
              Word (.docx) + Logo (Pro)
            </Link>
          )}
        </div>

        {exportError && (
          <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200 flex items-center justify-between gap-2">
            <span>{exportError}</span>
            <Link href="/planes" className="shrink-0 font-bold underline text-white">
              Ver Planes
            </Link>
          </div>
        )}
      </div>

      {/* Alertas Normativas */}
      {activeResult.generalAlerts.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Verificaciones y Alertas Reglamentarias ({activeResult.generalAlerts.length})
          </h3>
          {activeResult.generalAlerts.map((alert, idx) => (
            <div
              key={`${alert.article}-${idx}`}
              className={cn(
                "rounded-lg border p-3 text-xs flex items-start gap-2.5",
                alert.severity === "critical" &&
                  "border-rose-200 bg-rose-50 text-rose-900",
                alert.severity === "warning" &&
                  "border-amber-200 bg-amber-50 text-amber-900",
                alert.severity === "info" &&
                  "border-sky-200 bg-sky-50 text-sky-900"
              )}
            >
              {alert.severity === "critical" ? (
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
              ) : alert.severity === "warning" ? (
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              ) : (
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-600" />
              )}
              <div>
                <div className="font-bold">
                  [{alert.article}] {alert.title}
                </div>
                <p className="mt-0.5 leading-relaxed opacity-90">{alert.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Condiciones Específicas S / C / E */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Condiciones Específicas (Cuadro de Protección)
            </h3>
            <p className="text-[11px] text-slate-500">
              {activeResult.protectionUseLabel} · Riesgo aplicado: R
              {activeResult.effectiveProtectionRisk}
            </p>
          </div>
        </div>

        {/* Resumen rápido de códigos siempre visible */}
        <div className="flex flex-wrap gap-1.5">
          {[
            ...activeResult.specificConditions.situacion,
            ...activeResult.specificConditions.construccion,
            ...activeResult.specificConditions.extincion,
          ].map((c) => (
            <span
              key={`pill-${c.code}`}
              className={cn(
                "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold border",
                c.appliesContextually
                  ? "bg-orange-50 text-orange-800 border-orange-200"
                  : "bg-slate-50 text-slate-500 border-slate-200"
              )}
            >
              {c.code}
            </span>
          ))}
        </div>

        {(() => {
          let renderedCount = 0;
          let hiddenCount = 0;

          return (
            <>
              {(["situacion", "construccion", "extincion"] as const).map((groupKey) => {
                const items = activeResult.specificConditions[groupKey];
                const groupTitle =
                  groupKey === "situacion"
                    ? "Situación (S)"
                    : groupKey === "construccion"
                    ? "Construcción (C)"
                    : "Extinción (E)";

                return (
                  <div key={groupKey} className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {groupTitle}
                    </div>

                    {groupKey === "extincion" && activeResult.flammableDepositRuleApplies && (
                      <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900 font-semibold">
                        Cumplirá lo indicado en Depósito de Inflamables (Cuadro de Protección — Riesgo 2).
                      </div>
                    )}

                    {items.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">
                        Sin condiciones específicas en esta categoría.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {items.map((cond) => {
                          renderedCount += 1;
                          const isBlurred = !showFullConditionsText && renderedCount > 2;
                          if (isBlurred) hiddenCount += 1;

                          return (
                            <div
                              key={cond.code}
                              className={cn(
                                "rounded-lg border p-3 text-xs relative overflow-hidden",
                                cond.appliesContextually
                                  ? "border-slate-200 bg-slate-50/70"
                                  : "border-slate-100 bg-white opacity-75"
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-slate-900">
                                  <span className="inline-block rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-white mr-1.5">
                                    {cond.code}
                                  </span>
                                  {cond.title.replace(/^Condición [SCE] \d+ — /, "")}
                                </span>
                                <span
                                  className={cn(
                                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                                    cond.complianceStatus === "EXIGIBLE"
                                      ? "bg-orange-100 text-orange-800"
                                      : "bg-emerald-100 text-emerald-800"
                                  )}
                                >
                                  {cond.complianceStatus === "EXIGIBLE"
                                    ? "Aplica · Exigible"
                                    : "Aplica · Cumple"}
                                </span>
                              </div>
                              {isBlurred ? (
                                <p
                                  className="mt-1.5 text-[11px] text-slate-400 italic select-none"
                                  aria-hidden="true"
                                >
                                  Desarrollo reglamentario completo y verificación contextual disponibles al desbloquear este estudio.
                                </p>
                              ) : (
                                <>
                                  <p className="mt-1.5 text-[11px] text-slate-600 leading-relaxed">
                                    {cond.text}
                                  </p>
                                  {cond.contextualNote && (
                                    <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-slate-800">
                                      <CheckCircle2 className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                                      {cond.contextualNote}
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {!showFullConditionsText && hiddenCount > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <Lock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>+{hiddenCount} condición(es) reglamentaria(s)</strong> en vista previa.
                      Desbloqueá el estudio con <strong>Pack 1 Informe</strong> o{" "}
                      <strong>Plan Pro</strong> para acceder al texto completo y exportar sin marca de agua.
                    </span>
                  </div>
                  <Link
                    href="/planes"
                    className="shrink-0 inline-flex items-center justify-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600 transition-colors"
                  >
                    Desbloquear
                  </Link>
                </div>
              )}
            </>
          );
        })()}
      </div>

      {/* Monetización B2B opcional (solo visible en Free o como servicio opcional) */}
      {!isPro && (
        <div className="rounded-xl border border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 p-4 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-orange-700">
                <Crown className="h-3.5 w-3.5" />
                Servicio Opcional · Proveedores Certificados
              </span>
              <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                ¿Necesitás cotizar {activeResult.minExtinguishersByArea} matafuego(s) o puertas {activeResult.fireResistance}?
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Recibí presupuestos sin cargo de recargadoras e instaladores habilitados según tu cálculo exacto.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLeadBox((v) => !v)}
              className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600 transition-colors cursor-pointer"
            >
              {showLeadBox ? "Cerrar" : "Cotizar"}
            </button>
          </div>

          {showLeadBox && (
            <form onSubmit={handleSubmitLead} className="mt-3 space-y-2 border-t border-orange-200 pt-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Tu nombre"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="email"
                  required
                  placeholder="Tu email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="WhatsApp (opcional)"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                {leadStatus ? (
                  <span className="text-xs font-medium text-emerald-700">{leadStatus}</span>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    Te conectamos con proveedores habilitados en tu zona.
                  </span>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-700 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Solicitar presupuesto
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Modal de Vista Previa A4 */}
      <ReportPreviewModal
        open={showPreview}
        onClose={() => setShowPreview(false)}
        project={project}
        results={allResults}
        canExportPro={canExportProForThisProject}
        canExportWord={canExportWord}
        canUseCustomLogo={canUseCustomLogo}
        willConsumeCredit={willConsumeCredit}
        exporting={exporting}
        onDownloadPdf={handleExportPdf}
        onDownloadWord={handleExportWord}
      />
    </div>
  );
}
