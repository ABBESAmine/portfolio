import { deleteHandler, updateHandler } from "@/lib/content-routes";
import { validateProject } from "@/lib/content-validation";

export const dynamic = "force-dynamic";

export const PATCH = updateHandler(
  "projects",
  validateProject,
  "id, title, stack, description, link, featured, sort_order"
);

export const DELETE = deleteHandler("projects");
