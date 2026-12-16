"use client";

import { useRef, useState } from "react";
import { errorMessage as messageOf, readApiError } from "@/lib/api-error";
import { projectHref } from "@/lib/project-link";
import type { ProjectItem } from "@/app/admin/types";

type AdminProjectFormProps = {
  token: string;
  items: ProjectItem[];
  onRefresh: () => void;
};

type Fields = {
  title: string;
  stack: string;
  description: string;
  link: string;
  featured: boolean;
};

const EMPTY: Fields = { title: "", stack: "", description: "", link: "", featured: false };

function fieldsOf(item: ProjectItem): Fields {
  return {
    title: item.title,
    stack: item.stack,
    description: item.description,
    // Les anciens projets ont "#" : le champ doit apparaître vide.
    link: projectHref(item.link) ?? "",
    featured: item.featured,
  };
}

export function AdminProjectForm({ token, items, onRefresh }: AdminProjectFormProps) {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const editing = editingId !== null;
  const set = <K extends keyof Fields>(key: K, value: Fields[K]) =>
    setFields((prev) => ({ ...prev, [key]: value }));

  function startEdit(item: ProjectItem) {
    setEditingId(item.id);
    setFields(fieldsOf(item));
    setStatus("idle");
    setMessage("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    titleRef.current?.focus({ preventScroll: true });
  }

  function cancelEdit() {
    setEditingId(null);
    setFields(EMPTY);
    setStatus("idle");
    setMessage("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fallback = editing ? "Erreur lors de la modification." : "Erreur lors de l'ajout.";
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch(editing ? `/api/projects/${editingId}` : "/api/projects", {
        method: editing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: fields.title.trim(),
          stack: fields.stack.trim(),
          description: fields.description.trim(),
          link: fields.link.trim(),
          featured: fields.featured,
        }),
      });
      if (!res.ok) throw new Error(await readApiError(res, fallback));
      setStatus("success");
      setMessage(editing ? "Projet modifié." : "Projet ajouté.");
      setEditingId(null);
      setFields(EMPTY);
      onRefresh();
    } catch (err) {
      setStatus("error");
      setMessage(messageOf(err, fallback));
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await readApiError(res, "Erreur lors de la suppression."));
      if (id === editingId) cancelEdit();
      onRefresh();
    } catch (err) {
      setStatus("error");
      setMessage(messageOf(err, "Erreur lors de la suppression."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section>
      <h2 className="font-display text-lg font-bold text-foreground mb-4">Projets</h2>
      {items.length > 0 && (
        <div className="mb-6 space-y-3">
          <p className="text-sm text-muted">Liste actuelle ({items.length})</p>
          <ul className="space-y-2">
            {items.map((proj) => (
              <li
                key={proj.id}
                className={`flex flex-wrap items-start justify-between gap-2 p-4 rounded-xl bg-card border ${
                  proj.id === editingId ? "border-heading" : "border-border"
                }`}
              >
                <div>
                  <p className="font-medium text-foreground">{proj.title}</p>
                  <p className="text-sm text-muted">{proj.stack}</p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(proj)}
                    disabled={proj.id === editingId}
                    className="text-xs text-heading hover:underline disabled:opacity-50 inline-block active:scale-[0.94] transition-transform duration-press ease-out-strong"
                    aria-label={`Modifier ${proj.title}`}
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(proj.id)}
                    disabled={deletingId === proj.id}
                    className="text-xs text-red-600 dark:text-red-400 hover:underline disabled:opacity-50 inline-block active:scale-[0.94] transition-transform duration-press ease-out-strong"
                    aria-label={`Supprimer ${proj.title}`}
                  >
                    {deletingId === proj.id ? "…" : "Supprimer"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <h3 className="font-display font-semibold text-foreground mb-3">
        {editing ? "Modifier le projet" : "Ajouter un projet"}
      </h3>
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        <div>
          <label htmlFor="proj-title" className="block text-sm text-muted mb-1">Titre</label>
          <input
            id="proj-title"
            ref={titleRef}
            type="text"
            value={fields.title}
            onChange={(e) => set("title", e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground"
            placeholder="ex. Navigation multi-bâtiments"
          />
        </div>
        <div>
          <label htmlFor="proj-stack" className="block text-sm text-muted mb-1">Stack / technologies</label>
          <input
            id="proj-stack"
            type="text"
            value={fields.stack}
            onChange={(e) => set("stack", e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground"
            placeholder="ex. HTML, CSS, JavaScript, SPIP"
          />
        </div>
        <div>
          <label htmlFor="proj-desc" className="block text-sm text-muted mb-1">Description</label>
          <textarea
            id="proj-desc"
            value={fields.description}
            onChange={(e) => set("description", e.target.value)}
            required
            rows={editing ? 7 : 4}
            className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground resize-y"
            placeholder="Résumé du projet..."
          />
        </div>
        <div>
          <label htmlFor="proj-link" className="block text-sm text-muted mb-1">Lien (URL, optionnel)</label>
          <input
            id="proj-link"
            type="url"
            value={fields.link}
            onChange={(e) => set("link", e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground"
            placeholder="https://... (laisser vide si pas de lien)"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            id="proj-featured"
            type="checkbox"
            checked={fields.featured}
            onChange={(e) => set("featured", e.target.checked)}
            className="rounded border-border"
          />
          <label htmlFor="proj-featured" className="text-sm text-muted">
            Mettre en vedette (grande carte à gauche)
          </label>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={status === "loading"}
            className="px-4 py-2 rounded-xl bg-heading text-white font-medium hover:opacity-90 disabled:opacity-50 active:scale-[0.97] transition-transform duration-press ease-out-strong"
          >
            {status === "loading"
              ? editing ? "Enregistrement..." : "Ajout..."
              : editing ? "Enregistrer les modifications" : "Ajouter le projet"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={cancelEdit}
              className="px-4 py-2 rounded-xl border border-border text-foreground font-medium hover:bg-card-hover active:scale-[0.97] transition-transform duration-press ease-out-strong"
            >
              Annuler
            </button>
          )}
        </div>
      </form>
      {status === "success" && (
        <p role="status" className="mt-2 text-sm text-green-600 dark:text-green-400">{message}</p>
      )}
      {status === "error" && (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{message}</p>
      )}
    </section>
  );
}
