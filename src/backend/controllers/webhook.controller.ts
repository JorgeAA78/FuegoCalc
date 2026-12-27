import "server-only";

import crypto from "crypto";
import { NextResponse } from "next/server";
import { dispatchN8nEvent } from "@/backend/services/n8n";
import { getSupabaseAdminClient } from "@/backend/config/supabase/admin";
import type { SupabaseClient } from "@supabase/supabase-js";

function verifyMercadoPagoSignature(request: Request, fallbackId: string): boolean {
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  const isProd = process.env.NODE_ENV === "production";

  // Fail-closed en producción: nunca aceptar webhooks sin clave secreta configurada
  if (!secret || secret.includes("reemplazar")) {
    return !isProd;
  }

  const xSignature = request.headers.get("x-signature");
  const xRequestId = request.headers.get("x-request-id");
  if (!xSignature || !xRequestId) return false;

  const parts = Object.fromEntries(
    xSignature.split(",").map((kv) => {
      const [k, v] = kv.trim().split("=");
      return [k, v];
    })
  );

  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  const url = new URL(request.url);
  const queryDataId = url.searchParams.get("data.id") || url.searchParams.get("id");
  const rawId = (queryDataId || fallbackId).toLowerCase();

  const manifest = `id:${rawId};request-id:${xRequestId};ts:${ts};`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(manifest)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const v1Buf = Buffer.from(v1, "utf8");
  if (expectedBuf.length !== v1Buf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, v1Buf);
}

function parseExternalReference(ref?: string): {
  userId: string | null;
  planId: string | null;
  payerEmail: string;
} {
  if (!ref) return { userId: null, planId: null, payerEmail: "" };
  if (ref.includes("__")) {
    const [planId, rawUserId] = ref.split("__");
    return {
      planId: planId || null,
      userId: rawUserId && rawUserId !== "anon" ? rawUserId : null,
      payerEmail: "",
    };
  }
  const [userId, planId, payerEmail] = ref.split("|");
  return {
    userId: userId || null,
    planId: planId || null,
    payerEmail: payerEmail || "",
  };
}

async function resolveFromPendingPayment(
  admin: SupabaseClient,
  mpPreferenceId: string
): Promise<{ userId: string | null; payerEmail: string; planId: string | null }> {
  const { data } = await admin
    .from("fc_payments")
    .select("user_id, payer_email, plan_id")
    .eq("mp_preference_id", mpPreferenceId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    userId: (data?.user_id as string) ?? null,
    payerEmail: (data?.payer_email as string) ?? "",
    planId: (data?.plan_id as string) ?? null,
  };
}

async function resolveUserId(
  admin: SupabaseClient,
  userId: string | null,
  email: string
): Promise<string | null> {
  if (userId) return userId;
  if (!email) return null;
  const { data: profile } = await admin
    .from("fc_profiles")
    .select("user_id")
    .eq("email", email)
    .maybeSingle();
  return (profile?.user_id as string) ?? null;
}

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

