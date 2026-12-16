import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { companyMarks, projectVisual, skillIcon, type Visual } from "@/lib/visuals";

/** Les compétences en ligne au 16/12/2026. */
const SKILLS = [
  "React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL", "Supabase", "GSAP",
  "API REST", "Git", "Three.js", "JavaScript", "HTML / CSS", "Responsive Design", "SPIP", "Python",
  "Django", "Flutter", "Firebase", "Stripe", "Google Analytics 4", "Astro", "Vite", "WebSocket",
  "MySQL", "Linux",
];

function src(visual: Visual | null): string | null {
  return visual && "src" in visual ? visual.src : visual?.kind ?? null;
}

describe("skillIcon", () => {
  it.each(SKILLS)("trouve une icône pour %s", (name) => {
    expect(skillIcon(name)).not.toBeNull();
  });

  it("ignore la casse et les espaces", () => {
    expect(skillIcon("  next.JS ")).toEqual(skillIcon("Next.js"));
  });

  it("pointe vers des logos qui existent", () => {
    for (const name of SKILLS) {
      const icon = skillIcon(name);
      if (icon?.kind === "brand") expect(existsSync(join(process.cwd(), "public", icon.src))).toBe(true);
    }
  });

  it("n'invente rien pour une compétence inconnue", () => {
    expect(skillIcon("Cobol")).toBeNull();
  });
});

describe("companyMarks", () => {
  it("met le logo de l'ESPCI", () => {
    expect(companyMarks("ESPCI Paris").map((m) => m.label)).toEqual(["ESPCI Paris"]);
  });

  it("met Kebchi et le Waqf pour La Source Jeune", () => {
    expect(companyMarks("La Source Jeune (Kebchi, Le Waqf)").map((m) => m.label)).toEqual(["Kebchi", "Le Waqf"]);
  });

  it("ne met rien pour une entreprise inconnue", () => {
    expect(companyMarks("Client confidentiel")).toEqual([]);
  });
});

describe("projectVisual", () => {
  it.each([
    ["Solaire chez soi — comparateur de kits solaires et de batteries", "/visuels/solaire-soleil.svg"],
    ["Flipper HETIC — flipper physique connecté", "/visuels/flipper-backglass.webp"],
    ["Jarvis — serveur d'agents IA auto-hébergé", "/visuels/maisonnee.webp"],
    ["Kebchi — contrôle de la mesure d'audience", "/visuels/kebchi.png"],
    ["Le Waqf — site web de dons", "/visuels/lewaqf.png"],
    ["Le Waqf — application mobile", "/visuels/lewaqf.png"],
    ["Navigation multi-bâtiments à l'ESPCI", "/visuels/espci.png"],
    ["Gestion des demandes de logement étudiant", "/visuels/espci.png"],
    ["Portfolio", "zellige"],
  ])("%s → %s", (title, expected) => {
    expect(src(projectVisual(title))).toBe(expected);
  });

  it("estompe moins le backglass du flipper, sombre, que la maisonnée", () => {
    expect(projectVisual("Flipper HETIC")).toMatchObject({ vivid: true });
    expect(projectVisual("Jarvis")).not.toHaveProperty("vivid");
  });

  it("ne met rien pour le projet du client confidentiel", () => {
    expect(projectVisual("Outil de suivi de projets pour un ingénieur aéronautique")).toBeNull();
  });

  it("pointe vers des fichiers qui existent", () => {
    const files = [
      ...["Solaire", "Flipper", "Jarvis", "Kebchi", "Waqf", "ESPCI"].map((t) => src(projectVisual(t))),
      ...companyMarks("La Source Jeune").map((m) => m.src),
    ];
    for (const file of files) {
      expect(existsSync(join(process.cwd(), "public", String(file)))).toBe(true);
    }
  });
});
