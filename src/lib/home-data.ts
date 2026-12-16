import { getSupabasePublic } from "@/lib/supabase-server";
import { listContent } from "@/lib/content-queries";

export type SkillItem = { id: string; name: string; sort_order: number };
export type ExperienceItem = {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  sort_order: number;
};
export type ProjectItem = {
  id: string;
  title: string;
  stack: string;
  description: string;
  /** `null` (ou `"#"` pour les anciens projets) : pas de lien. */
  link: string | null;
  featured: boolean;
  sort_order: number;
};

/**
 * Données de la page d'accueil. Partagée par `/` et par les variantes
 * (`/tapis`, `/zellige`, `/bab`, `/riad`) pour qu'elles comparent la même chose.
 * Fail open : sans Supabase, les sections s'affichent vides.
 */
export async function fetchPageData() {
  try {
    const db = getSupabasePublic();
    const [skillsRes, experiencesRes, projectsRes] = await Promise.all([
      listContent(db, "skills"),
      listContent(db, "experiences"),
      listContent(db, "projects"),
    ]);
    return {
      skills: (skillsRes.data ?? []) as unknown as SkillItem[],
      experiences: (experiencesRes.data ?? []) as unknown as ExperienceItem[],
      projects: (projectsRes.data ?? []) as unknown as ProjectItem[],
    };
  } catch {
    return { skills: [], experiences: [], projects: [] };
  }
}
