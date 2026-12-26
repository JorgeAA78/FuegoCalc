import { NextResponse } from "next/server";
import { z } from "zod";
import { dispatchN8nEvent } from "@/services/n8n";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const leadSchema = z.object({
  contactName: z.string().min(2),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  extinguishersQty: z.number().int().min(1),
  fireResistanceReq: z.string().optional(),
  needsSprinklers: z.boolean().default(false),
  needsDetectors: z.boolean().default(false),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Completá los datos de contacto correctamente", details: parsed.error.flatten() },
        { status: 400 }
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

    return NextResponse.json({
      ok: true,
      message: "Solicitud recibida. Un proveedor certificado de tu zona te contactará con el presupuesto.",
    });
  } catch {
    return NextResponse.json({ error: "No se pudo registrar la solicitud" }, { status: 500 });
  }
}
