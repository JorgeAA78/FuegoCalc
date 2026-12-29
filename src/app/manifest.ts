import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "FuegoCalc — Calculadora de Carga de Fuego",
    short_name: "FuegoCalc",
    description:
      "Calculadora de Carga de Fuego (Qf), Resistencia al Fuego (F), Medios de Escape, Potencial Extintor y Condiciones S/C/E según Decreto Nº 351/79 Anexo VII Cap. 18.",
    start_url: "/calculadora?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#f8fafc",
    theme_color: "#ea580c",
    lang: "es-AR",
    categories: ["business", "productivity", "utilities"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Calculadora de Carga de Fuego",
        short_name: "Calculadora",
        description: "Abrir el motor de cálculo Decreto 351/79",
        url: "/calculadora",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Tablas Oficiales Dec. 351/79",
        short_name: "Tablas",
        description: "Consultar Cuadros 2.2.1, 2.2.2, Factor X y S/C/E",
        url: "/tablas",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
