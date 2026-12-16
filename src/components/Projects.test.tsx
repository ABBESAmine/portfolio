import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Projects } from "@/components/Projects";

const card = (title: string, link: string | null, featured = false) => ({
  title,
  stack: "Stack",
  description: "Description",
  link,
  featured,
});

describe("Projects", () => {
  const html = renderToStaticMarkup(
    <Projects
      initialData={[
        card("Navigation multi-bâtiments à l'ESPCI", "#", true),
        card("Portfolio", null),
        card("Solaire chez soi", "https://solairechezsoi.fr/"),
        card("Outil de suivi de projets pour un ingénieur aéronautique", null),
      ]}
    />
  );

  it("n'affiche aucun lien mort", () => {
    expect(html).not.toContain('href="#"');
    expect(html).not.toMatch(/href=""/);
  });

  it("ouvre chaque projet dans une fiche plutôt que de quitter la page", () => {
    expect(html).not.toContain("<a ");
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(4);
  });

  it("affiche quand même les projets sans lien", () => {
    expect(html).toContain("Navigation multi-bâtiments");
    expect(html).toContain("Portfolio");
  });

  it("pose le visuel du projet en arrière-plan", () => {
    expect(html).toContain("solaire-soleil.svg");
    expect(html).toContain("/visuels/espci.png");
  });

  it("agrandit le visuel de coin sur la carte en vedette", () => {
    const featured = renderToStaticMarkup(
      <Projects initialData={[card("Solaire chez soi", null, true), card("Solaire chez soi bis", null)]} />
    );
    const suns = featured.match(/<img[^>]*solaire-soleil\.svg[^>]*>/g) ?? [];
    expect(suns).toHaveLength(2);
    expect(suns[0]).toContain("h-80 w-80");
    expect(suns[1]).toContain("h-44 w-44");
  });

  it("ne pose aucun visuel pour le client confidentiel", () => {
    const solo = renderToStaticMarkup(
      <Projects initialData={[card("Outil de suivi de projets pour un ingénieur aéronautique", null, true)]} />
    );
    expect(solo).not.toContain("/visuels/");
  });
});
