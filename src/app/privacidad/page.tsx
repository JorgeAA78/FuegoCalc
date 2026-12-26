import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Política de Privacidad | FuegoCalc",
  description: "Política de privacidad y protección de datos personales de FuegoCalc.",
};

export default function PrivacidadPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Política de Privacidad
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Conforme a la Ley Nº 25.326 de Protección de Datos Personales (Argentina) · FuegoCalc
          </p>
        </div>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. Datos que recopilamos</h2>
          <p>
            En la versión gratuita sin registro, los proyectos y parámetros de cálculo se almacenan
            localmente en el navegador del usuario (<code>localStorage</code>). Al contratar un plan
            pago o crear una cuenta, recopilamos únicamente los datos necesarios para prestar el
            servicio: nombre, correo electrónico, matrícula profesional (opcional para carátula) y
            los proyectos que el usuario decida guardar en la nube.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">2. Pagos con Mercado Pago</h2>
          <p>
            El procesamiento de cobros se realiza exclusivamente mediante{" "}
            <strong>Mercado Pago</strong>. FuegoCalc recibe únicamente la confirmación del estado de
            la operación, el identificador de pago y el correo electrónico asociado para habilitar
            el plan contratado. Nunca accedemos ni almacenamos números de tarjeta o códigos de
            seguridad.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">
            3. Uso y resguardo de la información
          </h2>
          <p>
            Los datos cargados en tus Estudios de Carga de Fuego son confidenciales y no se venden
            ni comparten con terceros, salvo cuando el propio usuario solicite voluntariamente una
            cotización de equipamiento contra incendio mediante el formulario opcional.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">4. Derechos del titular</h2>
          <p>
            De acuerdo con la Ley Nº 25.326, podés solicitar en cualquier momento el acceso,
            actualización, rectificación o eliminación definitiva de tu cuenta y proyectos guardados.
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
