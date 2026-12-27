import "server-only";

export type N8nEventType =
  | "payment.approved"
  | "report.exported"
  | "lead.equipment_quote";

export interface N8nWebhookPayload {
  event: N8nEventType;
  timestamp: string;
  data: Record<string, unknown>;
}

/**
 * Despachador de eventos hacia n8n (emails automáticos, CRM, facturación, derivación de leads B2B).
 * Ejecuta exclusivamente en Backend.
 */
export async function dispatchN8nEvent(
  event: N8nEventType,
  data: Record<string, unknown>
): Promise<{ sent: boolean; reason?: string }> {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const apiKey = process.env.N8N_API_KEY;

  if (!webhookUrl || webhookUrl.includes("tu-instancia-n8n.com")) {
    return {
      sent: false,
      reason: "N8N_WEBHOOK_URL no configurado (modo local).",
    };
  }

  const payload: N8nWebhookPayload = {
    event,
    timestamp: new Date().toISOString(),
    data,
  };

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { "x-api-key": apiKey } : {}),
      },
      body: JSON.stringify(payload),
    });

    return { sent: res.ok, reason: res.ok ? undefined : `HTTP ${res.status}` };
  } catch (error) {
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "Error de red con n8n",
    };
  }
}
