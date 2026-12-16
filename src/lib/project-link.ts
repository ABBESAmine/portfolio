/**
 * Le lien d'un projet est facultatif. En base, l'absence de lien est `null`.
 * Les anciens projets ont été enregistrés avec `"#"` : il est lu comme une
 * absence de lien, à l'écriture comme à l'affichage.
 */

export type ProjectLinkResult =
  | { ok: true; value: string | null }
  | { ok: false; error: string };

const NO_LINK = new Set(["", "#"]);

/** Valide le lien envoyé par l'admin et le normalise (`https://a.fr` → `https://a.fr/`). */
export function parseProjectLink(input: unknown): ProjectLinkResult {
  if (input === undefined || input === null) return { ok: true, value: null };
  if (typeof input !== "string") return { ok: false, error: "Lien invalide." };
  const trimmed = input.trim();
  if (NO_LINK.has(trimmed)) return { ok: true, value: null };
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, error: "Lien invalide." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, error: "Le protocole du lien doit être http(s)." };
  }
  return { ok: true, value: url.toString() };
}

/** Le lien à afficher, ou `null` si la carte ne doit pas être cliquable. */
export function projectHref(link: string | null | undefined): string | null {
  if (typeof link !== "string") return null;
  const trimmed = link.trim();
  if (NO_LINK.has(trimmed)) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}
