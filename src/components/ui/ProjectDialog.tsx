"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { getAllProjects, getMainProjects, getProjectById } from "@/lib/portfolio";
import { audioEngine } from "@/lib/audio";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { ProjectDetailContent } from "./ProjectDetailContent";

/**
 * Project dossier. Desktop renders it as a right-hand glass side panel; mobile
 * renders it as an accessible bottom sheet (or side sheet in short landscape).
 * Both versions are proper dialogs: focus moves inside, Tab is trapped, Escape
 * closes and focus returns to the trigger.
 */
export function ProjectDialog() {
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const projectPanelVisible = useExperienceStore((s) => s.projectPanelVisible);
  const layout = useExperienceStore((s) => s.layout);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const closeProject = useExperienceStore((s) => s.closeProject);
  const openProject = useExperienceStore((s) => s.openProject);

  const project = getProjectById(selectedProjectId);
  const open = Boolean(projectPanelVisible && project);

  return (
    <AnimatePresence>
      {open && project ? (
        <ProjectDialogPanel
          key={layout}
          projectId={project.id}
          layout={layout}
          reducedMotion={reducedMotion}
          onClose={closeProject}
          onSelect={openProject}
        />
      ) : null}
    </AnimatePresence>
  );
}

function ProjectDialogPanel({
  projectId,
  layout,
  reducedMotion,
  onClose,
  onSelect,
}: {
  projectId: string;
  layout: "desktop" | "mobile";
  reducedMotion: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const containerRef = useDialogA11y<HTMLElement>(true, onClose, {
    modal: true,
    initialFocusRef: closeRef,
    fallbackFocus: () => {
      if (layout === "desktop") {
        // Query the active card first: a comma-separated selector would return
        // locker-card-0 (first in document order) even when another card is active.
        const rail = document.querySelector<HTMLElement>('[data-testid="lockers-rail"]');
        return (
          rail?.querySelector<HTMLElement>(".locker-card.is-active") ??
          rail?.querySelector<HTMLElement>(".locker-card") ??
          null
        );
      }
      return document.querySelector<HTMLElement>('[data-testid="mobile-open-project"]');
    },
  });

  const project = getProjectById(projectId);
  if (!project) return null;

  const all = getAllProjects();
  const currentIndex = all.findIndex((p) => p.id === project.id);
  const prev = all[(currentIndex - 1 + all.length) % all.length];
  const next = all[(currentIndex + 1) % all.length];
  const main = getMainProjects();
  const lockerIndex = main.findIndex((p) => p.id === project.id);
  const total = all.length;

  const switchTo = (id: string) => {
    audioEngine.play("shirt");
    onSelect(id);
  };

  const duration = reducedMotion ? 0 : layout === "mobile" ? 0.34 : 0.32;
  const motionProps =
    layout === "desktop"
      ? {
          initial: { opacity: 0, x: 44 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: 44 },
        }
      : {
          initial: { opacity: 0, y: 48 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: 48 },
        };

  const header = (
    <header className="panel-head">
      <div className="panel-head__text">
        <p className="eyebrow">
          Match file · {lockerIndex >= 0 ? `Locker ${String(lockerIndex + 1).padStart(2, "0")}` : "Substitutes' bench"}
        </p>
        <h2 id="project-dialog-title" className="panel-head__title">
          {project.title}
        </h2>
      </div>
      <div className="panel-head__actions">
        <button
          type="button"
          className="icon-btn"
          aria-label={`Previous project: ${prev.title}`}
          title={`Previous · ${prev.title}`}
          data-testid="project-prev"
          onClick={() => switchTo(prev.id)}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <span className="panel-head__count" aria-live="polite">
          {currentIndex + 1}/{total}
        </span>
        <button
          type="button"
          className="icon-btn"
          aria-label={`Next project: ${next.title}`}
          title={`Next · ${next.title}`}
          data-testid="project-next"
          onClick={() => switchTo(next.id)}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
        <button
          ref={closeRef}
          type="button"
          className="icon-btn icon-btn--close"
          aria-label="Close project and return to the room"
          title="Close (Esc)"
          data-testid="project-close"
          onClick={() => {
            audioEngine.play("click");
            onClose();
          }}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
    </header>
  );

  const content = (
    <>
      {header}
      <div className="side-panel__body">
        <ProjectDetailContent
          project={project}
          lockerLabel={
            lockerIndex >= 0
              ? `Locker ${String(lockerIndex + 1).padStart(2, "0")}`
              : "Substitutes' bench"
          }
        />
      </div>
    </>
  );

  if (layout === "desktop") {
    return (
      <motion.aside
        ref={containerRef as React.RefObject<HTMLElement>}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        className="side-panel side-panel--project glass glass--strong"
        data-testid="project-dialog"
        data-panel="project"
        initial={motionProps.initial}
        animate={motionProps.animate}
        exit={motionProps.exit}
        transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
      >
        {content}
      </motion.aside>
    );
  }

  return (
    <motion.section
      ref={containerRef as React.RefObject<HTMLElement>}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-dialog-title"
      className="mobile-sheet project-sheet glass glass--strong"
      data-testid="project-dialog"
      data-panel="project"
      initial={motionProps.initial}
      animate={motionProps.animate}
      exit={motionProps.exit}
      transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mobile-sheet__grab" aria-hidden="true" />
      {content}
    </motion.section>
  );
}
