"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame,
  Crown,
  Calculator,
  BookOpen,
  Sparkles,
  LogIn,
  LogOut,
  UserCircle2,
} from "lucide-react";
import { usePlan } from "@/frontend/hooks/usePlan";
import { cn } from "@/shared/utils/formatters";

const NAV_LINKS = [
  { href: "/", label: "Inicio", mobileLabel: "Inicio", icon: Flame },
  { href: "/calculadora", label: "Calculadora", mobileLabel: "Calculadora", icon: Calculator },
  { href: "/tablas", label: "Tablas Normativas", mobileLabel: "Tablas", icon: BookOpen },
  { href: "/planes", label: "Planes", mobileLabel: "Planes", icon: Crown },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isPro, isDemoModeAllowed, setPlanId, signOut } = usePlan();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600 text-white shadow-sm">
            <Flame className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight text-slate-900">
              Fuego<span className="text-orange-600">Calc</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              Dec. 351/79 · Anexo VII Cap. 18
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-orange-50 text-orange-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Switch de demo visible únicamente en desarrollo local */}
          {isDemoModeAllowed && (
            <button
              type="button"
              onClick={() => setPlanId(isPro ? "FREE" : "PRO_MONTHLY")}
              title="Solo visible en desarrollo local"
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                isPro
                  ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
              )}
            >
              {isPro ? (
                <>
                  <Crown className="h-3.5 w-3.5 text-amber-600" />
                  Modo Pro (Local)
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-orange-600" />
                  Probar Pro (Local)
                </>
              )}
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-1.5">
              <span
                title={user.email}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 max-w-[170px] truncate"
              >
                <UserCircle2 className="h-4 w-4 text-orange-600 shrink-0" />
                <span className="truncate">{user.email}</span>
              </span>
              <button
                type="button"
                onClick={() => signOut()}
                title="Cerrar sesión"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Salir</span>
              </button>
            </div>
          ) : (
            <Link
              href="/ingresar"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              Ingresar
            </Link>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <div className="grid grid-cols-4 md:hidden border-t border-slate-100 bg-slate-50 px-1 py-1">
        {NAV_LINKS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[40px] items-center justify-center rounded-lg px-1.5 py-1 text-xs font-semibold transition-colors",
                active ? "bg-orange-100 text-orange-700" : "text-slate-600"
              )}
            >
              {item.mobileLabel}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
