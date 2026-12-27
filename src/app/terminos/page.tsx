import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Términos y Condiciones",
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
            (Pack 1 Informe con exportación PDF sin marca de agua para un único establecimiento, o
            suscripciones Profesional Pro Mensual / Estudio Anual con informes ilimitados, Word
            editable <code>.docx</code> y logo empresarial propio). Todos los pagos son procesados
            de forma segura a través de <strong>Mercado Pago</strong>. FuegoCalc no almacena datos
            de tarjetas de crédito ni débito.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">
            4. Uso autorizado, licencia por establecimiento y prohibición de elusión
          </h2>
          <p>
            Cada crédito adquirido mediante el <strong>Pack 1 Informe</strong> otorga una licencia
            individual, personal e intransferible para generar y emitir el Estudio de Carga de Fuego
            de un <strong>único establecimiento (Razón Social y CUIT)</strong>. Queda expresamente
            prohibido realizar un uso indebido o no autorizado de la plataforma, incluyendo:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Reutilizar, clonar o comercializar plantillas o archivos descargados bajo un plan pago
              o vencido para terceros establecimientos con el fin de eludir el abono de los planes
              vigentes.
            </li>
            <li>
              Intentar eludir, alterar o vulnerar los límites técnicos, controles de créditos,
              marcas de agua o mecanismos de validación de la plataforma (incluyendo automatización
              o extracción masiva de contenidos).
            </li>
            <li>
              Compartir cuentas personales entre múltiples profesionales o consultoras fuera de los
              límites del plan contratado.
            </li>
          </ul>
          <p>
            Ante la detección de uso indebido, reutilización no autorizada o intentos de elusión de
            pago, FuegoCalc se reserva el derecho de suspender o cancelar la cuenta infractora sin
            derecho a reembolso, sin perjuicio de las acciones legales correspondientes.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">
            5. Propiedad intelectual
          </h2>
          <p>
            El software, diseño, arquitectura, textos estructurados y marca FuegoCalc son propiedad
            exclusiva de sus titulares. Los informes técnicos generados bajo una licencia o
            suscripción vigente pertenecen al usuario exclusivamente para su presentación
            profesional conforme a estos Términos.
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
