"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CircleDot,
  ClipboardList,
  Download,
  FlaskConical,
  Footprints,
  LayoutGrid,
  Shield,
  Sparkles,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import {
  SKILL_CATEGORY_LABELS,
  projectsUsingLanguage,
  projectsUsingSkill,
} from "@/lib/portfolio";
import { SKILL_CATEGORY_COLORS } from "@/lib/kits";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";
import { RequestInfoButton } from "./RequestInfoButton";
import { TABLE_OBJECT_LAYOUT } from "@/lib/world";
import type {
  LanguageProfile,
  Project,
  Skill,
  SkillCategory,
  TableObjectId,
} from "@/types/portfolio";

export const TABLE_OBJECT_ORDER: {
  id: TableObjectId;
  label: string;
  short: string;
  Icon: typeof LayoutGrid;
}[] = [
  { id: "tactics", label: "Tactical Board", short: "Tactics", Icon: LayoutGrid },
  { id: "fuel", label: "Fuel Crate", short: "Fuel", Icon: FlaskConical },
  { id: "clipboard", label: "Coach's Clipboard", short: "Clipboard", Icon: ClipboardList },
  { id: "boots", label: "Match Boots", short: "Boots", Icon: Footprints },
  { id: "discipline", label: "Shin Guards & Tape", short: "Discipline", Icon: Shield },
  { id: "ball", label: "Match Ball", short: "Atmosphere", Icon: CircleDot },
];

const SKILL_CATEGORIES: SkillCategory[] = ["attack", "midfield", "defence", "goalkeeper"];
const SKILL_CATEGORY_SHORT: Record<SkillCategory, string> = {
  attack: "ATTACK",
  midfield: "MIDFIELD",
  defence: "DEFENCE",
  goalkeeper: "GK",
};

/* ────────────────────────────────────────────────────────────────────────────
 *  Related projects
 * ──────────────────────────────────────────────────────────────────────────── */
