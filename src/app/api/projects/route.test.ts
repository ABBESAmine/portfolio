import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  user: { id: "u1" } as { id: string } | null,
  inserted: [] as unknown[],
  insertError: null as unknown,
}));

vi.mock("@/lib/supabase-auth", () => ({
  getUserFromToken: async (token: string | null) => (token ? auth.user : null),
  getSupabaseUserClient: (token: string | null) =>
    token
      ? {
          from: () => ({
            insert: (row: Record<string, unknown>) => {
              auth.inserted.push(row);
              return {
                select: () => ({
                  single: async () =>
                    auth.insertError
                      ? { data: null, error: auth.insertError }
                      : { data: { id: "p1", ...row }, error: null },
                }),
              };
            },
          }),
        }
      : null,
}));

vi.mock("@/lib/supabase-server", () => ({ getSupabasePublic: vi.fn() }));

import { POST } from "@/app/api/projects/route";

function post(body: unknown, token: string | null = "jwt") {
  return POST(
    new Request("http://localhost/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );
}

const project = { title: "Kebchi", stack: "Django, React", description: "Écran de l'ERP", featured: false };

beforeEach(() => {
  auth.user = { id: "u1" };
  auth.inserted = [];
  auth.insertError = null;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/projects", () => {
  it("accepte un projet sans lien et l'enregistre avec link null", async () => {
    const res = await post({ ...project, link: "" });
    expect(res.status).toBe(200);
    expect(auth.inserted).toEqual([{ ...project, link: null, sort_order: 0 }]);
  });

  it("accepte le \"#\" envoyé par l'ancienne version de l'admin", async () => {
    const res = await post({ ...project, link: "#" });
    expect(res.status).toBe(200);
    expect(auth.inserted[0]).toMatchObject({ link: null });
  });

  it("accepte un projet sans champ link", async () => {
    const res = await post(project);
    expect(res.status).toBe(200);
    expect(auth.inserted[0]).toMatchObject({ link: null });
  });

  it("renvoie l'URL normalisée", async () => {
    const res = await post({ ...project, link: "https://solairechezsoi.fr" });
    expect(res.status).toBe(200);
    expect((await res.json()).link).toBe("https://solairechezsoi.fr/");
  });

  it("refuse un lien invalide avec un message précis", async () => {
    const res = await post({ ...project, link: "javascript:alert(1)" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Le protocole du lien doit être http(s)." });
    expect(auth.inserted).toEqual([]);
  });

  it("refuse sans session", async () => {
    const res = await post(project, null);
    expect(res.status).toBe(401);
  });

  it("refuse un corps illisible", async () => {
    const res = await post("pas du json");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Requête invalide." });
  });

  it("traduit le refus RLS en 403", async () => {
    auth.insertError = { code: "42501", message: "new row violates row-level security policy" };
    const res = await post(project);
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "Accès interdit." });
  });
});
