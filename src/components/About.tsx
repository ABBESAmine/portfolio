"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/useReducedMotion";
import { duration, gsapEase, revealFrom, sec, stagger } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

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
      gsap.fromTo(
        textRef.current,
        revealFrom({ x: -30 }, reduced),
        {
          x: 0,
          opacity: 1,
          duration: sec(duration.reveal),
          ease: gsapEase.out,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
          delay: 0.1,
        }
      );
      gsap.fromTo(
        statsRef.current?.querySelectorAll(".stat") ?? [],
        revealFrom({ y: 25 }, reduced),
        {
          y: 0,
          opacity: 1,
          duration: sec(duration.reveal),
          ease: gsapEase.out,
          stagger: stagger.loose,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            once: true,
          },
          delay: 0.2,
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const stats = [
    { value: "3+", label: "Années d'expérience" },
    { value: "10", label: "Projets réalisés" },
    { value: "Freelance", label: "Depuis octobre 2026" },
  ];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-20 lg:py-28 px-6 bg-section-alt pattern-border-bottom"
    >
      <div className="container mx-auto max-w-4xl relative z-10">
        <h2
          ref={titleRef}
          className="font-display text-3xl md:text-4xl font-bold text-center text-foreground mb-12"
        >
          À propos
        </h2>
        <div ref={textRef} className="prose prose-invert max-w-none text-center">
          <p className="text-muted text-lg leading-relaxed">
            Développeur full-stack freelance basé à Paris depuis octobre 2026, après trois ans
            d&apos;alternance à l&apos;ESPCI Paris. Je conçois et livre des applications web et
            mobiles de bout en bout : interfaces React et Next.js, back-ends Node.js et Django,
            bases de données, paiement en ligne et mise en production.
          </p>
          <p className="text-muted mt-4 text-lg leading-relaxed">
            Aujourd&apos;hui, je travaille avec La Source Jeune sur l&apos;écosystème du Waqf : le
            site de dons, l&apos;application mobile Flutter et l&apos;ERP Kebchi, du paiement Stripe
            à la mesure d&apos;audience. J&apos;attache une attention particulière à la qualité du
            code, à l&apos;accessibilité et aux performances.
          </p>
          <p className="text-muted mt-4 text-lg leading-relaxed">
            En dehors des missions, j&apos;auto-héberge mes propres outils, dont un serveur
            d&apos;agents IA pilotés depuis Telegram, et j&apos;ajoute volontiers de la 3D avec
            Three.js et du mouvement avec GSAP quand ils servent l&apos;interface. Disponible
            pour de nouvelles missions freelance.
          </p>
        </div>
        <div
          ref={statsRef}
          className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6"
        >
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="stat text-center p-6 rounded-2xl bg-background border border-border hover:border-heading/40 transition-colors duration-fast ease-out-strong"
            >
              <span className="font-display text-3xl md:text-4xl font-bold gradient-text block">
                {value}
              </span>
              <span className="text-muted text-sm mt-1 block">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
