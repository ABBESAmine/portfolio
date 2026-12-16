import { describe, expect, it } from "vitest";
import { parseProjectLink, projectHref } from "@/lib/project-link";

describe("parseProjectLink", () => {
  it.each([undefined, null, "", "   ", "#", " # "])("lit %j comme une absence de lien", (input) => {
    expect(parseProjectLink(input)).toEqual({ ok: true, value: null });
  });

  it("normalise une URL https", () => {
    expect(parseProjectLink("https://solairechezsoi.fr")).toEqual({
      ok: true,
      value: "https://solairechezsoi.fr/",
    });
  });

  it("garde le chemin et la requête", () => {
    expect(parseProjectLink(" https://play.google.com/store/apps/details?id=fr.lewaqf.app ")).toEqual({
      ok: true,
      value: "https://play.google.com/store/apps/details?id=fr.lewaqf.app",
    });
  });

  it("accepte http", () => {
    expect(parseProjectLink("http://exemple.fr/a")).toEqual({ ok: true, value: "http://exemple.fr/a" });
  });

  it("refuse un texte qui n'est pas une URL", () => {
    expect(parseProjectLink("solairechezsoi.fr")).toEqual({ ok: false, error: "Lien invalide." });
  });

  it.each(["javascript:alert(1)", "data:text/html,x", "ftp://exemple.fr"])("refuse le protocole de %s", (input) => {
    expect(parseProjectLink(input)).toEqual({
      ok: false,
      error: "Le protocole du lien doit être http(s).",
    });
  });

  it("refuse un type autre que texte", () => {
    expect(parseProjectLink(42)).toEqual({ ok: false, error: "Lien invalide." });
  });
});

describe("projectHref", () => {
  it.each([null, undefined, "", "#", "  #  "])("ne rend pas %j cliquable", (link) => {
    expect(projectHref(link)).toBeNull();
  });

  it("ne rend pas cliquable un lien qui n'est pas http(s)", () => {
    expect(projectHref("javascript:alert(1)")).toBeNull();
    expect(projectHref("/relatif")).toBeNull();
  });

  it("rend un vrai lien", () => {
    expect(projectHref("https://application.lewaqf.fr/")).toBe("https://application.lewaqf.fr/");
  });
});
