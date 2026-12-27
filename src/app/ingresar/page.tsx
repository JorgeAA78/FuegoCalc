"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Flame, LogIn, UserPlus, CheckCircle2, AlertCircle } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { usePlan } from "@/hooks/usePlan";

export default function IngresarPage() {
  const router = useRouter();
  const { user, signOut } = usePlan();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFeedback({
        type: "error",
        text: "Supabase no está configurado en las variables de entorno.",
      });
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${(
              process.env.NEXT_PUBLIC_APP_URL || window.location.origin
            ).replace(/\/+$/, "")}/auth/callback`,
          },
        });

        if (error) {
          setFeedback({ type: "error", text: error.message });
          return;
        }

        // Supabase devuelve identities vacío si el email ya estaba registrado
        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setMode("login");
          setFeedback({
            type: "error",
            text: "Este correo ya está registrado. Ingresá desde la pestaña 'Iniciar sesión' con tu contraseña.",
          });
          return;
        }

        if (data.session) {
          router.push("/calculadora");
          router.refresh();
        } else {
          setFeedback({
            type: "success",
            text: "Cuenta creada. Revisá tu casilla de correo (y Spam) para confirmar tu email e iniciar sesión.",
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setFeedback({
            type: "error",
            text:
              error.message === "Invalid login credentials"
                ? "Email o contraseña incorrectos."
                : error.message,
          });
          return;
        }

        router.push("/calculadora");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Sesión iniciada</h1>
          <p className="text-sm text-slate-600">
            Ingresaste como <strong>{user.email}</strong>
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/calculadora"
              className="rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-500"
            >
              Ir a la Calculadora
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="text-center mb-6">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-orange-600 text-white mb-3">
            <Flame className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {mode === "login" ? "Ingresar a FuegoCalc" : "Crear cuenta gratuita"}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Guardá tus estudios de carga de fuego en la nube y gestioná tus planes.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setFeedback(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
              mode === "login"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setFeedback(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
              mode === "register"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Registrarme
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre y Apellido
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej: Lic. Juan Pérez"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="profesional@estudiohys.com.ar"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-xl border p-3 text-xs flex items-start gap-2 ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white hover:bg-orange-500 transition-colors cursor-pointer disabled:opacity-60"
          >
            {mode === "login" ? (
              <>
                <LogIn className="h-4 w-4" />
                {loading ? "Ingresando..." : "Ingresar"}
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                {loading ? "Creando cuenta..." : "Crear cuenta"}
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-slate-500">
          Al continuar aceptás los{" "}
          <Link href="/terminos" className="underline hover:text-orange-600">
            Términos y Condiciones
          </Link>{" "}
          y la{" "}
          <Link href="/privacidad" className="underline hover:text-orange-600">
            Política de Privacidad
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
