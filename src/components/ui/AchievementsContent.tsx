"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Lock, Radio } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { ACHIEVEMENT_CATEGORIES, type AchievementCategory } from "@/types/portfolio";
import { getVerifiedAchievements } from "@/lib/portfolio";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";

type Filter = AchievementCategory | "All";
const FILTERS: Filter[] = ["All", ...ACHIEVEMENT_CATEGORIES];

/** Animated counter that only ever displays numbers derived from real data. */
function AnimatedNumber({ value }: { value: number }) {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (reducedMotion || value <= 0) return;
    let raf = 0;
    const start = performance.now();
    const duration = 950;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reducedMotion]);

  const shown = reducedMotion ? value : value === 0 ? 0 : display;
  return <>{String(shown).padStart(2, "0")}</>;
}

/**
 * The broadcast-wall content: verified honours grouped by category.
 * Shared by the desktop side panel, mobile achievements view, Quick Roster and
 * the non-WebGL fallback. Counts come strictly from verified entries.
 */
export function AchievementsContent() {
  const filter = useExperienceStore((s) => s.achievementsFilter);
  const setFilter = useExperienceStore((s) => s.setAchievementsFilter);
  const verified = useMemo(() => getVerifiedAchievements(portfolioData), []);

  const categoryCounts = useMemo(() => {
    const map = new Map<AchievementCategory, number>();
    for (const achievement of verified) {
      map.set(achievement.category, (map.get(achievement.category) ?? 0) + 1);
    }
    return map;
  }, [verified]);

  const categoryCount = useMemo(
    () => new Set(verified.map((item) => item.category)).size,
    [verified],
  );
  const eventsCount = categoryCounts.get("Events") ?? 0;

  const visible = useMemo(
    () => (filter === "All" ? verified : verified.filter((a) => a.category === filter)),
    [verified, filter],
  );

  const pickFilter = (next: Filter) => {
    audioEngine.play("click");
    setFilter(next);
  };

  return (
    <div className="achievements" data-testid="achievements-content">
      <div className="broadcast-top">
        <span className="broadcast-live">
          <Radio size={13} aria-hidden="true" />
          PORTFOLIO TV · Honours &amp; Journey
        </span>
        <span className="broadcast-top__status">
          {verified.length > 0
            ? `${String(verified.length).padStart(2, "0")} verified`
            : "Awaiting verified entries"}
        </span>
      </div>

      <div className="broadcast-hero">
        <h3 className="broadcast-hero__title">
          Honours <span>&amp; journey</span>
        </h3>
        <p className="broadcast-hero__sub">
          Competitions, certifications, events and leadership. Every milestone on this broadcast
          is verified, with no placeholder cards and no invented awards.
        </p>
      </div>

      <div className="broadcast-stats" role="group" aria-label="Honours statistics from verified data">
        <div className="stat-tile stat-tile--gold">
          <span className="stat-tile__value" data-testid="honours-stat-verified">
            <AnimatedNumber value={verified.length} />
          </span>
          <span className="stat-tile__label">Verified honours</span>
        </div>
        <div className="stat-tile stat-tile--royal">
          <span className="stat-tile__value" data-testid="honours-stat-events">
            <AnimatedNumber value={eventsCount} />
          </span>
          <span className="stat-tile__label">Events &amp; hackathons</span>
        </div>
        <div className="stat-tile stat-tile--violet">
          <span className="stat-tile__value" data-testid="honours-stat-categories">
            <AnimatedNumber value={categoryCount} />
          </span>
          <span className="stat-tile__label">Categories</span>
        </div>
      </div>

      <p className="achievements-note">
        {verified.length > 0
          ? "Live counters include verified entries only. Every honour below is sourced from a competition result, certificate, confirmed role or submitted hackathon project."
          : "No verified achievements are published yet."}
      </p>

      <div className="filter-row" role="group" aria-label="Filter honours by category">
        {FILTERS.map((item) => {
          const count = item === "All" ? verified.length : (categoryCounts.get(item) ?? 0);
          const isActive = filter === item;
          return (
            <button
              key={item}
              type="button"
              className={`filter-chip${isActive ? " is-active" : ""}`}
              aria-pressed={isActive}
              data-testid={`honours-filter-${item}`}
              onClick={() => pickFilter(item)}
            >
              {item} <span>{count}</span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="honours-empty" role="status">
          <Lock size={18} aria-hidden="true" />
          <strong>No verified entry in this category yet.</strong>
          <p>Verified milestones will appear here once they are confirmed.</p>
        </div>
      ) : (
        <ul className="honours-list" aria-label="Verified honours entries">
          {visible.map((achievement) => (
            <li
              key={achievement.id}
              className="honour-card is-verified"
              data-testid={`honour-card-${achievement.id}`}
            >
              <div className="honour-card__top">
                <span className="honour-card__cat">{achievement.category}</span>
                <span className="honour-card__date">{achievement.date}</span>
              </div>
              <h4 className="honour-card__title">{achievement.title}</h4>
              <p className="honour-card__org">{achievement.organisation}</p>
              <p className="honour-card__desc">{achievement.description}</p>
              <div className="honour-card__status">
                <span className="verified-pill">
                  <Check size={12} aria-hidden="true" /> Verified
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="broadcast-foot">
        <span aria-hidden="true">●</span> End of broadcast · Verified honours only. Sourced from
        competition results, certificates, leadership roles and submitted hackathon projects.
      </p>
    </div>
  );
}
