import Link from "next/link";
import { Flame, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-white shrink-0">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                FuegoCalc — Protección contra Incendios
              </p>
              <p className="text-xs text-slate-500 max-w-md mt-0.5 leading-relaxed">
                Basado en Ley Nº 19.587 y Decreto Reglamentario Nº 351/79 (Anexo VII,
                Capítulo 18). Los resultados constituyen una herramienta técnica de apoyo y
                deben ser revisados y refrendados por un profesional matriculado en Higiene y
                Seguridad.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:items-end">
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
              <Link href="/calculadora" className="hover:text-orange-600 transition-colors">
                Calculadora Gratuita
              </Link>
              <Link href="/tablas" className="hover:text-orange-600 transition-colors">
                Tablas Dec. 351/79
              </Link>
              <Link href="/planes" className="hover:text-orange-600 transition-colors">
                Planes
              </Link>
              <Link href="/terminos" className="hover:text-orange-600 transition-colors">
                Términos y Condiciones
              </Link>
              <Link href="/privacidad" className="hover:text-orange-600 transition-colors">
                Privacidad
              </Link>
            </nav>

            {/* Logos de Preciso H&S y Mercado Pago */}
            <div className="flex flex-wrap items-center gap-3 md:justify-end">
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-2xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/preciso-hys-logo.png"
                  alt="Preciso H&S"
                  className="h-7 w-auto object-contain"
                />
              </div>

              <div className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-1.5 text-[11px] font-medium text-sky-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mercado-pago-logo.webp"
                  alt="Mercado Pago"
                  className="h-6 w-6 object-contain shrink-0"
                />
                <span>
                  Pagos seguros con <strong>Mercado Pago</strong>
                </span>
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FuegoCalc · PrecisoHyS. Todos los derechos reservados.</p>
          <p>
            Creado por{" "}
            <a
              href="https://preta-design-studio.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-700 hover:text-orange-600 underline decoration-slate-300 underline-offset-2 transition-colors"
            >
              Preta Design Studio
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
