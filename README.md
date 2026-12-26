# FuegoCalc — Sistema de Cálculo de Carga de Fuego (Decreto Nº 351/79)

Aplicación Full Stack (**Next.js App Router + TypeScript + Tailwind CSS + Supabase + Mercado Pago + n8n**) diseñada bajo la normativa oficial argentina **Ley Nº 19.587 — Decreto Reglamentario Nº 351/79 — Anexo VII — Capítulo 18 (Protección contra Incendios)**.

## Módulos Normativos Implementados

1. **Carga de Fuego (`Qf` — Punto 1.2):** Cálculo contra madera patrón (`18,41 MJ/kg` / `4.400 kcal/kg`) con catálogo integrado de +50 materiales combustibles y carga de materiales personalizados con conversión `kcal/kg ↔ MJ/kg`.
2. **Clasificación de Riesgo y Resistencia al Fuego (`F`):** Validación de **Tabla 2.1** (`NP`) y determinación de `F30` a `F180` o `NP` según **Cuadro 2.2.1** (ventilación natural) y **Cuadro 2.2.2** (ventilación mecánica).
3. **Factor de Ocupación y Medios de Escape (Sección 3):** Tabla `3.1.2` (`a` a `m`), duplicación automática en 2º subsuelo o inferior, unidades de ancho de salida (`n = N/100`, mínimo 2 u.a.s.), anchos mínimos para edificios nuevos vs. existentes, cantidad de salidas (`n/4 + 1` cuando `n >= 4`) y control de distancias máximas (`40 m` / `20 m` en sótanos).
4. **Potencial Extintor y Dotación (Sección 4 y 7.1.1):** **Tabla 1** (Clase A), **Tabla 2** (Clase B), alertas por `Qf > 100 kg/m²` o líquidos inflamables `> 1 m²`, y dotación mínima (`1 cada 200 m² o fracción`).
5. **Cuadro de Protección contra Incendio (`S / C / E`):** 27 combinaciones Uso × Riesgo con evaluación contextual (*Aplica* / *No Aplica*), nota al pie oficial de Garaje sin expendio de combustible (`C8`) y regla de Depósito de Inflamables (`R2`).
6. **Exportación de Estudios Técnicos:**
   - **Plan Gratuito:** PDF con marca de agua y 1 sector de incendio.
   - **Planes Pro / Pack 1 Informe:** Multi-sector ilimitado, **PDF Marca Blanca** (sin marca de agua), **Word editable (`.docx`)** y guardado en la nube en Supabase.

## Base de Datos en Supabase (`testing-n8n`)

Tablas aisladas con prefijo `fc_` y **Row Level Security (RLS)** habilitado:
- `public.fc_profiles`: Perfil profesional editable por el usuario autenticado.
- `public.fc_subscriptions`: Plan activo, vencimiento y créditos de informes (solo lectura para usuarios; escritura exclusiva backend vía `service_role`).
- `public.fc_projects`: Estudios multi-sector guardados en la nube por usuario.
- `public.fc_payments`: Auditoría idempotente de pagos de Mercado Pago.
- `public.fc_equipment_leads`: Solicitudes opcionales de cotización B2B (solo backend).

## Variables de Entorno para Producción (Vercel)

Completá las claves privadas en `.env.local` (local) y en tu proyecto de Vercel:
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (Dashboard de Supabase → Settings → API)
- `MERCADO_PAGO_ACCESS_TOKEN` (Mercado Pago Developers → Credenciales de Producción)
- `MERCADO_PAGO_WEBHOOK_SECRET` (Mercado Pago Developers → Webhooks)
- `N8N_WEBHOOK_URL` y `N8N_API_KEY` (opcional)

## Comandos

```bash
npm install
npm test
npm run dev
```
