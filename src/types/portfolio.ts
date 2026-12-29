export type KitVariant = "home" | "away" | "third" | "fourth";

export type KitMotif = "pitch" | "grid" | "orbit" | "wave" | "pulse" | "crown";

export type ProjectStatus =
  | "Placeholder"
  | "Live"
  | "Prototype"
  | "Submitted"
  | "In progress"
  | "Completed"
  | "Archived";

export type ProjectOwnership = "individual" | "team";

export interface ProjectCollaboration {
  /** Total number of people on the team, including Abdullah. */
  teamSize?: number;
  /** Abdullah's specific contribution or role on the team. */
  role?: string;
  /** Event or programme where the project was built. */
  event?: string;
  /** Frameworks or build tooling that shaped how the team worked. */
  tooling?: string;
  /** Named teammates, only when verified. */
  teammates?: string[];
  /**
   * True only when the team explicitly confirmed equal overall contribution.
   * Omitted for teams where the split was not confirmed.
   */
  equalContribution?: boolean;
  /** One-line credit statement describing how the work was shared. */
  credits?: string;
  /** Extra context shown alongside the credit block. */
  note?: string;
}

export interface ProjectMedia {
  type: "image" | "video";
  src: string;
  alt: string;
}

export interface ArchitectureStep {
  label: string;
  description: string;
}

export interface Project {
  id: string;
  /**
   * Optional shirt / locker number. Omit unless a real, meaningful number is
   * configured for the project; when absent, kits and lockers show its name.
   */
  squadNumber?: string;
  title: string;
  /** Short name printed on the shirt (falls back to title). */
  shirtName?: string;
  tagline: string;
  description: string;
  problem: string;
  contribution: string;
  features: string[];
  tech: string[];
  architecture: ArchitectureStep[];
  media: ProjectMedia[];
  repositoryUrl: string | null;
  liveUrl: string | null;
  demoVideoUrl?: string | null;
  status: ProjectStatus;
  /** Whether the project was built individually or as a team effort. */
  ownership: ProjectOwnership;
  /** Team size, specific role and credit details for collaborative projects. */
  collaboration?: ProjectCollaboration;
  /** Short grounded note, e.g. synthetic-data or prototype caveats. */
  context?: string;
  year: string;
  kit: KitVariant;
  motif: KitMotif;
  /** Subtle UI + kit accent colour (hex). */
  accent: string;
  isPlaceholder: boolean;
}

export type SkillCategory = "attack" | "midfield" | "defence" | "goalkeeper";

export interface PitchPosition {
  /** 0 (left touchline) → 1 (right touchline). */
  x: number;
  /** 0 (opponent goal) → 1 (own goal). */
  y: number;
}

export interface Skill {
  id: string;
  name: string;
  /** 2–5 character label printed on the 3D magnet. */
  shortLabel: string;
  category: SkillCategory;
  /** Tactical role code shown on the magnet, e.g. "CM". */
  role: string;
  pitch: PitchPosition;
  summary: string;
  /** Extra tech keywords that should count as related projects. */
  matches?: string[];
  isPlaceholder: boolean;
}

export interface LanguageProfile {
  id: string;
  name: string;
  shortLabel: string;
  /** Bottle sleeve colour. */
  color: string;
  summary: string;
  /** Tech keywords that link this language to projects. */
  matches: string[];
  isPlaceholder: boolean;
}

export interface ToolProfile {
  id: string;
  name: string;
  shortLabel: string;
  category: "editor" | "version-control" | "devops" | "deploy" | "ai";
  summary: string;
  isPlaceholder: boolean;
}

export interface DisciplineProfile {
  id: string;
  name: string;
  shortLabel: string;
  summary: string;
  isPlaceholder: boolean;
}

export const ACHIEVEMENT_CATEGORIES = [
  "Hackathons",
  "Competitions",
  "Certifications",
  "Leadership",
  "Events",
  "Research",
] as const;

export type AchievementCategory = (typeof ACHIEVEMENT_CATEGORIES)[number];

export interface Achievement {
  id: string;
  category: AchievementCategory;
  title: string;
  organisation: string;
  /** Free-form date, e.g. "2026" or "Mar 2026". Use "20XX" for placeholders. */
  date: string;
  description: string;
  isPlaceholder: boolean;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  details: string;
  isPlaceholder: boolean;
}

export interface ProfileLink {
  label: string;
  url: string;
}

export interface ResumeAsset {
  /** Path inside /public, e.g. "/documents/abdullah-cv.pdf". Null until a real CV is approved. */
  url: string | null;
  label: string;
  isPlaceholder: boolean;
  updated: string | null;
}

export interface EducationTeamSheet {
  isPlaceholder: boolean;
  entries: EducationEntry[];
  coursework: string[];
  leadership: string[];
  certificationsNote: string;
}

export interface Profile {
  name: string;
  shirtNumber: string;
  role: string;
  headline: string;
  bio: string;
  location: string | null;
  email: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  otherLinks: ProfileLink[];
  resume: ResumeAsset;
  education: EducationTeamSheet;
  /** True while any core content is still demonstration data. */
  isDemo: boolean;
}

export type AtmosphereId =
  | "stadium-night"
  | "golden-hour"
  | "electric-midnight"
  | "minimal-matchday";

export interface AtmosphereDef {
  id: AtmosphereId;
  name: string;
  tagline: string;
  description: string;
  /** UI accent colours. */
  accent: string;
  accent2: string;
  swatch: [string, string, string];
  /** 3D lighting mood. */
  scene: {
    sky: string;
    ground: string;
    hemiIntensity: number;
    keyColor: string;
    keyIntensity: number;
    tableColor: string;
    tableIntensity: number;
    lockerWash: string;
    lockerWashIntensity: number;
    ledColor: string;
    ledIntensity: number;
    ceilingColor: string;
    ceilingIntensity: number;
    tunnelColor: string;
    tunnelIntensity: number;
    fogColor: string;
    fogDensity: number;
    envIntensity: number;
    exposure: number;
    dustColor: string;
    dustOpacity: number;
  };
}

export type TableObjectId =
  | "tactics"
  | "fuel"
  | "clipboard"
  | "boots"
  | "discipline"
  | "ball";

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  reserveProjects: Project[];
  skills: Skill[];
  languages: LanguageProfile[];
  tools: ToolProfile[];
  disciplines: DisciplineProfile[];
  achievements: Achievement[];
  atmospheres: AtmosphereDef[];
}
