import { useEffect, useState } from "react";

// Shared by the stage, loader and interactive flares.
export const FPS = 30;
export const STILL = "(prefers-reduced-motion: reduce), (forced-colors: active)";

/** Whether the stage should keep still, followed live. */
export const usePrefersStill = () => {
  const query = () => (typeof window.matchMedia === "function" ? window.matchMedia(STILL) : null);
  const [still, setStill] = useState(() => query()?.matches ?? false);
  useEffect(() => {
    const media = query();
    if (!media) return;
    const changed = () => setStill(media.matches);
    media.addEventListener?.("change", changed);
    return () => media.removeEventListener?.("change", changed);
  }, []);
  return still;
};
