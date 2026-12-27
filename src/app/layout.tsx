import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PlanProvider } from "@/frontend/hooks/usePlan";
import { Navbar } from "@/frontend/layouts/Navbar";
import { Footer } from "@/frontend/layouts/Footer";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = "https://fuegocalc.com.ar";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FuegoCalc — Calculadora de Carga de Fuego (Decreto 351/79 Cap. 18)",
    template: "%s | FuegoCalc",
  },
  description:
    "Sistema gratuito y profesional para el cálculo de Carga de Fuego, Resistencia al Fuego (F), Medios de Escape, Potencial Extintor y Condiciones S/C/E según Anexo VII Capítulo 18 del Decreto Nº 351/79 (Ley 19.587 Argentina).",
  keywords: [
    "carga de fuego",
    "calculadora carga de fuego",
    "decreto 351/79",
    "anexo vii capitulo 18",
    "estudio de carga de fuego",
    "higiene y seguridad argentina",
    "resistencia al fuego",
    "potencial extintor",
    "medios de escape",
    "cuadro de proteccion contra incendios",
  ],
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "L-GSKEaJq_Ji0qpceqFWLNAoaJdtLsab8fkEox5HJNQ",
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: SITE_URL,
    siteName: "FuegoCalc",
    title: "FuegoCalc — Calculadora de Carga de Fuego (Decreto 351/79)",
    description:
      "Calculá gratis Carga de Fuego (Qf), Resistencia al Fuego (F), Medios de Escape, Potencial Extintor y Condiciones S/C/E según Decreto Nº 351/79 Anexo VII Cap. 18.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FuegoCalc — Calculadora de Carga de Fuego (Decreto 351/79)",
    description:
      "Herramienta gratuita para profesionales de Higiene y Seguridad en Argentina. Exportá estudios completos en PDF y Word (.docx).",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" className={inter.variable}>
      <body className="min-h-screen flex flex-col antialiased bg-slate-50 text-slate-900 font-sans">
        <PlanProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </PlanProvider>
      </body>
    </html>
  );
}
