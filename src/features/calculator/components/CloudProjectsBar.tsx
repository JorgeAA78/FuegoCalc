"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Cloud, FolderOpen, Save, Trash2, CheckCircle2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { usePlan } from "@/hooks/usePlan";
import type { ProjectData, SectorInput } from "@/types/normativa";

interface SavedCloudProject {
  id: string;
  name: string;
  business_name: string;
  cuit: string;
  address: string;
  city: string;
  province: string;
  activity_description: string;
  art_name: string;
  study_date: string;
  sectors: SectorInput[];
  updated_at: string;
}

interface CloudProjectsBarProps {
  project: ProjectData;
  onLoadProject: (loaded: ProjectData) => void;
}

export function CloudProjectsBar({
  project,
  onLoadProject,
}: CloudProjectsBarProps) {
  const { user } = usePlan();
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
        "id, name, business_name, cuit, address, city, province, activity_description, art_name, study_date, sectors, updated_at"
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
        business_name: project.establishment.businessName,
        cuit: project.establishment.cuit,
        address: project.establishment.address,
        city: project.establishment.city,
        province: project.establishment.province,
        activity_description: project.establishment.activityDescription,
        art_name: project.establishment.artName,
        study_date: project.establishment.studyDate,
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

      // Actualizar también perfil profesional en fc_profiles
      await supabase
        .from("fc_profiles")
        .update({
          full_name: project.professional.fullName,
          title: project.professional.title,
          registration_number: project.professional.registrationNumber,
          company_name: project.professional.companyName,
          phone: project.professional.phone,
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
      establishment: {
        businessName: row.business_name,
        cuit: row.cuit,
        address: row.address,
        city: row.city,
        province: row.province,
        activityDescription: row.activity_description,
        artName: row.art_name,
        studyDate: row.study_date,
      },
      professional: project.professional,
      sectors: Array.isArray(row.sectors) && row.sectors.length > 0 ? row.sectors : project.sectors,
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
          <Cloud className="h-4 w-4 text-slate-400" />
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
        <div className="flex items-center gap-2 text-xs text-slate-700">
          <Cloud className="h-4 w-4 text-emerald-600" />
          <span>
            Conectado como <strong>{user.email}</strong>
          </span>
          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" />
              {savedToast}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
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
                    <div className="font-bold text-slate-900 truncate">{row.name}</div>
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
