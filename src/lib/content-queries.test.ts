import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { listContent, type ContentTable } from "@/lib/content-queries";

/** Faux client qui note les appels de la chaîne `from().select().order()`. */
function recordingClient() {
  const calls: unknown[][] = [];
  const builder = {
    select: (...args: unknown[]) => (calls.push(["select", ...args]), builder),
    order: (...args: unknown[]) => (calls.push(["order", ...args]), builder),
  };
  const db = { from: (table: string) => (calls.push(["from", table]), builder) };
  return { db: db as unknown as SupabaseClient, calls };
}

function orderOf(table: ContentTable) {
  const { db, calls } = recordingClient();
  listContent(db, table);
  return calls.filter(([kind]) => kind === "order");
}

describe("listContent", () => {
  it("met l'expérience la plus récente en premier", () => {
    expect(orderOf("experiences")).toEqual([
      ["order", "sort_order", { ascending: true }],
      ["order", "created_at", { ascending: false }],
    ]);
  });

  it("met le projet le plus récent en premier", () => {
    expect(orderOf("projects")).toEqual([
      ["order", "sort_order", { ascending: true }],
      ["order", "created_at", { ascending: false }],
    ]);
  });

  it("garde les compétences dans l'ordre d'ajout", () => {
    expect(orderOf("skills")).toEqual([
      ["order", "sort_order", { ascending: true }],
      ["order", "created_at", { ascending: true }],
    ]);
  });

  it("lit le lien des projets", () => {
    const { db, calls } = recordingClient();
    listContent(db, "projects");
    expect(calls[0]).toEqual(["from", "projects"]);
    expect(String(calls[1][1])).toContain("link");
  });
});
