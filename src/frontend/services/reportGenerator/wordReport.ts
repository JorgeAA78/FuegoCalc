import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { ProjectData, SectorCalculationResult } from "@/shared/types/normativa";
import { formatInteger, formatNumber } from "@/shared/utils/formatters";
import { WOOD_CALORIFIC_VALUE_MJ_KG } from "@/shared/data/normativeTables";

function makeCell(text: string, options?: { bold?: boolean; header?: boolean; widthPct?: number }) {
  return new TableCell({
    width: options?.widthPct
      ? { size: options.widthPct, type: WidthType.PERCENTAGE }
      : undefined,
    shading: options?.header
      ? { type: ShadingType.SOLID, color: "1E293B", fill: "1E293B" }
      : undefined,
    margins: { top: 80, bottom: 80, left: 110, right: 110 },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold: options?.bold || options?.header,
            color: options?.header ? "FFFFFF" : "1E293B",
            size: options?.header ? 18 : 18,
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

async function buildLogoParagraph(logoDataUrl?: string): Promise<Paragraph | null> {
  if (!logoDataUrl || !logoDataUrl.startsWith("data:image/")) return null;
  try {
    const res = await fetch(logoDataUrl);
    const buffer = await res.arrayBuffer();
    const dims = await new Promise<{ w: number; h: number }>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 160;
        const maxH = 60;
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        resolve({
          w: Math.max(20, Math.round(img.width * scale)),
          h: Math.max(20, Math.round(img.height * scale)),
        });
      };
      img.onerror = () => resolve({ w: 120, h: 48 });
      img.src = logoDataUrl;
    });

    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
      children: [
        new ImageRun({
          type: "png",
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
  const logoParagraph = await buildLogoParagraph(project.professional.logoDataUrl);

  const children: (Paragraph | Table)[] = [
    ...(logoParagraph ? [logoParagraph] : []),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: "ESTUDIO TÉCNICO DE CARGA DE FUEGO",
          bold: true,
          size: 32,
          color: "0F172A",
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
      children: [
        new TextRun({
          text: "Ley Nº 19.587 — Decreto Reglamentario Nº 351/79 — Anexo VII — Capítulo 18 (Protección contra Incendios)",
          size: 20,
          color: "EA580C",
          bold: true,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 120, after: 120 },
      children: [new TextRun({ text: "1. Datos del Establecimiento y Profesional Actuante", font: "Calibri" })],
    }),
    makeSimpleTable(
      ["Datos del Establecimiento", "Profesional Actuante"],
      [
        [
          `Razón Social: ${project.establishment.businessName || "No especificado"} | CUIT: ${project.establishment.cuit || "S/D"} | Domicilio: ${project.establishment.address || "S/D"} (${project.establishment.city || "S/D"}, ${project.establishment.province || "S/D"}) | Actividad: ${project.establishment.activityDescription || "No especificada"} | ART: ${project.establishment.artName || "S/D"} | Fecha: ${project.establishment.studyDate || new Date().toISOString().slice(0, 10)}`,
          `Profesional: ${project.professional.fullName || "No especificado"} | Título: ${project.professional.title || "Lic. en HyS"} | Matrícula: ${project.professional.registrationNumber || "S/D"} | Estudio: ${project.professional.companyName || "Independiente"} | Email: ${project.professional.email || "S/D"} | Tel.: ${project.professional.phone || "S/D"}`,
        ],
      ]
    ),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 260, after: 120 },
      children: [new TextRun({ text: "2. Resumen General de Sectores de Incendio", font: "Calibri" })],
    }),
    makeSimpleTable(
      ["Sector", "Sup. (m²)", "Qf (kg/m²)", "Riesgo", "F", "Ocupantes", "Ancho Salida", "Potencial A / B", "Matafuegos"],
      results.map((r) => [
        r.sectorName,
        formatNumber(r.areaM2, 1),
        formatNumber(r.fireLoadKgM2, 2),
        `R${r.dominantRisk}`,
        r.fireResistance,
        `${r.occupantsCount}`,
        `${r.exitWidthUnitsRequired} u (${formatNumber(r.minExitWidthMeters, 2)} m)`,
        `${r.potentialClassA} / ${r.potentialClassB}`,
        `${r.minExtinguishersByArea} u.`,
      ])
    ),
  ];

  results.forEach((res, index) => {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 320, after: 100 },
        children: [
          new TextRun({
            text: `3.${index + 1}. Desarrollo del Sector: ${res.sectorName}`,
            font: "Calibri",
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: `Superficie de cálculo: ${formatNumber(res.areaM2, 2)} m² | Uso según Cuadro de Protección: ${res.protectionUseLabel} | Ventilación: ${res.fireResistanceTableUsed}.`,
            font: "Calibri",
            size: 20,
          }),
        ],
      }),
      makeSimpleTable(
        ["Material Combustible", "Peso (kg)", "PC (MJ/kg)", "Calor Total (MJ)", "Madera Eq. (kg)", "Riesgo", "Clase"],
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
          : [["Sin materiales combustibles cargados", "0", "—", "0", "0", `R${res.dominantRisk}`, "—"]]
      ),
      new Paragraph({
        spacing: { before: 120, after: 140 },
        children: [
          new TextRun({
            text: `Cálculo de Carga de Fuego (Punto 1.2): Qf = ${formatNumber(res.totalHeatMJ, 2)} MJ / (${WOOD_CALORIFIC_VALUE_MJ_KG} MJ/kg × ${formatNumber(res.areaM2, 2)} m²) = ${formatNumber(res.fireLoadKgM2, 2)} kg/m² (${res.fireLoadRangeLabel}). Calor total equivalente: ${formatInteger(res.totalHeatKcal)} kcal.`,
            bold: true,
            font: "Calibri",
            size: 19,
          }),
        ],
      }),
      makeSimpleTable(
        ["Parámetro Normativo", "Resultado Determinado", "Referencia"],
        [
          ["Riesgo Dominante", res.dominantRiskLabel, "Punto 1.5 / Tabla 2.1"],
          ["Resistencia al Fuego (F)", res.fireResistance, res.fireResistanceTableUsed],
          ["Factor de Ocupación y Ocupantes", `X = ${res.occupancyFactorX} m²/pers. → N = ${res.occupantsCount} pers.`, "Punto 3.1.2"],
          ["Unidades de Ancho de Salida", `n = ${res.exitWidthUnitsRequired} u.a.s. → ${formatNumber(res.minExitWidthMeters, 2)} m`, "Punto 3.1.1"],
          ["Cantidad de Salidas y Recorrido Máx.", `${res.minExitCount} salida(s) | Máx. ${res.maxAllowedTravelDistanceM} m`, "Puntos 3.1.3 y 3.2"],
          ["Potencial Extintor Mínimo", `Clase A: ${res.potentialClassA} | Clase B: ${res.potentialClassB}`, "Tablas 1 y 2"],
          ["Dotación Mínima de Matafuegos", `${res.minExtinguishersByArea} unidad(es) (1 c/200 m² o fracción)`, "Punto 7.1.1"],
        ]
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
        spacing: { before: 200, after: 100 },
        children: [
          new TextRun({
            text: `Condiciones Específicas S / C / E — ${res.sectorName}`,
            font: "Calibri",
          }),
        ],
      }),
      makeSimpleTable(
        ["Código", "Categoría", "Estado", "Detalle Reglamentario"],
        allConds.length > 0
          ? allConds.map((c) => [
              c.code,
              c.type,
              c.appliesContextually ? "Aplica" : "No Aplica",
              `${c.text}${c.contextualNote ? ` — Nota: ${c.contextualNote}` : ""}`,
            ])
          : [["—", "—", "—", "Sin condiciones específicas adicionales."]]
      )
    );
  });

  children.push(
    new Paragraph({
      spacing: { before: 480, after: 80 },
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
          text: `${project.professional.fullName || "Profesional de Higiene y Seguridad"} (Mat. ${project.professional.registrationNumber || "S/D"})          Responsable del Establecimiento`,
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
  const safeFileName = (project.establishment.businessName || project.name || "estudio-carga-fuego")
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
