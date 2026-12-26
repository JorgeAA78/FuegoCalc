import { NextResponse } from "next/server";
import { z } from "zod";
import { createMercadoPagoPreference } from "@/services/mercadoPago";
import { getPlanById } from "@/config/plans";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const checkoutSchema = z.object({
  planId: z.enum(["SINGLE_REPORT", "PRO_MONTHLY", "PRO_ANNUAL"]),
  payerEmail: z.string().email("Ingresá un correo electrónico válido"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos de checkout inválidos", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Obtener el usuario autenticado si existe sesión SSR
    const supabaseServer = await getSupabaseServerClient();
    const authUser = supabaseServer
      ? (await supabaseServer.auth.getUser()).data.user
      : null;

    const preference = await createMercadoPagoPreference({
      planId: parsed.data.planId,
      payerEmail: parsed.data.payerEmail,
      userId: authUser?.id,
    });

    // Registrar intención de pago PENDING en Supabase (fc_payments)
    const admin = getSupabaseAdminClient();
    if (admin) {
      const plan = getPlanById(parsed.data.planId);
      await admin.from("fc_payments").insert({
        user_id: authUser?.id ?? null,
        payer_email: parsed.data.payerEmail,
        plan_id: parsed.data.planId,
        amount_ars: plan.priceARS,
        mp_preference_id: preference.preferenceId,
        status: "PENDING",
      });
    }

    return NextResponse.json({ ok: true, ...preference });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo iniciar el checkout con Mercado Pago",
      },
      { status: 500 }
    );
  }
}
