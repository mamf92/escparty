import { useEffect, useRef } from "react";
import { FPS, usePrefersStill } from "./motion";
import { sequinFabric } from "./sequinFabric";
import { useDesignTheme } from "./useDesignTheme";

export const Stage = () => {
  const { theme } = useDesignTheme();
  const sparkle = theme === "sparkle";
  const reduced = usePrefersStill();
  const rootRef = useRef<HTMLDivElement>(null);
  const lightsRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const lights = lightsRef.current;
    const fabric = fabricRef.current;
    if (!sparkle || !root || !lights || !fabric) return;

    let box = root.getBoundingClientRect();
    let shine = sequinFabric(fabric, lights, box.width, box.height);
    let lamp = { x: box.width * .78, y: box.height * .18 };
    let target = lamp;
    let frame = 0;
    let last = 0;
    const start = performance.now();

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 1000 / FPS - 4) return;
      last = now;
      lamp = { x: lamp.x + (target.x - lamp.x) * .22, y: lamp.y + (target.y - lamp.y) * .22 };
      shine?.((now - start) / 1000, lamp.x, lamp.y);
    };
    const aim = (clientX: number, clientY: number) => {
      target = { x: clientX - box.left, y: clientY - box.top };
    };
    const point = (event: PointerEvent) => aim(event.clientX, event.clientY);
    // Touch events too: some mobile browsers stop sending pointermove once
    // they take a drag over for scrolling, while touchmove keeps coming.
    const touch = (event: TouchEvent) => {
      const finger = event.changedTouches[0];
      if (finger) aim(finger.clientX, finger.clientY);
    };
    // Passive and never prevented, so scrolling and taps are left alone;
    // captured, so a control that stops the event still lights the lamp.
    const listen = { passive: true, capture: true } as const;
    const events = [
      ["pointerdown", point],
      ["pointermove", point],
      ["touchstart", touch],
      ["touchmove", touch],
    ] as const;

    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!reduced && !document.hidden) frame = requestAnimationFrame(tick);
    };
    shine?.(0, lamp.x, lamp.y);
    if (!reduced) {
      for (const [type, handler] of events) window.addEventListener(type, handler as EventListener, listen);
      document.addEventListener("visibilitychange", visibility);
      visibility();
    }

    const resized = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      const next = root.getBoundingClientRect();
      if (next.width === box.width && next.height === box.height) return;
      box = next;
      shine = sequinFabric(fabric, lights, box.width, box.height);
      shine?.(0, lamp.x, lamp.y);
    }) : null;
    resized?.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      for (const [type, handler] of events) window.removeEventListener(type, handler as EventListener, listen);
      resized?.disconnect();
      // Release the backing store on the persistent lights layer in Calm.
      lights.width = lights.height = 0;
    };
  }, [sparkle, reduced]);

  return (
    <div ref={rootRef} className="esc-stage" aria-hidden="true">
      {sparkle && <canvas key={reduced ? "still" : "live"} ref={fabricRef} className="esc-stage-sequins" />}
      <canvas ref={lightsRef} className="esc-stage-lights" />
    </div>
  );
};

export default Stage;
