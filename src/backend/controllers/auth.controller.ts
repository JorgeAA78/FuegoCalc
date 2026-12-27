import "server-only";

import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/backend/config/supabase/server";

function sanitizeRedirectPath(rawNext: string | null): string {
  if (!rawNext) return "/calculadora";
  // Prevenir Open Redirect (bloquear //evil.com, https://..., backslashes)
  if (
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.includes("\\") ||
    rawNext.includes("@")
  ) {
    return "/calculadora";
  }
  return rawNext;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const safeNext = sanitizeRedirectPath(searchParams.get("next"));

  if (code) {
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${safeNext}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/ingresar?error=auth_callback`);
}
