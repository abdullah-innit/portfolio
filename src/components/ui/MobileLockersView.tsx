"use client";

import { ArrowLeftRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { getMainProjects, getReserveProjects } from "@/lib/portfolio";
import { KIT_LABELS } from "@/lib/kits";
import { audioEngine } from "@/lib/audio";

/**
 * Mobile LOCKERS view: one large locker at a time in 3D, with a compact bottom
 * card for title, swipe / prev-next navigation and opening the full project
 * match file. The project sheet replaces this card once the jersey is lifted.
 */
export function MobileLockersView() {
  const layout = useExperienceStore((s) => s.layout);
  const zone = useExperienceStore((s) => s.zone);
  const activeLockerIndex = useExperienceStore((s) => s.activeLockerIndex);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const projectPanelVisible = useExperienceStore((s) => s.projectPanelVisible);
  const setActiveLockerIndex = useExperienceStore((s) => s.setActiveLockerIndex);
  const openProject = useExperienceStore((s) => s.openProject);
  const toggleRoster = useExperienceStore((s) => s.toggleRoster);

  const main = getMainProjects();
  const bench = getReserveProjects();
  const total = main.length;

  if (layout !== "mobile" || zone !== "lockers" || total === 0) return null;
  // While the full project sheet is open it covers this card.
  if (projectPanelVisible && selectedProjectId) return null;

  const index = ((activeLockerIndex % total) + total) % total;
  const project = main[index];
  const opening = selectedProjectId === project.id;

  const step = (direction: 1 | -1) => {
    audioEngine.play("select");
    setActiveLockerIndex(index + direction);
  };

  return (
    <section
      className="mobile-lockers glass glass--strong"
      aria-label={`Locker ${index + 1} of ${total}: ${project.title}`}
      data-testid="mobile-lockers-view"
    >
      <div className="mobile-lockers__top">
        <p className="eyebrow">
          Locker {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
        <div className="mobile-lockers__chips">
          <span className="meta-pill meta-pill--sm">{KIT_LABELS[project.kit]}</span>
          <span className={`meta-pill meta-pill--sm meta-pill--ownership-${project.ownership}`}>
            {project.ownership === "team" ? "Team" : "Solo"}
          </span>
        </div>
      </div>

      <h2 className="mobile-lockers__title" data-testid="mobile-locker-title">
        {project.title}
      </h2>
      <p className="mobile-lockers__tagline">{project.tagline}</p>

      <div className="mobile-lockers__controls">
        <button
          type="button"
          className="icon-btn"
          aria-label={`Previous locker: ${main[(index - 1 + total) % total].title}`}
          data-testid="mobile-locker-prev"
          onClick={() => step(-1)}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>

        <div className="mobile-dots" aria-hidden="true">
          {main.map((item, i) => (
            <i key={item.id} className={i === index ? "is-active" : ""} />
          ))}
        </div>

        <span className="mobile-swipe-hint" aria-hidden="true">
          <ArrowLeftRight size={13} /> Swipe
        </span>

        <button
          type="button"
          className="icon-btn"
          aria-label={`Next locker: ${main[(index + 1) % total].title}`}
          data-testid="mobile-locker-next"
          onClick={() => step(1)}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="mobile-lockers__actions">
        <button
          type="button"
          className="btn btn--primary mobile-lockers__open"
          data-testid="mobile-open-project"
          disabled={opening}
          onClick={() => {
            audioEngine.play("shirt");
            openProject(project.id);
          }}
        >
          {opening ? "Lifting jersey…" : "Open project file"}
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
        {bench.length > 0 ? (
          <button
            type="button"
            className="bench-link bench-link--mobile"
            data-testid="bench-link-mobile"
            onClick={() => {
              audioEngine.play("click");
              toggleRoster(true);
            }}
          >
            Bench · {String(bench.length).padStart(2, "0")}
          </button>
        ) : null}
      </div>
    </section>
  );
}
