import type { PlanId } from "@/shared/config/plans";
import type { ProjectData } from "@/shared/types/normativa";

export interface CheckoutResponse {
  ok?: boolean;
  mode?: "live" | "demo";
  checkoutType?: "one_time" | "subscription";
  initPoint?: string;
  message?: string;
  error?: string;
}

export async function createCheckoutRequest(payload: {
  planId: Exclude<PlanId, "FREE">;
  payerEmail: string;
}): Promise<{ ok: boolean; status: number; data: CheckoutResponse }> {
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as CheckoutResponse;
  return { ok: res.ok, status: res.status, data };
}

export interface ConsumeCreditResponse {
  allowed?: boolean;
  reason?: string;
  projectId?: string;
  isProUnlocked?: boolean;
  unlockedBusinessName?: string;
  unlockedCuit?: string;
  remainingCredits?: number;
  error?: string;
}

export async function consumeReportCreditRequest(
  project: Pick<ProjectData, "id" | "name" | "establishment" | "sectors">,
  format: "pdf" | "word" = "pdf"
): Promise<{ ok: boolean; status: number; data: ConsumeCreditResponse }> {
  const res = await fetch("/api/credits/consume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project, format }),
  });
  const data = (await res.json()) as ConsumeCreditResponse;
  return { ok: res.ok, status: res.status, data };
}

export interface LeadSubmitPayload {
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  city?: string;
  province?: string;
  extinguishersQty: number;
  fireResistanceReq?: string;
  needsSprinklers: boolean;
  needsDetectors: boolean;
  notes?: string;
}

export async function submitEquipmentLeadRequest(
  payload: LeadSubmitPayload
): Promise<{ ok: boolean; data: { ok?: boolean; message?: string; error?: string } }> {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
  return { ok: res.ok, data };
}
