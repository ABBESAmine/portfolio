"use client";

import { useRef, useState } from "react";
import { errorMessage as messageOf, readApiError } from "@/lib/api-error";
import type { ExperienceItem } from "@/app/admin/types";

type AdminExperienceFormProps = {
  token: string;
  items: ExperienceItem[];
  onRefresh: () => void;
};

type Fields = { role: string; company: string; period: string; description: string };

const EMPTY: Fields = { role: "", company: "", period: "", description: "" };

export function AdminExperienceForm({ token, items, onRefresh }: AdminExperienceFormProps) {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const roleRef = useRef<HTMLInputElement>(null);

  const editing = editingId !== null;
  const set = (key: keyof Fields, value: string) =>
    setFields((prev) => ({ ...prev, [key]: value }));

  function startEdit(item: ExperienceItem) {
    setEditingId(item.id);
    setFields({
      role: item.role,
      company: item.company,
      period: item.period,
      description: item.description,
    });
    setStatus("idle");
    setMessage("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    roleRef.current?.focus({ preventScroll: true });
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
      const res = await fetch(editing ? `/api/experiences/${editingId}` : "/api/experiences", {
        method: editing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          role: fields.role.trim(),
          company: fields.company.trim(),
          period: fields.period.trim(),
          description: fields.description.trim(),
        }),
      });
      if (!res.ok) throw new Error(await readApiError(res, fallback));
      setStatus("success");
      setMessage(editing ? "Expérience modifiée." : "Expérience ajoutée.");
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
      const res = await fetch(`/api/experiences/${id}`, {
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
      <h2 className="font-display text-lg font-bold text-foreground mb-4">Expériences</h2>
      {items.length > 0 && (
        <div className="mb-6 space-y-3">
          <p className="text-sm text-muted">Liste actuelle ({items.length})</p>
          <ul className="space-y-2">
            {items.map((exp) => (
              <li
                key={exp.id}
                className={`flex flex-wrap items-start justify-between gap-2 p-4 rounded-xl bg-card border ${
                  exp.id === editingId ? "border-heading" : "border-border"
                }`}
              >
                <div>
                  <p className="font-medium text-foreground">{exp.role}</p>
                  <p className="text-sm text-heading">{exp.company}</p>
                  <p className="text-sm text-muted">{exp.period}</p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(exp)}
                    disabled={exp.id === editingId}
                    className="text-xs text-heading hover:underline disabled:opacity-50 inline-block active:scale-[0.94] transition-transform duration-press ease-out-strong"
                    aria-label={`Modifier ${exp.role}`}
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(exp.id)}
                    disabled={deletingId === exp.id}
                    className="text-xs text-red-600 dark:text-red-400 hover:underline disabled:opacity-50 inline-block active:scale-[0.94] transition-transform duration-press ease-out-strong"
                    aria-label={`Supprimer ${exp.role}`}
                  >
                    {deletingId === exp.id ? "…" : "Supprimer"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <h3 className="font-display font-semibold text-foreground mb-3">
        {editing ? "Modifier l'expérience" : "Ajouter une expérience"}
      </h3>
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        <div>
          <label htmlFor="exp-role" className="block text-sm text-muted mb-1">Intitulé du poste</label>
          <input
            id="exp-role"
            ref={roleRef}
            type="text"
            value={fields.role}
            onChange={(e) => set("role", e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground"
            placeholder="ex. Développeur Full-Stack freelance"
          />
        </div>
        <div>
          <label htmlFor="exp-company" className="block text-sm text-muted mb-1">Entreprise</label>
          <input
            id="exp-company"
            type="text"
            value={fields.company}
            onChange={(e) => set("company", e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground"
            placeholder="ex. ESPCI Paris"
          />
        </div>
        <div>
          <label htmlFor="exp-period" className="block text-sm text-muted mb-1">Période</label>
          <input
            id="exp-period"
            type="text"
            value={fields.period}
            onChange={(e) => set("period", e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground"
            placeholder="ex. Octobre 2023 – Septembre 2026"
          />
        </div>
        <div>
          <label htmlFor="exp-desc" className="block text-sm text-muted mb-1">Description</label>
          <textarea
            id="exp-desc"
            value={fields.description}
            onChange={(e) => set("description", e.target.value)}
            required
            rows={editing ? 7 : 4}
            className="w-full px-4 py-2 rounded-xl border border-border bg-card text-foreground resize-y"
            placeholder="Décrivez les missions et technologies..."
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={status === "loading"}
            className="px-4 py-2 rounded-xl bg-heading text-white font-medium hover:opacity-90 disabled:opacity-50 active:scale-[0.97] transition-transform duration-press ease-out-strong"
          >
            {status === "loading"
              ? editing ? "Enregistrement..." : "Ajout..."
              : editing ? "Enregistrer les modifications" : "Ajouter l'expérience"}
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
