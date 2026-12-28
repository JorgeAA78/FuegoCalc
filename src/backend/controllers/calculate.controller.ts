import "server-only";

import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateSector } from "@/shared/engine/fireLoadEngine";
import type { SectorInput } from "@/shared/types/normativa";
import { checkRateLimit } from "@/backend/middlewares/rateLimit";

const materialSchema = z.object({
  id: z.string().max(80),
  catalogId: z.string().max(80).optional(),
  name: z.string().min(1).max(160),
  weightKg: z.number().min(0).max(10_000_000),
  calorificValueMJ: z.number().min(0).max(500),
  risk: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
  ]),
  fireClass: z.enum(["A", "B", "C", "D", "K"]),
});

const sectorSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  areaM2: z.number().positive(),
  floorAreaM2: z.number().positive().optional(),
  escapeFloorsCount: z.number().int().min(1).max(100).optional(),
  customOccupancyFactorX: z.number().positive().max(1000).optional(),
  predominantActivity: z.enum([
    "RESIDENCIAL_ADMINISTRATIVO",
    "COMERCIAL_INDUSTRIAL_DEPOSITO",
    "ESPECTACULOS_CULTURA",
  ]),
  protectionUse: z.string(),
  occupancyUse: z.enum(["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m"]),
  ventilation: z.enum(["NATURAL", "MECANICA"]),
  buildingStatus: z.enum(["NUEVO", "EXISTENTE"]),
  applyExistingWidthException: z.boolean().optional(),
  existingWidthExceptionJustification: z.string().max(400).optional(),
  floorLevel: z.enum([
    "PISO_BAJO",
    "PISO_ALTO",
    "PRIMER_SUBSUELO",
    "SEGUNDO_SUBSUELO_O_INFERIOR",
    "AIRE_LIBRE",
  ]),
  buildingHeightM: z.number().min(0),
  upperFloorsCount: z.number().int().min(0),
  totalAccumulatedFloorAreaM2: z.number().positive().optional(),
  declaredOccupants: z.number().int().positive().optional(),
  maxTravelDistanceM: z.number().positive().optional(),
  isInteriorGroundFloor: z.boolean().optional(),
  hasFuelDispensing: z.boolean().optional(),
  hasFlammableLiquidOver1m2: z.boolean().optional(),
  hasLiquidStorageOver3000L: z.boolean().optional(),
  surveyedExtinguishers: z.number().int().min(0).optional(),
  materials: z.array(materialSchema).max(200),
});

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, "calculate", 60, 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Demasiadas solicitudes de cálculo. Esperá unos segundos." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await request.json();
    const parsed = sectorSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos para el cálculo", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = calculateSector(parsed.data as SectorInput);
    return NextResponse.json({ ok: true, result });
  } catch {
    return NextResponse.json(
      { error: "Error procesando la solicitud de cálculo" },
      { status: 500 }
    );
  }
}
