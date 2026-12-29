"use client";

import { create } from "zustand";
import { getMainProjects, getAllProjects } from "@/lib/portfolio";
import type {
  AchievementCategory,
  AtmosphereId,
  TableObjectId,
} from "@/types/portfolio";

export type Phase = "loading" | "intro" | "explore";
export type Zone = "home" | "lockers" | "table" | "achievements" | "tunnel";
export type Layout = "desktop" | "mobile";
export type ProjectOriginZone = "home" | "lockers" | "table";
export type QualityTier = "low" | "medium" | "high";

interface ExperienceState {
  phase: Phase;
  introKey: number;
  sceneReady: boolean;
  fontsReady: boolean;
  layout: Layout;
  quality: QualityTier;

  zone: Zone;
  activeLockerIndex: number;

  selectedProjectId: string | null;
  projectPanelVisible: boolean;
  projectOriginZone: ProjectOriginZone;

  tablePanelOpen: boolean;
  activeTableObject: TableObjectId | null;
  activeSkillId: string | null;
  activeLanguageId: string | null;
  activeToolId: string | null;
  activeDisciplineId: string | null;

  achievementsPanelOpen: boolean;
  achievementsFilter: AchievementCategory | "All";

  contactOpen: boolean;
  tunnelBusy: boolean;

  rosterOpen: boolean;
  activeAtmosphere: AtmosphereId;
  audioEnabled: boolean;
  hoverHint: string | null;
  reducedMotion: boolean;

  // lifecycle
  markSceneReady: () => void;
  markFontsReady: () => void;
  setLayout: (layout: Layout) => void;
  setQuality: (quality: QualityTier) => void;
  setReducedMotion: (reduced: boolean) => void;
  startIntro: () => void;
  finishIntro: () => void;
  skipIntro: () => void;
  replayIntro: () => void;

  // navigation
  setZone: (zone: Zone) => void;
  returnHome: () => void;

  // lockers / projects
  setActiveLockerIndex: (index: number) => void;
  openProject: (id: string) => void;
  openProjectInstant: (id: string) => void;
  revealProjectPanel: () => void;
  closeProject: () => void;

  // table
  openTableObject: (id: TableObjectId) => void;
  closeTablePanel: () => void;
  setActiveSkill: (id: string) => void;
  setActiveLanguage: (id: string) => void;
  setActiveTool: (id: string) => void;
  setActiveDiscipline: (id: string) => void;

  // achievements
  openAchievements: () => void;
  closeAchievements: () => void;
  setAchievementsFilter: (filter: AchievementCategory | "All") => void;

  // tunnel / contact
  openContactOverlay: () => void;
  closeContact: () => void;
  resetTunnelBusy: () => void;

  // overlays + settings
  toggleRoster: (open?: boolean) => void;
  setAtmosphere: (id: AtmosphereId) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setHoverHint: (hint: string | null) => void;
}

function zoneAfterIntro(layout: Layout): Zone {
  return layout === "mobile" ? "lockers" : "home";
}

