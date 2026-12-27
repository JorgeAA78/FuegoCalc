"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Building2,
  UserCheck,
  Crown,
  Lock,
  ImagePlus,
  Trash2,
} from "lucide-react";
import type { ProjectData } from "@/shared/types/normativa";
import { usePlan } from "@/frontend/hooks/usePlan";

interface ReportMetadataFormProps {
  establishment: ProjectData["establishment"];
  professional: ProjectData["professional"];
  isUnlockedByCredit?: boolean;
  onChangeEstablishment: (patch: Partial<ProjectData["establishment"]>) => void;
  onChangeProfessional: (patch: Partial<ProjectData["professional"]>) => void;
}

/**
 * Redimensiona y optimiza el logo en cliente (máx. 320x120 PNG) para incrustarlo
 * con nitidez en PDF/Word y guardarlo liviano en Supabase/localStorage.
 */
function resizeLogoToPngDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Formato de imagen no válido."));
      img.onload = () => {
        const maxW = 320;
        const maxH = 120;
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("No se pudo procesar la imagen."));
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ReportMetadataForm({
  establishment,
  professional,
  isUnlockedByCredit = false,
  onChangeEstablishment,
  onChangeProfessional,
}: ReportMetadataFormProps) {
  const { isPro, hasActiveSubscription, isDemoModeAllowed, subscription } = usePlan();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const lockIdentity = isUnlockedByCredit && !hasActiveSubscription;
  const isLocalDemoPro =
    isDemoModeAllowed &&
    isPro &&
    !hasActiveSubscription &&
    subscription.reportCredits === 0;
  const canUseCustomLogo = hasActiveSubscription || isLocalDemoPro;

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setLogoError("Subí una imagen en formato PNG, JPG o WEBP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError("El archivo supera los 2 MB. Usá una imagen más liviana.");
      return;
    }

    try {
      const dataUrl = await resizeLogoToPngDataUrl(file);
      onChangeProfessional({ logoDataUrl: dataUrl });
    } catch {
      setLogoError("No se pudo procesar el logo. Probá con otro archivo PNG o JPG.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-orange-600" />
          Datos del Establecimiento (Carátula del Estudio)
        </h3>
        {lockIdentity && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <Lock className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
            <span>
              Este estudio fue desbloqueado con <strong>1 crédito (Pack 1 Informe)</strong>. Podés
              re-descargar el PDF Marca Blanca y ajustar materiales o cálculos sin costo extra;
              la Razón Social y el CUIT quedan fijados a este establecimiento. Para otro cliente,
              creá un <strong>Nuevo estudio</strong>.
            </span>
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Razón Social / Cliente
            </label>
            <input
              type="text"
              disabled={lockIdentity}
              value={establishment.businessName}
              onChange={(e) => onChangeEstablishment({ businessName: e.target.value })}
              placeholder="Ej: Industrias Metalúrgicas S.A."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              CUIT
            </label>
            <input
              type="text"
              disabled={lockIdentity}
              value={establishment.cuit}
              onChange={(e) => onChangeEstablishment({ cuit: e.target.value })}
              placeholder="30-XXXXXXXX-X"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-600"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Domicilio del Establecimiento
            </label>
            <input
              type="text"
              value={establishment.address}
              onChange={(e) => onChangeEstablishment({ address: e.target.value })}
              placeholder="Calle y altura"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Localidad
            </label>
            <input
              type="text"
              value={establishment.city}
              onChange={(e) => onChangeEstablishment({ city: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Provincia
            </label>
            <input
              type="text"
              value={establishment.province}
              onChange={(e) => onChangeEstablishment({ province: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ART (Aseguradora de Riesgos del Trabajo)
            </label>
            <input
              type="text"
              value={establishment.artName}
              onChange={(e) => onChangeEstablishment({ artName: e.target.value })}
              placeholder="Ej: Galeno ART / Prevención ART"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fecha del Estudio
            </label>
            <input
              type="date"
              value={establishment.studyDate}
              onChange={(e) => onChangeEstablishment({ studyDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Descripción de la Actividad
            </label>
            <input
              type="text"
              value={establishment.activityDescription}
              onChange={(e) =>
                onChangeEstablishment({ activityDescription: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-orange-600" />
            Profesional Actuante y Marca Blanca
          </h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            <Crown className="h-3 w-3" />
            {canUseCustomLogo
              ? "Marca Blanca + Logo Activo"
              : isPro
              ? "PDF sin marca de agua activo"
              : "PDF sin marca de agua en Pack 1 o Pro"}
          </span>
        </div>

        {/* Carga de Logo Empresarial (exclusivo Pro Mensual y Estudio Anual) */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <ImagePlus className="h-4 w-4 text-orange-600" />
                Logo Empresarial / de tu Estudio (PDF y Word)
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Aparece en el encabezado oficial de tus Estudios de Carga de Fuego (PNG/JPG transparente o fondo blanco).
              </p>
            </div>
            {!canUseCustomLogo && (
              <Link
                href="/planes"
                className="inline-flex items-center gap-1 rounded-lg bg-amber-100 border border-amber-300 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-200"
              >
                <Lock className="h-3 w-3" />
                Exclusivo Pro / Anual
              </Link>
            )}
          </div>

          {canUseCustomLogo ? (
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {professional.logoDataUrl ? (
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={professional.logoDataUrl}
                    alt="Logo del estudio"
                    className="max-h-12 max-w-[160px] object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => onChangeProfessional({ logoDataUrl: undefined })}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    title="Quitar logo"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-xs text-slate-500">
                  Sin logo cargado todavía
                </div>
              )}

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600 transition-colors cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  {professional.logoDataUrl ? "Cambiar logo" : "Subir logo empresarial"}
                </button>
                <p className="mt-1 text-[10px] text-slate-500">
                  PNG, JPG o WEBP (máx. 2 MB). Se ajusta automáticamente al encabezado.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-2 rounded-lg border border-dashed border-amber-300 bg-amber-50/60 px-3 py-2.5 text-xs text-amber-900">
              Suscribite al plan <strong>Profesional Pro</strong> o <strong>Estudio Anual</strong> para
              incluir tu propio logo empresarial en todos tus informes PDF y Word editables.
            </div>
          )}

          {logoError && (
            <p className="mt-2 text-xs font-semibold text-rose-600">{logoError}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre y Apellido del Profesional
            </label>
            <input
              type="text"
              value={professional.fullName}
              onChange={(e) => onChangeProfessional({ fullName: e.target.value })}
              placeholder="Ej: Lic. Juan Pérez"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Título Habilitante
            </label>
            <input
              type="text"
              value={professional.title}
              onChange={(e) => onChangeProfessional({ title: e.target.value })}
              placeholder="Lic. en Higiene y Seguridad en el Trabajo"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Matrícula Profesional Nº
            </label>
            <input
              type="text"
              value={professional.registrationNumber}
              onChange={(e) =>
                onChangeProfessional({ registrationNumber: e.target.value })
              }
              placeholder="Ej: COPHISEMA / OPDS / CPSH Nº 12345"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Estudio / Consultora (Encabezado Marca Blanca)
            </label>
            <input
              type="text"
              value={professional.companyName}
              onChange={(e) => onChangeProfessional({ companyName: e.target.value })}
              placeholder="Ej: Consultora Integral HyS"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Profesional
            </label>
            <input
              type="email"
              value={professional.email}
              onChange={(e) => onChangeProfessional({ email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teléfono / WhatsApp
            </label>
            <input
              type="text"
              value={professional.phone}
              onChange={(e) => onChangeProfessional({ phone: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
