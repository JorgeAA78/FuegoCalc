import "server-only";

import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/backend/config/supabase/server";
import { getSupabaseAdminClient } from "@/backend/config/supabase/admin";
import { checkRateLimit } from "@/backend/middlewares/rateLimit";

const consumeSchema = z.object({
  format: z.enum(["pdf", "word"]).default("pdf"),
  project: z.object({
    id: z.string().max(100),
    name: z.string().max(160),
    establishment: z.object({
      reportNumber: z.string().max(80).optional(),
      businessName: z.string().max(160),
      cuit: z.string().max(40),
      siteName: z.string().max(160).optional(),
      totalCoveredAreaM2: z.number().min(0).max(10_000_000).optional(),
      address: z.string().max(200),
      postalCode: z.string().max(20).optional(),
      city: z.string().max(100),
      province: z.string().max(100),
      activityDescription: z.string().max(250),
      artName: z.string().max(120),
      studyDate: z.string().max(30),
      sketchDataUrl: z.string().max(600000).optional(),
    }),
    sectors: z.array(z.unknown()).min(1).max(100),
  }),
});

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Consume atómicamente 1 crédito de informe (Pack 1 Informe) para desbloquear
 * un estudio específico (PDF Marca Blanca + Word editable .docx).
 * Si el usuario tiene suscripción Pro activa o el estudio ya estaba desbloqueado,
 * autoriza la exportación sin descontar créditos.
 */
export async function POST(request: Request) {
  try {
    const rl = checkRateLimit(request, "credits_consume", 20, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { allowed: false, error: "Demasiadas solicitudes. Esperá unos minutos." },
        { status: 429, headers: { ...NO_STORE, "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await request.json();
    const parsed = consumeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { allowed: false, error: "Datos del estudio inválidos." },
        { status: 400, headers: NO_STORE }
      );
    }

    const supabaseServer = await getSupabaseServerClient();
    const authUser = supabaseServer
      ? (await supabaseServer.auth.getUser()).data.user
      : null;

    if (!authUser) {
      return NextResponse.json(
        {
          allowed: false,
          error: "Iniciá sesión con tu cuenta para usar tus créditos o tu Plan Pro.",
        },
        { status: 401, headers: NO_STORE }
      );
    }

    const admin = getSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { allowed: false, error: "Servicio de verificación no disponible." },
        { status: 503, headers: NO_STORE }
      );
    }

    const { project, format } = parsed.data;
    const est = project.establishment;
    const businessName = est.businessName.trim() || project.name.trim() || "Estudio sin título";
    const cuit = est.cuit.trim();

    // 1. Verificar suscripción vigente rápida
    const { data: sub } = await admin
      .from("fc_subscriptions")
      .select("plan, plan_expires_at, report_credits")
      .eq("user_id", authUser.id)
      .maybeSingle();

    const isActiveSub =
      sub &&
      (sub.plan === "PRO_MONTHLY" || sub.plan === "PRO_ANNUAL") &&
      (!sub.plan_expires_at || new Date(sub.plan_expires_at as string) > new Date());

    if (isActiveSub) {
      return NextResponse.json(
        {
          allowed: true,
          reason: "SUBSCRIPTION",
          projectId: project.id,
          isProUnlocked: true,
          remainingCredits: Number(sub.report_credits ?? 0),
        },
        { headers: NO_STORE }
      );
    }

    // Word editable (.docx) es exclusivo de suscripción Profesional Pro / Estudio Anual
    if (format === "word") {
      return NextResponse.json(
        {
          allowed: false,
          reason: "SUBSCRIPTION_REQUIRED",
          error:
            "La exportación en Word editable (.docx) es exclusiva de los planes Profesional Pro y Estudio Anual.",
        },
        { status: 403, headers: NO_STORE }
      );
    }

    // 2. Asegurar que el proyecto exista en public.fc_projects con un UUID real
    let projectId = project.id;
    let projectExists = false;

    if (UUID_REGEX.test(projectId)) {
      const { data: existing } = await admin
        .from("fc_projects")
        .select("id")
        .eq("id", projectId)
        .eq("user_id", authUser.id)
        .maybeSingle();
      projectExists = Boolean(existing?.id);
    }

    if (!projectExists) {
      const { data: created, error: insertError } = await admin
        .from("fc_projects")
        .insert({
          user_id: authUser.id,
          name: businessName,
          report_number: est.reportNumber ?? "",
          business_name: businessName,
          cuit,
          site_name: est.siteName ?? "",
          total_covered_area_m2: est.totalCoveredAreaM2 ?? null,
          address: est.address,
          postal_code: est.postalCode ?? "",
          city: est.city,
          province: est.province,
          activity_description: est.activityDescription,
          art_name: est.artName,
          study_date: est.studyDate,
          sketch_url: est.sketchDataUrl ?? null,
          sectors: project.sectors,
          is_pro_unlocked: false,
        })
        .select("id")
        .single();

      if (insertError || !created?.id) {
        return NextResponse.json(
          { allowed: false, error: "No se pudo registrar el estudio antes de exportar." },
          { status: 500, headers: NO_STORE }
        );
      }
      projectId = created.id as string;
    }

    // 3. Ejecutar función atómica en Postgres (descuenta 1 crédito y desbloquea este estudio)
    const { data: rpcRows, error: rpcError } = await admin.rpc(
      "fc_consume_report_credit",
      {
        p_user_id: authUser.id,
        p_project_id: projectId,
        p_business_name: businessName,
        p_cuit: cuit,
      }
    );

    if (rpcError || !Array.isArray(rpcRows) || rpcRows.length === 0) {
      return NextResponse.json(
        { allowed: false, error: "No se pudo validar tu crédito de informe." },
        { status: 500, headers: NO_STORE }
      );
    }

    const result = rpcRows[0] as {
      allowed: boolean;
      reason: string;
      remaining_credits: number;
    };

    if (!result.allowed) {
      return NextResponse.json(
        {
          allowed: false,
          reason: result.reason,
          remainingCredits: result.remaining_credits,
          error:
            "Ya utilizaste tu crédito anterior. Adquirí un nuevo Pack 1 Informe o suscribite a Profesional Pro para desbloquear este estudio.",
        },
        { status: 402, headers: NO_STORE }
      );
    }

    return NextResponse.json(
      {
        allowed: true,
        reason: result.reason,
        projectId,
        isProUnlocked: true,
        unlockedBusinessName: businessName,
        unlockedCuit: cuit,
        remainingCredits: result.remaining_credits,
      },
      { headers: NO_STORE }
    );
  } catch {
    return NextResponse.json(
      { allowed: false, error: "Error procesando la solicitud de exportación." },
      { status: 500, headers: NO_STORE }
    );
  }
}
