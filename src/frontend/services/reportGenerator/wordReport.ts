import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { ProjectData, SectorCalculationResult } from "@/shared/types/normativa";
import { formatInteger, formatNumber, mjToKcal } from "@/shared/utils/formatters";
import { WOOD_CALORIFIC_VALUE_MJ_KG } from "@/shared/data/normativeTables";

const IRAM_AND_LEGAL_NORMS = [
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

function makeCell(
  text: string,
  options?: { bold?: boolean; header?: boolean; shade?: string; widthPct?: number }
) {
  return new TableCell({
    width: options?.widthPct
      ? { size: options.widthPct, type: WidthType.PERCENTAGE }
      : undefined,
    shading: options?.header
      ? { type: ShadingType.SOLID, color: "1E293B", fill: "1E293B" }
      : options?.shade
      ? { type: ShadingType.SOLID, color: options.shade, fill: options.shade }
      : undefined,
    margins: { top: 80, bottom: 80, left: 110, right: 110 },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold: options?.bold || options?.header,
            color: options?.header ? "FFFFFF" : "1E293B",
            size: 18,
            font: "Calibri",
          }),
        ],
      }),
    ],
  });
}

function makeSimpleTable(headers: string[], rows: string[][]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
      left: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" },
    },
    rows: [
      new TableRow({
        tableHeader: true,
        children: headers.map((h) => makeCell(h, { header: true })),
      }),
      ...rows.map(
        (row) =>
          new TableRow({
            children: row.map((cell, idx) => makeCell(cell, { bold: idx === 0 })),
          })
      ),
    ],
  });
}

async function buildImageParagraph(
  dataUrl: string | undefined,
  maxW: number,
  maxH: number
): Promise<Paragraph | null> {
  if (!dataUrl || !dataUrl.startsWith("data:image/")) return null;
  try {
    const res = await fetch(dataUrl);
    const buffer = await res.arrayBuffer();
    const isJpeg = dataUrl.includes("image/jpeg") || dataUrl.includes("image/jpg");
    const dims = await new Promise<{ w: number; h: number }>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        resolve({
          w: Math.max(20, Math.round(img.width * scale)),
          h: Math.max(20, Math.round(img.height * scale)),
        });
      };
      img.onerror = () => resolve({ w: Math.min(maxW, 200), h: Math.min(maxH, 100) });
      img.src = dataUrl;
    });

    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 160 },
      children: [
        new ImageRun({
          type: isJpeg ? "jpg" : "png",
          data: new Uint8Array(buffer),
          transformation: { width: dims.w, height: dims.h },
        }),
      ],
    });
  } catch {
    return null;
  }
}

