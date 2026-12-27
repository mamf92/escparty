import { useEffect, useRef, useState } from "react";
import { useDesignTheme } from "./useDesignTheme";
import { STILL } from "./motion";
import { sample, type Artwork, type Point } from "./highlights";

function Reflections({ art }: { art: Artwork }) {
  const field = useRef<HTMLSpanElement>(null);
  const [points, setPoints] = useState<Point[]>([]);
  useEffect(() => {
    let active = true;
    if (typeof Image.prototype.decode !== "function") return;
    void sample(art).then(found => { if (active) setPoints(found); });
    return () => { active = false; };
  }, [art]);
  // Brushing the heart wakes the nearest mirror. Listen on the banner so
  // the overlay is transparent to taps, native scrolling and the two buttons.
  useEffect(() => {
    const layer = field.current;
    const banner = layer?.closest<HTMLElement>(".home-stage");
    if (art !== "heart" || !layer || !banner || !points.length || !layer.animate) return;
    const still = window.matchMedia(STILL);
    const flares = new Set<Animation>();
    const stop = () => {
      for (const flare of flares) flare.cancel();
      flares.clear();
    };
    const brush = (event: PointerEvent) => {
      if (still.matches || (event.target as Element).closest("button")) return;
      const rect = layer.getBoundingClientRect();
      let nearest = -1;
      let distance = rect.height * .26;
      points.forEach(({ x, y }, i) => {
        const d = Math.hypot(rect.left + rect.width * x - event.clientX, rect.top + rect.height * y - event.clientY);
        if (d < distance) { distance = d; nearest = i; }
      });
      const peak = layer.children[nearest];
      if (!peak || peak.getAnimations().some(animation => animation.id === "sparkle-brush")) return;
      const flare = peak.animate([
        { scale: "1.5", opacity: 1, offset: .23 },
        { scale: ".9", opacity: .8, offset: .6 },
      ], { id: "sparkle-brush", duration: 850, easing: "ease-out" });
      flares.add(flare);
      flare.onfinish = () => flares.delete(flare);
    };
    still.addEventListener?.("change", stop);
    banner.addEventListener("pointermove", brush, { passive: true });
    banner.addEventListener("pointerdown", brush, { passive: true });
    return () => {
      stop();
      still.removeEventListener?.("change", stop);
      banner.removeEventListener("pointermove", brush);
      banner.removeEventListener("pointerdown", brush);
    };
  }, [art, points]);

  const offset = ["heart", "phones", "record", "star"].indexOf(art);
  return (
    <span ref={field} className="star-field" aria-hidden="true">
      {points.map(({ x, y, strength }, i) => (
        <i key={i} style={{
          left: `${100 * x}%`, top: `${100 * y}%`,
          width: `${(art === "heart" ? 14 : 60) * Math.min(1, strength / 330) * (i % 3 === 0 ? 1 : .65)}%`,
          animationDelay: `${-((i * 1.63 + offset * .93 + .65) % 4.7)}s`,
          animationDuration: `${4.7 + (i % 3) * .85}s`,
        }} />
      ))}
    </span>
  );
}

export function StarFilter({ art }: { art: Artwork }) {
  const { theme } = useDesignTheme();
  return theme === "sparkle" ? <Reflections key={art} art={art} /> : null;
}

/** The sprite crop and its matching reflections always travel together. */
export function EncoreArt({ art }: { art: Exclude<Artwork, "heart"> }) {
  return (
    <span className={`art art-${art}`} aria-hidden="true">
      <StarFilter art={art} />
    </span>
  );
}
