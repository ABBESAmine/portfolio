import { parseProjectLink } from "@/lib/project-link";

/**
 * Validation des champs envoyés par l'admin, commune à l'ajout (POST) et à la
 * modification (PATCH). `sort_order` n'est rendu que s'il est fourni : une
 * modification ne doit pas remettre l'ordre à zéro.
 */

export type Validation<T> = { ok: true; value: T } | { ok: false; error: string };

export type ProjectInput = {
  title: string;
  stack: string;
  description: string;
  link: string | null;
  featured: boolean;
  sort_order?: number;
};

export type ExperienceInput = {
  role: string;
  company: string;
  period: string;
  description: string;
  sort_order?: number;
};

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Comme avant l'extraction : une valeur non entière est ignorée, un entier hors bornes refusé. */
function sortOrder(value: unknown): Validation<number | undefined> {
  if (typeof value !== "number" || !Number.isInteger(value)) return { ok: true, value: undefined };
  if (value < 0 || value > 10000) return { ok: false, error: "sort_order invalide." };
  return { ok: true, value };
}

export function validateProject(body: Record<string, unknown>): Validation<ProjectInput> {
  const title = text(body.title);
  const stack = text(body.stack);
  const description = text(body.description);
  if (!title) return { ok: false, error: "title requis." };
  if (title.length > 140 || stack.length > 220 || description.length > 5000) {
    return { ok: false, error: "Un ou plusieurs champs sont trop longs." };
  }
  const link = parseProjectLink(body.link);
  if (!link.ok) return link;
  const order = sortOrder(body.sort_order);
  if (!order.ok) return order;
  const value: ProjectInput = {
    title,
    stack,
    description,
    link: link.value,
    featured: Boolean(body.featured),
  };
  if (order.value !== undefined) value.sort_order = order.value;
  return { ok: true, value };
}

export function validateExperience(body: Record<string, unknown>): Validation<ExperienceInput> {
  const role = text(body.role);
  const company = text(body.company);
  const period = text(body.period);
  const description = text(body.description);
  if (!role || !company || !period || !description) {
    return { ok: false, error: "role, company, period et description requis." };
  }
  if (role.length > 120 || company.length > 120 || period.length > 80 || description.length > 4000) {
    return { ok: false, error: "Un ou plusieurs champs sont trop longs." };
  }
  const order = sortOrder(body.sort_order);
  if (!order.ok) return order;
  const value: ExperienceInput = { role, company, period, description };
  if (order.value !== undefined) value.sort_order = order.value;
  return { ok: true, value };
}
