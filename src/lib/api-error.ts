/**
 * Message à montrer dans l'admin après une réponse en erreur : celui du
 * serveur s'il en donne un (« Lien invalide. », « Accès interdit. »), sinon le
 * message de repli.
 */
export async function readApiError(res: Response, fallback: string): Promise<string> {
  const data: unknown = await res.json().catch(() => null);
  if (data && typeof data === "object" && "error" in data) {
    const error = (data as { error?: unknown }).error;
    if (typeof error === "string" && error.trim()) return error.trim();
  }
  return fallback;
}

/** Message d'une exception attrapée (réseau coupé, etc.). */
export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}
