"use client";

import { ArrowUpRight, Check, ExternalLink, Film, ImageIcon, Lock } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { KIT_LABELS } from "@/lib/kits";
import { JerseyArt } from "./JerseyArt";

export function StatusBadge({ status }: { status: Project["status"] }) {
  const tone =
    status === "Live" || status === "Completed" ? "status-pill--good" : "status-pill--info";
  return <span className={`status-pill ${tone}`}>{status}</span>;
}

/**
 * Full, detailed project dossier rendered by the desktop side panel, the mobile
 * bottom sheet, Quick Roster and the non-WebGL fallback.
 */
export function ProjectDetailContent({
  project,
  lockerLabel,
  idPrefix = "",
}: {
  project: Project;
  /** e.g. "Locker 01" or "Substitutes' bench". */
  lockerLabel?: string;
  /** Prefix for internal heading ids when several dossiers can be mounted at once. */
  idPrefix?: string;
}) {
  const pid = (name: string) => idPrefix + name;
  const accent = project.accent;
  const hasMedia = project.media.length > 0;
  const team = project.ownership === "team";
  const collab = project.collaboration;

  return (
    <article className="project-detail" style={{ ["--accent" as string]: accent }}>
      {/* Hero */}
      <div className="project-hero">
        <div className="project-hero__art" aria-hidden="true">
          <div className="project-hero__glow" />
          <JerseyArt project={project} className="project-hero__jersey" />
        </div>
        <div className="project-hero__meta">
          <p className="eyebrow">{lockerLabel ?? "Project dossier"}</p>
          <h3 className="project-hero__title">{project.title}</h3>
          <p className="project-hero__tagline">{project.tagline}</p>
          <div className="project-hero__pills">
            <StatusBadge status={project.status} />
            <span className="meta-pill meta-pill--ownership" data-testid="project-ownership">
              {team ? "Team project" : "Individual project"}
            </span>
            <span className="meta-pill">{KIT_LABELS[project.kit]}</span>
            <span className="meta-pill">{project.year}</span>
          </div>
        </div>
      </div>

      <p className="project-detail__lead">{project.description}</p>
      {project.context ? (
        <p className="project-detail__context" data-testid="project-context">
          {project.context}
        </p>
      ) : null}

      {/* Problem / Contribution */}
      <div className="project-grid-2">
        <section className="info-card" aria-labelledby={pid("project-problem-heading")}>
          <h4 id={pid("project-problem-heading")} className="info-card__title">
            The problem
          </h4>
          <p>{project.problem}</p>
        </section>
        <section className="info-card" aria-labelledby={pid("project-contribution-heading")}>
          <h4 id={pid("project-contribution-heading")} className="info-card__title">
            {team ? "Abdullah's contribution" : "My contribution"}
          </h4>
          <p>{project.contribution}</p>
        </section>
      </div>

      {/* Team & credit — collaborative projects only */}
      {team && collab ? (
        <section
          className="info-card team-credit"
          aria-labelledby={pid("project-team-heading")}
          data-testid="project-team-credit"
        >
          <h4 id={pid("project-team-heading")} className="info-card__title">
            Team &amp; credit
          </h4>
          <dl className="team-credit__grid">
            {collab.teamSize ? (
              <div>
                <dt>Team</dt>
                <dd>
                  {collab.teamSize}-person team
                  {collab.equalContribution ? " · equal overall contribution" : ""}
                </dd>
              </div>
            ) : null}
            {collab.role ? (
              <div>
                <dt>Abdullah&apos;s specific contribution</dt>
                <dd>{collab.role}</dd>
              </div>
            ) : null}
            {collab.event ? (
              <div>
                <dt>Event</dt>
                <dd>{collab.event}</dd>
              </div>
            ) : null}
            {collab.tooling ? (
              <div>
                <dt>Built with</dt>
                <dd>{collab.tooling}</dd>
              </div>
            ) : null}
            {collab.teammates && collab.teammates.length > 0 ? (
              <div>
                <dt>Teammates</dt>
                <dd>{collab.teammates.join(", ")}</dd>
              </div>
            ) : null}
          </dl>
          {collab.credits ? <p className="team-credit__note">{collab.credits}</p> : null}
          {collab.note ? <p className="team-credit__note team-credit__note--muted">{collab.note}</p> : null}
        </section>
      ) : null}

      {/* Features */}
      <section aria-labelledby={pid("project-features-heading")}>
        <h4 id={pid("project-features-heading")} className="block-title">
          <span className="block-title__index">01</span> Key features
        </h4>
        <ul className="feature-list">
          {project.features.map((feature) => (
            <li key={feature}>
              <Check size={15} aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Tech */}
      <section aria-labelledby={pid("project-tech-heading")}>
        <h4 id={pid("project-tech-heading")} className="block-title">
          <span className="block-title__index">02</span> Tech & tools
        </h4>
        <ul className="tag-list" aria-label="Technologies used">
          {project.tech.map((tech) => (
            <li key={tech} className="tag">
              {tech}
            </li>
          ))}
        </ul>
      </section>

      {/* Architecture */}
      <section aria-labelledby={pid("project-architecture-heading")}>
        <h4 id={pid("project-architecture-heading")} className="block-title">
          <span className="block-title__index">03</span> Architecture
        </h4>
        <ol className="arch-flow">
          {project.architecture.map((step, i) => (
            <li key={`${step.label}-${i}`} className="arch-step">
              <span className="arch-step__num">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <strong>{step.label}</strong>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Media */}
      <section aria-labelledby={pid("project-media-heading")}>
        <h4 id={pid("project-media-heading")} className="block-title">
          <span className="block-title__index">04</span> Screenshots & video
        </h4>
        {hasMedia ? (
          <div className="media-grid">
            {project.media.map((item, i) =>
              item.type === "image" ? (
                <figure key={`${item.src}-${i}`} className="media-item">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.src} alt={item.alt} loading="lazy" />
                  <figcaption>{item.alt}</figcaption>
                </figure>
              ) : (
                <figure key={`${item.src}-${i}`} className="media-item">
                  <video controls preload="metadata" aria-label={item.alt}>
                    <source src={item.src} />
                    Your browser cannot play this video. {item.alt}
                  </video>
                  <figcaption>{item.alt}</figcaption>
                </figure>
              ),
            )}
          </div>
        ) : (
          <div className="empty-media">
            <span className="empty-media__icons" aria-hidden="true">
              <ImageIcon size={18} />
              <Film size={18} />
            </span>
            <div>
              <strong>No screenshots or demo video available for this project yet.</strong>
              <p>
                Only real captures and verified links are shown here
                {project.demoVideoUrl ? ". A demo video walkthrough is linked below." : "."}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Links */}
      <section aria-labelledby={pid("project-links-heading")}>
        <h4 id={pid("project-links-heading")} className="block-title">
          <span className="block-title__index">05</span> Code, live & status
        </h4>
        <div className="project-links">
          {project.repositoryUrl ? (
            <a
              className="btn btn--ghost btn--sm"
              href={project.repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={15} aria-hidden="true" /> GitHub repository
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : (
            <span className="link-missing">
              <Lock size={14} aria-hidden="true" /> No public repository linked
            </span>
          )}
          {project.liveUrl ? (
            <a
              className="btn btn--primary btn--sm"
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={15} aria-hidden="true" /> Live project
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : null}
          {project.demoVideoUrl ? (
            <a
              className="btn btn--ghost btn--sm"
              href={project.demoVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Film size={15} aria-hidden="true" /> Demo video
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </section>
    </article>
  );
}
