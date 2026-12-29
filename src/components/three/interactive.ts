import type { ThreeEvent } from "@react-three/fiber";
import { useExperienceStore } from "@/lib/store";
import { sceneRuntime } from "@/lib/sceneRuntime";

/**
 * Shared pointer handlers for interactive 3D objects. They update the cursor,
 * the HUD hint and the shared runtime hover id without triggering React renders.
 */
export function hoverBinding(id: string, hint: string) {
  return {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      sceneRuntime.hovered = id;
      useExperienceStore.getState().setHoverHint(hint);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      if (sceneRuntime.hovered === id) sceneRuntime.hovered = null;
      const store = useExperienceStore.getState();
      if (store.hoverHint === hint) store.setHoverHint(null);
      document.body.style.cursor = "";
    },
  };
}

export function clearHover(hint?: string) {
  const store = useExperienceStore.getState();
  if (!hint || store.hoverHint === hint) store.setHoverHint(null);
  sceneRuntime.hovered = null;
  if (typeof document !== "undefined") document.body.style.cursor = "";
}
