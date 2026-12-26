import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Términos y Condiciones | FuegoCalc",
  description: "Términos y condiciones de uso de la plataforma FuegoCalc.",
};

export default function TerminosPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Términos y Condiciones de Uso
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Última actualización: {new Date().getFullYear()} · FuegoCalc
          </p>
        </div>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. Naturaleza del servicio</h2>
          <p>
            <strong>FuegoCalc</strong> es una herramienta digital de asistencia técnica para el
            cálculo de Carga de Fuego, Resistencia al Fuego, Medios de Escape, Potencial Extintor y
            Condiciones de Protección contra Incendios conforme al Anexo VII, Capítulo 18 del
            Decreto Nº 351/79 reglamentario de la Ley Nº 19.587 de la República Argentina.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">
            2. Responsabilidad profesional
          </h2>
          <p>
            Los cálculos, tablas e informes generados por la plataforma tienen carácter orientativo
            y de apoyo profesional. No reemplazan el relevamiento in situ ni la responsabilidad
            legal del profesional matriculado en Higiene y Seguridad, Ingeniero o Arquitecto que
            suscriba el Estudio de Carga de Fuego ante ART, Municipios, Bomberos u organismos de
            contralor. El usuario asume la exclusiva responsabilidad de verificar los datos
            ingresados y las ordenanzas locales complementarias vigentes en su jurisdicción.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">
            3. Planes gratuitos, pagos y suscripciones
          </h2>
          <p>
            FuegoCalc ofrece una modalidad gratuita con funcionalidades básicas y planes pagos
            (pago único por informe o suscripción mensual/anual) que habilitan informes sin marca de
            agua, exportación a Word editable (<code>.docx</code>), gestión multi-sector y guardado
            en la nube. Todos los pagos son procesados de forma segura a través de{" "}
            <strong>Mercado Pago</strong>. FuegoCalc no almacena datos de tarjetas de crédito ni
            débito.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">
            4. Propiedad intelectual
          </h2>
          <p>
            El software, diseño, arquitectura y marca FuegoCalc son propiedad exclusiva de sus
            titulares. Los informes técnicos generados con los datos cargados por el usuario
            pertenecen al usuario para su presentación profesional.
          </p>
        </section>

        <div className="pt-4 border-t border-slate-100">
          <Link
            href="/calculadora"
            className="text-xs font-bold text-orange-600 hover:text-orange-700"
          >
            ← Volver a la Calculadora
          </Link>
        </div>
      </div>
    </div>
  );
}
