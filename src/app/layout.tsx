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

export const metadata: Metadata = {
  title: "FuegoCalc — Calculadora de Carga de Fuego (Decreto 351/79 Cap. 18)",
  description:
    "Sistema gratuito y profesional para el cálculo de Carga de Fuego, Resistencia al Fuego (F), Medios de Escape, Potencial Extintor y Condiciones S/C/E según Anexo VII Capítulo 18 del Decreto Nº 351/79 (Ley 19.587 Argentina).",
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
