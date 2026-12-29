import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { ProjectData, SectorCalculationResult } from "@/shared/types/normativa";
import { formatInteger, formatNumber, mjToKcal } from "@/shared/utils/formatters";
import { WOOD_CALORIFIC_VALUE_MJ_KG } from "@/shared/data/normativeTables";

interface PdfReportOptions {
  project: ProjectData;
  results: SectorCalculationResult[];
  isPro: boolean;
  allowCustomLogo?: boolean;
}

const IRAM_AND_LEGAL_NORMS = [
  "Ley Nacional Nº 19.587 – Decreto Reglamentario Nº 351/79 – Seguridad e Higiene en el Trabajo",
  "Decreto Nº 351/79 – Anexo VII, Capítulo 18 – Protección contra Incendios (Secciones 1 a 7)",
  "Decreto Nº 351/79 – Anexo VII, Capítulo 18, Sección 3 – Medios de Escape",
  "Art. 3.1.1 / 3.1.2 – Ancho mínimo de salida (criterio general 1,10 m) y factor de ocupación",
  "Art. 3.1.3.1 / 3.1.3.2 – Número de medios de escape (1 salida hasta 3 u.a.s.; n/4 + 1 para n >= 4)",
  "Art. 3.2.1 / 3.2.2 – Disposición de salidas y distancias máximas de recorrido",
  "Art. 3.2.3 – Requisitos para pisos altos, escaleras y subsuelos",
  "IRAM 3523 – Extintores a base de polvo bajo presión, manuales",
  "IRAM 3550 – Extintores a base de polvo bajo presión, sobre ruedas",
  "IRAM 3509 – Extintores a base de CO2, manuales",
  "IRAM 3565 – Extintores a base de CO2, sobre ruedas",
  "IRAM 3525 – Extintores a base de agua bajo presión, manuales",
  "IRAM 3542 – Ensayo de Potencial extintor clase A",
  "IRAM 3543 – Ensayo de Potencial extintor clase B",
];

