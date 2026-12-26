"use client";

import { Building2, UserCheck, Crown } from "lucide-react";
import type { ProjectData } from "@/types/normativa";
import { usePlan } from "@/hooks/usePlan";

interface ReportMetadataFormProps {
  establishment: ProjectData["establishment"];
  professional: ProjectData["professional"];
  onChangeEstablishment: (patch: Partial<ProjectData["establishment"]>) => void;
  onChangeProfessional: (patch: Partial<ProjectData["professional"]>) => void;
}

export function ReportMetadataForm({
  establishment,
  professional,
  onChangeEstablishment,
  onChangeProfessional,
}: ReportMetadataFormProps) {
  const { isPro } = usePlan();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-orange-600" />
          Datos del Establecimiento (Carátula del Estudio)
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Razón Social / Cliente
            </label>
            <input
              type="text"
              value={establishment.businessName}
              onChange={(e) => onChangeEstablishment({ businessName: e.target.value })}
              placeholder="Ej: Industrias Metalúrgicas S.A."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              CUIT
            </label>
            <input
              type="text"
              value={establishment.cuit}
              onChange={(e) => onChangeEstablishment({ cuit: e.target.value })}
              placeholder="30-XXXXXXXX-X"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-orange-600" />
            Profesional Actuante y Marca Blanca
          </h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            <Crown className="h-3 w-3" />
            {isPro ? "Marca Blanca Activa" : "PDF sin marca de agua en Plan Pro"}
          </span>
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
