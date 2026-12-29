"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useExperienceStore } from "@/lib/store";
import { audioEngine } from "@/lib/audio";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import {
  TableObjectContent,
  TableObjectTabs,
  getTableKicker,
  getTableLabel,
} from "./TableContent";
import type { TableObjectId } from "@/types/portfolio";

/**
 * Mobile TABLE zone. With no equipment selected, a compact dock lets the
 * visitor pick from the six table objects (or swipe the 3D stage). Selecting
 * one opens a bottom sheet (side sheet in short landscape) above the persistent
 * nav with the readable 2D version of that object.
 */
export function MobileTableView() {
  const layout = useExperienceStore((s) => s.layout);
  const zone = useExperienceStore((s) => s.zone);
  const activeTableObject = useExperienceStore((s) => s.activeTableObject);
  const openTableObject = useExperienceStore((s) => s.openTableObject);
  const closeTablePanel = useExperienceStore((s) => s.closeTablePanel);

  const isTable = layout === "mobile" && zone === "table";

  return (
    <AnimatePresence>
      {isTable && activeTableObject === null ? (
        <MobileTableDock key="table-dock" onSelect={openTableObject} />
      ) : null}
      {isTable && activeTableObject !== null ? (
        <MobileTableSheet
          key="table-sheet"
          active={activeTableObject}
          onSelect={openTableObject}
          onClose={closeTablePanel}
        />
      ) : null}
    </AnimatePresence>
  );
}

function MobileTableDock({ onSelect }: { onSelect: (id: TableObjectId) => void }) {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  return (
    <motion.section
      className="mobile-table-dock glass glass--strong"
      data-testid="table-dock"
      aria-label="Matchday table equipment"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 28 }}
      transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mobile-table-dock__head">
        <div>
          <p className="eyebrow">Matchday table</p>
          <h2>Pick your equipment</h2>
        </div>
        <span className="mobile-swipe-hint" aria-hidden="true">
          Swipe stage
        </span>
      </div>
      <TableObjectTabs
        current={null}
        onSelect={(id) => {
          audioEngine.play("click");
          onSelect(id);
        }}
        className="object-tabs--dock"
      />
    </motion.section>
  );
}

function MobileTableSheet({
  active,
  onSelect,
  onClose,
}: {
  active: TableObjectId;
  onSelect: (id: TableObjectId) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  // Non-modal so the persistent bottom navigation stays keyboard reachable;
  // focus moves to the close button, Escape closes, focus is restored.
  const dialogRef = useDialogA11y<HTMLElement>(true, onClose, {
    modal: false,
    initialFocusRef: closeRef,
  });

  const select = (id: TableObjectId) => {
    audioEngine.play("click");
    onSelect(id);
  };

  return (
    <motion.section
      ref={dialogRef as React.RefObject<HTMLElement>}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby="mobile-table-title"
      className="mobile-sheet table-sheet glass glass--strong"
      data-testid="table-sheet"
      data-active-object={active}
      initial={{ opacity: 0, y: 48 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 48 }}
      transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mobile-sheet__grab" aria-hidden="true" />
      <header className="panel-head">
        <div className="panel-head__text">
          <p className="eyebrow">{getTableKicker(active)}</p>
          <h2 id="mobile-table-title" className="panel-head__title">
            {getTableLabel(active)}
          </h2>
        </div>
        <div className="panel-head__actions">
          <button
            ref={closeRef}
            type="button"
            className="icon-btn icon-btn--close"
            aria-label="Close equipment sheet"
            data-testid="table-sheet-close"
            onClick={() => {
              audioEngine.play("click");
              onClose();
            }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <TableObjectTabs current={active} onSelect={select} className="object-tabs--sheet" />

      <div className="side-panel__body">
        <TableObjectContent objectId={active} />
      </div>
    </motion.section>
  );
}
