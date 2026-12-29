"use client";

import { Download, Globe, Mail } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { audioEngine } from "@/lib/audio";
import { RequestInfoButton } from "./RequestInfoButton";

function GithubIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.73.5.6 5.63.6 11.9c0 5.02 3.26 9.28 7.78 10.78.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.17.69-3.84-1.34-3.84-1.34-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.24.72-1.53-2.53-.29-5.2-1.27-5.2-5.63 0-1.24.44-2.26 1.17-3.06-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.14 1.17a10.9 10.9 0 0 1 2.86-.39c.97 0 1.95.13 2.86.39 2.18-1.48 3.14-1.17 3.14-1.17.62 1.57.23 2.73.11 3.02.73.8 1.17 1.82 1.17 3.06 0 4.37-2.68 5.34-5.22 5.62.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.66.79.55 4.51-1.5 7.77-5.76 7.77-10.78C23.4 5.63 18.27.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function ChannelIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="channel__icon" aria-hidden="true">
      {children}
    </span>
  );
}

function LinkChannelRow({
  testId,
  label,
  href,
  icon,
  external = true,
}: {
  testId: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a
      className="channel"
      data-testid={testId}
      data-state="available"
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={() => audioEngine.play("click")}
    >
      <ChannelIcon>{icon}</ChannelIcon>
      <span className="channel__text">
        <strong>{label}</strong>
        <small>{external ? displayUrl(href) : href.replace(/^mailto:/, "")}</small>
      </span>
      <span className="channel__badge channel__badge--open">{external ? "Open" : "Write"}</span>
    </a>
  );
}

/**
 * Public contact links (email, LinkedIn, GitHub) plus the CV card. The CV is
 * shared on request through the email notification form; there is no public
 * download link until a verified CV is attached.
 */
export function ContactChannels({ compact = false }: { compact?: boolean }) {
  const { profile } = portfolioData;
  const resume = profile.resume;
  const cvAvailable = Boolean(resume.url);

  return (
    <div className={`channels-wrap${compact ? " channels-wrap--compact" : ""}`} data-testid="contact-channels">
      <ul className="channels" aria-label="Contact channels">
        {profile.email ? (
          <li>
            <LinkChannelRow
              testId="contact-channel-email"
              label="Email"
              href={`mailto:${profile.email}`}
              icon={<Mail size={17} />}
              external={false}
            />
          </li>
        ) : null}
        {profile.linkedinUrl ? (
          <li>
            <LinkChannelRow
              testId="contact-channel-linkedin"
              label="LinkedIn"
              href={profile.linkedinUrl}
              icon={<LinkedinIcon size={17} />}
            />
          </li>
        ) : null}
        {profile.githubUrl ? (
          <li>
            <LinkChannelRow
              testId="contact-channel-github"
              label="GitHub"
              href={profile.githubUrl}
              icon={<GithubIcon size={17} />}
            />
          </li>
        ) : null}
        {profile.otherLinks.map((link) => (
          <li key={`${link.label}-${link.url}`}>
            <LinkChannelRow
              testId={`contact-channel-other-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              label={link.label}
              href={link.url}
              icon={<Globe size={17} />}
            />
          </li>
        ))}
      </ul>

      {cvAvailable ? (
        <div className="cv-card cv-card--contact">
          <div className="cv-card__text">
            <p className="eyebrow">Download · CV</p>
            <h4>{resume.label}</h4>
            <p>{`Verified CV${resume.updated ? ` · updated ${resume.updated}` : ""}.`}</p>
          </div>
          <a
            className="btn btn--primary"
            href={resume.url ?? undefined}
            download
            data-testid="contact-cv"
            onClick={() => audioEngine.play("click")}
          >
            <Download size={16} aria-hidden="true" />
            Download CV (PDF)
          </a>
        </div>
      ) : (
        <div className="cv-card cv-card--contact cv-card--locked" data-testid="contact-cv">
          <div className="cv-card__text">
            <p className="eyebrow">CV · Request</p>
            <h4>{resume.label}</h4>
            <p>Enter your email and Abdullah will send you the verified CV.</p>
          </div>
          <RequestInfoButton item="cv" testId="contact-cv-request" />
        </div>
      )}
    </div>
  );
}
