import "server-only";

import { NextResponse } from "next/server";
import { z } from "zod";
import { dispatchN8nEvent } from "@/backend/services/n8n";
import { getSupabaseAdminClient } from "@/backend/config/supabase/admin";
import { checkRateLimit } from "@/backend/middlewares/rateLimit";

const leadSchema = z.object({
  contactName: z.string().trim().min(2).max(120),
  contactEmail: z.string().trim().email().max(160),
  contactPhone: z.string().trim().max(40).optional(),
  city: z.string().trim().max(80).optional(),
  province: z.string().trim().max(80).optional(),
  extinguishersQty: z.number().int().min(1).max(10000),
  fireResistanceReq: z.string().trim().max(40).optional(),
  needsSprinklers: z.boolean().default(false),
  needsDetectors: z.boolean().default(false),
  notes: z.string().trim().max(1000).optional(),
});

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, "leads", 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Recibimos varias solicitudes recientemente. Intentá de nuevo en unos minutos." },
        { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await request.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Completá los datos de contacto correctamente." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const n8nResult = await dispatchN8nEvent("lead.equipment_quote", parsed.data);

    const admin = getSupabaseAdminClient();
    if (admin) {
      await admin.from("fc_equipment_leads").insert({
        contact_name: parsed.data.contactName,
        contact_email: parsed.data.contactEmail,
        contact_phone: parsed.data.contactPhone ?? null,
        city: parsed.data.city ?? null,
        province: parsed.data.province ?? null,
        extinguishers_qty: parsed.data.extinguishersQty,
        fire_resistance_req: parsed.data.fireResistanceReq ?? null,
        needs_sprinklers: parsed.data.needsSprinklers,
        needs_detectors: parsed.data.needsDetectors,
        notes: parsed.data.notes ?? null,
        forwarded_to_n8n: n8nResult.sent,
      });
    }

    return NextResponse.json(
      {
        ok: true,
        message:
          "Solicitud recibida. Un proveedor certificado de tu zona te contactará con el presupuesto.",
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "No se pudo registrar la solicitud." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
