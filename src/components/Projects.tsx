"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TiltCard } from "@/components/TiltCard";
import { prefersReducedMotion } from "@/lib/useReducedMotion";
import { duration, gsapEase, revealFrom, sec, stagger } from "@/lib/motion";
import { projectVisual } from "@/lib/visuals";
import { ProjectBackdrop } from "@/components/CardVisuals";
import { ProjectDialog } from "@/components/ProjectDialog";

gsap.registerPlugin(ScrollTrigger);

type ProjectItem = {
  title: string;
  stack: string;
  description: string;
  link: string | null;
  featured: boolean;
};

/**
 * Le contenu d'une carte. Le titre est un bouton qui ouvre la fiche du
 * projet ; son pseudo-élément couvre toute la carte, qui est donc cliquable
 * partout sans qu'un <button> n'enveloppe titres et paragraphes. Le lien
 * éventuel vers le site est dans la fiche : la carte n'est jamais un lien
 * mort vers `#`.
 */
function CardBody({
  project,
  featured,
  onOpen,
}: {
  project: ProjectItem;
  featured: boolean;
  onOpen: () => void;
}) {
  const visual = projectVisual(project.title);
  return (
    <>
      {visual && <ProjectBackdrop visual={visual} large={featured} />}
      <h3
        className={`font-display font-bold gradient-text ${featured ? "text-2xl md:text-3xl" : "text-xl"}`}
      >
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          className={`text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-heading ${
            featured ? "after:rounded-3xl" : "after:rounded-2xl"
          }`}
        >
          {project.title}
        </button>
      </h3>
      <p className="text-sm text-muted mt-1">{project.stack}</p>
      <p
        className={`text-muted mt-4 ${featured ? "line-clamp-[8]" : "text-sm leading-relaxed line-clamp-4"}`}
      >
        {project.description}
      </p>
      <span
        aria-hidden
        className="mt-auto pt-6 font-mono text-xs uppercase tracking-[0.25em] text-heading opacity-70 transition-opacity duration-fast ease-out-strong group-hover:opacity-100"
      >
        Voir le projet →
      </span>
    </>
  );
}

export function Projects({ initialData = [] }: { initialData?: ProjectItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cellsRef = useRef<(HTMLAnchorElement | HTMLDivElement | null)[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>(initialData);
  const [opened, setOpened] = useState<ProjectItem | null>(null);

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.ok ? res.json() : null)
      .then((data: ProjectItem[] | null) => {
        if (Array.isArray(data)) setProjects(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const cells = cellsRef.current.filter(Boolean) as HTMLElement[];

    // GSAP et TiltCard écrivent tous deux sur `transform`. Le marqueur dit au
    // tilt de ne pas y toucher tant que l'apparition n'est pas terminée :
    // survoler une carte en cours de reveal la faisait sauter à sa position
    // finale.
    cells.forEach((el) => {
      el.dataset.revealing = "";
    });

    const ctx = gsap.context(() => {
      gsap.fromTo(
        titleRef.current,
        revealFrom({ y: 40 }, reduced),
        {
          y: 0,
          opacity: 1,
          duration: sec(duration.reveal),
          ease: gsapEase.out,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            once: true,
          },
        }
      );
      // Un seul tween sur l'ensemble : le `stagger` n'a aucun effet sur un
      // élément isolé, le décalage venait en réalité du `delay` dupliqué.
      gsap.fromTo(
        cells,
        revealFrom({ y: 24 }, reduced),
        {
          y: 0,
          opacity: 1,
          duration: sec(duration.reveal),
          ease: gsapEase.out,
          stagger: stagger.tight,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            once: true,
          },
          onComplete: () => {
            // GSAP laisse un `transform: translate(0px, 0px)` inline : on le
            // nettoie avant de rendre la main au tilt.
            gsap.set(cells, { clearProps: "transform" });
            cells.forEach((el) => {
              delete el.dataset.revealing;
            });
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [projects]);

  const featured = projects.find((p) => p.featured) ?? projects[0];
  const others = featured ? projects.filter((p) => p !== featured) : projects;

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-20 lg:py-28 px-6 pattern-border-bottom"
    >
      <div className="container mx-auto max-w-5xl">
        <h2
          ref={titleRef}
          className="font-display text-3xl md:text-4xl font-bold text-center text-foreground mb-6"
        >
          Projets
        </h2>
        <p className="text-center text-muted text-sm md:text-base max-w-xl mx-auto mb-14">
          Applications web, APIs et interfaces — du prototype au déploiement.
        </p>

        {projects.length === 0 ? (
          <p className="text-center text-muted">Aucun projet pour le moment.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TiltCard
              ref={(el) => {
                cellsRef.current[0] = el;
              }}
              as="div"
              className="hover-glow hover-glow-heading relative isolate overflow-hidden md:row-span-2 flex flex-col p-8 rounded-3xl bg-card bg-gradient-to-br from-heading/15 via-accent/10 to-primary/10 border border-border hover:border-heading/50 transition-[border-color] duration-fast ease-out-strong group min-h-[280px] md:min-h-0 cursor-pointer"
            >
              <CardBody project={featured!} featured onOpen={() => setOpened(featured!)} />
            </TiltCard>
            {others.map((project, i) => (
              <TiltCard
                key={project.title}
                ref={(el) => {
                  cellsRef.current[i + 1] = el;
                }}
                as="div"
                className="hover-glow hover-glow-heading relative isolate overflow-hidden flex flex-col p-6 md:p-7 rounded-2xl bg-card border border-border hover:border-heading/50 transition-[border-color] duration-fast ease-out-strong group min-h-[200px] cursor-pointer"
              >
                <CardBody project={project} featured={false} onOpen={() => setOpened(project)} />
              </TiltCard>
            ))}
          </div>
        )}
      </div>
      {opened && (
        <ProjectDialog key={opened.title} project={opened} onClose={() => setOpened(null)} />
      )}
    </section>
  );
}