function buildStudyCode(project: ProjectData): string {
  if (project.establishment.reportNumber?.trim()) {
    return project.establishment.reportNumber.trim();
  }
  const year = (project.establishment.studyDate || new Date().toISOString()).slice(0, 4);
  const seed = `${project.id}|${project.establishment.businessName}|${project.establishment.cuit}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const code = hash.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `IF-FC-${year}-${code}`;
}

function formatLongDateAR(isoDate?: string): string {
  if (!isoDate) return new Date().toLocaleDateString("es-AR", { dateStyle: "long" });
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getLastTableY(doc: jsPDF, fallback: number): number {
  return (
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
    fallback
  );
}

function drawSectionBar(doc: jsPDF, title: string, x: number, y: number, width: number): number {
  doc.setFillColor(30, 41, 59); // Slate 800
  doc.rect(x, y, width, 6.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(title, x + 3, y + 4.5);
  return y + 9.5;
}

function drawSignatureBlock(doc: jsPDF, project: ProjectData, xCenter: number, y: number) {
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.4);
  doc.line(xCenter - 32, y, xCenter + 32, y);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    project.professional.fullName || project.professional.title || "Lic. en Higiene y Seguridad",
    xCenter,
    y + 4.5,
    { align: "center" }
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `MAT. ${project.professional.registrationNumber || "___________"}`,
    xCenter,
    y + 8.5,
    { align: "center" }
  );
  if (project.professional.companyName) {
    doc.text(project.professional.companyName, xCenter, y + 12.2, { align: "center" });
    doc.text("Firma y aclaración", xCenter, y + 16, { align: "center" });
  } else {
    doc.text("Firma y aclaración", xCenter, y + 12.5, { align: "center" });
  }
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
  const contentWidth = pageWidth - margin * 2;
  const est = project.establishment;
  const prof = project.professional;
  const studyCode = buildStudyCode(project);
  const formattedDate = formatLongDateAR(est.studyDate);

  const totalAnalyzedArea = results.reduce((acc, r) => acc + r.areaM2, 0);
  const totalOccupants = results.reduce((acc, r) => acc + r.occupantsCount, 0);
  const totalExtinguishers = results.reduce((acc, r) => acc + r.minExtinguishersByArea, 0);
  const sectorNamesList = results.map((r) => r.sectorName).join(", ");
  const fullAddress = [
    est.address,
    est.city,
    est.province,
    est.postalCode ? `CP ${est.postalCode}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const drawWatermarkAndFooter = (pageNum: number, totalPages: number) => {
    doc.setPage(pageNum);

    if (!isPro) {
      doc.saveGraphicsState();
      doc.setTextColor(220, 224, 230);
      doc.setFontSize(34);
      doc.setFont("helvetica", "bold");
      doc.text("VERSIÓN GRATUITA — PrecisoHyS", pageWidth / 2, pageHeight / 2, {
        align: "center",
        angle: 42,
      });
      doc.restoreGraphicsState();
    }

    if (pageNum > 1) {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(margin, 12, pageWidth - margin, 12);
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.setFont("helvetica", "normal");
      doc.text(
        `Informe Técnico ${studyCode} | ${est.businessName || project.name}${est.siteName ? ` · ${est.siteName}` : ""}`,
        margin,
        9.5
      );
      doc.text(formattedDate, pageWidth - margin, 9.5, { align: "right" });
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const footerLeft = isPro
      ? `${prof.companyName || prof.fullName || "Estudio de Higiene y Seguridad"} · Mat. ${prof.registrationNumber || "S/D"} · ${studyCode}`
      : "Generado con FuegoCalc · PrecisoHyS (Versión Gratuita) — Actualizá a Pro para marca blanca, logo y Word editable";
    doc.text(footerLeft, margin, pageHeight - 8.5);
    doc.text(`Página ${pageNum} de ${totalPages}`, pageWidth - margin, pageHeight - 8.5, {
      align: "right",
    });
  };

  // =========================================================================
  // PÁGINA 1: PORTADA FORMAL (estilo institucional Dec. 351/79)
  // =========================================================================
  let y = 18;

  // Logo empresarial centrado en portada (Pro / Anual)
  if (isPro && allowCustomLogo && prof.logoDataUrl) {
    try {
      const props = doc.getImageProperties(prof.logoDataUrl);
      const maxW = 46;
      const maxH = 22;
      const ratio = Math.min(maxW / props.width, maxH / props.height);
      const drawW = props.width * ratio;
      const drawH = props.height * ratio;
      doc.addImage(prof.logoDataUrl, "PNG", (pageWidth - drawW) / 2, y, drawW, drawH);
      y += drawH + 8;
    } catch {
      y += 4;
    }
  } else {
    // Acento naranja superior si no hay logo cargado
    doc.setFillColor(234, 88, 12);
    doc.roundedRect(pageWidth / 2 - 8, y, 16, 4, 1.5, 1.5, "F");
    y += 12;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text("Cálculo de Carga de Fuego y Medios de Escape", pageWidth / 2, y, {
    align: "center",
  });
  y += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    "Decreto Nº 351/79 – Anexo VII, Capítulo 18 (Secciones 1 a 7) · Ley Nacional Nº 19.587",
    pageWidth / 2,
    y,
    { align: "center" }
  );
  y += 5.5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(234, 88, 12);
  doc.text(studyCode, pageWidth / 2, y, { align: "center" });
  y += 7;

  // Línea separadora gruesa de portada
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.9);
  doc.line(margin, y, pageWidth - margin, y);
  y += 9;

  // DATOS DEL ESTABLECIMIENTO
  y = drawSectionBar(doc, "DATOS DEL ESTABLECIMIENTO", margin, y, contentWidth);

  autoTable(doc, {
    startY: y - 2,
    margin: { left: margin, right: margin },
    theme: "grid",
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [30, 41, 59], lineColor: [203, 213, 225] },
    columnStyles: {
      0: { fontStyle: "bold", fillColor: [248, 250, 252], cellWidth: 32 },
      1: { cellWidth: 64 },
      2: { fontStyle: "bold", fillColor: [248, 250, 252], cellWidth: 26 },
      3: { cellWidth: 58 },
    },
    body: [
      ["Razón social", est.businessName || "No especificada", "CUIT", est.cuit || "S/D"],
      ["Dirección", est.address || "S/D", "Localidad", est.city || "S/D"],
      ["Provincia", est.province || "S/D", "CP", est.postalCode || "S/D"],
      ["Establecimiento", est.siteName || "Sede Única", "Sup. cubierta", est.totalCoveredAreaM2 ? `${formatNumber(est.totalCoveredAreaM2, 0)} m²` : `${formatNumber(totalAnalyzedArea, 0)} m²`],
      ["Actividad", est.activityDescription || "No especificada", "Fecha", formattedDate],
      ["ART", est.artName || "S/D", "Nº Informe", studyCode],
    ],
  });

  y = getLastTableY(doc, y + 40) + 10;

  // OBJETIVO
  y = drawSectionBar(doc, "OBJETIVO", margin, y, contentWidth);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  const objetivoText =
    "El presente informe técnico tiene como objetivo determinar la carga de fuego, la resistencia al fuego de los elementos constructivos (F), la cantidad y tipo de extintores necesarios (potencial extintor), las unidades de ancho de salida y cantidad de medios de escape, y las condiciones específicas de situación (S), construcción (C) y extinción (E), conforme al Decreto Nº 351/79, reglamentario de la Ley Nacional Nº 19.587 de Higiene y Seguridad en el Trabajo (Anexo VII, Capítulo 18).";
  const objLines = doc.splitTextToSize(objetivoText, contentWidth);
  doc.text(objLines, margin, y);
  y += objLines.length * 4.5 + 8;

  // ALCANCE
  y = drawSectionBar(doc, "ALCANCE", margin, y, contentWidth);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  const alcanceText = `El estudio abarca el relevamiento y cuantificación de materiales combustibles y vías de evacuación en ${results.length} sector(es) de incendio: ${sectorNamesList}, con una superficie total analizada de ${formatNumber(totalAnalyzedArea, 2)} m² y una carga ocupacional estimada de ${totalOccupants} persona(s). Se aplica la metodología del Art. 1.2 del Decreto Nº 351/79 con referencia madera de ${WOOD_CALORIFIC_VALUE_MJ_KG} MJ/kg (4.400 kcal/kg) y los criterios de factor de ocupación y medios de escape de la Sección 3 (Arts. 3.1 y 3.2).`;
  const alcLines = doc.splitTextToSize(alcanceText, contentWidth);
  doc.text(alcLines, margin, y);

  // Firma al pie de portada
  drawSignatureBlock(doc, project, pageWidth - margin - 36, pageHeight - 38);

  // =========================================================================
  // PÁGINA 2: INTRODUCCIÓN, LEGISLACIÓN / IRAM Y UBICACIÓN + CROQUIS
  // =========================================================================
  doc.addPage();
  y = 18;

  // Cabecera profesional de página 2
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(`Informe Técnico — ${studyCode}`, margin, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Carga de Fuego y Medios de Escape — Dec. 351/79 Anexo VII Cap. 18`,
    margin,
    y + 5
  );
  doc.setFont("helvetica", "bold");
  doc.text(
    `${est.businessName || project.name}${est.siteName ? ` · ${est.siteName}` : ""}`,
    margin,
    y + 9.5
  );

  // Bloque derecho con datos del profesional
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  const profRightLines = [
    prof.companyName || "",
    prof.fullName || prof.title || "Lic. en Higiene y Seguridad",
    prof.registrationNumber ? `MAT. ${prof.registrationNumber}` : "",
    prof.email || "",
    prof.phone || "",
    `Fecha: ${formattedDate}`,
  ].filter(Boolean);
  profRightLines.forEach((line, i) => {
    doc.text(line, pageWidth - margin, y - 1 + i * 3.8, { align: "right" });
  });

  y += Math.max(18, profRightLines.length * 3.8 + 4);

  // INTRODUCCIÓN
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("INTRODUCCIÓN", margin, y);
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.line(margin, y + 1.5, pageWidth - margin, y + 1.5);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.3);
  doc.setTextColor(30, 41, 59);
  const intro1 =
    "La carga de fuego se define como el peso en madera por unidad de superficie (kg/m²) capaz de desarrollar una cantidad de calor equivalente a la de los materiales contenidos en el sector de incendio, adoptando como patrón madera con poder calorífico inferior de 18,41 MJ/kg (4.400 kcal/kg). Los combustibles líquidos o gaseosos en tuberías, recipientes o depósitos se consideran uniformemente repartidos sobre la superficie del sector.";
  const intro2 =
    "Los medios de escape son todas aquellas vías de circulación que permiten a los ocupantes evacuar en forma segura hacia la vía pública o a un lugar seguro en caso de siniestro (Anexo VII, Cap. 18, Sección 3). El número de ocupantes (N) se determina dividiendo la superficie por el factor de ocupación (Art. 3.1.2). A partir de N se calculan las unidades de ancho de salida (n = N/100, redondeando al entero superior cuando la fracción >= 0,5; mínimo 2 u.a.s.) y el ancho mínimo de salida (criterio general 1,10 m para 2 u.a.s., admitiéndose 0,96 m únicamente como excepción reglamentaria del Art. 3.1.1 en edificios existentes con imposibilidad técnica justificada de ampliación). La cantidad de medios de escape se determina según el Art. 3.1.3.1 (1 salida hasta 3 u.a.s., salvo exigencia de situación del Art. 3.2) y el Art. 3.1.3.2 (expresión n/4 + 1 con redondeo para 4 o más u.a.s.).";

  const i1 = doc.splitTextToSize(intro1, contentWidth);
  doc.text(i1, margin, y);
  y += i1.length * 4 + 2.5;
  const i2 = doc.splitTextToSize(intro2, contentWidth);
  doc.text(i2, margin, y);
  y += i2.length * 4 + 6;

  // LEGISLACIÓN Y NORMATIVAS (incluyendo IRAM)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("LEGISLACIÓN Y NORMATIVAS", margin, y);
  doc.line(margin, y + 1.5, pageWidth - margin, y + 1.5);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.1);
  doc.setTextColor(30, 41, 59);
  IRAM_AND_LEGAL_NORMS.forEach((norm) => {
    doc.text(`•  ${norm}`, margin + 2, y);
    y += 4.1;
  });
  y += 4;

  // UBICACIÓN DEL PREDIO, DESCRIPCIÓN Y CROQUIS
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("UBICACIÓN DEL PREDIO, DESCRIPCIÓN Y CROQUIS", margin, y);
  doc.line(margin, y + 1.5, pageWidth - margin, y + 1.5);
  y += 4.5;

  const firstRiskLabel = results[0]?.dominantRiskLabel ?? "Riesgo 3";
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    styles: { fontSize: 8, cellPadding: 2, textColor: [30, 41, 59], lineColor: [203, 213, 225] },
    columnStyles: { 0: { fontStyle: "bold", fillColor: [248, 250, 252], cellWidth: 46 } },
    body: [
      ["Razón social", est.businessName || "No especificada"],
      ["CUIT", est.cuit || "S/D"],
      ["Establecimiento / Planta", est.siteName || "Sede Única"],
      ["Dirección", fullAddress || "S/D"],
      ["Actividad", est.activityDescription || "No especificada"],
      [
        "Superficie total cubierta",
        est.totalCoveredAreaM2
          ? `${formatNumber(est.totalCoveredAreaM2, 0)} m² (Analizada en sectores: ${formatNumber(totalAnalyzedArea, 1)} m²)`
          : `${formatNumber(totalAnalyzedArea, 1)} m²`,
      ],
      ["Sectores / Zonas analizadas", `${results.length} sector(es): ${sectorNamesList}`],
      ["Total de ocupantes (N)", `${totalOccupants} persona(s) (suma de sectores)`],
      ["Clasificación predominante", `${results[0]?.protectionUseLabel ?? ""} — ${firstRiskLabel}`],
    ],
  });

  y = getLastTableY(doc, y + 50) + 5;

  // Croquis / Mapa del predio
  const availableH = pageHeight - y - 20;
  if (est.sketchDataUrl) {
    try {
      const props = doc.getImageProperties(est.sketchDataUrl);
      const maxW = contentWidth;
      const maxH = Math.max(42, Math.min(72, availableH));
      const ratio = Math.min(maxW / props.width, maxH / props.height);
      const drawW = props.width * ratio;
      const drawH = props.height * ratio;
      const drawX = margin + (contentWidth - drawW) / 2;
      doc.setDrawColor(203, 213, 225);
      doc.rect(drawX - 0.5, y - 0.5, drawW + 1, drawH + 1);
      doc.addImage(
        est.sketchDataUrl,
        est.sketchDataUrl.includes("image/png") ? "PNG" : "JPEG",
        drawX,
        y,
        drawW,
        drawH
      );
    } catch {
      // ignore invalid image
    }
  } else if (availableH >= 32) {
    const boxH = Math.min(54, availableH);
    doc.setDrawColor(148, 163, 184);
    doc.setLineDashPattern([2, 2], 0);
    doc.rect(margin, y, contentWidth, boxH);
    doc.setLineDashPattern([], 0);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Espacio reservado para croquis / plano de ubicación, matafuegos y vías de evacuación",
      pageWidth / 2,
      y + boxH / 2,
      { align: "center" }
    );
  }

  // =========================================================================
  // DESARROLLO DETALLADO POR CADA SECTOR (CARGA DE FUEGO + ESCAPE + S/C/E)
  // =========================================================================
  results.forEach((res, idx) => {
    doc.addPage();
    y = 18;

    y = drawSectionBar(
      doc,
      `SECTOR ${idx + 1}: ${res.sectorName.toUpperCase()} — Superficie: ${formatNumber(res.areaM2, 1)} m²`,
      margin,
      y,
      contentWidth
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Uso: ${res.protectionUseLabel} | ${res.dominantRiskLabel} | ${res.fireResistanceTableUsed}`,
      margin,
      y + 1
    );
    y += 6;

    // A) Inventario de Materiales y Carga de Fuego
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("A. Cálculo de Carga de Fuego (Art. 1.2 — Patrón Madera 18,41 MJ/kg = 4.400 kcal/kg)", margin, y);
    y += 2.5;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [30, 41, 59], fontSize: 7.5 },
      bodyStyles: { fontSize: 7.5 },
      head: [["Elemento combustible", "Peso (kg)", "Kcal/kg", "Kcal total", "MJ total", "Madera eq. (kg)", "Riesgo"]],
      body:
        res.materialsBreakdown.length > 0
          ? res.materialsBreakdown.map((m) => [
              m.name,
              formatNumber(m.weightKg, 1),
              formatInteger(mjToKcal(m.calorificValueMJ)),
              formatInteger(m.totalHeatKcal),
              formatNumber(m.totalHeatMJ, 1),
              formatNumber(m.woodEquivalentKg, 2),
              `R${m.risk}`,
            ])
          : [["Sin materiales combustibles cargados", "0", "—", "0", "0", "0", `R${res.dominantRisk}`]],
      foot: [
        [
          "TOTAL DEL SECTOR",
          formatNumber(
            res.materialsBreakdown.reduce((acc, m) => acc + m.weightKg, 0),
            1
          ),
          "Ref: 4.400",
          formatInteger(res.totalHeatKcal),
          formatNumber(res.totalHeatMJ, 1),
          formatNumber(res.totalWoodEquivalentKg, 2),
          `${formatNumber(res.fireLoadKgM2, 2)} kg/m²`,
        ],
      ],
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold", fontSize: 7.5 },
    });

    y = getLastTableY(doc, y + 30) + 4;

    // Cuadro compacto de KPIs del Sector (similar al PDF modelo pág. 3)
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [241, 245, 249], textColor: [30, 41, 59], fontSize: 7.5, halign: "center" },
      bodyStyles: { fontSize: 8.5, fontStyle: "bold", halign: "center", textColor: [15, 23, 42] },
      head: [
        [
          "Carga de fuego (Qf)",
          "Tramo normativo",
          "Resistencia (F)",
          "Potencial A",
          "Potencial B",
          "Mataf. requeridos",
        ],
      ],
      body: [
        [
          `${formatNumber(res.fireLoadKgM2, 2)} kg/m²`,
          res.fireLoadRangeLabel,
          res.fireResistance,
          res.potentialClassA,
          res.potentialClassB,
          `${res.minExtinguishersByArea}`,
        ],
      ],
    });

    y = getLastTableY(doc, y + 18) + 6;

    // B) Medios de Escape del Sector (Sección 3 — formato ficha por zona)
    if (y > pageHeight - 85) {
      doc.addPage();
      y = 18;
    }

    const escapeBarTitle = `B. MEDIOS DE ESCAPE — ZONA ${idx + 1}: ${res.sectorName.toUpperCase()} (${formatNumber(res.floorAreaM2, 0)} m²${res.escapeFloorsCount > 1 ? ` · ${res.escapeFloorsCount} pisos` : ""})`;
    y = drawSectionBar(doc, escapeBarTitle, margin, y, contentWidth);

    const escapeSurfaceText =
      res.escapeFloorsCount > 1
        ? `${formatNumber(res.escapeAnalyzedAreaM2, 0)} m² (${formatNumber(res.floorAreaM2, 0)} m² x ${res.escapeFloorsCount} pisos)`
        : `${formatNumber(res.escapeAnalyzedAreaM2, 0)} m²`;

    const occupantsText = res.occupantsAreDeclared
      ? `${res.occupantsCount} (declarados)`
      : res.occupantsDoubledByBasement
      ? `${res.occupantsCount} (duplicado en 2º subsuelo)`
      : `${res.occupantsCount}`;

    const escapeBodyRows: Array<
      | [string, string]
      | [{ content: string; colSpan: number; styles: Record<string, unknown> }]
    > = [
      ["Uso del local", res.occupancyUseLabel],
      [
        "Factor de ocupación",
        `${res.occupancyFactorX} m²/persona ${res.occupancyFactorIsManual ? "(manual)" : "(tabla Art. 3.1)"}`,
      ],
      ["Superficie analizada", escapeSurfaceText],
      ["Tipo de edificio", `${res.buildingStatusLabel} · ${res.floorLevelLabel}`],
      ["Ocupantes calculados (N)", occupantsText],
      ["Unidades de ancho de salida", `${res.exitWidthUnitsRequired}`],
      ["Ancho mínimo requerido", `${formatNumber(res.minExitWidthMeters, 2)} m`],
      ["Medios de escape requeridos", `${res.minExitCount}`],
      ...res.escapeNotes.map((note): [{ content: string; colSpan: number; styles: Record<string, unknown> }] => [
        {
          content: `ATENCIÓN: ${note}`,
          colSpan: 2,
          styles: {
            fillColor: [254, 252, 232],
            textColor: [146, 64, 14],
            fontStyle: "normal",
            fontSize: 7.4,
          },
        },
      ]),
    ];

    autoTable(doc, {
      startY: y - 2,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [248, 250, 252], textColor: [30, 41, 59], fontSize: 7.8, lineColor: [203, 213, 225] },
      bodyStyles: { fontSize: 7.9, textColor: [15, 23, 42], lineColor: [203, 213, 225] },
      columnStyles: {
        0: { cellWidth: 68 },
      },
      didParseCell: (hookData) => {
        if (hookData.section === "body" && hookData.row.index >= 4 && hookData.row.index <= 7) {
          hookData.cell.styles.fontStyle = "bold";
        }
      },
      head: [["Parámetro", "Valor"]],
      body: escapeBodyRows,
    });

    y = getLastTableY(doc, y + 50) + 6;

    // C) Condiciones Específicas S / C / E
    if (y > pageHeight - 65) {
      doc.addPage();
      y = 18;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("C. Condiciones de Situación (S), Construcción (C) y Extinción (E)", margin, y);
    y += 2.5;

    const allConditions = [
      ...res.specificConditions.situacion,
      ...res.specificConditions.construccion,
      ...res.specificConditions.extincion,
    ];

    const condRows = allConditions.map((c) => [
      c.code,
      c.type === "SITUACION"
        ? "Situación"
        : c.type === "CONSTRUCCION"
        ? "Construcción"
        : "Extinción",
      `${c.text}${c.contextualNote ? `\nObservación: ${c.contextualNote}` : ""}`,
      c.complianceStatus === "EXIGIBLE" ? "APLICA · EXIGIBLE" : "APLICA · CUMPLE",
    ]);

    if (res.flammableDepositRuleApplies) {
      condRows.push([
        "INFL.",
        "Extinción",
        "Cumplirá lo indicado en la reglamentación específica de Depósito de Inflamables (Riesgo 2).",
        "APLICA · EXIGIBLE",
      ]);
    }

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [30, 41, 59], fontSize: 7.5 },
      bodyStyles: { fontSize: 7.3 },
      columnStyles: {
        0: { cellWidth: 14, fontStyle: "bold", halign: "center" },
        1: { cellWidth: 23 },
        3: { cellWidth: 28, fontStyle: "bold", halign: "center" },
      },
      didParseCell: (hookData) => {
        if (hookData.section === "body" && hookData.column.index === 3) {
          const text = String(hookData.cell.raw ?? "");
          if (text.includes("CUMPLE")) {
            hookData.cell.styles.textColor = [5, 122, 85];
          } else if (text.includes("EXIGIBLE")) {
            hookData.cell.styles.textColor = [194, 65, 12];
          }
        }
      },
      head: [["Cód.", "Tipo", "Descripción normativa (Decreto 351/79)", "Estado"]],
      body:
        condRows.length > 0
          ? condRows
          : [["—", "—", "Sin condiciones específicas adicionales en el Cuadro de Protección.", "—"]],
    });

    y = getLastTableY(doc, y + 35) + 5;

    // Alertas reglamentarias del sector
    if (res.generalAlerts.length > 0) {
      if (y > pageHeight - 45) {
        doc.addPage();
        y = 18;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text("Observaciones y Verificaciones Generales del Sector", margin, y);
      y += 2.5;

      autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        theme: "striped",
        headStyles: { fillColor: [71, 85, 105], fontSize: 7.3 },
        bodyStyles: { fontSize: 7.3 },
        columnStyles: { 0: { cellWidth: 28, fontStyle: "bold" } },
        head: [["Referencia", "Observación / Requisito"]],
        body: res.generalAlerts.map((a) => [a.article, `${a.title}: ${a.description}`]),
      });
    }
  });

  // =========================================================================
  // PÁGINA FINAL: RESULTADOS CONSOLIDADOS Y CONCLUSIONES
  // =========================================================================
  doc.addPage();
  y = 18;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("RESULTADOS DEL ESTUDIO", margin, y);
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.line(margin, y + 1.5, pageWidth - margin, y + 1.5);
  y += 5;

  // Tabla consolidada Carga de Fuego y Extintores
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontSize: 7.8, halign: "center" },
    bodyStyles: { fontSize: 8, halign: "center" },
    footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold", fontSize: 8, halign: "center" },
    head: [["Sector", "m²", "Qf (kg/m²)", "Tramo", "F", "Pot. A", "Pot. B", "Mataf. req."]],
    body: results.map((r) => [
      r.sectorName,
      formatNumber(r.areaM2, 0),
      formatNumber(r.fireLoadKgM2, 2),
      r.fireLoadRangeLabel,
      r.fireResistance,
      r.potentialClassA,
      r.potentialClassB,
      `${r.minExtinguishersByArea}`,
    ]),
    foot: [
      [
        "TOTAL MATAFUEGOS REQUERIDOS SEGÚN CÁLCULO",
        `${formatNumber(totalAnalyzedArea, 0)}`,
        "—",
        "—",
        "—",
        "—",
        "—",
        `${totalExtinguishers}`,
      ],
    ],
  });

  y = getLastTableY(doc, y + 35) + 6;

  // Tabla consolidada Medios de Escape
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontSize: 7.8, halign: "center" },
    bodyStyles: { fontSize: 8, halign: "center" },
    footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold", fontSize: 8, halign: "center" },
    head: [["Sector / Zona", "Ocupantes (N)", "Unidades ancho (n)", "Ancho mínimo", "Medios de escape"]],
    body: results.map((r) => [
      r.sectorName,
      `${r.occupantsCount}`,
      `${r.exitWidthUnitsRequired}`,
      `${formatNumber(r.minExitWidthMeters, 2)} m`,
      `${r.minExitCount}`,
    ]),
    foot: [["TOTAL OCUPANTES", `${totalOccupants}`, "—", "—", "—"]],
  });

  y = getLastTableY(doc, y + 35) + 8;

  // CONCLUSIONES
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("CONCLUSIONES", margin, y);
  doc.line(margin, y + 1.5, pageWidth - margin, y + 1.5);
  y += 5;

  const conclusionRows: [string, string][] = [];
  results.forEach((r, idx) => {
    const rawSector = project.sectors[idx];
    const surveyed = rawSector?.surveyedExtinguishers;
    const extStatus =
      surveyed !== undefined
        ? surveyed >= r.minExtinguishersByArea
          ? `CUMPLE (${surveyed} relevados / req. ${r.minExtinguishersByArea})`
          : `NO CUMPLE (${surveyed} relevados / req. ${r.minExtinguishersByArea})`
        : `Requerido: ${r.minExtinguishersByArea} matafuego(s) (${r.potentialClassA} / ${r.potentialClassB})`;

    conclusionRows.push([
      `Cantidad de extintores — ${r.sectorName} (Art. 7.1.1)`,
      extStatus,
    ]);
    conclusionRows.push([
      `Medios de escape — ${r.sectorName} (Art. 3.1.3 / 3.2.1)`,
      `${r.minExitCount} medio(s) · Ancho mínimo: ${formatNumber(r.minExitWidthMeters, 2)} m`,
    ]);

    const formatCondSummary = (
      items: SectorCalculationResult["specificConditions"]["situacion"]
    ): string | null => {
      if (items.length === 0) return null;
      const exigibles = items.filter((c) => c.complianceStatus === "EXIGIBLE").map((c) => c.code);
      const cumplen = items.filter((c) => c.complianceStatus === "CUMPLE").map((c) => c.code);
      const parts: string[] = [];
      if (exigibles.length) parts.push(`${exigibles.join(", ")} (Exigible)`);
      if (cumplen.length) parts.push(`${cumplen.join(", ")} (Cumple)`);
      return parts.join(" · ");
    };

    const sSum = formatCondSummary(r.specificConditions.situacion);
    const cSum = formatCondSummary(r.specificConditions.construccion);
    const eSum = formatCondSummary(r.specificConditions.extincion);

    if (sSum) {
      conclusionRows.push([`Condiciones de Situación (S) — ${r.sectorName}`, sSum]);
    }
    if (cSum) {
      conclusionRows.push([`Condiciones de Construcción (C) — ${r.sectorName}`, cSum]);
    }
    if (eSum) {
      conclusionRows.push([`Condiciones de Extinción (E) — ${r.sectorName}`, eSum]);
    }
  });

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "grid",
    styles: { fontSize: 8, cellPadding: 2.3 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 92 },
      1: { halign: "center", fontStyle: "bold" },
    },
    body: conclusionRows,
  });

  y = getLastTableY(doc, y + 40) + 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  const escapePerSectorNarrative = results
    .map(
      (r) =>
        `El sector ${r.sectorName} requiere ${r.minExitCount} medio(s) de escape con un ancho mínimo de ${formatNumber(r.minExitWidthMeters, 2)} m (${r.occupantsCount} ocupantes, ${r.exitWidthUnitsRequired} unidades de ancho).`
    )
    .join(" ");

  const summaryNarrative = `El estudio comprende ${results.length} zona(s)/sector(es) con una superficie analizada de ${formatNumber(totalAnalyzedArea, 1)} m², un total de ${totalOccupants} ocupante(s) y una dotación mínima de ${totalExtinguishers} matafuego(s). ${escapePerSectorNarrative}`;
  const sumLines = doc.splitTextToSize(summaryNarrative, contentWidth);
  doc.text(sumLines, margin, y);
  y += sumLines.length * 4.2 + 4;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.8);
  doc.setTextColor(100, 116, 139);
  const legalClosing =
    "El presente informe determina los requerimientos mínimos según Decreto Nº 351/79. La verificación final in situ y la firma del profesional matriculado certifican la adecuación del establecimiento a la normativa vigente.";
  const closingLines = doc.splitTextToSize(legalClosing, contentWidth);
  doc.text(closingLines, margin, y);

  let sigY = y + closingLines.length * 4 + 22;
  if (sigY > pageHeight - 30) {
    doc.addPage();
    sigY = 40;
  }

  // Doble firma: Profesional + Responsable del Establecimiento
  drawSignatureBlock(doc, project, margin + 40, sigY);
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.4);
  doc.line(pageWidth - margin - 72, sigY, pageWidth - margin - 8, sigY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Responsable del Establecimiento", pageWidth - margin - 40, sigY + 4.5, {
    align: "center",
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text(est.businessName || "Firma y aclaración", pageWidth - margin - 40, sigY + 8.5, {
    align: "center",
  });

  // Aplicar marca de agua y paginación en todas las páginas
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    drawWatermarkAndFooter(i, totalPages);
  }

  const safeFileName = (est.businessName || project.name || "estudio-carga-fuego")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "");

  doc.save(`estudio-carga-de-fuego-${safeFileName}.pdf`);
}
