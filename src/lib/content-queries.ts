import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Lecture des listes du CMS, partagée par les routes GET et la page d'accueil
 * pour que l'ordre soit le même partout.
 *
 * L'admin n'envoie pas de `sort_order` : toutes les lignes valent 0 et l'ordre
 * serait celui, indéfini, du stockage. `created_at` départage : la plus récente
 * en premier pour les expériences et les projets, l'ordre d'ajout pour les
 * compétences. Un `sort_order` posé à la main reste prioritaire.
 */
const LISTS = {
  skills: {
    columns: "id, name, sort_order",
    newestFirst: false,
  },
  experiences: {
    columns: "id, role, company, period, description, sort_order",
    newestFirst: true,
  },
  projects: {
    columns: "id, title, stack, description, link, featured, sort_order",
    newestFirst: true,
  },
} as const;

export type ContentTable = keyof typeof LISTS;

export function listContent(db: SupabaseClient, table: ContentTable) {
  const { columns, newestFirst } = LISTS[table];
  return db
    .from(table)
    .select(columns)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: !newestFirst });
}
