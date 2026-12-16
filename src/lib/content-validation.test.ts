import { describe, expect, it } from "vitest";
import { validateExperience, validateProject } from "@/lib/content-validation";

describe("validateProject", () => {
  const base = { title: " Kebchi ", stack: "Django", description: "Desc", featured: false };

  it("enregistre un lien vide comme null", () => {
    expect(validateProject({ ...base, link: "" })).toEqual({
      ok: true,
      value: { title: "Kebchi", stack: "Django", description: "Desc", link: null, featured: false },
    });
  });

  it("accepte encore le \"#\" d'un ancien onglet admin", () => {
    const result = validateProject({ ...base, link: "#" });
    expect(result.ok && result.value.link).toBeNull();
  });

  it("normalise le lien", () => {
    const result = validateProject({ ...base, link: "https://solairechezsoi.fr" });
    expect(result.ok && result.value.link).toBe("https://solairechezsoi.fr/");
  });

  it("refuse un lien invalide avec son message", () => {
    expect(validateProject({ ...base, link: "pas une url" })).toEqual({ ok: false, error: "Lien invalide." });
  });

  it("exige un titre", () => {
    expect(validateProject({ ...base, title: "  " })).toEqual({ ok: false, error: "title requis." });
  });

  it("refuse un champ trop long", () => {
    expect(validateProject({ ...base, title: "x".repeat(141) }).ok).toBe(false);
  });

  it("ne rend sort_order que s'il est fourni", () => {
    const without = validateProject(base);
    expect(without.ok && "sort_order" in without.value).toBe(false);
    const withOrder = validateProject({ ...base, sort_order: 3 });
    expect(withOrder.ok && withOrder.value.sort_order).toBe(3);
  });

  it("ignore un sort_order non entier et refuse un entier hors bornes", () => {
    const ignored = validateProject({ ...base, sort_order: "3" });
    expect(ignored.ok && "sort_order" in ignored.value).toBe(false);
    expect(validateProject({ ...base, sort_order: -1 })).toEqual({ ok: false, error: "sort_order invalide." });
  });
});

describe("validateExperience", () => {
  const base = { role: "Dev", company: "La Source Jeune", period: "Octobre 2026 – Aujourd'hui", description: "Desc" };

  it("accepte une expérience complète", () => {
    expect(validateExperience(base)).toEqual({ ok: true, value: base });
  });

  it("exige les quatre champs", () => {
    expect(validateExperience({ ...base, period: "" })).toEqual({
      ok: false,
      error: "role, company, period et description requis.",
    });
  });
});
