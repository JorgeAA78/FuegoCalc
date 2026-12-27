# FuegoCalc — Sistema de Cálculo de Carga de Fuego (Decreto Nº 351/79)

Aplicación Full Stack (**Next.js App Router + TypeScript + Tailwind CSS + Supabase + Mercado Pago + n8n**) diseñada bajo la normativa oficial argentina **Ley Nº 19.587 — Decreto Reglamentario Nº 351/79 — Anexo VII — Capítulo 18 (Protección contra Incendios)**.

## Arquitectura Separada (Frontend / Backend / Shared)

```text
src/
├── app/                          # Capa fina de enrutamiento Next.js (páginas y /api/* -> controllers)
├── frontend/                     # CAPA FRONTEND (navegador / UI React)
│   ├── api/                      # Cliente HTTP tipado hacia /api/*
│   ├── features/                 # Módulos UI por dominio (calculator)
│   ├── hooks/                    # Estado reactivo y auth/planes en cliente
│   ├── layouts/                  # Navbar y Footer
│   ├── lib/supabase/             # Cliente Supabase browser (publishable key)
│   └── services/reportGenerator/ # Exportadores PDF y Word (.docx)
├── backend/                      # CAPA BACKEND (protegida con `import "server-only"`)
│   ├── config/supabase/          # Clientes privados (service_role y SSR cookies)
│   ├── controllers/              # Controladores HTTP + validación Zod
│   └── services/                 # Integraciones privadas (Mercado Pago, n8n)
└── shared/                       # CAPA COMPARTIDA PURA (sin secretos ni DOM)
    ├── config/                   # Definición de planes
    ├── data/                     # Tablas oficiales Dec. 351/79 y catálogo de materiales
    ├── engine/fireLoadEngine/    # Motor normativo puro + tests unitarios (Vitest)
    ├── types/                    # Contratos TypeScript compartidos
    └── utils/                    # Formateadores y conversiones (kcal <-> MJ)
```

## Módulos Normativos Implementados

1. **Carga de Fuego (`Qf` — Punto 1.2):** Cálculo contra madera patrón (`18,41 MJ/kg` / `4.400 kcal/kg`) con catálogo integrado de +50 materiales combustibles y carga de materiales personalizados con conversión `kcal/kg ↔ MJ/kg`.
2. **Clasificación de Riesgo y Resistencia al Fuego (`F`):** Validación de **Tabla 2.1** (`NP`) y determinación de `F30` a `F180` o `NP` según **Cuadro 2.2.1** (ventilación natural) y **Cuadro 2.2.2** (ventilación mecánica).
3. **Factor de Ocupación y Medios de Escape (Sección 3):** Tabla `3.1.2` (`a` a `m`), duplicación automática en 2º subsuelo o inferior, unidades de ancho de salida (`n = N/100`, mínimo 2 u.a.s.), anchos mínimos para edificios nuevos vs. existentes, cantidad de salidas (`n/4 + 1` cuando `n >= 4`) y control de distancias máximas (`40 m` / `20 m` en sótanos).
4. **Potencial Extintor y Dotación (Sección 4 y 7.1.1):** **Tabla 1** (Clase A), **Tabla 2** (Clase B), alertas por `Qf > 100 kg/m²` o líquidos inflamables `> 1 m²`, y dotación mínima (`1 cada 200 m² o fracción`).
5. **Cuadro de Protección contra Incendio (`S / C / E`):** 27 combinaciones Uso × Riesgo con evaluación contextual (*Aplica* / *No Aplica*), nota al pie oficial de Garaje sin expendio de combustible (`C8`) y regla de Depósito de Inflamables (`R2`).
6. **Créditos por Estudio y Planes Pro:** Consumo atómico en PostgreSQL (`1 crédito = 1 estudio completo` PDF + Word con bloqueo anti-reutilización de Razón Social/CUIT), suscripciones recurrentes mensuales/anuales con Mercado Pago Preapproval y guardado en la nube en Supabase.

## Comandos

```bash
npm install
npm test
npm run typecheck
npm run build
npm run dev
```
