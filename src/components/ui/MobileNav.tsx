"use client";

import { LayoutGrid, Mail, Shirt, Trophy } from "lucide-react";
import { useExperienceStore, type Zone } from "@/lib/store";
import { audioEngine } from "@/lib/audio";

type MobileTab = "lockers" | "table" | "achievements" | "contact";

const TABS: { id: MobileTab; label: string; Icon: typeof Shirt }[] = [
  { id: "lockers", label: "Lockers", Icon: Shirt },
  { id: "table", label: "Table", Icon: LayoutGrid },
  { id: "achievements", label: "Achievements", Icon: Trophy },
  { id: "contact", label: "Contact", Icon: Mail },
];

const TAB_ZONE: Record<Exclude<MobileTab, "contact">, Zone> = {
  lockers: "lockers",
  table: "table",
  achievements: "achievements",
};

/**
 * Persistent mobile navigation. Always visible above project sheets, contact
 * and Quick Roster so a visitor can jump between zones at any time.
 */
export function MobileNav() {
  const zone = useExperienceStore((s) => s.zone);
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const tunnelBusy = useExperienceStore((s) => s.tunnelBusy);
  const setZone = useExperienceStore((s) => s.setZone);

  const active: MobileTab =
    contactOpen || tunnelBusy || zone === "tunnel"
      ? "contact"
      : zone === "achievements"
        ? "achievements"
        : zone === "table"
          ? "table"
          : "lockers";

  const handle = (tab: MobileTab) => {
    audioEngine.play("click");
    if (tab === "contact") {
      if (contactOpen || tunnelBusy) return;
      setZone("tunnel");
      return;
    }
    setZone(TAB_ZONE[tab]);
  };

  return (
    <nav className="mobile-nav" aria-label="Mobile primary" data-testid="mobile-nav">
      {TABS.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            className={`mobile-nav__btn${isActive ? " is-active" : ""}`}
            aria-current={isActive ? "page" : undefined}
            data-testid={`mobile-nav-${id}`}
            onClick={() => handle(id)}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
