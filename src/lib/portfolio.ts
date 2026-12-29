import { portfolioData } from "@/data/portfolio";
import type {
  Achievement,
  AchievementCategory,
  LanguageProfile,
  PortfolioData,
  Project,
  Skill,
} from "@/types/portfolio";

export const MAIN_LOCKER_COUNT = 6;

/** The six projects that hang in the 3D locker room, in data order. */
export function getMainProjects(data: PortfolioData = portfolioData): Project[] {
  return data.projects.slice(0, MAIN_LOCKER_COUNT);
}

/** Extra projects (overflow beyond six + reserveProjects). */
export function getReserveProjects(data: PortfolioData = portfolioData): Project[] {
  return [...data.projects.slice(MAIN_LOCKER_COUNT), ...data.reserveProjects];
}

export function getAllProjects(data: PortfolioData = portfolioData): Project[] {
  return [...data.projects, ...data.reserveProjects];
}

export function getProjectById(
  id: string | null | undefined,
  data: PortfolioData = portfolioData,
): Project | undefined {
  if (!id) return undefined;
  return getAllProjects(data).find((project) => project.id === id);
}

function techMatches(project: Project, terms: string[]): boolean {
  const projectTech = project.tech.map((item) => item.toLowerCase());
  const loweredTerms = terms.map((item) => item.toLowerCase());
  return projectTech.some((tech) =>
    loweredTerms.some(
      (term) => tech === term || tech.includes(term) || term.includes(tech),
    ),
  );
}

export function projectsUsingSkill(
  skill: Skill,
  data: PortfolioData = portfolioData,
): Project[] {
  const terms = [skill.name, ...(skill.matches ?? [])];
  return getAllProjects(data).filter((project) => techMatches(project, terms));
}

export function projectsUsingLanguage(
  language: LanguageProfile,
  data: PortfolioData = portfolioData,
): Project[] {
  return getAllProjects(data).filter((project) =>
    techMatches(project, language.matches),
  );
}

export function getVerifiedAchievements(
  data: PortfolioData = portfolioData,
): Achievement[] {
  return data.achievements.filter((achievement) => !achievement.isPlaceholder);
}

export function getCategoryCounts(
  data: PortfolioData = portfolioData,
): { category: AchievementCategory; total: number; verified: number }[] {
  return data.achievements.reduce(
    (acc, achievement) => {
      const row = acc.find((item) => item.category === achievement.category);
      if (row) {
        row.total += 1;
        if (!achievement.isPlaceholder) row.verified += 1;
      }
      return acc;
    },
    [] as { category: AchievementCategory; total: number; verified: number }[],
  );
}

export const SKILL_CATEGORY_LABELS: Record<Skill["category"], string> = {
  attack: "Attack",
  midfield: "Midfield",
  defence: "Defence",
  goalkeeper: "Goalkeeper",
};
