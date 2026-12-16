import { describe, expect, it } from "vitest";
import { errorMessage, readApiError } from "@/lib/api-error";

function json(body: unknown, status = 400) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("readApiError", () => {
  it("rend le message du serveur", async () => {
    expect(await readApiError(json({ error: "Lien invalide." }), "Erreur lors de l'ajout.")).toBe("Lien invalide.");
    expect(await readApiError(json({ error: "Accès interdit." }, 403), "x")).toBe("Accès interdit.");
  });

  it("se replie sans message exploitable", async () => {
    expect(await readApiError(json({}), "Repli")).toBe("Repli");
    expect(await readApiError(json({ error: "  " }), "Repli")).toBe("Repli");
    expect(await readApiError(json({ error: 3 }), "Repli")).toBe("Repli");
    expect(await readApiError(new Response("<html>502</html>", { status: 502 }), "Repli")).toBe("Repli");
  });
});

describe("errorMessage", () => {
  it("prend le message d'une Error, sinon le repli", () => {
    expect(errorMessage(new Error("Lien invalide."), "Repli")).toBe("Lien invalide.");
    expect(errorMessage(new Error(""), "Repli")).toBe("Repli");
    expect(errorMessage("boom", "Repli")).toBe("Repli");
  });
});
