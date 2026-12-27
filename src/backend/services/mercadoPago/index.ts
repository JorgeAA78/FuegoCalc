import "server-only";

import { getPlanById, type PlanId } from "@/shared/config/plans";

export interface CreatePreferenceInput {
  planId: Exclude<PlanId, "FREE">;
  payerEmail: string;
  userId?: string;
}

export interface CreatePreferenceResult {
  mode: "live" | "demo";
  checkoutType: "one_time" | "subscription";
  preferenceId: string;
  initPoint: string;
  message?: string;
}

/**
 * Servicio de integración con Mercado Pago:
 * - SINGLE_REPORT -> Checkout Pro (pago único)
 * - PRO_MONTHLY / PRO_ANNUAL -> Suscripciones / Preapproval (débito automático recurrente)
 * Ejecuta exclusivamente en el Backend usando MERCADO_PAGO_ACCESS_TOKEN.
 */
export async function createMercadoPagoPreference(
  input: CreatePreferenceInput
): Promise<CreatePreferenceResult> {
  const plan = getPlanById(input.planId);
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");
  const isSubscription =
    input.planId === "PRO_MONTHLY" || input.planId === "PRO_ANNUAL";

  if (!accessToken || accessToken.includes("xxxxxxxx")) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "El servicio de pagos no está disponible temporalmente. Intentá más tarde."
      );
    }
    return {
      mode: "demo",
      checkoutType: isSubscription ? "subscription" : "one_time",
      preferenceId: `demo-${isSubscription ? "sub" : "pref"}-${Date.now()}`,
      initPoint: `${appUrl}/planes?checkout=demo&plan=${input.planId}`,
      message: "Modo demostración local activo.",
    };
  }

  // =========================================================================
  // 1. SUSCRIPCIÓN RECURRENTE (PREAPPROVAL) PARA PRO MENSUAL / ESTUDIO ANUAL
  // =========================================================================
  if (isSubscription) {
    if (!appUrl.startsWith("https://")) {
      throw new Error(
        "Las suscripciones recurrentes requieren conexión HTTPS segura."
      );
    }

    const frequency = input.planId === "PRO_ANNUAL" ? 12 : 1;
    const safeUserId = (input.userId ?? "anon").replace(/[^a-zA-Z0-9-]/g, "");
    const externalReference = `${plan.id}__${safeUserId}`;
    const cleanReason =
      input.planId === "PRO_ANNUAL"
        ? "FuegoCalc Estudio Anual"
        : "FuegoCalc Profesional Pro Mensual";

    const response = await fetch("https://api.mercadopago.com/preapproval", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reason: cleanReason,
        external_reference: externalReference,
        payer_email: input.payerEmail,
        auto_recurring: {
          frequency,
          frequency_type: "months",
          transaction_amount: plan.priceARS,
          currency_id: "ARS",
        },
        back_url: `${appUrl}/planes?status=authorized&plan=${plan.id}`,
        status: "pending",
      }),
    });

    if (!response.ok) {
      console.error("Mercado Pago preapproval error status:", response.status);
      throw new Error(
        "No se pudo iniciar la suscripción con Mercado Pago. Intentá nuevamente."
      );
    }

    const data = (await response.json()) as { id: string; init_point: string };
    return {
      mode: "live",
      checkoutType: "subscription",
      preferenceId: data.id,
      initPoint: data.init_point,
    };
  }

  // =========================================================================
  // 2. PAGO ÚNICO (CHECKOUT PRO) PARA PACK 1 INFORME
  // =========================================================================
  const isHttps = appUrl.startsWith("https://");
  const preferencePayload: Record<string, unknown> = {
    items: [
      {
        id: plan.id,
        title: `FuegoCalc — ${plan.name}`,
        description: plan.tagline,
        quantity: 1,
        currency_id: "ARS",
        unit_price: plan.priceARS,
      },
    ],
    statement_descriptor: "FUEGOCALC",
    payer: {
      email: input.payerEmail,
    },
    metadata: {
      plan_id: plan.id,
      user_id: input.userId ?? null,
      payer_email: input.payerEmail,
    },
    back_urls: {
      success: `${appUrl}/planes?status=approved&plan=${plan.id}`,
      pending: `${appUrl}/planes?status=pending&plan=${plan.id}`,
      failure: `${appUrl}/planes?status=failure&plan=${plan.id}`,
    },
  };

  if (isHttps) {
    preferencePayload.auto_return = "approved";
    preferencePayload.notification_url = `${appUrl}/api/webhooks/mercadopago`;
  }

  const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(preferencePayload),
  });

  if (!response.ok) {
    console.error("Mercado Pago preference error status:", response.status);
    throw new Error(
      "No se pudo iniciar el pago con Mercado Pago. Intentá nuevamente."
    );
  }

  const data = (await response.json()) as { id: string; init_point: string };
  return {
    mode: "live",
    checkoutType: "one_time",
    preferenceId: data.id,
    initPoint: data.init_point,
  };
}
