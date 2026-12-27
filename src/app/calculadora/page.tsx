import type { Metadata } from "next";
import { CalculatorWorkspace } from "@/frontend/features/calculator/components/CalculatorWorkspace";

export const metadata: Metadata = {
  title: "Calculadora de Carga de Fuego Online | Decreto 351/79 Cap. 18",
  description:
    "Calculá online la Carga de Fuego (kg/m²), Resistencia al Fuego (F), Factor de Ocupación, Ancho de Salida, Potencial Extintor y Condiciones S/C/E según Decreto 351/79.",
};

export default function CalculadoraPage() {
  return <CalculatorWorkspace />;
}
