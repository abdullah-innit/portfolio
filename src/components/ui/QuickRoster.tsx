"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Mail,
  RotateCcw,
  Shirt,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { getAllProjects, getMainProjects, getReserveProjects } from "@/lib/portfolio";
import { audioEngine } from "@/lib/audio";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { useSoundToggle } from "@/hooks/useSoundToggle";
import type { TableObjectId } from "@/types/portfolio";
import { Crest } from "./Crest";
import { ProjectDetailContent } from "./ProjectDetailContent";
import {
  TableObjectContent,
  TableObjectTabs,
  getTableLabel,
} from "./TableContent";
import { AchievementsContent } from "./AchievementsContent";
import { ContactChannels } from "./ContactChannels";

type RosterTab = "projects" | "table" | "honours" | "contact";

const ROSTER_TABS: { id: RosterTab; label: string; Icon: typeof Shirt }[] = [
  { id: "projects", label: "Projects", Icon: Shirt },
  { id: "table", label: "Table", Icon: LayoutGrid },
  { id: "honours", label: "Honours", Icon: Trophy },
  { id: "contact", label: "Contact", Icon: Mail },
];

/**
 * Quick Roster — a clean, modal, keyboard-first overview of the entire
 * portfolio. It reuses the exact same content components as the 3D panels, so
 * nothing is simplified away: full project dossiers, the interactive 2D table,
 * honours and the honest contact form are all available here.
 */
export function QuickRoster() {
  const rosterOpen = useExperienceStore((s) => s.rosterOpen);

  return (
    <AnimatePresence>
      {rosterOpen ? <QuickRosterPanel key="quick-roster" /> : null}
    </AnimatePresence>
  );
}

