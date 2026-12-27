import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { ProjectData, SectorCalculationResult } from "@/shared/types/normativa";
import { formatInteger, formatNumber } from "@/shared/utils/formatters";
import { WOOD_CALORIFIC_VALUE_MJ_KG } from "@/shared/data/normativeTables";

interface PdfReportOptions {
  project: ProjectData;
  results: SectorCalculationResult[];
  isPro: boolean;
  allowCustomLogo?: boolean;
}

function buildStudyCode(project: ProjectData): string {
  const year = (project.establishment.studyDate || new Date().toISOString()).slice(0, 4);
  const seed = `${project.id}|${project.establishment.businessName}|${project.establishment.cuit}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const code = hash.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `FC-${year}-${code}`;
}

export function generatePdfReport({
  project,
  results,
  isPro,
  allowCustomLogo = false,
}: PdfReportOptions): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const studyCode = buildStudyCode(project);

  const drawWatermarkAndFooter = (pageNum: number, totalPages: number) => {
    doc.setPage(pageNum);

    if (!isPro) {
      doc.saveGraphicsState();
      doc.setTextColor(220, 224, 230);
      doc.setFontSize(34);
      doc.setFont("helvetica", "bold");
      doc.text("VERSIÓN GRATUITA — FUEGOCALC", pageWidth / 2, pageHeight / 2, {
        align: "center",
        angle: 42,
      });
      doc.restoreGraphicsState();
    }

    // Header line (pages > 1)
    if (pageNum > 1) {
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, 12, pageWidth - margin, 12);
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.setFont("helvetica", "normal");
      doc.text(
        `Estudio de Carga de Fuego (Dec. 351/79 - Anexo VII Cap. 18) | ${project.establishment.businessName || project.name}`,
        margin,
        9.5
      );
    }

    // Footer
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    const footerLeft = isPro
      ? `${project.professional.companyName || project.professional.fullName || "Estudio de Higiene y Seguridad"} · Mat. ${project.professional.registrationNumber || "S/D"} · Cód. ${studyCode}`
      : "Generado con FuegoCalc (Versión Gratuita) — Actualizá a Pro para marca blanca y Word editable";
    doc.text(footerLeft, margin, pageHeight - 9);
    doc.text(`Página ${pageNum} de ${totalPages}`, pageWidth - margin, pageHeight - 9, {
      align: "right",
    });
  };

  // =========================================================================
  // PORTADA / ENCABEZADO PRINCIPAL
  // =========================================================================
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 42, "F");

  doc.setFillColor(234, 88, 12); // Orange 600 accent bar
  doc.rect(0, 42, pageWidth, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("ESTUDIO TÉCNICO DE CARGA DE FUEGO", margin, 18);

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(203, 213, 225);
  doc.text(
    "Ley Nº 19.587 — Decreto Reglamentario Nº 351/79 — Anexo VII — Capítulo 18",
    margin,
    26
  );

  doc.setFontSize(8.5);
  doc.setTextColor(251, 146, 60);
  doc.text(
    isPro
      ? `${project.professional.companyName ? `Emitido por: ${project.professional.companyName} · ` : ""}Registro: ${studyCode}`
      : "Memoria de Cálculo, Resistencia al Fuego, Medios de Escape, Potencial Extintor y S/C/E",
    margin,
    34
  );

  // Logo empresarial en el encabezado (exclusivo Pro Mensual y Estudio Anual)
  if (isPro && allowCustomLogo && project.professional.logoDataUrl) {
    try {
      const boxW = 36;
      const boxH = 22;
      const boxX = pageWidth - margin - boxW;
      const boxY = 10;
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(boxX, boxY, boxW, boxH, 2.5, 2.5, "F");

      const props = doc.getImageProperties(project.professional.logoDataUrl);
      const pad = 2.5;
      const maxW = boxW - pad * 2;
      const maxH = boxH - pad * 2;
      const ratio = Math.min(maxW / props.width, maxH / props.height);
      const drawW = props.width * ratio;
      const drawH = props.height * ratio;
      const drawX = boxX + (boxW - drawW) / 2;
      const drawY = boxY + (boxH - drawH) / 2;

      doc.addImage(
        project.professional.logoDataUrl,
        "PNG",
        drawX,
        drawY,
        drawW,
        drawH
      );
    } catch {
      // Si el logo tuviera algún error de lectura, continuar generando el PDF sin fallar
    }
  }

  let y = 52;

  // Datos del establecimiento y profesional
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 9,
    },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    head: [["DATOS DEL ESTABLECIMIENTO", "PROFESIONAL ACTUANTE"]],
    body: [
      [
        `Razón Social: ${project.establishment.businessName || "No especificado"}\nCUIT: ${project.establishment.cuit || "S/D"}\nDomicilio: ${project.establishment.address || "S/D"}${project.establishment.city ? `, ${project.establishment.city}` : ""}${project.establishment.province ? ` (${project.establishment.province})` : ""}\nActividad: ${project.establishment.activityDescription || "No especificada"}\nART: ${project.establishment.artName || "S/D"}\nFecha del Estudio: ${project.establishment.studyDate || new Date().toISOString().slice(0, 10)}`,
        `Profesional: ${project.professional.fullName || "No especificado"}\nTítulo: ${project.professional.title || "Lic. en Higiene y Seguridad en el Trabajo"}\nMatrícula Nº: ${project.professional.registrationNumber || "S/D"}\nEstudio / Consultora: ${project.professional.companyName || "Independiente"}\nContacto: ${project.professional.email || "S/D"} ${project.professional.phone ? `| ${project.professional.phone}` : ""}`,
      ],
    ],
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Resumen ejecutivo multi-sector
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("1. RESUMEN EJECUTIVO DE SECTORES DE INCENDIO", margin, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "striped",
    headStyles: {
      fillColor: [234, 88, 12],
      textColor: 255,
      fontSize: 8,
      fontStyle: "bold",
    },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    head: [
      [
        "Sector",
        "Sup. (m²)",
        "Qf (kg/m²)",
        "Riesgo",
        "Resistencia",
        "Ocup. (N)",
        "Salida mín.",
        "Potencial A / B",
        "Ext. mín.",
      ],
    ],
    body: results.map((r) => [
      r.sectorName,
      formatNumber(r.areaM2, 1),
      formatNumber(r.fireLoadKgM2, 2),
      `R${r.dominantRisk}`,
      r.fireResistance,
      `${r.occupantsCount} pers.`,
      `${r.exitWidthUnitsRequired} u (${formatNumber(r.minExitWidthMeters, 2)} m)`,
      `${r.potentialClassA} / ${r.potentialClassB}`,
      `${r.minExtinguishersByArea} u.`,
    ]),
  });

  // =========================================================================
  // DESARROLLO DETALLADO POR CADA SECTOR
  // =========================================================================
  results.forEach((res, idx) => {
    doc.addPage();
    y = 20;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y - 5, pageWidth - margin * 2, 14, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`SECTOR ${idx + 1}: ${res.sectorName.toUpperCase()}`, margin + 4, y + 1.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Superficie: ${formatNumber(res.areaM2, 2)} m² | Uso: ${res.protectionUseLabel} | ${res.fireResistanceTableUsed}`,
      margin + 4,
      y + 6.5
    );
    y += 15;

    // A) Tabla de Materiales y Poder Calorífico
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text("A. Inventario de Materiales Combustibles y Cálculo de Carga de Fuego (Punto 1.2)", margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [30, 41, 59], fontSize: 7.5 },
      bodyStyles: { fontSize: 7.5 },
      head: [["Material", "Peso (kg)", "PC (MJ/kg)", "Calor Total (MJ)", "Madera Eq. (kg)", "Riesgo", "Clase"]],
      body:
        res.materialsBreakdown.length > 0
          ? res.materialsBreakdown.map((m) => [
              m.name,
              formatNumber(m.weightKg, 1),
              formatNumber(m.calorificValueMJ, 2),
              formatNumber(m.totalHeatMJ, 1),
              formatNumber(m.woodEquivalentKg, 2),
              `R${m.risk}`,
              `Clase ${m.fireClass}`,
            ])
          : [["Sin materiales combustibles cargados", "0", "—", "0", "0", `R${res.dominantRisk}`, "—"]],
      foot: [
        [
          "TOTAL DEL SECTOR",
          formatNumber(
            res.materialsBreakdown.reduce((acc, m) => acc + m.weightKg, 0),
            1
          ),
          `Ref: ${WOOD_CALORIFIC_VALUE_MJ_KG} MJ/kg`,
          formatNumber(res.totalHeatMJ, 1),
          formatNumber(res.totalWoodEquivalentKg, 2),
          `R${res.dominantRisk}`,
          `${formatNumber(res.fireLoadKgM2, 2)} kg/m²`,
        ],
      ],
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold", fontSize: 7.5 },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text(
      `Fórmula normativa: Qf = Suma(Pi * PCi) / (18,41 MJ/kg * S) = ${formatNumber(res.totalHeatMJ, 2)} MJ / (18,41 * ${formatNumber(res.areaM2, 2)} m²) = ${formatNumber(res.fireLoadKgM2, 2)} kg/m² (${res.fireLoadRangeLabel}). Equivalente calórico: ${formatInteger(res.totalHeatKcal)} kcal.`,
      margin,
      y,
      { maxWidth: pageWidth - margin * 2 }
    );
    y += 10;

    // B) Resistencia al Fuego, Escape y Extintores
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text("B. Resistencia al Fuego, Medios de Escape y Potencial Extintor", margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [30, 41, 59], fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      head: [["Parámetro Normativo", "Resultado", "Referencia Dec. 351/79"]],
      body: [
        [
          "Clasificación de Riesgo Dominante",
          `${res.dominantRiskLabel}${res.isRiskPermittedInActivity ? "" : " — NO PERMITIDO"}`,
          "Punto 1.5 / Tabla 2.1",
        ],
        ["Resistencia al Fuego Exigida (F)", res.fireResistance, res.fireResistanceTableUsed],
        [
          "Factor de Ocupación (X) y Ocupantes (N)",
          `X = ${res.occupancyFactorX} m²/pers. → N = ${res.occupantsCount} personas${res.occupantsDoubledByBasement ? " (duplicado 2º subsuelo)" : ""}`,
          "Punto 3.1.2",
        ],
        [
          "Unidades de Ancho de Salida (n) y Ancho Mínimo",
          `n = ${res.exitWidthUnitsRequired} u.a.s. (cálculo: ${res.exitWidthUnitsRaw}) → Ancho mín.: ${formatNumber(res.minExitWidthMeters, 2)} m`,
          "Punto 3.1.1",
        ],
        [
          "Cantidad Mínima de Medios de Escape y Recorrido Máx.",
          `${res.minExitCount} salida(s) | Distancia máx. permitida: ${res.maxAllowedTravelDistanceM} m`,
          "Puntos 3.1.3 y 3.2",
        ],
        [
          "Potencial Extintor Mínimo (Clase A / Clase B)",
          `Clase A: ${res.potentialClassA} | Clase B: ${res.potentialClassB}`,
          "Sección 4 (Tablas 1 y 2)",
        ],
        [
          "Dotación Mínima de Matafuegos por Superficie",
          `${res.minExtinguishersByArea} matafuego(s) mínimo (1 c/200 m² o fracción, mín. 1A y 5BC)`,
          "Punto 7.1.1",
        ],
      ],
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

    // C) Condiciones Específicas S, C, E
    if (y > pageHeight - 60) {
      doc.addPage();
      y = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text("C. Condiciones Específicas de Situación (S), Construcción (C) y Extinción (E)", margin, y);
    y += 3;

    const allConditions = [
      ...res.specificConditions.situacion,
      ...res.specificConditions.construccion,
      ...res.specificConditions.extincion,
    ];

    const condRows = allConditions.map((c) => [
      c.code,
      c.type,
      c.appliesContextually ? "Aplica" : "No Aplica",
      `${c.text}${c.contextualNote ? `\nObservación: ${c.contextualNote}` : ""}`,
    ]);

    if (res.flammableDepositRuleApplies) {
      condRows.push([
        "INFLAM.",
        "EXTINCION",
        "Aplica",
        "Cumplirá lo indicado en la reglamentación específica de Depósito de Inflamables (Cuadro de Protección, Riesgo 2).",
      ]);
    }

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [30, 41, 59], fontSize: 7.5 },
      bodyStyles: { fontSize: 7.5 },
      columnStyles: {
        0: { cellWidth: 16, fontStyle: "bold" },
        1: { cellWidth: 26 },
        2: { cellWidth: 34 },
      },
      head: [["Cód.", "Tipo", "Evaluación", "Exigencia Reglamentaria"]],
      body:
        condRows.length > 0
          ? condRows
          : [["—", "—", "—", "Sin condiciones específicas adicionales en el Cuadro de Protección."]],
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

    // D) Alertas y Condiciones Generales
    if (res.generalAlerts.length > 0) {
      if (y > pageHeight - 50) {
        doc.addPage();
        y = 20;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text("D. Verificaciones Generales y Observaciones Críticas", margin, y);
      y += 3;

      autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        theme: "striped",
        headStyles: { fillColor: [71, 85, 105], fontSize: 7.5 },
        bodyStyles: { fontSize: 7.5 },
        columnStyles: { 0: { cellWidth: 28, fontStyle: "bold" } },
        head: [["Referencia", "Observación / Requisito"]],
        body: res.generalAlerts.map((a) => [a.article, `${a.title}: ${a.description}`]),
      });
    }
  });

  // =========================================================================
  // BLOQUE DE FIRMAS AL FINAL
  // =========================================================================
  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 180;
  let sigY = finalY + 18;
  if (sigY > pageHeight - 40) {
    doc.addPage();
    sigY = 35;
  }

  doc.setDrawColor(100, 116, 139);
  doc.line(margin + 10, sigY + 14, margin + 75, sigY + 14);
  doc.line(pageWidth - margin - 75, sigY + 14, pageWidth - margin - 10, sigY + 14);

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(project.professional.fullName || "Profesional de Higiene y Seguridad", margin + 42.5, sigY + 19, {
    align: "center",
  });
  doc.text("Responsable del Establecimiento", pageWidth - margin - 42.5, sigY + 19, {
    align: "center",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${project.professional.title || "Lic. en HyS"} — Mat. ${project.professional.registrationNumber || "___________"}`,
    margin + 42.5,
    sigY + 23.5,
    { align: "center" }
  );
  doc.text(
    project.establishment.businessName || "Firma y Aclaración",
    pageWidth - margin - 42.5,
    sigY + 23.5,
    { align: "center" }
  );

  // Aplicar marca de agua y paginación en todas las páginas
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    drawWatermarkAndFooter(i, totalPages);
  }

  const safeFileName = (project.establishment.businessName || project.name || "estudio-carga-fuego")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "");

  doc.save(`estudio-carga-de-fuego-${safeFileName}.pdf`);
}
