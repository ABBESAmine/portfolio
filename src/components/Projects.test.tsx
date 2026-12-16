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

  it("ne pose aucun visuel pour le client confidentiel", () => {
    const solo = renderToStaticMarkup(
      <Projects initialData={[card("Outil de suivi de projets pour un ingénieur aéronautique", null, true)]} />
    );
    expect(solo).not.toContain("/visuels/");
  });
});
