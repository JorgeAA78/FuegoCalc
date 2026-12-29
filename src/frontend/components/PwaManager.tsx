"use client";

import { useEffect, useState } from "react";
import { Download, Share, Smartphone, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "fuegocalc_pwa_prompt_dismissed_until";

function isDismissedRecently(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    return Number(raw) > Date.now();
  } catch {
    return false;
  }
}

function saveDismissal(days = 14) {
  try {
    const until = Date.now() + days * 24 * 60 * 60 * 1000;
    window.localStorage.setItem(DISMISS_KEY, String(until));
  } catch {
    // ignore storage errors
  }
}

export function PwaManager() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showAndroidBar, setShowAndroidBar] = useState(false);
  const [showIosBar, setShowIosBar] = useState(false);
  const [showIosModal, setShowIosModal] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // 1. Registrar Service Worker para instalación y funcionamiento offline
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Silencioso en caso de bloqueo por política del navegador
        });
    }

    // 2. Estado de conexión en tiempo real
    const syncOnlineStatus = () => setIsOffline(!navigator.onLine);
    syncOnlineStatus();
    window.addEventListener("online", syncOnlineStatus);
    window.addEventListener("offline", syncOnlineStatus);

    // 3. Si ya corre instalada en modo standalone, no mostrar avisos de instalación
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

    if (!isStandalone && !isDismissedRecently()) {
      const ua = window.navigator.userAgent;
      const isIos =
        /iPad|iPhone|iPod/i.test(ua) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);

      if (isIos && isSafari) {
        setShowIosBar(true);
      }
    }

    // 4. Capturar evento nativo de instalación en Android / Chrome / Edge
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      if (isStandalone || isDismissedRecently()) return;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowAndroidBar(true);
    };

    const onAppInstalled = () => {
      setShowAndroidBar(false);
      setShowIosBar(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("online", syncOnlineStatus);
      window.removeEventListener("offline", syncOnlineStatus);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowAndroidBar(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    saveDismissal(14);
    setShowAndroidBar(false);
    setShowIosBar(false);
    setShowIosModal(false);
  };

  return (
    <>
      {isOffline && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs font-medium text-amber-900 flex items-center justify-center gap-2">
          <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-700" />
          <span>
            Sin conexión · <strong>Modo offline activo</strong>: podés seguir calculando y tus datos se guardan en el dispositivo.
          </span>
        </div>
      )}

      {showAndroidBar && (
        <div className="bg-slate-900 text-white border-b border-slate-800 px-4 py-2">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs min-w-0">
              <Smartphone className="h-4 w-4 text-orange-400 shrink-0" />
              <span className="truncate">
                Instalá <strong>FuegoCalc</strong> como App para usar la calculadora incluso sin señal.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-500 transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Instalar
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Cerrar aviso de instalación"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showIosBar && !showAndroidBar && (
        <div className="bg-slate-900 text-white border-b border-slate-800 px-4 py-2">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs min-w-0">
              <Smartphone className="h-4 w-4 text-orange-400 shrink-0" />
              <span className="truncate">
                Usá <strong>FuegoCalc</strong> como App en tu iPhone (con modo offline).
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowIosModal(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-500 transition-colors cursor-pointer"
              >
                Cómo instalar
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Cerrar aviso de instalación"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showIosModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Instalar FuegoCalc en iPhone"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icons/icon-192.png"
                  alt="FuegoCalc"
                  className="h-10 w-10 rounded-xl shadow-xs"
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Instalar FuegoCalc en iPhone
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Acceso directo a pantalla completa y modo offline
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs text-slate-700">
              <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-600 text-[11px] font-bold text-white">
                  1
                </span>
                <span>
                  Tocá el botón <strong>Compartir</strong>{" "}
                  <Share className="inline h-3.5 w-3.5 text-sky-600 -mt-0.5" /> en la barra inferior de Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-600 text-[11px] font-bold text-white">
                  2
                </span>
                <span>
                  Deslizá hacia abajo y tocá <strong>&ldquo;Agregar a inicio&rdquo;</strong> (Add to Home Screen) y luego <strong>Agregar</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIosModal(false)}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
