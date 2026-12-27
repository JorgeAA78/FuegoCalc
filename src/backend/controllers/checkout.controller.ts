import "server-only";

import { NextResponse } from "next/server";
import { z } from "zod";
import { createMercadoPagoPreference } from "@/backend/services/mercadoPago";
import { getPlanById } from "@/shared/config/plans";
import { getSupabaseServerClient } from "@/backend/config/supabase/server";
import { getSupabaseAdminClient } from "@/backend/config/supabase/admin";
import { checkRateLimit } from "@/backend/middlewares/rateLimit";

const checkoutSchema = z.object({
  planId: z.enum(["SINGLE_REPORT", "PRO_MONTHLY", "PRO_ANNUAL"]),
  payerEmail: z.string().trim().email("Ingresá un correo electrónico válido").max(160),
});

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, "checkout", 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Demasiados intentos de pago. Esperá unos minutos e intentá nuevamente." },
        { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Ingresá un correo electrónico válido y un plan permitido." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const supabaseServer = await getSupabaseServerClient();
    const authUser = supabaseServer
      ? (await supabaseServer.auth.getUser()).data.user
      : null;

    const preference = await createMercadoPagoPreference({
      planId: parsed.data.planId,
      payerEmail: parsed.data.payerEmail,
      userId: authUser?.id,
    });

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

    return NextResponse.json(
      {
        ok: true,
        mode: preference.mode,
        checkoutType: preference.checkoutType,
        initPoint: preference.initPoint,
        message: preference.message,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo iniciar el checkout con Mercado Pago.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
