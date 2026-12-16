import { NextResponse } from "next/server";
import { getSupabasePublic } from "@/lib/supabase-server";
import { getSupabaseUserClient, getUserFromToken } from "@/lib/supabase-auth";
import { bearerToken, isPermissionError, readJsonObject } from "@/lib/api-route";
import { listContent } from "@/lib/content-queries";
import { validateExperience } from "@/lib/content-validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, error } = await listContent(getSupabasePublic(), "experiences");
    if (error) throw error;
    return NextResponse.json(data ?? []);
  } catch (err) {
    console.error("GET /api/experiences", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const token = bearerToken(request);
    const user = await getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }
    const body = await readJsonObject(request);
    if (!body) {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }
    const input = validateExperience(body);
    if (!input.ok) {
      return NextResponse.json({ error: input.error }, { status: 400 });
    }
    const db = getSupabaseUserClient(token);
    if (!db) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }
    const { data, error } = await db
      .from("experiences")
      .insert({ ...input.value, sort_order: input.value.sort_order ?? 0 })
      .select("id, role, company, period")
      .single();
    if (error) {
      if (isPermissionError(error)) {
        return NextResponse.json({ error: "Accès interdit." }, { status: 403 });
      }
      throw error;
    }
    return NextResponse.json(data);
  } catch (err) {
    console.error("POST /api/experiences", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
