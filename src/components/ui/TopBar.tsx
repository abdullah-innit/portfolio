"use client";

import { List, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useExperienceStore, type Zone } from "@/lib/store";
import { audioEngine } from "@/lib/audio";
import { useSoundToggle } from "@/hooks/useSoundToggle";
import { Crest } from "./Crest";

type TopDestination = "home" | "lockers" | "table" | "honours" | "contact";

const DESKTOP_NAV: { id: TopDestination; label: string }[] = [
  { id: "home", label: "Room" },
  { id: "lockers", label: "Lockers" },
  { id: "table", label: "Table" },
  { id: "honours", label: "Honours" },
  { id: "contact", label: "Contact" },
];

const DESTINATION_ZONE: Record<Exclude<TopDestination, "contact">, Zone> = {
  home: "home",
  lockers: "lockers",
  table: "table",
  honours: "achievements",
};

/**
 * Fixed top bar. Desktop: brand, primary navigation and utility actions.
 * Mobile: compact brand + 44px utility actions; primary navigation lives in
 * the persistent bottom MobileNav.
 */
export function TopBar() {
  const layout = useExperienceStore((s) => s.layout);
  const zone = useExperienceStore((s) => s.zone);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const projectOriginZone = useExperienceStore((s) => s.projectOriginZone);
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const tunnelBusy = useExperienceStore((s) => s.tunnelBusy);
  const setZone = useExperienceStore((s) => s.setZone);
  const toggleRoster = useExperienceStore((s) => s.toggleRoster);
  const replayIntro = useExperienceStore((s) => s.replayIntro);
  const { audioEnabled, toggleSound } = useSoundToggle();

  const mobile = layout === "mobile";

  let active: TopDestination;
  if (contactOpen || tunnelBusy || zone === "tunnel") active = "contact";
  else if (zone === "achievements") active = "honours";
  else if (zone === "table") active = "table";
  else if (zone === "lockers") active = "lockers";
  else if (selectedProjectId && projectOriginZone === "table") active = "table";
  else if (selectedProjectId && projectOriginZone === "lockers") active = "lockers";
  else active = "home";

  const go = (destination: TopDestination) => {
    audioEngine.play("click");
    if (active === destination) return;
    if (destination === "contact") {
      setZone("tunnel");
      return;
    }
    setZone(DESTINATION_ZONE[destination]);
  };

  const goHome = () => {
    audioEngine.play("click");
    setZone(mobile ? "lockers" : "home");
  };

  const brand = (
    <button
      type="button"
      className="brand"
      onClick={goHome}
      aria-label={`${mobile ? "Lockers" : "Room"} home, Abdullah | Portfolio`}
      data-testid="brand-home"
    >
      <Crest className="brand__crest" title="Abdullah | Portfolio crest" />
      <span className="brand__text">
        <span className="brand__sub">Portfolio</span>
        <span className="brand__name">Abdullah</span>
      </span>
    </button>
  );

  if (mobile) {
    return (
      <header className="topbar topbar--mobile" data-testid="topbar">
        {brand}
        <div className="topbar__actions topbar__actions--mobile">
          <button
            type="button"
            className="icon-btn"
            aria-label="Open Quick Roster accessible overview"
            title="Quick Roster"
            data-testid="open-roster"
            onClick={() => {
              audioEngine.play("click");
              toggleRoster(true);
            }}
          >
            <List size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`icon-btn${audioEnabled ? " is-on" : ""}`}
            aria-label={audioEnabled ? "Mute sound" : "Enable sound"}
            aria-pressed={audioEnabled}
            title={audioEnabled ? "Sound on, tap to mute" : "Sound off, tap to enable"}
            data-testid="sound-toggle"
            onClick={() => void toggleSound()}
          >
            {audioEnabled ? (
              <Volume2 size={19} aria-hidden="true" />
            ) : (
              <VolumeX size={19} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Replay cinematic intro"
            title="Replay intro"
            data-testid="replay-intro"
            onClick={() => {
              audioEngine.play("click");
              replayIntro();
            }}
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="topbar" data-testid="topbar">
      {brand}

      <nav className="top-nav" aria-label="Primary">
        {DESKTOP_NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`top-nav__btn${active === item.id ? " is-active" : ""}`}
            aria-current={active === item.id ? "page" : undefined}
            data-testid={`top-nav-${item.id}`}
            onClick={() => go(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="topbar__actions">
        <button
          type="button"
          className="icon-btn icon-btn--label"
          aria-label="Open Quick Roster accessible overview"
          title="Quick Roster (accessible overview)"
          data-testid="open-roster"
          onClick={() => {
            audioEngine.play("click");
            toggleRoster(true);
          }}
        >
          <List size={17} aria-hidden="true" />
          <span>Quick Roster</span>
        </button>
        <button
          type="button"
          className={`icon-btn${audioEnabled ? " is-on" : ""}`}
          aria-label={audioEnabled ? "Mute sound" : "Enable sound"}
          aria-pressed={audioEnabled}
          title={audioEnabled ? "Sound on, click to mute" : "Sound off, click to enable"}
          data-testid="sound-toggle"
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
          data-testid="replay-intro"
          onClick={() => {
            audioEngine.play("click");
            replayIntro();
          }}
        >
          <RotateCcw size={17} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