function QuickRosterPanel() {
  const toggleRoster = useExperienceStore((s) => s.toggleRoster);
  const replayIntro = useExperienceStore((s) => s.replayIntro);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const { audioEnabled, toggleSound } = useSoundToggle();
  const closeRoster = useCallback(() => toggleRoster(false), [toggleRoster]);

  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useDialogA11y<HTMLDivElement>(true, closeRoster, {
    modal: true,
    initialFocusRef: closeRef,
  });

  const [activeTab, setActiveTab] = useState<RosterTab>("projects");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const main = useMemo(() => getMainProjects(), []);
  const bench = useMemo(() => getReserveProjects(), []);
  const all = useMemo(() => getAllProjects(), []);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(all[0]?.id ?? "");
  const [tableObject, setTableObject] = useState<TableObjectId>(
    () => useExperienceStore.getState().activeTableObject ?? "tactics",
  );
  const detailRef = useRef<HTMLDivElement>(null);

  const selectedProject = all.find((p) => p.id === selectedProjectId) ?? all[0];
  const currentIndex = selectedProject ? all.findIndex((p) => p.id === selectedProject.id) : -1;
  const prevProject = currentIndex >= 0 ? all[(currentIndex - 1 + all.length) % all.length] : null;
  const nextProject = currentIndex >= 0 ? all[(currentIndex + 1) % all.length] : null;
  const lockerIndex = selectedProject ? main.findIndex((p) => p.id === selectedProject.id) : -1;

  const selectTab = (tab: RosterTab) => {
    audioEngine.play("click");
    setActiveTab(tab);
  };

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % ROSTER_TABS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + ROSTER_TABS.length) % ROSTER_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = ROSTER_TABS.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = ROSTER_TABS[nextIndex];
    setActiveTab(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  };

  const scrollDetailIntoView = () => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    window.setTimeout(() => {
      detailRef.current?.scrollIntoView({
        behavior: useExperienceStore.getState().reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }, 60);
  };

  const pickProject = (id: string) => {
    audioEngine.play("select");
    setSelectedProjectId(id);
    scrollDetailIntoView();
  };

  const openRelatedProject = (id: string) => {
    setSelectedProjectId(id);
    setActiveTab("projects");
    scrollDetailIntoView();
  };

  const stepProject = (direction: 1 | -1) => {
    if (currentIndex < 0 || all.length === 0) return;
    audioEngine.play("select");
    const next = all[(currentIndex + direction + all.length) % all.length];
    setSelectedProjectId(next.id);
    detailRef.current?.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <motion.div
      className="roster-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.25 }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="roster-title"
        className="roster glass glass--strong"
        data-testid="quick-roster"
        initial={{ opacity: 0, y: 26, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.99 }}
        transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="roster__head">
          <div className="roster__brand">
            <Crest className="roster__crest" title="Abdullah | Portfolio crest" />
            <div className="roster__brand-text">
              <p className="eyebrow">Accessible overview · No 3D required</p>
              <h2 id="roster-title" className="roster__title">
                Quick Roster
              </h2>
              <p className="roster__sub">
                Every locker, table object, milestone and contact route in one clean, keyboard-first
                view.
              </p>
            </div>
          </div>

          <div className="roster__controls">
            <button
              type="button"
              className={`icon-btn${audioEnabled ? " is-on" : ""}`}
              aria-label={audioEnabled ? "Mute sound" : "Enable sound"}
              aria-pressed={audioEnabled}
              title={audioEnabled ? "Sound on" : "Sound off"}
              data-testid="roster-sound"
              onClick={() => void toggleSound()}
            >
              {audioEnabled ? (
                <Volume2 size={18} aria-hidden="true" />
              ) : (
                <VolumeX size={18} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Replay cinematic intro"
              title="Replay intro"
              data-testid="roster-replay"
              onClick={() => {
                audioEngine.play("click");
                replayIntro();
              }}
            >
              <RotateCcw size={17} aria-hidden="true" />
            </button>
            <button
              ref={closeRef}
              type="button"
              className="icon-btn icon-btn--close"
              aria-label="Close Quick Roster"
              title="Close (Esc)"
              data-testid="roster-close"
              onClick={() => {
                audioEngine.play("click");
                closeRoster();
              }}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="roster__tabs" role="tablist" aria-label="Quick Roster sections">
          {ROSTER_TABS.map(({ id, label, Icon }, index) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`roster-tab-${id}`}
                aria-selected={active}
                aria-controls={`roster-panel-${id}`}
                tabIndex={active ? 0 : -1}
                className={`roster__tab${active ? " is-active" : ""}`}
                data-testid={`roster-tab-${id}`}
                onClick={() => selectTab(id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="roster__body">
          {activeTab === "projects" ? (
            <div
              id="roster-panel-projects"
              role="tabpanel"
              aria-labelledby="roster-tab-projects"
              className="roster-panel roster-panel--projects"
            >
              <div className="roster-projects">
                <aside className="roster-projects__list" aria-label="All projects">
                  {main.length > 0 ? (
                    <div className="roster-list-group">
                      <h3 className="roster-list-title">Starting six · Locker wall</h3>
                      {main.map((project, index) => (
                        <button
                          key={project.id}
                          type="button"
                          className={`roster-project-btn${selectedProject?.id === project.id ? " is-active" : ""}`}
                          aria-pressed={selectedProject?.id === project.id}
                          data-testid={`roster-project-${project.id}`}
                          onClick={() => pickProject(project.id)}
                        >
                          <span className="roster-project-btn__num">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="roster-project-btn__text">
                            <strong>{project.title}</strong>
                            <small>{project.tagline}</small>
                          </span>
                          <span
                            className={`roster-project-btn__tag roster-project-btn__tag--${project.ownership}`}
                            title={
                              project.ownership === "team"
                                ? "Collaborative team project"
                                : "Individual project"
                            }
                          >
                            {project.ownership === "team" ? "Team" : "Solo"}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {bench.length > 0 ? (
                    <div className="roster-list-group">
                      <h3 className="roster-list-title">Substitutes&apos; bench</h3>
                      {bench.map((project) => (
                        <button
                          key={project.id}
                          type="button"
                          className={`roster-project-btn${selectedProject?.id === project.id ? " is-active" : ""}`}
                          aria-pressed={selectedProject?.id === project.id}
                          data-testid={`roster-project-${project.id}`}
                          onClick={() => pickProject(project.id)}
                        >
                          <span className="roster-project-btn__num roster-project-btn__num--sub">
                            SUB
                          </span>
                          <span className="roster-project-btn__text">
                            <strong>{project.title}</strong>
                            <small>{project.tagline}</small>
                          </span>
                          <span
                            className={`roster-project-btn__tag roster-project-btn__tag--${project.ownership}`}
                            title={
                              project.ownership === "team"
                                ? "Collaborative team project"
                                : "Individual project"
                            }
                          >
                            {project.ownership === "team" ? "Team" : "Solo"}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {all.length === 0 ? (
                    <p className="fine-print">No projects are published yet.</p>
                  ) : null}
                </aside>

                <div className="roster-projects__detail" ref={detailRef}>
                  {selectedProject ? (
                    <>
                      <div className="roster-detail-nav">
                        <p className="eyebrow">
                          Match file ·{" "}
                          {lockerIndex >= 0
                            ? `Locker ${String(lockerIndex + 1).padStart(2, "0")}`
                            : "Substitutes' bench"}{" "}
                          · {currentIndex + 1}/{all.length}
                        </p>
                        <div className="roster-detail-nav__actions">
                          {prevProject ? (
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={`Previous project: ${prevProject.title}`}
                              data-testid="roster-project-prev"
                              onClick={() => stepProject(-1)}
                            >
                              <ChevronLeft size={20} aria-hidden="true" />
                            </button>
                          ) : null}
                          {nextProject ? (
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={`Next project: ${nextProject.title}`}
                              data-testid="roster-project-next"
                              onClick={() => stepProject(1)}
                            >
                              <ChevronRight size={20} aria-hidden="true" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                      <ProjectDetailContent
                        idPrefix="roster-"
                        project={selectedProject}
                        lockerLabel={
                          lockerIndex >= 0
                            ? `Locker ${String(lockerIndex + 1).padStart(2, "0")}`
                            : "Substitutes' bench"
                        }
                      />
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "table" ? (
            <div
              id="roster-panel-table"
              role="tabpanel"
              aria-labelledby="roster-tab-table"
              className="roster-panel"
            >
              <div className="roster-panel__inner roster-table">
                <div className="roster-section-head">
                  <p className="eyebrow">Matchday table · 2D companion</p>
                  <h3>{getTableLabel(tableObject)}</h3>
                </div>
                <TableObjectTabs
                  current={tableObject}
                  onSelect={(id) => {
                    audioEngine.play("click");
                    setTableObject(id);
                  }}
                />
                <div className="roster-table__body">
                  <TableObjectContent
                    objectId={tableObject}
                    onOpenProject={(id) => {
                      audioEngine.play("select");
                      openRelatedProject(id);
                    }}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "honours" ? (
            <div
              id="roster-panel-honours"
              role="tabpanel"
              aria-labelledby="roster-tab-honours"
              className="roster-panel"
            >
              <div className="roster-panel__inner roster-honours">
                <AchievementsContent />
              </div>
            </div>
          ) : null}

          {activeTab === "contact" ? (
            <div
              id="roster-panel-contact"
              role="tabpanel"
              aria-labelledby="roster-tab-contact"
              className="roster-panel"
            >
              <div className="roster-contact">
                <ContactChannels compact />
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  );
}
