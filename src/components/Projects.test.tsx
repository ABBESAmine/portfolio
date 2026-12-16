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
        card("Navigation multi-bâtiments", "#", true),
        card("Portfolio", null),
        card("Solaire chez soi", "https://solairechezsoi.fr/"),
      ]}
    />
  );

  it("n'affiche aucun lien mort", () => {
    expect(html).not.toContain('href="#"');
    expect(html).not.toMatch(/href=""/);
  });

  it("garde le lien d'un projet qui en a un", () => {
    expect(html).toContain('href="https://solairechezsoi.fr/"');
    expect(html.match(/<a /g)).toHaveLength(1);
  });

  it("affiche quand même les projets sans lien", () => {
    expect(html).toContain("Navigation multi-bâtiments");
    expect(html).toContain("Portfolio");
  });
});
