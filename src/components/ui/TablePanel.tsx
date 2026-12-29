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
 * Desktop matchday table side panel. Shows the active piece of table equipment
 * with its interactive 2D counterpart (tactical magnets, bottles, clipboard/CV,
 * boots/tools, shin guards/tape, atmosphere cards).
 */
export function TablePanel() {
  const layout = useExperienceStore((s) => s.layout);
  const zone = useExperienceStore((s) => s.zone);
  const tablePanelOpen = useExperienceStore((s) => s.tablePanelOpen);
  const selectedProjectId = useExperienceStore((s) => s.selectedProjectId);
  const activeTableObject = useExperienceStore((s) => s.activeTableObject);
  const closeTablePanel = useExperienceStore((s) => s.closeTablePanel);
  const openTableObject = useExperienceStore((s) => s.openTableObject);

  const open =
    layout === "desktop" && zone === "table" && tablePanelOpen && !selectedProjectId;
  const active: TableObjectId = activeTableObject ?? "tactics";

  return (
    <AnimatePresence>
      {open ? (
        <TablePanelInner
          key="table-panel"
          active={active}
          onClose={closeTablePanel}
          onSelect={openTableObject}
        />
      ) : null}
    </AnimatePresence>
  );
}

function TablePanelInner({
  active,
  onClose,
  onSelect,
}: {
  active: TableObjectId;
  onClose: () => void;
  onSelect: (id: TableObjectId) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useDialogA11y<HTMLElement>(true, onClose, {
    modal: true,
    initialFocusRef: closeRef,
  });
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const select = (id: TableObjectId) => {
    audioEngine.play("click");
    onSelect(id);
  };

  return (
    <motion.aside
      ref={dialogRef as React.RefObject<HTMLElement>}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-panel-title"
      className="side-panel side-panel--table glass glass--strong"
      data-testid="table-panel"
      data-panel="table"
      initial={{ opacity: 0, x: 44 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 44 }}
      transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="panel-head">
        <div className="panel-head__text">
          <p className="eyebrow">{getTableKicker(active)}</p>
          <h2 id="table-panel-title" className="panel-head__title">
            {getTableLabel(active)}
          </h2>
        </div>
        <div className="panel-head__actions">
          <button
            ref={closeRef}
            type="button"
            className="icon-btn icon-btn--close"
            aria-label="Close table panel and return to the room"
            title="Close (Esc)"
            data-testid="table-close"
            onClick={() => {
              audioEngine.play("click");
              onClose();
            }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <TableObjectTabs current={active} onSelect={select} />

      <div className="side-panel__body">
        <TableObjectContent objectId={active} />
      </div>
    </motion.aside>
  );
}
