"use client";

import { useEffect, useState } from "react";
import { Check, CreditCard, ShieldCheck, Zap } from "lucide-react";
import { PLANS, type PlanId } from "@/config/plans";
import { usePlan } from "@/hooks/usePlan";
import { cn, formatCurrencyARS } from "@/utils/formatters";

export default function PlanesPage() {
  const { user, planId: activePlanId, setPlanId, refreshSubscription } = usePlan();
  const [payerEmail, setPayerEmail] = useState("");
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);
  const [checkoutMsg, setCheckoutMsg] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (user?.email && !payerEmail) {
      setPayerEmail(user.email);
    }
  }, [user, payerEmail]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    if (status === "approved" || status === "authorized") {
      refreshSubscription();
      setCheckoutMsg({
        type: "success",
        text: "¡Pago/suscripción confirmada! Tu plan Pro se habilitará automáticamente en tu cuenta en unos segundos.",
      });
    } else if (status === "pending") {
      setCheckoutMsg({
        type: "info",
        text: "Tu pago está pendiente de acreditación. Apenas Mercado Pago lo confirme, se activará tu plan automáticamente.",
      });
    } else if (status === "failure") {
      setCheckoutMsg({
        type: "error",
        text: "El pago no pudo completarse. Podés intentar nuevamente con otro medio de pago.",
      });
    }
  }, [refreshSubscription]);

  const handleSelectPlan = async (targetPlan: PlanId) => {
    if (targetPlan === "FREE") {
      setPlanId("FREE");
      setCheckoutMsg({
        type: "info",
        text: "Cambiaste al Plan Gratuito. Podés usar la calculadora libremente.",
      });
      return;
    }

    if (!payerEmail.trim() || !payerEmail.includes("@")) {
      setCheckoutMsg({
        type: "error",
        text: "Ingresá tu email arriba para generar el link de pago con Mercado Pago.",
      });
      return;
    }

    setLoadingPlan(targetPlan);
    setCheckoutMsg(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: targetPlan, payerEmail: payerEmail.trim() }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        mode?: "live" | "demo";
        initPoint?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setCheckoutMsg({
          type: "error",
          text: data.error || "No se pudo iniciar el checkout.",
        });
        return;
      }

      if (data.mode === "live" && data.initPoint) {
        window.location.href = data.initPoint;
      } else {
        setPlanId(targetPlan);
        setCheckoutMsg({
          type: "success",
          text: `${data.message ?? "Plan activado en modo demostración."} Ya tenés desbloqueado el PDF Marca Blanca, Word (.docx) y múltiples sectores en la Calculadora.`,
        });
      }
    } catch {
      setCheckoutMsg({
        type: "error",
        text: "Error de red intentando conectar con el servicio de checkout.",
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Usalo gratis siempre. Pagá solo cuando entregás estudios profesionales.
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Elegí entre pagar por un informe único sin abono o suscribirte para descargar estudios
          ilimitados en <strong>PDF Marca Blanca</strong> y <strong>Word editable (.docx)</strong>.
        </p>
      </div>

      {/* Campo de email para Checkout Mercado Pago */}
      <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <label className="block text-xs font-bold text-slate-700 mb-1.5">
          Tu correo electrónico (para recibir el comprobante y habilitar el plan)
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="email"
            value={payerEmail}
            onChange={(e) => setPayerEmail(e.target.value)}
            placeholder="profesional@estudiohys.com.ar"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
          <span className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs font-bold text-sky-800 shrink-0">
            <CreditCard className="h-4 w-4" />
            Mercado Pago
          </span>
        </div>

        {checkoutMsg && (
          <div
            className={cn(
              "mt-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium",
              checkoutMsg.type === "success" &&
                "border-emerald-200 bg-emerald-50 text-emerald-800",
              checkoutMsg.type === "error" &&
                "border-rose-200 bg-rose-50 text-rose-800",
              checkoutMsg.type === "info" &&
                "border-sky-200 bg-sky-50 text-sky-800"
            )}
          >
            {checkoutMsg.text}
          </div>
        )}
      </div>

      {/* Grilla de Planes */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => {
          const isCurrent = activePlanId === plan.id;
          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-2xl border p-6 shadow-xs transition-all",
                plan.highlighted
                  ? "border-orange-500 bg-slate-900 text-white shadow-xl scale-[1.01]"
                  : "border-slate-200 bg-white text-slate-900"
              )}
            >
              {plan.badge && (
                <span
                  className={cn(
                    "absolute -top-3 right-5 rounded-full px-3 py-0.5 text-[11px] font-bold shadow-xs",
                    plan.highlighted
                      ? "bg-orange-500 text-white"
                      : "bg-amber-100 text-amber-800 border border-amber-300"
                  )}
                >
                  {plan.badge}
                </span>
              )}

              <div>
                <h2 className="text-lg font-extrabold">{plan.name}</h2>
                <p
                  className={cn(
                    "mt-1 text-xs min-h-[32px]",
                    plan.highlighted ? "text-slate-300" : "text-slate-500"
                  )}
                >
                  {plan.tagline}
                </p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tracking-tight">
                    {plan.priceARS === 0 ? "$0" : formatCurrencyARS(plan.priceARS)}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      plan.highlighted ? "text-slate-400" : "text-slate-500"
                    )}
                  >
                    / {plan.billingCycle}
                  </span>
                </div>
              </div>

              <ul className="mt-6 flex-1 space-y-2.5 text-xs">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      className={cn(
                        "h-4 w-4 shrink-0 mt-0.5",
                        plan.highlighted ? "text-orange-400" : "text-emerald-600"
                      )}
                    />
                    <span className={plan.highlighted ? "text-slate-200" : "text-slate-700"}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={loadingPlan !== null}
                onClick={() => handleSelectPlan(plan.id)}
                className={cn(
                  "mt-6 w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60",
                  isCurrent
                    ? "bg-emerald-600 text-white"
                    : plan.highlighted
                    ? "bg-orange-600 text-white hover:bg-orange-500"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                )}
              >
                {loadingPlan === plan.id ? (
                  "Procesando..."
                ) : isCurrent ? (
                  <>
                    <ShieldCheck className="h-4 w-4" /> Plan Activo
                  </>
                ) : plan.priceARS === 0 ? (
                  "Usar Gratis"
                ) : (
                  <>
                    <Zap className="h-3.5 w-3.5" /> Activar con Mercado Pago
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
