import { NextResponse } from "next/server";
import { getSupabaseUserClient, getUserFromToken } from "@/lib/supabase-auth";
import { bearerToken, isPermissionError, isValidUuid, readJsonObject } from "@/lib/api-route";
import type { Validation } from "@/lib/content-validation";

/**
 * Handlers `/api/<table>/[id]` partagés par les expériences et les projets :
 * modifier (PATCH) et supprimer (DELETE). L'autorisation reste celle de la
 * RLS (règle ALL avec is_admin()), via le JWT de la session.
 */

type Table = "experiences" | "projects";
type RouteParams = { params: { id: string } };

/**
 * Sous RLS, une mise à jour refusée ne lève pas d'erreur : elle ne touche
 * simplement aucune ligne. D'où le 404 quand rien ne revient.
 */
export function updateHandler<T extends object>(
  table: Table,
  validate: (body: Record<string, unknown>) => Validation<T>,
  columns: string
) {
  return async function PATCH(request: Request, { params }: RouteParams) {
    try {
      const token = bearerToken(request);
      const user = await getUserFromToken(token);
      if (!user) {
        return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
      }
      if (!isValidUuid(params.id)) {
        return NextResponse.json({ error: "id invalide." }, { status: 400 });
      }
      const body = await readJsonObject(request);
      if (!body) {
        return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
      }
      const input = validate(body);
      if (!input.ok) {
        return NextResponse.json({ error: input.error }, { status: 400 });
      }
      const db = getSupabaseUserClient(token);
      if (!db) {
        return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
      }
      const { data, error } = await db
        .from(table)
        .update(input.value)
        .eq("id", params.id)
        .select(columns)
        .maybeSingle();
      if (error) {
        if (isPermissionError(error)) {
          return NextResponse.json({ error: "Accès interdit." }, { status: 403 });
        }
        throw error;
      }
      if (!data) {
        return NextResponse.json(
          { error: "Élément introuvable ou accès interdit." },
          { status: 404 }
        );
      }
      return NextResponse.json(data);
    } catch (err) {
      console.error(`PATCH /api/${table}/[id]`, err);
      return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
    }
  };
}

export function deleteHandler(table: Table) {
  return async function DELETE(request: Request, { params }: RouteParams) {
    try {
      const token = bearerToken(request);
      const user = await getUserFromToken(token);
      if (!user) {
        return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
      }
      if (!isValidUuid(params.id)) {
        return NextResponse.json({ error: "id invalide." }, { status: 400 });
      }
      const db = getSupabaseUserClient(token);
      if (!db) {
        return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
      }
      const { error } = await db.from(table).delete().eq("id", params.id);
      if (error) {
        if (isPermissionError(error)) {
          return NextResponse.json({ error: "Accès interdit." }, { status: 403 });
        }
        throw error;
      }
      return NextResponse.json({ success: true });
    } catch (err) {
      console.error(`DELETE /api/${table}/[id]`, err);
      return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
    }
  };
}
