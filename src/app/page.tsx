import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Crown,
  DoorOpen,
  FileDown,
  FileText,
  Flame,
  ShieldCheck,
} from "lucide-react";

const MODULES = [
  {
    icon: Flame,
    title: "Carga de Fuego (Punto 1.2)",
    desc: "Catálogo de +50 materiales combustibles con poder calorífico en MJ/kg y kcal/kg referenciado a madera patrón (18,41 MJ/kg).",
  },
  {
    icon: ShieldCheck,
    title: "Riesgo y Resistencia al Fuego (F)",
    desc: "Validación automática de Tabla 2.1 y cálculo de F30 a F180 o NP según Cuadro 2.2.1 (ventilación natural) y Cuadro 2.2.2 (mecánica).",
  },
  {
    icon: DoorOpen,
    title: "Factor de Ocupación y Medios de Escape",
    desc: "Cálculo de ocupantes N (ítems a–m, duplicación en 2º subsuelo), unidades de ancho de salida (u.a.s.), ancho mínimo nuevo/existente y cantidad de salidas.",
  },
  {
    icon: Calculator,
    title: "Potencial Extintor y Dotación",
    desc: "Tablas 1 y 2 para fuegos Clase A y Clase B, alertas por Qf > 100 kg/m² y dotación mínima reglamentaria (1 cada 200 m² o fracción).",
  },
  {
    icon: BookOpen,
    title: "Cuadro de Protección S / C / E",
    desc: "Todas las condiciones específicas de Situación (S1–S2), Construcción (C1–C11) y Extinción (E1–E13), con evaluación automática por superficie y altura.",
  },
  {
    icon: FileText,
    title: "Estudio Completo en PDF y Word (.docx)",
    desc: "Generá la memoria de cálculo lista para presentar ante ART, Municipios o Bomberos con carátula, fórmulas, tablas y espacio de firma.",
  },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "FuegoCalc",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "es-AR",
    url: "https://fuegocalc.com.ar",
    description:
      "Calculadora gratuita de Carga de Fuego, Resistencia al Fuego (F), Medios de Escape, Potencial Extintor y Condiciones S/C/E según Decreto Nº 351/79 Anexo VII Capítulo 18 (Argentina).",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "ARS",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(234,88,12,0.22),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/15 px-3.5 py-1 text-xs font-semibold text-orange-300 mb-6">
              <Flame className="h-3.5 w-3.5" />
              Ley Nº 19.587 · Decreto Reglamentario Nº 351/79 · Anexo VII Cap. 18
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
              Calculá la <span className="text-orange-400">Carga de Fuego</span> y todas las exigencias del Cap. 18 en minutos.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed">
              Herramienta web <strong>gratuita</strong> para profesionales de Higiene y Seguridad,
              arquitectos e ingenieros en Argentina. Obtené Carga de Fuego (Qf), Resistencia al
              Fuego (F), Medios de Escape, Potencial Extintor y Condiciones S/C/E al instante, y
              exportá el Estudio Técnico listo para presentar.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/calculadora"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-600/25 hover:bg-orange-500 transition-colors"
              >
                Abrir Calculadora Gratuita
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tablas"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <BookOpen className="h-4 w-4 text-orange-400" />
                Consultar Tablas 351/79
              </Link>
              <Link
                href="/planes"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-3.5 text-sm font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors"
              >
                <Crown className="h-4 w-4 text-amber-400" />
                Ver Planes
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Sin registro obligatorio
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 27 combinaciones Uso × Riesgo
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Exportación PDF y Word (.docx)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Módulos Normativos */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Todo el Capítulo 18 del Decreto 351/79 automatizado
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Sin planillas de Excel rotas ni errores de redondeo. Cada fórmula y tabla normativa está
            verificada con tests automatizados.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{mod.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{mod.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Banner Freemium */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-xs flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 mb-3">
              <FileDown className="h-3.5 w-3.5" />
              Planes claros y transparentes
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Gratis para calcular. Pro para ahorrar horas entregando informes impecables.
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Usá la calculadora sin costo todo el tiempo que quieras. Cuando necesites presentar un
              Estudio de Carga de Fuego profesional multi-sector, desbloqueá el{" "}
              <strong>PDF Marca Blanca (sin marca de agua)</strong> y el{" "}
              <strong>archivo Word editable (.docx)</strong> por informe único o suscripción con{" "}
              <strong>Mercado Pago</strong>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/calculadora"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
            >
              Probar Gratis Ahora
            </Link>
            <Link
              href="/planes"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-500 transition-colors"
            >
              Ver Planes y Precios
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