export async function generateWordReport(
  project: ProjectData,
  results: SectorCalculationResult[]
): Promise<void> {
  const est = project.establishment;
  const prof = project.professional;
  const reportNumber =
    est.reportNumber?.trim() || `IF-FC-${new Date().getFullYear()}-001`;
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

  const logoParagraph = await buildImageParagraph(prof.logoDataUrl, 160, 60);
  const sketchParagraph = await buildImageParagraph(est.sketchDataUrl, 520, 260);

  const children: (Paragraph | Table)[] = [
    ...(logoParagraph ? [logoParagraph] : []),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: "CÁLCULO DE CARGA DE FUEGO Y MEDIOS DE ESCAPE",
          bold: true,
          size: 32,
          color: "0F172A",
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: "Decreto Nº 351/79 – Anexo VII, Capítulo 18 (Secciones 1 a 7) · Ley Nacional Nº 19.587",
          size: 20,
          color: "475569",
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 280 },
      children: [
        new TextRun({
          text: reportNumber,
          size: 20,
          color: "EA580C",
          bold: true,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 120, after: 100 },
      children: [new TextRun({ text: "DATOS DEL ESTABLECIMIENTO", font: "Calibri" })],
    }),
    makeSimpleTable(
      ["Campo", "Detalle", "Campo", "Detalle"],
      [
        ["Razón social", est.businessName || "No especificada", "CUIT", est.cuit || "S/D"],
        ["Dirección", est.address || "S/D", "Localidad", est.city || "S/D"],
        ["Provincia", est.province || "S/D", "CP", est.postalCode || "S/D"],
        [
          "Establecimiento",
          est.siteName || "Sede Única",
          "Sup. total cubierta",
          est.totalCoveredAreaM2
            ? `${formatNumber(est.totalCoveredAreaM2, 0)} m²`
            : `${formatNumber(totalArea, 0)} m²`,
        ],
        ["Actividad", est.activityDescription || "No especificada", "Fecha", est.studyDate || ""],
        ["ART", est.artName || "S/D", "Profesional", `${prof.fullName || prof.title} (Mat. ${prof.registrationNumber || "S/D"})`],
      ]
    ),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 80 },
      children: [new TextRun({ text: "OBJETIVO", font: "Calibri" })],
    }),
    new Paragraph({
      spacing: { after: 140 },
      children: [
        new TextRun({
          text: "El presente informe técnico tiene como objetivo determinar la carga de fuego, resistencia al fuego (F), potencial extintor, cantidad de matafuegos, unidades de ancho de salida, medios de escape y condiciones específicas de situación (S), construcción (C) y extinción (E), conforme al Decreto Nº 351/79, reglamentario de la Ley Nacional Nº 19.587 (Anexo VII, Capítulo 18).",
          font: "Calibri",
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 180, after: 80 },
      children: [new TextRun({ text: "ALCANCE", font: "Calibri" })],
    }),
    new Paragraph({
      spacing: { after: 160 },
      children: [
        new TextRun({
          text: `El análisis abarca ${results.length} sector(es) de incendio (${sectorNames}) con una superficie total analizada de ${formatNumber(totalArea, 2)} m² y ${totalOccupants} ocupante(s). Se aplica la metodología del Art. 1.2 con madera patrón de ${WOOD_CALORIFIC_VALUE_MJ_KG} MJ/kg (4.400 kcal/kg) y la Sección 3 (Arts. 3.1 y 3.2) para medios de escape.`,
          font: "Calibri",
          size: 20,
        }),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 80, after: 80 },
      children: [new TextRun({ text: "INTRODUCCIÓN", font: "Calibri" })],
    }),
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: "La carga de fuego se define como el peso en madera por unidad de superficie (kg/m²) capaz de desarrollar una cantidad de calor equivalente a la de los materiales contenidos en el sector de incendio (patrón madera: 18,41 MJ/kg = 4.400 kcal/kg).",
          font: "Calibri",
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 140 },
      children: [
        new TextRun({
          text: "Los medios de escape son todas aquellas vías de circulación que permiten a los ocupantes evacuar en forma segura hacia la vía pública o a un lugar seguro en caso de siniestro (Decreto Nº 351/79, Anexo VII, Capítulo 18, Sección 3). El número de ocupantes (N) se determina dividiendo la superficie del local por el factor de ocupación (Art. 3.1.2). A partir de N se calculan las unidades de ancho de salida (n = N/100, redondeando al entero superior cuando la fracción ≥ 0,5; mínimo 2 u.a.s.) y el ancho mínimo de cada salida (criterio general 1,10 m para 2 u.a.s.; admitiéndose 0,96 m únicamente como excepción reglamentaria del Art. 3.1.1 en edificios existentes con imposibilidad técnica justificada de ampliación). La cantidad de medios de escape responde al Art. 3.1.3.1 (1 salida hasta 3 u.a.s., salvo exigencia de situación del Art. 3.2) y al Art. 3.1.3.2 (expresión n/4 + 1 con redondeo para 4 o más u.a.s.).",
          font: "Calibri",
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 160, after: 80 },
      children: [new TextRun({ text: "LEGISLACIÓN Y NORMATIVAS", font: "Calibri" })],
    }),
    ...IRAM_AND_LEGAL_NORMS.map(
      (norm) =>
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: norm, font: "Calibri", size: 19 })],
        })
    ),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 100 },
      children: [new TextRun({ text: "UBICACIÓN DEL PREDIO, DESCRIPCIÓN Y CROQUIS", font: "Calibri" })],
    }),
    makeSimpleTable(
      ["Dato del Predio", "Descripción"],
      [
        ["Razón social", est.businessName || "No especificada"],
        ["Establecimiento / Planta", est.siteName || "Sede Única"],
        ["Dirección completa", fullAddress || "S/D"],
        ["Superficie total cubierta", est.totalCoveredAreaM2 ? `${formatNumber(est.totalCoveredAreaM2, 0)} m²` : `${formatNumber(totalArea, 1)} m²`],
        ["Sectores analizados", `${results.length} sector(es): ${sectorNames}`],
        ["Total de ocupantes (N)", `${totalOccupants} persona(s)`],
      ]
    ),
    ...(sketchParagraph
      ? [sketchParagraph]
      : [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 180, after: 180 },
            children: [
              new TextRun({
                text: "[ Espacio reservado para insertar croquis / plano de ubicación, matafuegos y vías de evacuación ]",
                italics: true,
                color: "64748B",
                font: "Calibri",
                size: 19,
              }),
            ],
          }),
        ]),
  ];

  // Desarrollo por sector
  results.forEach((res, index) => {
    children.push(
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 80, after: 100 },
        children: [
          new TextRun({
            text: `SECTOR ${index + 1}: ${res.sectorName} — Superficie: ${formatNumber(res.areaM2, 1)} m²`,
            font: "Calibri",
          }),
        ],
      }),
      makeSimpleTable(
        ["Elemento combustible", "Peso (kg)", "Kcal/kg", "Kcal total", "MJ total", "Madera eq. (kg)", "Riesgo"],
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
          : [["Sin materiales combustibles cargados", "0", "—", "0", "0", "0", `R${res.dominantRisk}`]]
      ),
      new Paragraph({
        spacing: { before: 120, after: 120 },
        children: [
          new TextRun({
            text: `Carga de Fuego: Qf = ${formatNumber(res.fireLoadKgM2, 2)} kg/m² (${res.fireLoadRangeLabel}) | Resistencia: ${res.fireResistance} | Potencial: ${res.potentialClassA} / ${res.potentialClassB} | Matafuegos mín.: ${res.minExtinguishersByArea}.`,
            bold: true,
            font: "Calibri",
            size: 19,
          }),
        ],
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 140, after: 80 },
        children: [
          new TextRun({
            text: `Medios de Escape — Zona ${index + 1}: ${res.sectorName} (${formatNumber(res.floorAreaM2, 0)} m²${res.escapeFloorsCount > 1 ? ` · ${res.escapeFloorsCount} pisos` : ""})`,
            font: "Calibri",
          }),
        ],
      }),
      makeSimpleTable(
        ["Parámetro", "Valor"],
        [
          ["Uso del local", res.occupancyUseLabel],
          [
            "Factor de ocupación",
            `${res.occupancyFactorX} m²/persona ${res.occupancyFactorIsManual ? "(manual)" : "(tabla Art. 3.1)"}`,
          ],
          [
            "Superficie analizada",
            res.escapeFloorsCount > 1
              ? `${formatNumber(res.escapeAnalyzedAreaM2, 0)} m² (${formatNumber(res.floorAreaM2, 0)} m² × ${res.escapeFloorsCount} pisos)`
              : `${formatNumber(res.escapeAnalyzedAreaM2, 0)} m²`,
          ],
          ["Tipo de edificio", `${res.buildingStatusLabel} · ${res.floorLevelLabel}`],
          [
            "Ocupantes calculados (N)",
            res.occupantsAreDeclared
              ? `${res.occupantsCount} (declarados)`
              : res.occupantsDoubledByBasement
              ? `${res.occupantsCount} (duplicado en 2º subsuelo)`
              : `${res.occupantsCount}`,
          ],
          ["Unidades de ancho de salida", `${res.exitWidthUnitsRequired}`],
          ["Ancho mínimo requerido", `${formatNumber(res.minExitWidthMeters, 2)} m`],
          ["Medios de escape requeridos", `${res.minExitCount}`],
        ]
      ),
      ...res.escapeNotes.map(
        (note) =>
          new Paragraph({
            spacing: { before: 40, after: 40 },
            shading: { type: ShadingType.SOLID, color: "FEFCE8", fill: "FEFCE8" },
            children: [
              new TextRun({
                text: `⚠ ${note}`,
                color: "92400E",
                font: "Calibri",
                size: 18,
              }),
            ],
          })
      )
    );

    const allConds = [
      ...res.specificConditions.situacion,
      ...res.specificConditions.construccion,
      ...res.specificConditions.extincion,
    ];

    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 180, after: 80 },
        children: [new TextRun({ text: `Condiciones Específicas S / C / E — ${res.sectorName}`, font: "Calibri" })],
      }),
      makeSimpleTable(
        ["Cód.", "Tipo", "Descripción normativa (Decreto 351/79)", "Estado"],
        allConds.length > 0
          ? allConds.map((c) => [
              c.code,
              c.type === "SITUACION"
                ? "Situación"
                : c.type === "CONSTRUCCION"
                ? "Construcción"
                : "Extinción",
              `${c.text}${c.contextualNote ? ` — Nota: ${c.contextualNote}` : ""}`,
              c.complianceStatus === "EXIGIBLE" ? "APLICA · EXIGIBLE" : "APLICA · CUMPLE",
            ])
          : [["—", "—", "Sin condiciones específicas adicionales.", "—"]]
      )
    );
  });

  // Resultados consolidados y Conclusiones
  const conclusionRows: string[][] = [];
  results.forEach((r, idx) => {
    const surveyed = project.sectors[idx]?.surveyedExtinguishers;
    const extLabel =
      surveyed !== undefined
        ? surveyed >= r.minExtinguishersByArea
          ? `CUMPLE (${surveyed} relevados / req. ${r.minExtinguishersByArea})`
          : `NO CUMPLE (${surveyed} relevados / req. ${r.minExtinguishersByArea})`
        : `Requerido: ${r.minExtinguishersByArea} matafuego(s)`;

    conclusionRows.push([`Cantidad de extintores — ${r.sectorName} (Art. 7.1.1)`, extLabel]);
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
    if (sSum) conclusionRows.push([`Condiciones de Situación (S) — ${r.sectorName}`, sSum]);
    if (cSum) conclusionRows.push([`Condiciones de Construcción (C) — ${r.sectorName}`, cSum]);
    if (eSum) conclusionRows.push([`Condiciones de Extinción (E) — ${r.sectorName}`, eSum]);
  });

  const escapeSummaryNarrative = results
    .map(
      (r) =>
        `El sector ${r.sectorName} requiere ${r.minExitCount} medio(s) de escape con un ancho mínimo de ${formatNumber(r.minExitWidthMeters, 2)} m (${r.occupantsCount} ocupantes, ${r.exitWidthUnitsRequired} unidades de ancho).`
    )
    .join(" ");

  children.push(
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 80, after: 100 },
      children: [new TextRun({ text: "RESULTADOS DEL ESTUDIO", font: "Calibri" })],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_3,
      spacing: { before: 60, after: 60 },
      children: [new TextRun({ text: "Carga de Fuego y Extintores", font: "Calibri" })],
    }),
    makeSimpleTable(
      ["Sector", "m²", "Qf (kg/m²)", "Tramo", "F", "Potencial A / B", "Mataf. req."],
      [
        ...results.map((r) => [
          r.sectorName,
          formatNumber(r.areaM2, 0),
          formatNumber(r.fireLoadKgM2, 2),
          r.fireLoadRangeLabel,
          r.fireResistance,
          `${r.potentialClassA} / ${r.potentialClassB}`,
          `${r.minExtinguishersByArea}`,
        ]),
        [
          "TOTAL MATAFUEGOS REQUERIDOS",
          formatNumber(totalArea, 0),
          "—",
          "—",
          "—",
          "—",
          `${totalExtinguishers}`,
        ],
      ]
    ),
    new Paragraph({
      heading: HeadingLevel.HEADING_3,
      spacing: { before: 160, after: 60 },
      children: [new TextRun({ text: "Medios de Escape (Sección 3)", font: "Calibri" })],
    }),
    makeSimpleTable(
      ["Zona / Sector", "Ocupantes (N)", "Unidades ancho", "Ancho mínimo", "Medios de escape"],
      [
        ...results.map((r) => [
          r.sectorName,
          `${r.occupantsCount}`,
          `${r.exitWidthUnitsRequired}`,
          `${formatNumber(r.minExitWidthMeters, 2)} m`,
          `${r.minExitCount}`,
        ]),
        ["TOTAL OCUPANTES", `${totalOccupants}`, "—", "—", "—"],
      ]
    ),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 80 },
      children: [new TextRun({ text: "CONCLUSIONES", font: "Calibri" })],
    }),
    makeSimpleTable(["Ítem verificado", "Resultado / Cumplimiento"], conclusionRows),
    new Paragraph({
      spacing: { before: 140, after: 80 },
      children: [
        new TextRun({
          text: `El estudio comprende ${results.length} zona(s)/sector(es) con un total de ${totalOccupants} ocupante(s) y ${totalExtinguishers} matafuego(s) requeridos. ${escapeSummaryNarrative}`,
          font: "Calibri",
          size: 19,
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 160, after: 120 },
      children: [
        new TextRun({
          text: "El presente informe determina los requerimientos mínimos según Decreto Nº 351/79. La verificación final in situ y la firma del profesional matriculado certifican la adecuación del establecimiento a la normativa vigente.",
          italics: true,
          color: "64748B",
          font: "Calibri",
          size: 18,
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 420, after: 80 },
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "________________________________________          ________________________________________",
          font: "Calibri",
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `${prof.fullName || prof.title || "Profesional de Higiene y Seguridad"} (Mat. ${prof.registrationNumber || "S/D"})          Responsable del Establecimiento`,
          font: "Calibri",
          size: 18,
          bold: true,
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const safeFileName = (est.businessName || project.name || "estudio-carga-fuego")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "");

  anchor.href = url;
  anchor.download = `estudio-carga-de-fuego-${safeFileName}.docx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
