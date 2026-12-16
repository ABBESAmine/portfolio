import { deleteHandler, updateHandler } from "@/lib/content-routes";
import { validateExperience } from "@/lib/content-validation";

export const dynamic = "force-dynamic";

export const PATCH = updateHandler(
  "experiences",
  validateExperience,
  "id, role, company, period, description, sort_order"
);

export const DELETE = deleteHandler("experiences");