export const useExperienceStore = create<ExperienceState>()((set, get) => ({
  phase: "loading",
  introKey: 0,
  sceneReady: false,
  fontsReady: false,
  layout: "desktop",
  quality: "high",

  zone: "home",
  activeLockerIndex: 0,

  selectedProjectId: null,
  projectPanelVisible: false,
  projectOriginZone: "home",

  tablePanelOpen: false,
  activeTableObject: null,
  activeSkillId: "ai-ml",
  activeLanguageId: "python",
  activeToolId: "git",
  activeDisciplineId: "debugging",

  achievementsPanelOpen: false,
  achievementsFilter: "All",

  contactOpen: false,
  tunnelBusy: false,

  rosterOpen: false,
  activeAtmosphere: "stadium-night",
  audioEnabled: false,
  hoverHint: null,
  reducedMotion: false,

  markSceneReady: () => set({ sceneReady: true }),
  markFontsReady: () => set({ fontsReady: true }),

  setLayout: (layout) => {
    const state = get();
    if (state.layout === layout) return;
    // When switching to mobile, "home" doesn't exist — the locker wall is home.
    if (layout === "mobile" && state.zone === "home") {
      set({ layout, zone: "lockers" });
    } else {
      set({ layout });
    }
  },

  setQuality: (quality) => set({ quality }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),

  startIntro: () => {
    if (get().phase !== "loading") return;
    set({ phase: "intro" });
  },

  finishIntro: () => {
    const { layout } = get();
    set({
      phase: "explore",
      zone: zoneAfterIntro(layout),
      activeLockerIndex: 0,
      selectedProjectId: null,
      projectPanelVisible: false,
      tablePanelOpen: false,
      activeTableObject: null,
      achievementsPanelOpen: false,
      contactOpen: false,
      tunnelBusy: false,
      rosterOpen: false,
    });
  },

  skipIntro: () => {
    if (get().phase !== "intro") return;
    get().finishIntro();
  },

  replayIntro: () => {
    set((state) => ({
      phase: "intro",
      introKey: state.introKey + 1,
      zone: state.layout === "mobile" ? "lockers" : "home",
      selectedProjectId: null,
      projectPanelVisible: false,
      tablePanelOpen: false,
      activeTableObject: null,
      achievementsPanelOpen: false,
      contactOpen: false,
      tunnelBusy: false,
      rosterOpen: false,
      hoverHint: null,
    }));
  },

  setZone: (zone) => {
    const state = get();
    if (state.phase !== "explore") return;

    if (zone === "tunnel") {
      if (state.contactOpen || state.tunnelBusy) return;
      set({
        zone: "tunnel",
        tunnelBusy: true,
        rosterOpen: false,
        selectedProjectId: null,
        projectPanelVisible: false,
        tablePanelOpen: false,
        achievementsPanelOpen: false,
        activeTableObject: null,
        hoverHint: null,
      });
      return;
    }

    // Leaving the tunnel/contact overlay for any other zone closes it cleanly.
    const leaveContact = state.contactOpen || state.tunnelBusy;
    const contactReset = leaveContact
      ? { contactOpen: false, tunnelBusy: false }
      : {};

    if (zone === "achievements") {
      set({
        ...contactReset,
        zone: "achievements",
        achievementsPanelOpen: true,
        tablePanelOpen: false,
        activeTableObject: null,
        hoverHint: null,
        selectedProjectId: null,
        projectPanelVisible: false,
      });
      return;
    }

    if (zone === "table") {
      set((s) => ({
        ...contactReset,
        zone: "table",
        tablePanelOpen: true,
        activeTableObject: s.activeTableObject ?? "tactics",
        achievementsPanelOpen: false,
        hoverHint: null,
        selectedProjectId: null,
        projectPanelVisible: false,
      }));
      return;
    }

    if (zone === "lockers") {
      set({
        ...contactReset,
        zone: "lockers",
        tablePanelOpen: false,
        achievementsPanelOpen: false,
        activeTableObject: null,
        hoverHint: null,
        selectedProjectId: null,
        projectPanelVisible: false,
      });
      return;
    }

    set({
      ...contactReset,
      zone: "home",
      tablePanelOpen: false,
      achievementsPanelOpen: false,
      activeTableObject: null,
      hoverHint: null,
      selectedProjectId: null,
      projectPanelVisible: false,
    });
  },

  returnHome: () => {
    const { layout, phase, zone } = get();
    if (phase !== "explore" || zone === "tunnel") return;
    set({
      zone: layout === "mobile" ? "lockers" : "home",
      selectedProjectId: null,
      projectPanelVisible: false,
      tablePanelOpen: false,
      activeTableObject: null,
      achievementsPanelOpen: false,
      hoverHint: null,
    });
  },

  setActiveLockerIndex: (index) => {
    const max = getMainProjects().length;
    if (max === 0) return;
    const wrapped = ((index % max) + max) % max;
    set({ activeLockerIndex: wrapped });
  },

  openProject: (id) => {
    const state = get();
    if (state.phase !== "explore" || state.zone === "tunnel" || state.contactOpen) return;
    const all = getAllProjects();
    const project = all.find((p) => p.id === id);
    if (!project) return;
    const mainIndex = getMainProjects().findIndex((p) => p.id === id);

    if (state.layout === "mobile") {
      set({
        selectedProjectId: id,
        // Reserve projects open their sheet immediately. Main lockers lift the
        // jersey first and the Director reveals the sheet when the shirt is up.
        // Switching between projects while a sheet is already open keeps it open.
        projectPanelVisible:
          mainIndex < 0 || (state.selectedProjectId !== null && state.projectPanelVisible),
        projectOriginZone: "lockers",
        activeLockerIndex: mainIndex >= 0 ? mainIndex : state.activeLockerIndex,
        zone: "lockers",
        tablePanelOpen: false,
        achievementsPanelOpen: false,
        activeTableObject: null,
        hoverHint: null,
      });
      return;
    }

    const origin: ProjectOriginZone =
      state.zone === "table" ? "table" : state.zone === "lockers" ? "lockers" : "home";

    if (mainIndex >= 0) {
      set({
        selectedProjectId: id,
        // Opening a project from the room lifts the shirt first and reveals the
        // panel afterwards. Switching projects while a panel is already open
        // keeps the panel mounted and simply swaps its content.
        projectPanelVisible: state.selectedProjectId !== null ? state.projectPanelVisible : false,
        projectOriginZone: origin,
        activeLockerIndex: mainIndex,
        hoverHint: null,
      });
    } else {
      set({
        selectedProjectId: id,
        projectPanelVisible: true,
        projectOriginZone: origin,
        hoverHint: null,
      });
    }
  },

  openProjectInstant: (id) => {
    const project = getAllProjects().find((p) => p.id === id);
    if (!project) return;
    set((state) => ({
      selectedProjectId: id,
      projectPanelVisible: true,
      projectOriginZone: state.layout === "mobile" ? "lockers" : "home",
    }));
  },

  revealProjectPanel: () => {
    if (get().selectedProjectId) set({ projectPanelVisible: true });
  },

  closeProject: () => {
    const { layout, projectOriginZone, phase } = get();
    if (phase === "loading") {
      set({ selectedProjectId: null, projectPanelVisible: false });
      return;
    }
    if (layout === "mobile") {
      set({
        selectedProjectId: null,
        projectPanelVisible: false,
        zone: "lockers",
        projectOriginZone: "lockers",
      });
      return;
    }
    if (projectOriginZone === "table") {
      set({
        selectedProjectId: null,
        projectPanelVisible: false,
        zone: "table",
        tablePanelOpen: true,
      });
    } else if (projectOriginZone === "lockers") {
      set({
        selectedProjectId: null,
        projectPanelVisible: false,
        zone: "lockers",
      });
    } else {
      set({
        selectedProjectId: null,
        projectPanelVisible: false,
        zone: "home",
      });
    }
  },

  openTableObject: (id) => {
    const state = get();
    if (state.phase !== "explore" || state.zone === "tunnel" || state.contactOpen) return;
    set((s) => ({
      zone: "table",
      tablePanelOpen: true,
      activeTableObject: id,
      projectOriginZone: "table",
      // Selecting a piece of equipment from the 3D room should not carry over
      // a stale table panel from another zone.
      achievementsPanelOpen: false,
      activeAtmosphere: s.activeAtmosphere,
      hoverHint: null,
    }));
  },

  closeTablePanel: () => {
    const { layout } = get();
    if (layout === "mobile") {
      set({ activeTableObject: null });
      return;
    }
    set({
      tablePanelOpen: false,
      zone: "home",
      hoverHint: null,
    });
  },

  setActiveSkill: (id) => set({ activeSkillId: id }),
  setActiveLanguage: (id) => set({ activeLanguageId: id }),
  setActiveTool: (id) => set({ activeToolId: id }),
  setActiveDiscipline: (id) => set({ activeDisciplineId: id }),

  openAchievements: () => {
    get().setZone("achievements");
  },

  closeAchievements: () => {
    const { layout } = get();
    set({
      achievementsPanelOpen: false,
      zone: layout === "mobile" ? "lockers" : "home",
      hoverHint: null,
    });
  },

  setAchievementsFilter: (filter) => set({ achievementsFilter: filter }),

  openContactOverlay: () => set({ contactOpen: true, tunnelBusy: false }),
  resetTunnelBusy: () => set({ tunnelBusy: false }),

  closeContact: () => {
    const { layout } = get();
    set({
      contactOpen: false,
      tunnelBusy: false,
      zone: layout === "mobile" ? "lockers" : "home",
      tablePanelOpen: false,
      achievementsPanelOpen: false,
      activeTableObject: null,
      hoverHint: null,
    });
  },

  toggleRoster: (open) => {
    set((state) => ({
      rosterOpen: open ?? !state.rosterOpen,
      hoverHint: null,
    }));
  },

  setAtmosphere: (id) => set({ activeAtmosphere: id }),
  setAudioEnabled: (enabled) => set({ audioEnabled: enabled }),
  setHoverHint: (hint) => set({ hoverHint: hint }),
}));

/** Selector helpers */
export const selectPhase = (s: ExperienceState) => s.phase;
export const selectZone = (s: ExperienceState) => s.zone;
export const selectLayout = (s: ExperienceState) => s.layout;
