export type PlanId = "FREE" | "SINGLE_REPORT" | "PRO_MONTHLY" | "PRO_ANNUAL";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  priceARS: number;
  billingCycle: "Gratis" | "Pago único" | "Por mes" | "Por año";
  badge?: string;
  highlighted?: boolean;
  features: string[];
  limits: {
    maxSectorsPerProject: number;
    allowWordExport: boolean;
    allowWhiteLabelPdf: boolean;
    allowCloudSave: boolean;
    removeWatermark: boolean;
  };
}

export const PLANS: PlanDefinition[] = [
  {
    id: "FREE",
    name: "Gratuito",
    tagline: "Ideal para cálculos rápidos, consultas normativas y estudiantes.",
    priceARS: 0,
    billingCycle: "Gratis",
    features: [
      "Calculadora completa Dec. 351/79 (Anexo VII Cap. 18)",
      "1 sector de incendio por proyecto",
      "Catálogo completo de poderes caloríficos (50+ materiales)",
      "Resultados en vivo: Qf, F, Medios de Escape, Potencial y S/C/E",
      "Resumen PDF descargable con marca de agua",
      "Guardado local en tu navegador",
    ],
    limits: {
      maxSectorsPerProject: 1,
      allowWordExport: false,
      allowWhiteLabelPdf: false,
      allowCloudSave: false,
      removeWatermark: false,
    },
  },
  {
    id: "SINGLE_REPORT",
    name: "Pack 1 Informe Pro",
    tagline: "Sin suscripción. Pagás solo cuando necesitás presentar un estudio.",
    priceARS: 9500,
    billingCycle: "Pago único",
    badge: "Sin abono",
    features: [
      "Desbloqueo de 1 Estudio de Carga de Fuego completo",
      "Sectores de incendio ilimitados en ese establecimiento",
      "Exportación PDF profesional SIN marca de agua",
      "Exportación Word editable (.docx) lista para ART / Municipio",
      "Marca blanca: tu logo, matrícula profesional y firma",
      "Pago seguro con Mercado Pago (tarjetas / dinero en cuenta)",
    ],
    limits: {
      maxSectorsPerProject: 50,
      allowWordExport: true,
      allowWhiteLabelPdf: true,
      allowCloudSave: true,
      removeWatermark: true,
    },
  },
  {
    id: "PRO_MONTHLY",
    name: "Profesional Pro",
    tagline: "Para Licenciados, Técnicos e Ingenieros en Higiene y Seguridad.",
    priceARS: 24900,
    billingCycle: "Por mes",
    badge: "Más elegido",
    highlighted: true,
    features: [
      "Estudios y sectores de incendio ilimitados",
      "PDF sin marca de agua + Word editable (.docx) ilimitados",
      "Marca blanca completa (logo de estudio + matrícula + carátula)",
      "Historial de clientes en la nube y duplicación anual",
      "Materiales personalizados reutilizables",
      "Sin publicidad + soporte prioritario por WhatsApp/Email",
    ],
    limits: {
      maxSectorsPerProject: 999,
      allowWordExport: true,
      allowWhiteLabelPdf: true,
      allowCloudSave: true,
      removeWatermark: true,
    },
  },
  {
    id: "PRO_ANNUAL",
    name: "Estudio Anual",
    tagline: "Ahorrá 2 meses completos para consultoras y equipos HyS.",
    priceARS: 249000,
    billingCycle: "Por año",
    badge: "2 meses gratis",
    features: [
      "Todo lo incluido en Profesional Pro",
      "2 meses bonificados frente al plan mensual",
      "Hasta 3 matrículas profesionales en el mismo estudio",
      "Respaldo automático de proyectos y plantillas",
      "Acceso anticipado a futuros módulos (Iluminación, Ruido, Ergonomía)",
    ],
    limits: {
      maxSectorsPerProject: 999,
      allowWordExport: true,
      allowWhiteLabelPdf: true,
      allowCloudSave: true,
      removeWatermark: true,
    },
  },
];

export function getPlanById(id: PlanId): PlanDefinition {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}