function RelatedProjects({
  projects,
  onOpenProject,
  emptyLabel,
}: {
  projects: Project[];
  onOpenProject?: (id: string) => void;
  emptyLabel: string;
}) {
  const storeOpenProject = useExperienceStore((s) => s.openProject);
  const open = (id: string) => {
    audioEngine.play("click");
    if (onOpenProject) onOpenProject(id);
    else storeOpenProject(id);
  };

  if (projects.length === 0) {
    return <p className="fine-print">{emptyLabel}</p>;
  }

  return (
    <ul className="related-list" aria-label="Related projects">
      {projects.map((project) => (
        <li key={project.id}>
          <button type="button" className="related-btn" onClick={() => open(project.id)}>
            <span
              className="related-btn__dot"
              style={{ background: project.accent }}
              aria-hidden="true"
            />
            <span className="related-btn__text">
              <strong>{project.title}</strong>
              <small>
                {project.status} · {project.ownership === "team" ? "Team project" : "Individual project"}
              </small>
            </span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  Tactical board (2D, interactive, keyboard-friendly)
 * ──────────────────────────────────────────────────────────────────────────── */
function PitchBoard({
  skills,
  activeSkillId,
  activeCategory,
  onPick,
}: {
  skills: Skill[];
  activeSkillId: string | null;
  activeCategory: SkillCategory | "all";
  onPick: (skill: Skill) => void;
}) {
  return (
    <div className="pitch" role="group" aria-label="Tactical pitch with skill magnets">
      <div className="pitch__turf" aria-hidden="true" />
      <svg className="pitch__lines" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
        <rect x="8" y="8" width="284" height="184" rx="2" />
        <line x1="8" y1="100" x2="292" y2="100" />
        <circle cx="150" cy="100" r="30" />
        <circle cx="150" cy="100" r="2.2" className="pitch__spot" />
        <rect x="98" y="8" width="104" height="34" />
        <rect x="124" y="8" width="52" height="15" />
        <rect x="98" y="158" width="104" height="34" />
        <rect x="124" y="177" width="52" height="15" />
        <circle cx="150" cy="34" r="2" className="pitch__spot" />
        <circle cx="150" cy="166" r="2" className="pitch__spot" />
        <rect x="134" y="2" width="32" height="6" className="pitch__goal" />
        <rect x="134" y="192" width="32" height="6" className="pitch__goal" />
      </svg>
      <span className="pitch__zone pitch__zone--top" aria-hidden="true">
        ATTACK
      </span>
      <span className="pitch__zone pitch__zone--bottom" aria-hidden="true">
        DEFENCE · GK
      </span>
      {skills.map((skill) => {
        const active = skill.id === activeSkillId;
        const dimmed = activeCategory !== "all" && skill.category !== activeCategory;
        const color = SKILL_CATEGORY_COLORS[skill.category];
        return (
          <button
            key={skill.id}
            type="button"
            className={`magnet${active ? " is-active" : ""}${dimmed ? " is-dimmed" : ""}`}
            style={{
              // Keep every 44px magnet fully inside the pitch, including the GK.
              left: `calc(var(--magnet-size) / 2 + (100% - var(--magnet-size)) * ${skill.pitch.x})`,
              top: `calc(var(--magnet-size) / 2 + (100% - var(--magnet-size)) * ${skill.pitch.y})`,
              ["--magnet-color" as string]: color,
            }}
            aria-pressed={active}
            aria-label={`${skill.role} ${skill.name}, ${SKILL_CATEGORY_LABELS[skill.category]} skill`}
            onClick={() => onPick(skill)}
          >
            <span className="magnet__role">{skill.role}</span>
            <span className="magnet__label">{skill.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

function TacticsContent({ onOpenProject }: { onOpenProject?: (id: string) => void }) {
  const activeSkillId = useExperienceStore((s) => s.activeSkillId);
  const setActiveSkill = useExperienceStore((s) => s.setActiveSkill);
  const [category, setCategory] = useState<SkillCategory | "all">("all");
  const skills = portfolioData.skills;

  const activeSkill = skills.find((s) => s.id === activeSkillId) ?? skills[0];
  const filtered = useMemo(
    () => (category === "all" ? skills : skills.filter((s) => s.category === category)),
    [category, skills],
  );
  const related = activeSkill ? projectsUsingSkill(activeSkill) : [];

  const pickSkill = (skill: Skill) => {
    audioEngine.play("select");
    setActiveSkill(skill.id);
    if (category !== "all" && skill.category !== category) setCategory("all");
  };

  const pickCategory = (next: SkillCategory | "all") => {
    audioEngine.play("click");
    setCategory(next);
    if (next !== "all" && activeSkill && activeSkill.category !== next) {
      const first = skills.find((s) => s.category === next);
      if (first) setActiveSkill(first.id);
    }
  };

  return (
    <div className="table-content">
      <p className="table-content__intro">
        {skills.length} magnets, four tactical zones. Every skill on the board is mapped to the
        projects that use it. Pick a magnet to inspect the evidence.
      </p>

      <PitchBoard
        skills={skills}
        activeSkillId={activeSkill?.id ?? null}
        activeCategory={category}
        onPick={pickSkill}
      />

      <div className="filter-row" role="group" aria-label="Filter skills by tactical zone">
        <button
          type="button"
          className={`filter-chip${category === "all" ? " is-active" : ""}`}
          aria-pressed={category === "all"}
          onClick={() => pickCategory("all")}
        >
          ALL <span>{skills.length}</span>
        </button>
        {SKILL_CATEGORIES.map((cat) => {
          const count = skills.filter((s) => s.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              className={`filter-chip filter-chip--${cat}${category === cat ? " is-active" : ""}`}
              aria-pressed={category === cat}
              onClick={() => pickCategory(cat)}
            >
              <i style={{ background: SKILL_CATEGORY_COLORS[cat] }} aria-hidden="true" />
              {SKILL_CATEGORY_SHORT[cat]} <span>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="skill-list" role="group" aria-label="Skill list">
        {filtered.map((skill) => (
          <button
            key={skill.id}
            type="button"
            className={`skill-row${skill.id === activeSkill?.id ? " is-active" : ""}`}
            aria-pressed={skill.id === activeSkill?.id}
            onClick={() => pickSkill(skill)}
          >
            <span
              className="skill-row__role"
              style={{ background: SKILL_CATEGORY_COLORS[skill.category] }}
            >
              {skill.role}
            </span>
            <span className="skill-row__name">{skill.name}</span>
            <span className="skill-row__cat">{SKILL_CATEGORY_SHORT[skill.category]}</span>
          </button>
        ))}
      </div>

      {activeSkill ? (
        <section className="detail-card" aria-live="polite" aria-label={`Selected skill: ${activeSkill.name}`}>
          <div className="detail-card__head">
            <div>
              <p className="eyebrow">
                {SKILL_CATEGORY_LABELS[activeSkill.category]} · Role {activeSkill.role}
              </p>
              <h4>{activeSkill.name}</h4>
            </div>
          </div>
          <p>{activeSkill.summary}</p>
          <div className="detail-card__sub">
            <h5>Projects using this skill</h5>
            <RelatedProjects
              projects={related}
              onOpenProject={onOpenProject}
              emptyLabel="No project currently lists this skill in its tech stack."
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  Fuel crate (languages)
 * ──────────────────────────────────────────────────────────────────────────── */
function FuelContent({ onOpenProject }: { onOpenProject?: (id: string) => void }) {
  const activeLanguageId = useExperienceStore((s) => s.activeLanguageId);
  const setActiveLanguage = useExperienceStore((s) => s.setActiveLanguage);
  const languages = portfolioData.languages;
  const active = languages.find((l) => l.id === activeLanguageId) ?? languages[0];
  const related = active ? projectsUsingLanguage(active) : [];

  const pick = (language: LanguageProfile) => {
    audioEngine.play("select");
    setActiveLanguage(language.id);
  };

  return (
    <div className="table-content">
      <p className="table-content__intro">
        {languages.length} bottles in the fuel crate: the programming languages in the kit bag.
        Pick a bottle to see where it is used.
      </p>

      <div className="bottle-grid" role="group" aria-label="Programming language bottles">
        {languages.map((language) => {
          const isActive = language.id === active?.id;
          return (
            <button
              key={language.id}
              type="button"
              className={`bottle-btn${isActive ? " is-active" : ""}`}
              aria-pressed={isActive}
              aria-label={`${language.name} fuel bottle`}
              onClick={() => pick(language)}
            >
              <span className="bottle-visual" style={{ ["--bottle" as string]: language.color }} aria-hidden="true">
                <span className="bottle-visual__cap" />
                <span className="bottle-visual__neck" />
                <span className="bottle-visual__body">
                  <span>{language.shortLabel}</span>
                </span>
              </span>
              <span className="bottle-btn__name">{language.name}</span>
            </button>
          );
        })}
      </div>

      {active ? (
        <section className="detail-card" aria-live="polite" aria-label={`Selected language: ${active.name}`}>
          <div className="detail-card__head">
            <div>
              <p className="eyebrow">Fuel · Language</p>
              <h4>{active.name}</h4>
            </div>
          </div>
          <p>{active.summary}</p>
          <div className="detail-card__sub">
            <h5>Projects using {active.name}</h5>
            <RelatedProjects
              projects={related}
              onOpenProject={onOpenProject}
              emptyLabel="No project currently lists this language in its tech stack."
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  Clipboard (education + CV)
 * ──────────────────────────────────────────────────────────────────────────── */
function ClipboardContent() {
  const { profile } = portfolioData;
  const edu = profile.education;
  const resume = profile.resume;
  const cvAvailable = Boolean(resume.url);

  return (
    <div className="table-content">
      <p className="table-content__intro">
        The coach&apos;s clipboard holds the team sheet: academic background, focus areas and
        verified milestones. Only confirmed details appear here.
      </p>

      {/* profile card */}
      <section className="detail-card" aria-label="Player profile summary">
        <div className="detail-card__head">
          <div>
            <p className="eyebrow">Team sheet · Player profile</p>
            <h4>{profile.name}</h4>
          </div>
        </div>
        <p className="clipboard-role">{profile.role}</p>
        <p>{profile.bio}</p>
      </section>

      <section aria-labelledby="clipboard-education-heading">
        <h4 id="clipboard-education-heading" className="block-title">
          <span className="block-title__index">01</span> Education
        </h4>
        <ul className="edu-list">
          {edu.entries.map((entry, i) => (
            <li key={`${entry.degree}-${i}`} className="edu-card">
              <div className="edu-card__top">
                <strong>{entry.degree}</strong>
                <span className="meta-pill">{entry.period}</span>
              </div>
              <p className="edu-card__inst">{entry.institution}</p>
              <p>{entry.details}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="clipboard-coursework-heading">
        <h4 id="clipboard-coursework-heading" className="block-title">
          <span className="block-title__index">02</span> Relevant coursework
        </h4>
        {edu.coursework.length > 0 ? (
          <ul className="tag-list">
            {edu.coursework.map((item) => (
              <li key={item} className="tag tag--soft">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="fine-print">
            Coursework details are not listed here yet. Only confirmed academic information is
            published.
          </p>
        )}
      </section>

      <section aria-labelledby="clipboard-leadership-heading">
        <h4 id="clipboard-leadership-heading" className="block-title">
          <span className="block-title__index">03</span> Leadership &amp; service
        </h4>
        {edu.leadership.length > 0 ? (
          <ul className="feature-list">
            {edu.leadership.map((item) => (
              <li key={item}>
                <Check size={15} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="fine-print">
            No leadership or service roles are published here yet.
          </p>
        )}
        <p className="fine-print">{edu.certificationsNote}</p>
      </section>

      <section
        className={`cv-card${cvAvailable ? "" : " cv-card--locked"}`}
        aria-labelledby="clipboard-cv-heading"
      >
        <div className="cv-card__text">
          <p className="eyebrow">CV · {cvAvailable ? "Download" : "Request"}</p>
          <h4 id="clipboard-cv-heading">{resume.label}</h4>
          <p>
            {cvAvailable
              ? `Verified CV${resume.updated ? ` · updated ${resume.updated}` : ""}.`
              : "Shared on request. Enter your email and Abdullah will send the verified CV to you."}
          </p>
        </div>
        {cvAvailable ? (
          <a
            className="btn btn--primary"
            href={resume.url ?? undefined}
            download
            data-testid="cv-download"
          >
            <Download size={16} aria-hidden="true" />
            Download CV (PDF)
          </a>
        ) : (
          <div className="cv-card__request" data-testid="cv-locked">
            <RequestInfoButton item="cv" testId="cv-request" />
          </div>
        )}
      </section>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  Boots (tools)
 * ──────────────────────────────────────────────────────────────────────────── */
const TOOL_CATEGORY_LABELS: Record<string, string> = {
  editor: "Editor",
  "version-control": "Version control",
  devops: "DevOps",
  deploy: "Deploy",
  ai: "AI (local models)",
};

function BootsContent() {
  const activeToolId = useExperienceStore((s) => s.activeToolId);
  const setActiveTool = useExperienceStore((s) => s.setActiveTool);
  const tools = portfolioData.tools;
  const active = tools.find((t) => t.id === activeToolId) ?? tools[0];

  const grouped = Object.entries(TOOL_CATEGORY_LABELS)
    .map(([category, label]) => ({ label, items: tools.filter((t) => t.category === category) }))
    .filter((group) => group.items.length > 0);

  const pick = (id: string) => {
    audioEngine.play("select");
    setActiveTool(id);
  };

  return (
    <div className="table-content">
      <p className="table-content__intro">
        Match boots are made for the work: editors, version control, containers, deployment and
        local AI. The kit-bag tag lists the tools; pick one to inspect it.
      </p>

      {grouped.map((group) => (
        <section key={group.label} aria-label={`${group.label} tools`}>
          <h4 className="block-title block-title--tight">{group.label}</h4>
          <div className="tool-row">
            {group.items.map((tool) => {
              const isActive = tool.id === active?.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  className={`tool-chip${isActive ? " is-active" : ""}`}
                  aria-pressed={isActive}
                  onClick={() => pick(tool.id)}
                >
                  <span className="tool-chip__tag">{tool.shortLabel}</span>
                  {tool.name}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {active ? (
        <section className="detail-card" aria-live="polite" aria-label={`Selected tool: ${active.name}`}>
          <div className="detail-card__head">
            <div>
              <p className="eyebrow">Boots & kit · {TOOL_CATEGORY_LABELS[active.category] ?? active.category}</p>
              <h4>{active.name}</h4>
            </div>
          </div>
          <p>{active.summary}</p>
        </section>
      ) : null}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  Discipline (shin guards & tape)
 * ──────────────────────────────────────────────────────────────────────────── */
function DisciplineContent() {
  const activeDisciplineId = useExperienceStore((s) => s.activeDisciplineId);
  const setActiveDiscipline = useExperienceStore((s) => s.setActiveDiscipline);
  const disciplines = portfolioData.disciplines;
  const active = disciplines.find((d) => d.id === activeDisciplineId) ?? disciplines[0];

  const pick = (id: string) => {
    audioEngine.play("select");
    setActiveDiscipline(id);
  };

  return (
    <div className="table-content">
      <p className="table-content__intro">
        Shin guards protect the legs; tape holds the details together. These are the engineering
        habits behind the projects.
      </p>

      <div className="discipline-grid" role="group" aria-label="Engineering disciplines">
        {disciplines.map((discipline) => {
          const isActive = discipline.id === active?.id;
          return (
            <button
              key={discipline.id}
              type="button"
              className={`discipline-btn${isActive ? " is-active" : ""}`}
              aria-pressed={isActive}
              onClick={() => pick(discipline.id)}
            >
              <span className="discipline-btn__code">{discipline.shortLabel}</span>
              <span>{discipline.name}</span>
            </button>
          );
        })}
      </div>

      {active ? (
        <section className="detail-card" aria-live="polite" aria-label={`Selected discipline: ${active.name}`}>
          <div className="detail-card__head">
            <div>
              <p className="eyebrow">Shin guards & tape · Discipline</p>
              <h4>{active.name}</h4>
            </div>
          </div>
          <p>{active.summary}</p>
        </section>
      ) : null}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  Match ball (atmospheres)
 * ──────────────────────────────────────────────────────────────────────────── */
export function AtmosphereCards() {
  const activeAtmosphere = useExperienceStore((s) => s.activeAtmosphere);
  const setAtmosphere = useExperienceStore((s) => s.setAtmosphere);
  const atmospheres = portfolioData.atmospheres;
  const current = atmospheres.find((a) => a.id === activeAtmosphere) ?? atmospheres[0];

  const pick = (id: (typeof atmospheres)[number]["id"]) => {
    audioEngine.play("select");
    setAtmosphere(id);
  };

  return (
    <div className="table-content">
      <p className="table-content__intro">
        The match ball changes the mood of the dressing room. Choose an atmosphere: floodlights,
        fog, LEDs and reflections shift live in the 3D scene.
      </p>

      <div className="atmo-grid" role="group" aria-label="Dressing room atmospheres">
        {atmospheres.map((atm) => {
          const isActive = atm.id === activeAtmosphere;
          return (
            <button
              key={atm.id}
              type="button"
              className={`atmo-card${isActive ? " is-active" : ""}`}
              aria-pressed={isActive}
              onClick={() => pick(atm.id)}
              style={{ ["--atm-accent" as string]: atm.accent }}
            >
              <span className="atmo-card__swatch" aria-hidden="true">
                {atm.swatch.map((color, i) => (
                  <i key={i} style={{ background: color }} />
                ))}
              </span>
              <span className="atmo-card__text">
                <strong>
                  {atm.name}
                  {isActive ? <Check size={15} aria-hidden="true" /> : null}
                </strong>
                <small>{atm.tagline}</small>
                <span>{atm.description}</span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="fine-print" aria-live="polite">
        <Sparkles size={13} aria-hidden="true" /> Active atmosphere: <strong>{current.name}</strong>
      </p>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 *  Tabs + content router
 * ──────────────────────────────────────────────────────────────────────────── */
export function TableObjectTabs({
  current,
  onSelect,
  className = "",
}: {
  current: TableObjectId | null;
  onSelect: (id: TableObjectId) => void;
  className?: string;
}) {
  return (
    <div className={`object-tabs ${className}`} role="group" aria-label="Table equipment">
      {TABLE_OBJECT_ORDER.map(({ id, short, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`object-tab${current === id ? " is-active" : ""}`}
          aria-pressed={current === id}
          aria-label={`${label}${current === id ? " (selected)" : ""}`}
          onClick={() => onSelect(id)}
        >
          <Icon size={16} aria-hidden="true" />
          <span>{short}</span>
        </button>
      ))}
    </div>
  );
}

export function TableObjectContent({
  objectId,
  onOpenProject,
}: {
  objectId: TableObjectId;
  onOpenProject?: (id: string) => void;
}) {
  switch (objectId) {
    case "tactics":
      return <TacticsContent onOpenProject={onOpenProject} />;
    case "fuel":
      return <FuelContent onOpenProject={onOpenProject} />;
    case "clipboard":
      return <ClipboardContent />;
    case "boots":
      return <BootsContent />;
    case "discipline":
      return <DisciplineContent />;
    case "ball":
      return <AtmosphereCards />;
    default:
      return null;
  }
}

export function getTableKicker(id: TableObjectId): string {
  return TABLE_OBJECT_LAYOUT[id]?.kicker ?? "TABLE EQUIPMENT";
}

export function getTableLabel(id: TableObjectId): string {
  return TABLE_OBJECT_LAYOUT[id]?.label ?? "Table equipment";
}
