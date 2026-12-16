import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  calls: [] as unknown[][],
  row: { id: "row" } as Record<string, unknown> | null,
  error: null as unknown,
}));

vi.mock("@/lib/supabase-auth", () => {
  const result = () => ({ data: db.row, error: db.error });
  const chain = {
    update: (values: unknown) => (db.calls.push(["update", values]), chain),
    delete: () => (db.calls.push(["delete"]), chain),
    eq: (col: string, val: unknown) => (db.calls.push(["eq", col, val]), chain),
    select: () => chain,
    maybeSingle: async () => result(),
    then: (resolve: (v: unknown) => unknown) => resolve(result()),
  };
  return {
    getUserFromToken: async (token: string | null) => (token ? { id: "u1" } : null),
    getSupabaseUserClient: (token: string | null) =>
      token ? { from: (t: string) => (db.calls.push(["from", t]), chain) } : null,
  };
});

import { DELETE as deleteProject, PATCH as patchProject } from "@/app/api/projects/[id]/route";
import { PATCH as patchExperience } from "@/app/api/experiences/[id]/route";

const ID = "0b5ea7c1-2aae-4463-ad12-6fb60b027d1a";

function call(
  handler: (req: Request, ctx: { params: { id: string } }) => Promise<Response>,
  { id = ID, body, token = "jwt", method = "PATCH" }: { id?: string; body?: unknown; token?: string | null; method?: string } = {}
) {
  return handler(
    new Request(`http://localhost/api/x/${id}`, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    { params: { id } }
  );
}

const project = { title: "Kebchi", stack: "Django", description: "Desc", link: "", featured: true };

beforeEach(() => {
  db.calls = [];
  db.row = { id: ID };
  db.error = null;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("PATCH /api/projects/[id]", () => {
  it("met à jour la ligne visée sans toucher à sort_order", async () => {
    const res = await call(patchProject, { body: project });
    expect(res.status).toBe(200);
    expect(db.calls).toEqual([
      ["from", "projects"],
      ["update", { title: "Kebchi", stack: "Django", description: "Desc", link: null, featured: true }],
      ["eq", "id", ID],
    ]);
  });

  it("permet d'ajouter un lien à un projet existant", async () => {
    await call(patchProject, { body: { ...project, link: "https://solairechezsoi.fr" } });
    expect(db.calls[1]).toEqual(["update", expect.objectContaining({ link: "https://solairechezsoi.fr/" })]);
  });

  it("refuse un lien invalide avec son message", async () => {
    const res = await call(patchProject, { body: { ...project, link: "pas une url" } });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Lien invalide." });
    expect(db.calls).toEqual([]);
  });

  it("refuse un id qui n'est pas un UUID", async () => {
    const res = await call(patchProject, { id: "1; drop", body: project });
    expect(res.status).toBe(400);
  });

  it("refuse sans session", async () => {
    const res = await call(patchProject, { body: project, token: null });
    expect(res.status).toBe(401);
  });

  it("répond 404 quand aucune ligne n'est modifiée (absente ou bloquée par la RLS)", async () => {
    db.row = null;
    const res = await call(patchProject, { body: project });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Élément introuvable ou accès interdit." });
  });

  it("traduit le refus RLS en 403", async () => {
    db.error = { code: "42501", message: "permission denied" };
    const res = await call(patchProject, { body: project });
    expect(res.status).toBe(403);
  });
});

describe("PATCH /api/experiences/[id]", () => {
  it("met à jour l'expérience", async () => {
    const body = { role: "Dev freelance", company: "La Source Jeune", period: "Octobre 2026 – Aujourd'hui", description: "Desc" };
    const res = await call(patchExperience, { body });
    expect(res.status).toBe(200);
    expect(db.calls).toEqual([["from", "experiences"], ["update", body], ["eq", "id", ID]]);
  });

  it("exige les quatre champs", async () => {
    const res = await call(patchExperience, { body: { role: "Dev" } });
    expect(res.status).toBe(400);
  });
});

describe("DELETE /api/projects/[id]", () => {
  it("supprime la ligne visée", async () => {
    const res = await call(deleteProject, { method: "DELETE" });
    expect(res.status).toBe(200);
    expect(db.calls).toEqual([["from", "projects"], ["delete"], ["eq", "id", ID]]);
  });

  it("traduit le refus RLS en 403", async () => {
    db.error = { code: "42501", message: "permission denied" };
    const res = await call(deleteProject, { method: "DELETE" });
    expect(res.status).toBe(403);
  });
});
