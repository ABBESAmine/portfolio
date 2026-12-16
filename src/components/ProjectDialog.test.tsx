import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { linkLabel, ProjectDialog, stackItems } from "@/components/ProjectDialog";

const render = (link: string | null, title = "Solaire chez soi") =>
  renderToStaticMarkup(
    <ProjectDialog
      project={{
        title,
        stack: "Astro, TypeScript , ",
        description: "Ligne 1\nLigne 2 avec un texte complet, non tronqué.",
        link,
      }}
      onClose={() => {}}
    />
  );

describe("ProjectDialog", () => {
  it("ouvre le site dans un nouvel onglet, sans fuite de l'opener", () => {
    const html = render("https://solairechezsoi.fr/");
    expect(html).toContain('href="https://solairechezsoi.fr/"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("Voir le site");
  });

  it.each([null, "#"])("n'affiche aucun lien quand le projet n'en a pas (%j)", (link) => {
    expect(render(link)).not.toContain("<a ");
  });

  it("montre la description complète", () => {
    expect(render(null)).toContain("Ligne 2 avec un texte complet, non tronqué.");
  });

  it.each([
    ["Jarvis — serveur d'agents IA auto-hébergé", "/visuels/maisonnee.webp"],
    ["Flipper HETIC — flipper physique connecté", "/visuels/flipper-plateau.webp"],
  ])("montre l'image de %s en pleine résolution, sans la rogner", (title, file) => {
    const html = render(null, title);
    const img = html.match(/<img[^>]*>/)?.[0] ?? "";
    // Le fichier d'origine, pas une version /_next/image réduite et recompressée.
    expect(img).toContain(`src="${file}"`);
    expect(img).not.toContain("/_next/image");
    expect(html).toContain("aspect-[43/20]");
  });

  it("est un dialogue nommé par le titre du projet", () => {
    const html = render(null);
    expect(html).toMatch(/<dialog[^>]*aria-labelledby="project-dialog-title"/);
    expect(html).toContain('id="project-dialog-title"');
  });
});

describe("linkLabel", () => {
  it.each([
    ["https://github.com/flipperhetic/flipper-hetic", "Voir le code"],
    ["https://play.google.com/store/apps/details?id=fr.lewaqf.app", "Voir sur le Play Store"],
    ["https://www.solairechezsoi.fr/", "Voir le site"],
  ])("%s → %s", (href, label) => {
    expect(linkLabel(href)).toBe(label);
  });
});

describe("stackItems", () => {
  it("découpe la stack et ignore les vides", () => {
    expect(stackItems("Astro, TypeScript , ")).toEqual(["Astro", "TypeScript"]);
  });
});
