"use client";

import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
  "summary",
].join(",");

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      !el.hasAttribute("disabled") &&
      el.getAttribute("aria-hidden") !== "true" &&
      el.offsetParent !== null,
  );
}

interface DialogOptions {
  initialFocusRef?: RefObject<HTMLElement | null>;
  restoreFocus?: boolean;
  /** Set false for non-modal panels (no focus trap / no initial focus steal). */
  modal?: boolean;
  /**
   * Used when the trigger that opened the dialog unmounted while the dialog
   * was open (e.g. the desktop locker rail or mobile locker card, which are
   * replaced by the project dossier). Returns the element that should receive
   * focus instead of the detached trigger.
   */
  fallbackFocus?: () => HTMLElement | null;
}

/**
 * Accessible dialog behaviour: initial focus, Tab trapping, Escape to close and
 * restoring focus to the trigger element. Attach the returned ref to the dialog
 * container and give it tabIndex={-1}.
 */
export function useDialogA11y<T extends HTMLElement>(
  open: boolean,
  onClose: () => void,
  options: DialogOptions = {},
): RefObject<T | null> {
  const containerRef = useRef<T | null>(null);
  const onCloseRef = useRef(onClose);
  const optionsRef = useRef(options);
  onCloseRef.current = onClose;
  optionsRef.current = options;

  useEffect(() => {
    if (!open) return;
    const container = containerRef.current;
    if (!container) return;

    const modal = optionsRef.current.modal !== false;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    let focusTimer: number | undefined;
    // Modal dialogs always move focus inside. Non-modal panels (contact sheet,
    // mobile table sheet) request initial focus explicitly via initialFocusRef
    // while keeping the rest of the page keyboard-reachable.
    const shouldInitialFocus = modal || Boolean(optionsRef.current.initialFocusRef);
    if (shouldInitialFocus) {
      focusTimer = window.setTimeout(() => {
        const preferred = optionsRef.current.initialFocusRef?.current;
        const fallback = container.querySelector<HTMLElement>("[data-autofocus]");
        const target = preferred ?? fallback ?? getFocusable(container)[0] ?? container;
        target.focus({ preventScroll: true });
      }, 40);
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (!modal || event.key !== "Tab") return;
      const focusable = getFocusable(container);
      if (focusable.length === 0) {
        event.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      if (focusTimer) window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown, true);
      if (shouldInitialFocus && optionsRef.current.restoreFocus !== false) {
        // If the trigger unmounted in the same commit that opened the dialog
        // (e.g. the locker rail is replaced by the project dossier), focus has
        // already fallen back to <body>. In that case use the caller's fallback
        // target rather than restoring focus to the page body.
        const triggerStillFocused =
          previouslyFocused &&
          previouslyFocused.isConnected &&
          previouslyFocused !== document.body &&
          previouslyFocused !== document.documentElement;
        const restoreTarget = triggerStillFocused
          ? previouslyFocused
          : optionsRef.current.fallbackFocus?.();
        if (restoreTarget?.isConnected) {
          restoreTarget.focus({ preventScroll: true });
        }
      }
    };
  }, [open]);

  return containerRef;
}
