import Image from "next/image";
import type { CSSProperties } from "react";
import type { Mark, SkillIcon, Visual } from "@/lib/visuals";

/**
 * Visuels d'arrière-plan des cartes. Tous décoratifs (`aria-hidden`, sans
 * texte alternatif) : le nom de la techno, de l'entreprise ou du projet est
 * déjà écrit dans la carte. Le parent doit être `relative isolate overflow-hidden`
 * et porter `group` pour le renfort au survol.
 */

const FADE = "transition-opacity duration-fast ease-out-strong";

function maskStyle(src: string, position: string): CSSProperties {
  return {
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskPosition: position,
    maskPosition: position,
  };
}

/** Un logo en masque, rempli par `currentColor` : il suit le thème clair/sombre. */
export function MarkShape({ mark, className = "" }: { mark: Mark; className?: string }) {
  return (
    <span
      aria-hidden
      className={`block bg-current ${className}`}
      style={{ aspectRatio: mark.ratio, ...maskStyle(mark.src, "right bottom") }}
    />
  );
}

/** La rosace du motif zellige du site (losanges imbriqués des bordures de section). */
export function ZelligeRosette({ className = "" }: { className?: string }) {
  const rings = [46, 34, 22, 10];
  return (
    <svg aria-hidden viewBox="0 0 100 100" fill="none" stroke="currentColor" className={className}>
      {rings.map((r) => {
        const s = r * Math.SQRT1_2;
        return (
          <g key={r} strokeWidth={0.9}>
            <path d={`M50 ${50 - r} L${50 + r} 50 L50 ${50 + r} L${50 - r} 50 Z`} />
            <path d={`M${50 - s} ${50 - s} H${50 + s} V${50 + s} H${50 - s} Z`} />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Le visuel d'un projet, en filigrane dans sa carte. `large` : la carte en
 * vedette, deux fois plus haute, où le visuel de coin serait perdu à sa taille normale.
 */
export function ProjectBackdrop({ visual, large = false }: { visual: Visual; large?: boolean }) {
  switch (visual.kind) {
    case "picture":
      return visual.placement === "cover" ? (
        <Image
          src={visual.src}
          alt=""
          aria-hidden
          fill
          sizes="(min-width: 768px) 32rem, 100vw"
          quality={85}
          className={`pointer-events-none -z-10 object-cover ${FADE} ${
            visual.vivid ? "opacity-[0.3] group-hover:opacity-[0.42]" : "opacity-[0.16] group-hover:opacity-[0.26]"
          }`}
          style={{
            WebkitMaskImage: "linear-gradient(to top left, black 20%, transparent 85%)",
            maskImage: "linear-gradient(to top left, black 20%, transparent 85%)",
          }}
        />
      ) : (
        <Image
          src={visual.src}
          alt=""
          aria-hidden
          width={large ? 320 : 176}
          height={large ? 320 : 176}
          unoptimized
          className={`pointer-events-none absolute -z-10 opacity-[0.22] group-hover:opacity-[0.34] ${FADE} ${
            large ? "-bottom-10 -right-10 h-80 w-80" : "-bottom-6 -right-6 h-44 w-44"
          }`}
        />
      );
    case "mark":
      return (
        <MarkShape
          mark={visual}
          className={`pointer-events-none absolute -z-10 bottom-5 right-5 text-heading opacity-[0.12] group-hover:opacity-20 ${FADE} ${
            large ? "h-24 max-w-[55%]" : "h-14 max-w-[45%]"
          }`}
        />
      );
    case "zellige":
      return (
        <ZelligeRosette
          className={`pointer-events-none absolute -z-10 text-accent opacity-30 group-hover:opacity-50 ${FADE} ${
            large ? "-bottom-20 -right-20 h-80 w-80" : "-bottom-14 -right-14 h-56 w-56"
          }`}
        />
      );
  }
}

/** Le logo d'une techno, pour le coin d'une pastille de compétence. */
export function SkillGlyph({ icon, className = "" }: { icon: SkillIcon; className?: string }) {
  if (icon.kind === "brand") {
    return <span aria-hidden className={`block bg-current ${className}`} style={maskStyle(icon.src, "center")} />;
  }
  const { Icon } = icon;
  return <Icon aria-hidden strokeWidth={1.75} className={className} />;
}
