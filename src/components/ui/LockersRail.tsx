"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { getMainProjects, getReserveProjects } from "@/lib/portfolio";
import { audioEngine } from "@/lib/audio";

/**
 * Desktop locker filmstrip. Shown in the desktop LOCKERS zone (hidden while a
 * project dossier is open). Each card opens the full match file, which lifts
 * the jersey in 3D and reveals the dossier.
 */
export function LockersRail() {
  const zone = useExperienceStore((s) => s.zone);
  const layout = useExperienceStore((s) => s.layout);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const activeLockerIndex = useExperienceStore((s) => s.activeLockerIndex);
  const openProject = useExperienceStore((s) => s.openProject);
  const toggleRoster = useExperienceStore((s) => s.toggleRoster);

  const main = getMainProjects();
  const benchCount = getReserveProjects().length;
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (layout !== "desktop" || zone !== "lockers" || selectedProjectId || main.length === 0) {
    return null;
  }

  const open = (id: string) => {
    audioEngine.play("shirt");
    openProject(id);
  };

  const focusSibling = (index: number, direction: 1 | -1) => {
    const next = (index + direction + main.length) % main.length;
    cardRefs.current[next]?.focus();
  };

  return (
    <section className="lockers-rail" aria-label="Locker wall projects" data-testid="lockers-rail">
      <div className="lockers-rail__head">
        <p className="eyebrow lockers-rail__hint">
          Locker wall · Choose a locker to lift its jersey
        </p>
        {benchCount > 0 ? (
          <button
            type="button"
            className="bench-link"
            data-testid="bench-link-desktop"
            onClick={() => {
              audioEngine.play("click");
              toggleRoster(true);
            }}
          >
            Substitutes&apos; bench · {String(benchCount).padStart(2, "0")}
            <ArrowUpRight size={13} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <ul className="lockers-rail__list">
        {main.map((project, index) => {
          const isActive = index === activeLockerIndex;
          return (
            <li key={project.id}>
              <button
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                type="button"
                className={`locker-card${isActive ? " is-active" : ""}`}
                style={{ ["--accent" as string]: project.accent }}
                aria-label={`Open locker ${String(index + 1).padStart(2, "0")}: ${project.title}`}
                aria-current={isActive ? "true" : undefined}
                data-testid={`locker-card-${index}`}
                onClick={() => open(project.id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    focusSibling(index, 1);
                  } else if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    focusSibling(index, -1);
                  }
                }}
              >
                <span className="locker-card__num">
                  <span>Locker {String(index + 1).padStart(2, "0")}</span>
                  <span>{project.year}</span>
                </span>
                <span className="locker-card__title">{project.title}</span>
                <span className="locker-card__tag">{project.tagline}</span>
                <span className="locker-card__meta">
                  <span
                    className={`locker-card__own locker-card__own--${project.ownership}`}
                  >
                    {project.ownership === "team" ? "Team project" : "Individual project"}
                  </span>
                </span>
                <span className="locker-card__cta">
                  Open match file <ArrowUpRight size={13} aria-hidden="true" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
