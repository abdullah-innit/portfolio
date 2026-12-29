"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Monitor, ShieldCheck } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import {
  getAllProjects,
  getMainProjects,
  getReserveProjects,
  getVerifiedAchievements,
} from "@/lib/portfolio";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";
import type { TableObjectId } from "@/types/portfolio";
import { Crest } from "@/components/ui/Crest";
import { ProjectDetailContent, StatusBadge } from "@/components/ui/ProjectDetailContent";
import {
  TableObjectContent,
  TableObjectTabs,
  getTableKicker,
  getTableLabel,
} from "@/components/ui/TableContent";
import { AchievementsContent } from "@/components/ui/AchievementsContent";
import { ContactChannels } from "@/components/ui/ContactChannels";

/**
 * Non-WebGL / accessible fallback. A single scrollable, fully semantic page
 * with the exact same content and shared components as the 3D room: every
 * project dossier, the interactive 2D matchday table, honours and the public
 * contact links. Used when WebGL2 is unavailable, a context cannot be created,
 * or the visitor explicitly requests `?fallback=1`.
 */
export function FallbackExperience() {
  const { profile } = portfolioData;
  const main = getMainProjects();
  const bench = getReserveProjects();
  const all = getAllProjects();
  const verified = getVerifiedAchievements();
  const setAtmosphere = useExperienceStore((s) => s.setAtmosphere);
  const [tableObject, setTableObject] = useState<TableObjectId>("tactics");

  const scrollTo = useCallback((id: string) => {
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 30);
  }, []);

  const openProjectFromTable = (projectId: string) => {
    scrollTo(`project-${projectId}`);
  };

  return (
    <div className="fallback" data-testid="fallback-root">
      <header className="fallback__top">
        <a href="#top" className="brand brand--fallback" aria-label="Back to top, Abdullah | Portfolio">
          <Crest className="brand__crest" title="Abdullah | Portfolio crest" />
          <span className="brand__text">
            <span className="brand__sub">Portfolio</span>
            <span className="brand__name">Abdullah</span>
          </span>
        </a>

        <nav className="fallback__nav" aria-label="Fallback sections">
          <a href="#projects">Projects</a>
          <a href="#table">Table</a>
          <a href="#honours">Honours</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="fallback__top-actions">
          <span className="fallback-chip">
            <Monitor size={13} aria-hidden="true" /> Accessible view · WebGL off
          </span>
          <Link className="btn btn--ghost btn--sm" href="/">
            Try 3D room <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="top" className="fallback__main">
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="fallback-hero" aria-labelledby="fallback-title">
          <div className="fallback-hero__glow" aria-hidden="true" />
          <div className="fallback-hero__copy">
            <p className="eyebrow">Portfolio · Accessible overview</p>
            <h1 id="fallback-title" className="fallback-hero__title">
              Abdullah
            </h1>
            <p className="fallback-hero__headline">{profile.headline}</p>
            <p className="fallback-hero__bio">{profile.bio}</p>

            <div className="fallback-hero__stats" role="group" aria-label="Portfolio at a glance">
              <div>
                <strong>{String(all.length).padStart(2, "0")}</strong>
                <span>Projects</span>
              </div>
              <div>
                <strong>{String(main.length).padStart(2, "0")}</strong>
                <span>Main lockers</span>
              </div>
              <div>
                <strong>{String(bench.length).padStart(2, "0")}</strong>
                <span>On the bench</span>
              </div>
              <div>
                <strong>{String(verified.length).padStart(2, "0")}</strong>
                <span>Verified honours</span>
              </div>
            </div>

            <div className="fallback-hero__actions">
              <a className="btn btn--primary" href="#projects">
                Explore the projects <ArrowDown size={15} aria-hidden="true" />
              </a>
              <a className="btn btn--ghost" href="#contact">
                Get in touch
              </a>
            </div>
          </div>

          <figure className="fallback-hero__portrait" data-testid="fallback-hero-portrait">
            <div className="hero-portrait__frame">
              <Image
                src="/media/abdullah-portrait.webp"
                alt="Portrait of Abdullah"
                width={960}
                height={1280}
                priority
                sizes="(max-width: 767px) 88vw, (max-width: 1100px) 42vw, 400px"
                className="hero-portrait__img"
              />
              <div className="hero-portrait__shade" aria-hidden="true" />
              <figcaption className="hero-portrait__caption">
                <span className="hero-portrait__name">Abdullah</span>
                <span className="hero-portrait__meta">
                  BS Software Engineering · UET Taxila
                </span>
              </figcaption>
            </div>
            <div className="hero-portrait__badge" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- supplied monogram displayed at native aspect */}
              <img src="/media/abdullah-mark.png" alt="" width={260} height={260} />
            </div>
          </figure>
        </section>

        {/* ── Projects ─────────────────────────────────────────────────── */}
        <section id="projects" className="fallback-section" aria-labelledby="fallback-projects-title">
          <div className="fallback-section__head">
            <p className="eyebrow">01 · The locker wall &amp; substitutes&apos; bench</p>
            <h2 id="fallback-projects-title" className="fallback-section__title">
              Match files
            </h2>
            <p className="fallback-section__lead">
              {main.length} main lockers and {bench.length} on the bench. Each dossier covers the
              problem, contribution, features, tech, architecture, media and verified links.
            </p>
          </div>

          <div className="fallback-projects">
            {main.map((project, index) => (
              <article
                key={project.id}
                id={`project-${project.id}`}
                className="fallback-project glass glass--strong"
                data-testid={`fallback-project-${project.id}`}
              >
                <div className="fallback-project__banner">
                  <span className="fallback-project__locker">
                    Locker {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="fallback-project__axis">{project.title}</span>
                  <span className="fallback-project__pills">
                    <StatusBadge status={project.status} />
                    <span className="meta-pill meta-pill--ownership">
                      {project.ownership === "team" ? "Team project" : "Individual project"}
                    </span>
                  </span>
                </div>
                <ProjectDetailContent
                  project={project}
                  lockerLabel={`Locker ${String(index + 1).padStart(2, "0")}`}
                  idPrefix={`fallback-${project.id}-`}
                />
              </article>
            ))}

            {bench.length > 0 ? (
              <div className="fallback-bench" aria-label="Substitutes' bench projects">
                <h3 className="fallback-bench__title">Substitutes&apos; bench</h3>
                {bench.map((project) => (
                  <article
                    key={project.id}
                    id={`project-${project.id}`}
                    className="fallback-project glass glass--strong"
                    data-testid={`fallback-project-${project.id}`}
                  >
                    <div className="fallback-project__banner">
                      <span className="fallback-project__locker">Substitutes&apos; bench</span>
                      <span className="fallback-project__axis">{project.title}</span>
                      <span className="fallback-project__pills">
                        <StatusBadge status={project.status} />
                        <span className="meta-pill meta-pill--ownership">
                          {project.ownership === "team" ? "Team project" : "Individual project"}
                        </span>
                      </span>
                    </div>
                    <ProjectDetailContent
                      project={project}
                      lockerLabel="Substitutes' bench"
                      idPrefix={`fallback-${project.id}-`}
                    />
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* ── Table ────────────────────────────────────────────────────── */}
        <section id="table" className="fallback-section" aria-labelledby="fallback-table-title">
          <div className="fallback-section__head">
            <p className="eyebrow">02 · The matchday table</p>
            <h2 id="fallback-table-title" className="fallback-section__title">
              Everything on the table
            </h2>
            <p className="fallback-section__lead">
              The same six interactive pieces of equipment as the 3D table: tactical magnets, fuel
              bottles, the coach&apos;s clipboard, boots and tools, disciplines, and the match ball
              that changes the room&apos;s atmosphere.
            </p>
          </div>

          <div className="fallback-table glass glass--strong" data-testid="fallback-table">
            <div className="fallback-table__tabs">
              <TableObjectTabs
                current={tableObject}
                onSelect={(id) => {
                  audioEngine.play("click");
                  setTableObject(id);
                }}
              />
            </div>
            <div className="fallback-table__head">
              <p className="eyebrow">{getTableKicker(tableObject)}</p>
              <h3>{getTableLabel(tableObject)}</h3>
            </div>
            <div className="fallback-table__body">
              <TableObjectContent objectId={tableObject} onOpenProject={openProjectFromTable} />
            </div>
            {tableObject === "ball" ? (
              <div className="fallback-table__atmo-links" aria-label="Atmosphere shortcuts">
                {portfolioData.atmospheres.map((atm) => (
                  <button
                    key={atm.id}
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => {
                      audioEngine.play("select");
                      setAtmosphere(atm.id);
                    }}
                  >
                    Set mood: {atm.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* ── Honours ──────────────────────────────────────────────────── */}
        <section id="honours" className="fallback-section" aria-labelledby="fallback-honours-title">
          <div className="fallback-section__head">
            <p className="eyebrow">03 · The broadcast wall</p>
            <h2 id="fallback-honours-title" className="fallback-section__title">
              Honours &amp; journey
            </h2>
            <p className="fallback-section__lead">
              {verified.length} verified {verified.length === 1 ? "entry" : "entries"} across
              competitions, certifications, events and leadership. Every milestone shown is sourced
              from a real result, certificate or confirmed role.
            </p>
          </div>
          <div className="fallback-honours glass glass--strong">
            <AchievementsContent />
          </div>
        </section>

        {/* ── Contact ──────────────────────────────────────────────────── */}
        <section id="contact" className="fallback-section" aria-labelledby="fallback-contact-title">
          <div className="fallback-section__head">
            <p className="eyebrow">04 · Out of the tunnel</p>
            <h2 id="fallback-contact-title" className="fallback-section__title">
              Let&apos;s talk <span>ball.</span>
            </h2>
            <p className="fallback-section__lead">
              Reach Abdullah directly by email, GitHub or LinkedIn, or request the CV.
            </p>
          </div>
          <div className="fallback-contact__grid">
            <ContactChannels />
          </div>
        </section>

        <footer className="fallback__foot">
          <span className="fallback__foot-brand">
            {/* eslint-disable-next-line @next/next/no-img-element -- supplied logo displayed at native aspect */}
            <img
              className="fallback__foot-logo"
              src="/media/abdullah-logo.png"
              alt=""
              width={480}
              height={480}
            />
            <ShieldCheck size={14} aria-hidden="true" /> Abdullah | Portfolio
          </span>
          <span>
            Accessible fallback view · No WebGL required · Same content, same real links.
          </span>
          <a href="#top">
            Back to top <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </footer>
      </main>
    </div>
  );
}

export default FallbackExperience;
