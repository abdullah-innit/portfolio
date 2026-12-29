"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, GraduationCap, LayoutGrid, Trophy } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import {
  getAllProjects,
  getMainProjects,
  getReserveProjects,
  getVerifiedAchievements,
} from "@/lib/portfolio";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";

/**
 * Desktop landing hero shown in the 3D room's "home" zone after the intro.
 * The copy and actions sit on the left; the real supplied portrait fills a
 * large editorial card on the right. It is hidden whenever a project dossier,
 * table panel, honours wall, tunnel walk, contact overlay or Quick Roster is
 * open, and never blocks the 3D canvas outside its own interactive controls.
 */
export function LandingHero() {
  const layout = useExperienceStore((s) => s.layout);
  const phase = useExperienceStore((s) => s.phase);
  const zone = useExperienceStore((s) => s.zone);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const rosterOpen = useExperienceStore((s) => s.rosterOpen);
  const tunnelBusy = useExperienceStore((s) => s.tunnelBusy);
  const setZone = useExperienceStore((s) => s.setZone);
  const toggleRoster = useExperienceStore((s) => s.toggleRoster);

  if (
    layout !== "desktop" ||
    phase !== "explore" ||
    zone !== "home" ||
    selectedProjectId ||
    contactOpen ||
    rosterOpen ||
    tunnelBusy
  ) {
    return null;
  }

  const { profile } = portfolioData;
  const main = getMainProjects();
  const bench = getReserveProjects();
  const total = getAllProjects();
  const verified = getVerifiedAchievements();
  const education = profile.education.entries[0];

  const open = (target: "lockers" | "table" | "achievements" | "tunnel", sound: "click" | "select" | "shirt") => {
    audioEngine.play(sound);
    setZone(target);
  };

  return (
    <section
      className="landing-hero"
      aria-labelledby="landing-hero-title"
      data-testid="landing-hero"
    >
      <div className="landing-hero__scrim" aria-hidden="true" />

      <div className="landing-hero__copy">
        <p className="eyebrow landing-hero__eyebrow">
          <span className="landing-hero__live" aria-hidden="true" />
          Player profile · Season 2026
        </p>

        <h1 id="landing-hero-title" className="landing-hero__name">
          Abdullah
        </h1>

        <p className="landing-hero__role">{profile.role}</p>

        <p className="landing-hero__bio">
          I build AI agent systems, automation tools and web and mobile apps, turning everyday
          problems like negotiating bills, missing deadlines or broken promises into working
          software. Focused on agent orchestration and applied AI.
        </p>

        {education ? (
          <p className="landing-hero__edu" data-testid="landing-hero-education">
            <GraduationCap size={15} aria-hidden="true" />
            <span>
              {education.degree} · {education.institution} · {education.period}
            </span>
          </p>
        ) : null}

        <div className="landing-hero__actions">
          <button
            type="button"
            className="btn btn--primary"
            data-testid="hero-explore-lockers"
            onClick={() => open("lockers", "shirt")}
          >
            Explore the lockers
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            data-testid="hero-open-honours"
            onClick={() => open("achievements", "click")}
          >
            <Trophy size={15} aria-hidden="true" />
            Honours wall
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            data-testid="hero-open-table"
            onClick={() => open("table", "click")}
          >
            Matchday table
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            data-testid="hero-open-contact"
            onClick={() => open("tunnel", "click")}
          >
            Contact
          </button>
        </div>

        <div className="landing-hero__meta">
          <button
            type="button"
            className="landing-hero__roster-link"
            data-testid="hero-open-roster"
            onClick={() => {
              audioEngine.play("click");
              toggleRoster(true);
            }}
          >
            <LayoutGrid size={14} aria-hidden="true" />
            Quick Roster
          </button>
          <Link className="landing-hero__fallback-link" href="/?fallback=1" prefetch={false}>
            Accessible view
          </Link>
        </div>

        <dl className="landing-hero__stats" aria-label="Portfolio at a glance">
          <div>
            <dt>Main lockers</dt>
            <dd>{String(main.length).padStart(2, "0")}</dd>
          </div>
          <div>
            <dt>On the bench</dt>
            <dd>{String(bench.length).padStart(2, "0")}</dd>
          </div>
          <div>
            <dt>Projects</dt>
            <dd>{String(total.length).padStart(2, "0")}</dd>
          </div>
          <div>
            <dt>Verified honours</dt>
            <dd>{String(verified.length).padStart(2, "0")}</dd>
          </div>
        </dl>
      </div>

      <figure className="landing-hero__portrait" data-testid="hero-portrait">
        <div className="hero-portrait__aura" aria-hidden="true" />
        <div className="hero-portrait__frame">
          <Image
            src="/media/abdullah-portrait.webp"
            alt="Portrait of Abdullah"
            width={960}
            height={1280}
            priority
            sizes="(min-width: 1440px) 420px, (min-width: 1200px) 32vw, (min-width: 1024px) 30vw, 360px"
            className="hero-portrait__img"
            data-testid="hero-portrait-img"
          />
          <div className="hero-portrait__shade" aria-hidden="true" />
          <div className="hero-portrait__topline" aria-hidden="true">
            <span>Player profile</span>
            <span>Season 2026</span>
          </div>
          <figcaption className="hero-portrait__caption">
            <span className="hero-portrait__name">Abdullah</span>
            <span className="hero-portrait__meta">
              BS Software Engineering · UET Taxila
            </span>
            <span className="hero-portrait__sub">AI agents · AI &amp; ML · Software Engineering</span>
          </figcaption>
        </div>
        <div className="hero-portrait__badge" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- supplied monogram at native aspect */}
          <img src="/media/abdullah-mark.png" alt="" width={260} height={260} />
        </div>
      </figure>
    </section>
  );
}
