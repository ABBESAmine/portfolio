import type { LucideIcon } from "lucide-react";
import { Cable, MonitorSmartphone, Newspaper, Webhook } from "lucide-react";

/**
 * Les visuels d'arrière-plan des cartes, choisis d'après le contenu saisi dans
 * l'admin (nom, entreprise, titre). Rien en base : un contenu sans visuel
 * connu s'affiche simplement sans.
 *
 * - `mark` : un logo blanc sur transparent, posé en masque et teinté par le
 *   thème (aucune couleur de marque dans la charte du site).
 * - `picture` : une image en couleur (capture, illustration), estompée.
 *   `vivid` : moins estompée, pour une image sombre qui disparaîtrait sinon.
 * - `zellige` : le motif du site lui-même, pour le projet Portfolio.
 */

export type Mark = { kind: "mark"; src: string; label: string; ratio: number };
export type Picture = { kind: "picture"; src: string; placement: "cover" | "corner"; vivid?: boolean };
export type Zellige = { kind: "zellige" };
export type Visual = Mark | Picture | Zellige;

/** Largeur / hauteur des fichiers de public/visuels, pour réserver la place du masque. */
const MARKS = {
  espci: { kind: "mark", src: "/visuels/espci.png", label: "ESPCI Paris", ratio: 800 / 228 },
  kebchi: { kind: "mark", src: "/visuels/kebchi.png", label: "Kebchi", ratio: 202 / 271 },
  lewaqf: { kind: "mark", src: "/visuels/lewaqf.png", label: "Le Waqf", ratio: 203 / 125 },
} satisfies Record<string, Mark>;

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Les logos d'une entreprise. La Source Jeune n'a pas de logo public : sa carte
 * montre les deux plateformes sur lesquelles porte la mission.
 */
export function companyMarks(company: string): Mark[] {
  const c = normalize(company);
  if (c.includes("espci")) return [MARKS.espci];
  if (c.includes("source jeune") || c.includes("kebchi") || c.includes("waqf")) {
    return [MARKS.kebchi, MARKS.lewaqf];
  }
  return [];
}

export function projectVisual(title: string): Visual | null {
  const t = normalize(title);
  if (t.includes("solaire")) return { kind: "picture", src: "/visuels/solaire-soleil.svg", placement: "corner" };
  if (t.includes("flipper"))
    return { kind: "picture", src: "/visuels/flipper-backglass.webp", placement: "cover", vivid: true };
  if (t.includes("jarvis") || t.includes("maisonnee")) {
    return { kind: "picture", src: "/visuels/maisonnee.webp", placement: "cover" };
  }
  if (t.includes("kebchi")) return MARKS.kebchi;
  if (t.includes("waqf")) return MARKS.lewaqf;
  if (t.includes("espci") || t.includes("batiment") || t.includes("logement etudiant")) return MARKS.espci;
  if (t.includes("portfolio")) return { kind: "zellige" };
  return null;
}

/**
 * Les logos de techno sont des SVG de Simple Icons (CC0) copiés dans
 * public/visuels/stack et posés en masque : ils ne pèsent rien dans le JS.
 */
export type SkillIcon = { kind: "brand"; src: string } | { kind: "glyph"; Icon: LucideIcon };

const brand = (slug: string): SkillIcon => ({ kind: "brand", src: `/visuels/stack/${slug}.svg` });

const SKILLS: Record<string, SkillIcon> = {
  react: brand("react"),
  "next.js": brand("nextdotjs"),
  nextjs: brand("nextdotjs"),
  typescript: brand("typescript"),
  "tailwind css": brand("tailwindcss"),
  tailwind: brand("tailwindcss"),
  "node.js": brand("nodedotjs"),
  nodejs: brand("nodedotjs"),
  postgresql: brand("postgresql"),
  supabase: brand("supabase"),
  gsap: brand("gsap"),
  git: brand("git"),
  "three.js": brand("threedotjs"),
  javascript: brand("javascript"),
  "html / css": brand("html5"),
  html: brand("html5"),
  python: brand("python"),
  django: brand("django"),
  flutter: brand("flutter"),
  firebase: brand("firebase"),
  stripe: brand("stripe"),
  "google analytics 4": brand("googleanalytics"),
  "google analytics": brand("googleanalytics"),
  astro: brand("astro"),
  vite: brand("vite"),
  mysql: brand("mysql"),
  linux: brand("linux"),
  // Sans logo de marque : une icône générique.
  spip: { kind: "glyph", Icon: Newspaper },
  websocket: { kind: "glyph", Icon: Cable },
  "api rest": { kind: "glyph", Icon: Webhook },
  "responsive design": { kind: "glyph", Icon: MonitorSmartphone },
};

export function skillIcon(name: string): SkillIcon | null {
  return SKILLS[normalize(name).trim().replace(/\s+/g, " ")] ?? null;
}
