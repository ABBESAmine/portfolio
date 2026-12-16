"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/useReducedMotion";
import { duration, gsapEase, revealFrom, sec } from "@/lib/motion";
import { companyMarks } from "@/lib/visuals";
import { MarkShape } from "@/components/CardVisuals";

gsap.registerPlugin(ScrollTrigger);

type ExperienceItem = {
  role: string;
  company: string;
  period: string;
  description: string;
};

export function Experience({ initialData = [] }: { initialData?: ExperienceItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const itemsRef = useRef<(HTMLLIElement | null)[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>(initialData);

  useEffect(() => {
    fetch("/api/experiences")
      .then((res) => res.ok ? res.json() : null)
      .then((data: ExperienceItem[] | null) => {
        if (Array.isArray(data)) setExperiences(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const reduced = prefersReducedMotion();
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
      itemsRef.current.forEach((el) => {
        if (!el) return;
        // Chaque item se déclenche à son propre passage dans le viewport :
        // pas de delay indexé, sinon les derniers attendent sans raison.
        gsap.fromTo(
          el,
          revealFrom({ x: -24 }, reduced),
          {
            x: 0,
            opacity: 1,
            duration: sec(duration.reveal),
            ease: gsapEase.out,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [experiences]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative py-20 lg:py-28 px-6 bg-section-alt pattern-border-bottom"
    >
      <div className="container mx-auto max-w-3xl relative z-10">
        <h2
          ref={titleRef}
          className="font-display text-3xl md:text-4xl font-bold text-center text-foreground mb-16"
        >
          Expérience
        </h2>

        <div className="relative pl-6 md:pl-8 border-l-2 border-heading/50">
          <ul className="space-y-12">
            {experiences.map((exp, i) => (
              <li
                key={`${exp.company}-${exp.period}`}
                ref={(el) => {
                  itemsRef.current[i] = el;
                }}
                className="relative"
              >
                {/* Pastille centrée sur la barre : bordure 2px + padding (24/32px) + moitié pastille (6px) - centre du trait = 31px / 39px */}
                <span className="absolute top-1 -left-[31px] md:-left-[39px] w-3 h-3 rounded-full bg-heading shrink-0" />
                <div className="group relative overflow-hidden p-6 rounded-2xl bg-card border border-border hover:border-heading/40 transition-colors duration-fast ease-out-strong">
                  {companyMarks(exp.company).length > 0 && (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute bottom-5 right-5 flex items-end gap-4 text-heading opacity-[0.14] transition-opacity duration-fast ease-out-strong group-hover:opacity-[0.22]"
                    >
                      {companyMarks(exp.company).map((mark) => (
                        <MarkShape key={mark.src} mark={mark} className="h-14 md:h-16" />
                      ))}
                    </div>
                  )}
                  <div className="relative flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-foreground">
                      {exp.role}
                    </h3>
                    <span className="text-sm text-muted">{exp.period}</span>
                  </div>
                  <p className="relative text-heading font-medium mt-1">{exp.company}</p>
                  <p className="relative text-muted mt-3">{exp.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
