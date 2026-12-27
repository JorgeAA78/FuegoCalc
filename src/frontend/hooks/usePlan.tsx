"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getPlanById, type PlanDefinition, type PlanId } from "@/shared/config/plans";
import { getSupabaseBrowserClient } from "@/frontend/lib/supabase/client";

export interface SubscriptionState {
  plan: PlanId;
  planExpiresAt: string | null;
  reportCredits: number;
}

interface PlanContextValue {
  user: User | null;
  authLoading: boolean;
  planId: PlanId;
  plan: PlanDefinition;
  subscription: SubscriptionState;
  hasActiveSubscription: boolean;
  isPro: boolean;
  isDemoModeAllowed: boolean;
  setPlanId: (id: PlanId) => void;
  refreshSubscription: () => Promise<void>;
  signOut: () => Promise<void>;
}

const STORAGE_KEY = "fuegocalc_demo_plan_mode";
const IS_DEV = process.env.NODE_ENV !== "production";

const PlanContext = createContext<PlanContextValue | null>(null);

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [demoPlanId, setDemoPlanId] = useState<PlanId>("FREE");
  const [subscription, setSubscription] = useState<SubscriptionState>({
    plan: "FREE",
    planExpiresAt: null,
    reportCredits: 0,
  });

  const loadSubscriptionFromDb = useCallback(async (userId: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const { data, error } = await supabase
      .from("fc_subscriptions")
      .select("plan, plan_expires_at, report_credits")
      .eq("user_id", userId)
      .maybeSingle();

    if (!error && data) {
      const dbPlan = (data.plan as PlanId) || "FREE";
      const expires = data.plan_expires_at as string | null;
      const isExpired = expires ? new Date(expires) <= new Date() : false;
      const effectivePlan: PlanId =
        dbPlan !== "FREE" && isExpired ? "FREE" : dbPlan;

      setSubscription({
        plan: effectivePlan,
        planExpiresAt: expires,
        reportCredits: Number(data.report_credits ?? 0),
      });
    }
  }, []);

  useEffect(() => {
    if (IS_DEV) {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY) as PlanId | null;
        if (
          saved === "FREE" ||
          saved === "SINGLE_REPORT" ||
          saved === "PRO_MONTHLY" ||
          saved === "PRO_ANNUAL"
        ) {
          setDemoPlanId(saved);
        }
      } catch {
        // ignore
      }
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      const currentUser = data.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        loadSubscriptionFromDb(currentUser.id).finally(() =>
          setAuthLoading(false)
        );
      } else {
        setAuthLoading(false);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const nextUser = session?.user ?? null;
        setUser(nextUser);
        if (nextUser) {
          loadSubscriptionFromDb(nextUser.id);
        } else {
          setSubscription({ plan: "FREE", planExpiresAt: null, reportCredits: 0 });
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [loadSubscriptionFromDb]);

  const setPlanId = (id: PlanId) => {
    if (!IS_DEV) return;
    setDemoPlanId(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore
    }
  };

  const refreshSubscription = async () => {
    if (user) {
      await loadSubscriptionFromDb(user.id);
    }
  };

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSubscription({ plan: "FREE", planExpiresAt: null, reportCredits: 0 });
  };

  // En producción solo vale la suscripción/créditos reales en Supabase.
  // En desarrollo local se permite el override de prueba.
  const hasActiveSubscription =
    subscription.plan === "PRO_MONTHLY" || subscription.plan === "PRO_ANNUAL";
  const hasRealPro = hasActiveSubscription || subscription.reportCredits > 0;
  const effectivePlanId: PlanId = hasRealPro
    ? hasActiveSubscription
      ? subscription.plan
      : "SINGLE_REPORT"
    : IS_DEV
    ? demoPlanId
    : "FREE";

  const plan = getPlanById(effectivePlanId);
  const isPro = effectivePlanId !== "FREE";

  return (
    <PlanContext.Provider
      value={{
        user,
        authLoading,
        planId: effectivePlanId,
        plan,
        subscription,
        hasActiveSubscription,
        isPro,
        isDemoModeAllowed: IS_DEV,
        setPlanId,
        refreshSubscription,
        signOut,
      }}
    >
      {children}
    </PlanContext.Provider>
  );
}

export function usePlan() {
  const ctx = useContext(PlanContext);
  if (!ctx) {
    throw new Error("usePlan debe utilizarse dentro de PlanProvider");
  }
  return ctx;
}
