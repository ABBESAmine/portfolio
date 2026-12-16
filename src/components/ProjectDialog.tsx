"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { projectHref } from "@/lib/project-link";
import { projectVisual, type Visual } from "@/lib/visuals";
import { MarkShape, ZelligeRosette } from "@/components/CardVisuals";

export type DialogProject = {
  title: string;
  stack: string;
  description: string;
  link: string | null;
};

/**
 * Les sites liés refusent tous d'être affichés dans une iframe
 * (X-Frame-Options DENY/SAMEORIGIN), et la CSP du portfolio a
 * `frame-src 'none'`. La fiche montre donc le projet en entier, avec un
 * bouton vers le site, ouvert dans un nouvel onglet.
 */
export function linkLabel(href: string): string {
  const host = new URL(href).hostname.replace(/^www\./, "");
  if (host === "github.com") return "Voir le code";
  if (host === "play.google.com") return "Voir sur le Play Store";
  if (host === "apps.apple.com") return "Voir sur l'App Store";
  return "Voir le site";
}

export function stackItems(stack: string): string[] {
  return stack
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function Banner({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case "picture":
      return visual.placement === "cover" ? (
        // Fichier d'origine, sans recompression : ici l'image est en pleine
        // opacité, et le pixel art de la maisonnée bave une fois réduit en q75.
        <Image src={visual.src} alt="" aria-hidden fill unoptimized className="object-cover" />
      ) : (
        <Image
          src={visual.src}
          alt=""
          aria-hidden
          width={208}
          height={208}
          unoptimized
          className="absolute -bottom-8 right-6 h-52 w-52"
        />
      );
    case "mark":
      return (
        <div className="absolute inset-0 flex items-center justify-center text-heading opacity-70">
          <MarkShape mark={visual} className="h-16 max-w-[60%]" />
        </div>
      );
    case "zellige":
      return (
        <ZelligeRosette className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 text-accent opacity-70" />
      );
  }
}

export function ProjectDialog({ project, onClose }: { project: DialogProject; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const href = projectHref(project.link);
  const visual = projectVisual(project.title);
  const titleId = "project-dialog-title";

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // Le titre de la carte cliquée, pour lui rendre le focus à la fermeture.
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    // Sans cela, le focus irait au premier élément : le lien vers le site.
    closeRef.current?.focus();
    // La page ne défile pas derrière la fiche.
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
      if (dialog.open) dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => {
        // L'événement `close` arrive après coup. Si la fiche a été rouverte
        // entre-temps (effet rejoué par le StrictMode de React), il est périmé.
        if (!ref.current?.open) onClose();
      }}
      onClick={(e) => {
        // Un clic sur le fond (hors du panneau) ferme la fiche.
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto w-[min(92vw,40rem)] max-h-[88vh] overflow-y-auto rounded-3xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="motion-safe:animate-panel-in motion-reduce:animate-fade-in">
        {visual && (
          <div
            className={`relative overflow-hidden bg-section-alt ${
              // Une image de couverture garde son format (≈ 2,15:1) au lieu d'être rognée.
              visual.kind === "picture" && visual.placement === "cover" ? "aspect-[43/20]" : "h-44 md:h-56"
            }`}
          >
            <Banner visual={visual} />
          </div>
        )}
        <div className="p-6 md:p-8">
          <h2 id={titleId} className="pr-10 font-display text-2xl font-bold gradient-text md:text-3xl">
            {project.title}
          </h2>
          {stackItems(project.stack).length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
              {stackItems(project.stack).map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-border bg-background px-3 py-1 font-mono text-xs text-muted"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 whitespace-pre-line leading-relaxed text-muted">{project.description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-glow hover-glow-primary inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-white hover:bg-primary-hover active:scale-[0.97] transition-[transform,background-color] duration-fast ease-out-strong"
              >
                {linkLabel(href)}
                <ArrowUpRight aria-hidden className="h-4 w-4" />
                <span className="sr-only">(nouvel onglet)</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="rounded-full border border-border px-6 py-3 font-medium text-foreground hover:bg-card-hover active:scale-[0.97] transition-[transform,background-color] duration-fast ease-out-strong"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
      <button
        ref={closeRef}
        type="button"
        onClick={() => ref.current?.close()}
        aria-label="Fermer la fiche"
        className="absolute right-4 top-4 rounded-full border border-border bg-card p-2 text-foreground hover:bg-card-hover active:scale-[0.94] transition-[transform,background-color] duration-press ease-out-strong"
      >
        <X aria-hidden className="h-5 w-5" />
      </button>
    </dialog>
  );
}