/**
 * Webhook unificado de Mercado Pago:
 * - type = "payment" -> Pago único (Checkout Pro)
 * - type = "subscription_preapproval" -> Alta / Pausa / Cancelación de suscripción recurrente
 * - type = "subscription_authorized_payment" -> Renovación mensual/anual cobrada automáticamente
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: string;
      action?: string;
      data?: { id?: string };
    };

    const eventType = body.type;
    const resourceId = body.data?.id ? String(body.data.id) : null;
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;

    if (!eventType || !resourceId) {
      return NextResponse.json({ received: true }, { headers: NO_STORE_HEADERS });
    }

    if (!verifyMercadoPagoSignature(request, resourceId)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (!accessToken || accessToken.includes("xxxxxxxx")) {
      return NextResponse.json(
        { received: true },
        { headers: NO_STORE_HEADERS }
      );
    }

    const admin = getSupabaseAdminClient();

    // A) SUSCRIPCIÓN RECURRENTE (PREAPPROVAL)
    if (eventType === "subscription_preapproval") {
      const mpRes = await fetch(
        `https://api.mercadopago.com/preapproval/${encodeURIComponent(resourceId)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!mpRes.ok) {
        return NextResponse.json(
          { error: "Upstream error" },
          { status: 502, headers: NO_STORE_HEADERS }
        );
      }

      const preapproval = (await mpRes.json()) as {
        id: string;
        status: string;
        external_reference?: string;
        payer_email?: string;
        auto_recurring?: { transaction_amount?: number };
      };

      const parsed = parseExternalReference(preapproval.external_reference);
      const pendingInfo = admin
        ? await resolveFromPendingPayment(admin, preapproval.id)
        : { userId: null, payerEmail: "", planId: null };

      const payerEmail =
        parsed.payerEmail || pendingInfo.payerEmail || preapproval.payer_email || "";
      const rawPlanId = parsed.planId || pendingInfo.planId;
      const planId = rawPlanId === "PRO_ANNUAL" ? "PRO_ANNUAL" : "PRO_MONTHLY";

      if (admin) {
        const userId = await resolveUserId(
          admin,
          parsed.userId || pendingInfo.userId,
          payerEmail
        );
        if (userId) {
          if (preapproval.status === "authorized") {
            const days = planId === "PRO_ANNUAL" ? 370 : 35;
            const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
            await admin.from("fc_subscriptions").upsert(
              {
                user_id: userId,
                plan: planId,
                plan_expires_at: expiresAt.toISOString(),
                mp_preapproval_id: preapproval.id,
              },
              { onConflict: "user_id" }
            );
          } else if (
            preapproval.status === "cancelled" ||
            preapproval.status === "paused"
          ) {
            await admin.from("fc_subscriptions").upsert(
              {
                user_id: userId,
                plan: "FREE",
                mp_preapproval_id: preapproval.id,
              },
              { onConflict: "user_id" }
            );
          }
        }
      }

      if (preapproval.status === "authorized") {
        await dispatchN8nEvent("payment.approved", {
          type: "subscription_authorized",
          mpPreapprovalId: preapproval.id,
          planId,
          payerEmail,
          amountARS: preapproval.auto_recurring?.transaction_amount,
        });
      }

      return NextResponse.json({ received: true }, { headers: NO_STORE_HEADERS });
    }

    // B) COBRO RECURRENTE DE SUSCRIPCIÓN (RENOVACIÓN)
    if (eventType === "subscription_authorized_payment") {
      const mpRes = await fetch(
        `https://api.mercadopago.com/authorized_payments/${encodeURIComponent(resourceId)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!mpRes.ok) {
        return NextResponse.json(
          { error: "Upstream error" },
          { status: 502, headers: NO_STORE_HEADERS }
        );
      }

      const authPayment = (await mpRes.json()) as {
        id: number;
        preapproval_id: string;
        external_reference?: string;
        transaction_amount: number;
        payment?: { id?: number; status?: string };
      };

      const mpStatus = authPayment.payment?.status;
      const parsed = parseExternalReference(authPayment.external_reference);
      const pendingInfo = admin
        ? await resolveFromPendingPayment(admin, authPayment.preapproval_id)
        : { userId: null, payerEmail: "", planId: null };
      const payerEmail = parsed.payerEmail || pendingInfo.payerEmail || "";
      const rawPlanId = parsed.planId || pendingInfo.planId;
      const planId = rawPlanId === "PRO_ANNUAL" ? "PRO_ANNUAL" : "PRO_MONTHLY";

      if (admin && mpStatus === "approved") {
        const userId = await resolveUserId(
          admin,
          parsed.userId || pendingInfo.userId,
          payerEmail
        );
        const mpPayKey = `sub-${authPayment.payment?.id ?? authPayment.id}`;

        await admin.from("fc_payments").upsert(
          {
            user_id: userId,
            payer_email: payerEmail,
            plan_id: planId,
            amount_ars: Math.round(authPayment.transaction_amount),
            mp_preference_id: authPayment.preapproval_id,
            mp_payment_id: mpPayKey,
            status: "APPROVED",
            raw_webhook: {
              id: authPayment.id,
              preapproval_id: authPayment.preapproval_id,
              status: mpStatus,
            },
          },
          { onConflict: "mp_payment_id" }
        );

        if (userId) {
          const days = planId === "PRO_ANNUAL" ? 370 : 35;
          const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
          await admin.from("fc_subscriptions").upsert(
            {
              user_id: userId,
              plan: planId,
              plan_expires_at: expiresAt.toISOString(),
              mp_preapproval_id: authPayment.preapproval_id,
            },
            { onConflict: "user_id" }
          );
        }

        await dispatchN8nEvent("payment.approved", {
          type: "subscription_renewal",
          mpPaymentId: mpPayKey,
          mpPreapprovalId: authPayment.preapproval_id,
          planId,
          payerEmail,
          amountARS: authPayment.transaction_amount,
        });
      }

      return NextResponse.json({ received: true }, { headers: NO_STORE_HEADERS });
    }

    // C) PAGO ÚNICO (CHECKOUT PRO)
    if (eventType === "payment") {
      const mpRes = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(resourceId)}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      if (!mpRes.ok) {
        return NextResponse.json(
          { error: "Upstream error" },
          { status: 502, headers: NO_STORE_HEADERS }
        );
      }

      const payment = (await mpRes.json()) as {
        id: number;
        status: string;
        transaction_amount: number;
        payment_method_id?: string;
        date_approved?: string;
        payer?: { email?: string };
        metadata?: { plan_id?: string; payer_email?: string; user_id?: string | null };
      };

      const planId = payment.metadata?.plan_id;
      const payerEmail = payment.metadata?.payer_email || payment.payer?.email || "";
      const metaUserId = payment.metadata?.user_id || null;

      const mappedStatus =
        payment.status === "approved"
          ? "APPROVED"
          : payment.status === "rejected" || payment.status === "cancelled"
          ? "REJECTED"
          : payment.status === "refunded"
          ? "REFUNDED"
          : "PENDING";

      if (admin && planId) {
        const { data: existingPayment } = await admin
          .from("fc_payments")
          .select("id, status")
          .eq("mp_payment_id", String(payment.id))
          .maybeSingle();

        const alreadyApproved = existingPayment?.status === "APPROVED";
        const userId = await resolveUserId(admin, metaUserId, payerEmail);

        await admin.from("fc_payments").upsert(
          {
            user_id: userId,
            payer_email: payerEmail,
            plan_id: planId,
            amount_ars: Math.round(payment.transaction_amount),
            mp_payment_id: String(payment.id),
            status: mappedStatus,
            raw_webhook: {
              id: payment.id,
              status: payment.status,
              payment_method_id: payment.payment_method_id ?? null,
              date_approved: payment.date_approved ?? null,
            },
          },
          { onConflict: "mp_payment_id" }
        );

        if (mappedStatus === "APPROVED" && !alreadyApproved && userId) {
          if (planId === "SINGLE_REPORT") {
            const { data: currentSub } = await admin
              .from("fc_subscriptions")
              .select("report_credits")
              .eq("user_id", userId)
              .maybeSingle();
            const nextCredits = Number(currentSub?.report_credits ?? 0) + 1;
            await admin.from("fc_subscriptions").upsert(
              { user_id: userId, report_credits: nextCredits },
              { onConflict: "user_id" }
            );
          } else if (planId === "PRO_MONTHLY" || planId === "PRO_ANNUAL") {
            const days = planId === "PRO_ANNUAL" ? 365 : 30;
            const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
            await admin.from("fc_subscriptions").upsert(
              {
                user_id: userId,
                plan: planId,
                plan_expires_at: expiresAt.toISOString(),
              },
              { onConflict: "user_id" }
            );
          }
        }
      }

      if (mappedStatus === "APPROVED") {
        await dispatchN8nEvent("payment.approved", {
          type: "one_time_payment",
          mpPaymentId: String(payment.id),
          amountARS: payment.transaction_amount,
          planId,
          payerEmail,
        });
      }

      return NextResponse.json({ received: true }, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json({ received: true }, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: "Error procesando webhook" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
