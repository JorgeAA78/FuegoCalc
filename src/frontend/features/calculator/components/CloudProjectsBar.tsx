"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Cloud,
  Crown,
  FilePlus2,
  FolderOpen,
  Save,
  Trash2,
  CheckCircle2,
  Ticket,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/frontend/lib/supabase/client";
import { usePlan } from "@/frontend/hooks/usePlan";
import type { ProjectData, SectorInput } from "@/shared/types/normativa";

interface SavedCloudProject {
  id: string;
  name: string;
  report_number: string;
  business_name: string;
  cuit: string;
  site_name: string;
  total_covered_area_m2: number | null;
  address: string;
  postal_code: string;
  city: string;
  province: string;
  activity_description: string;
  art_name: string;
  study_date: string;
  sketch_url: string | null;
  sectors: SectorInput[];
  is_pro_unlocked: boolean;
  unlocked_business_name: string | null;
  unlocked_cuit: string | null;
  updated_at: string;
}

interface CloudProjectsBarProps {
  project: ProjectData;
  onLoadProject: (loaded: ProjectData) => void;
  onHydrateProfile: (patch: Partial<ProjectData["professional"]>) => void;
  onNewProject: () => void;
}

export function CloudProjectsBar({
  project,
  onLoadProject,
  onHydrateProfile,
  onNewProject,
}: CloudProjectsBarProps) {
  const { user, subscription, hasActiveSubscription } = usePlan();
  const [cloudProjects, setCloudProjects] = useState<SavedCloudProject[]>([]);
  const [showList, setShowList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;
    const { data, error } = await supabase
      .from("fc_projects")
      .select(
        "id, name, report_number, business_name, cuit, site_name, total_covered_area_m2, address, postal_code, city, province, activity_description, art_name, study_date, sketch_url, sectors, is_pro_unlocked, unlocked_business_name, unlocked_cuit, updated_at"
      )
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(20);

    if (!error && data) {
      setCloudProjects(data as SavedCloudProject[]);
    }
  }, [user]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;
    supabase
      .from("fc_profiles")
      .select("full_name, title, registration_number, company_name, phone, logo_url")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        const patch: Partial<ProjectData["professional"]> = {};
        if (data.full_name) patch.fullName = data.full_name as string;
        if (data.title) patch.title = data.title as string;
        if (data.registration_number)
          patch.registrationNumber = data.registration_number as string;
        if (data.company_name) patch.companyName = data.company_name as string;
        if (data.phone) patch.phone = data.phone as string;
        if (data.logo_url) patch.logoDataUrl = data.logo_url as string;
        if (Object.keys(patch).length > 0) {
          onHydrateProfile(patch);
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleSaveCloud = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;
    setSaving(true);
    setSavedToast(null);
    try {
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          project.id
        );

      const payload = {
        user_id: user.id,
        name: project.establishment.businessName || project.name || "Estudio sin título",
        report_number: project.establishment.reportNumber ?? "",
        business_name: project.establishment.businessName,
        cuit: project.establishment.cuit,
        site_name: project.establishment.siteName ?? "",
        total_covered_area_m2: project.establishment.totalCoveredAreaM2 ?? null,
        address: project.establishment.address,
        postal_code: project.establishment.postalCode ?? "",
        city: project.establishment.city,
        province: project.establishment.province,
        activity_description: project.establishment.activityDescription,
        art_name: project.establishment.artName,
        study_date: project.establishment.studyDate,
        sketch_url: project.establishment.sketchDataUrl ?? null,
        sectors: project.sectors,
      };

      let savedId = project.id;
      if (isUuid) {
        const { error } = await supabase
          .from("fc_projects")
          .update(payload)
          .eq("id", project.id)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("fc_projects")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        savedId = data.id as string;
      }

      await supabase
        .from("fc_profiles")
        .update({
          full_name: project.professional.fullName,
          title: project.professional.title,
          registration_number: project.professional.registrationNumber,
          company_name: project.professional.companyName,
          phone: project.professional.phone,
          logo_url: project.professional.logoDataUrl ?? null,
        })
        .eq("user_id", user.id);

      onLoadProject({ ...project, id: savedId });
      await fetchProjects();
      setSavedToast("Estudio guardado en la nube.");
      setTimeout(() => setSavedToast(null), 3500);
    } catch {
      setSavedToast("No se pudo guardar en la nube. Verificá tu conexión.");
    } finally {
      setSaving(false);
    }
  };

  const handleOpen = (row: SavedCloudProject) => {
    onLoadProject({
      id: row.id,
      name: row.name,
      updatedAt: row.updated_at,
      isProUnlocked: Boolean(row.is_pro_unlocked),
      unlockedBusinessName: row.unlocked_business_name ?? undefined,
      unlockedCuit: row.unlocked_cuit ?? undefined,
      establishment: {
        reportNumber: row.report_number ?? "",
        businessName: row.business_name,
        cuit: row.cuit,
        siteName: row.site_name ?? "",
        totalCoveredAreaM2:
          row.total_covered_area_m2 !== null && row.total_covered_area_m2 !== undefined
            ? Number(row.total_covered_area_m2)
            : undefined,
        address: row.address,
        postalCode: row.postal_code ?? "",
        city: row.city,
        province: row.province,
        activityDescription: row.activity_description,
        artName: row.art_name,
        studyDate: row.study_date,
        sketchDataUrl: row.sketch_url ?? undefined,
      },
      professional: project.professional,
      sectors:
        Array.isArray(row.sectors) && row.sectors.length > 0
          ? row.sectors
          : project.sectors,
    });
    setShowList(false);
  };

  const handleDelete = async (id: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;
    await supabase.from("fc_projects").delete().eq("id", id).eq("user_id", user.id);
    await fetchProjects();
  };

  if (!user) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 shadow-xs">
        <span className="flex items-center gap-2">
          <Cloud className="h-4 w-4 text-slate-400 shrink-0" />
          Tus cambios se guardan localmente en este navegador.{" "}
          <strong className="text-slate-800">Iniciá sesión</strong> para guardar estudios en tu cuenta en la nube.
        </span>
        <Link
          href="/ingresar"
          className="font-bold text-orange-600 hover:text-orange-700"
        >
          Ingresar / Crear cuenta →
        </Link>
      </div>
    );
  }

  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
          <Cloud className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>
            Conectado como <strong>{user.email}</strong>
          </span>

          {hasActiveSubscription ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
              <Crown className="h-3 w-3 text-amber-600" />
              Suscripción Pro activa
            </span>
          ) : subscription.reportCredits > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[11px] font-bold text-orange-800">
              <Ticket className="h-3 w-3 text-orange-600" />
              {subscription.reportCredits} crédito(s) de estudio disponibles
            </span>
          ) : null}

          {project.isProUnlocked && !hasActiveSubscription && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" />
              Estudio Pro desbloqueado
            </span>
          )}

          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" />
              {savedToast}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onNewProject}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Nuevo estudio
          </button>
          <button
            type="button"
            onClick={() => setShowList((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Mis estudios ({cloudProjects.length})
          </button>
          <button
            type="button"
            onClick={handleSaveCloud}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Guardando..." : "Guardar en la nube"}
          </button>
        </div>
      </div>

      {showList && (
        <div className="border-t border-slate-100 pt-2">
          {cloudProjects.length === 0 ? (
            <p className="text-xs text-slate-500 py-1">
              Todavía no guardaste ningún estudio en la nube. Hacé clic en &ldquo;Guardar en la nube&rdquo;.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
              {cloudProjects.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-2 py-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => handleOpen(row)}
                    className="text-left hover:text-orange-600 cursor-pointer min-w-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 truncate">{row.name}</span>
                      {row.is_pro_unlocked && (
                        <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          Pro Desbloqueado
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {Array.isArray(row.sectors) ? row.sectors.length : 0} sector(es) · Actualizado{" "}
                      {new Date(row.updated_at).toLocaleDateString("es-AR")}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(row.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    title="Eliminar estudio"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
