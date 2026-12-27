import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "../test/test-utils";
import { Stage } from "./Stage";
import { ThemeSwitch } from "./ThemeSwitch";

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

/** A reduced-motion setting the test can flip while the stage is open. */
const motionSetting = (reduce: boolean) => {
  const listeners = new Set<() => void>();
  const media = {
    get matches() { return reduce; },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  vi.stubGlobal("matchMedia", () => media);
  return (next: boolean) => {
    reduce = next;
    listeners.forEach(fn => fn());
  };
};

describe("Stage", () => {
  it("is decoration: hidden from assistive tech, with a lighting canvas", () => {
    const { container } = renderWithProviders(<Stage />);
    const stage = container.querySelector(".esc-stage");
    expect(stage).toHaveAttribute("aria-hidden", "true");
    expect(stage?.querySelector("canvas.esc-stage-lights")).not.toBeNull();
  });

  it("lays the sequin floor only in Sparkle", async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<><ThemeSwitch /><Stage /></>);
    expect(container.querySelector(".esc-stage-sequins")).toBeNull();
    await user.click(screen.getByRole("switch", { name: "Sparkle mode" }));
    expect(container.querySelector(".esc-stage-sequins")).not.toBeNull();
    await user.click(screen.getByRole("switch", { name: "Sparkle mode" }));
    expect(container.querySelector(".esc-stage-sequins")).toBeNull();
  });

  it("follows the reduced-motion setting while open, with a fresh sequin canvas", async () => {
    const setReduce = motionSetting(false);
    localStorage.setItem("escparty-theme", "sparkle");
    const user = userEvent.setup();
    const { container } = renderWithProviders(<><ThemeSwitch /><Stage /></>);
    if (!container.querySelector(".esc-stage-sequins")) {
      await user.click(screen.getByRole("switch", { name: "Sparkle mode" }));
    }
    const moving = container.querySelector(".esc-stage-sequins");
    expect(moving).not.toBeNull();
    act(() => setReduce(true));
    const still = container.querySelector(".esc-stage-sequins");
    expect(still).not.toBeNull();
    expect(still).not.toBe(moving);
  });

  it("runs the light loop only in Sparkle with motion allowed", async () => {
    const frames = vi.fn(() => 1);
    vi.stubGlobal("requestAnimationFrame", frames);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const setReduce = motionSetting(false);
    const user = userEvent.setup();
    renderWithProviders(<><ThemeSwitch /><Stage /></>);
    expect(frames).not.toHaveBeenCalled();

    await user.click(screen.getByRole("switch", { name: "Sparkle mode" }));
    expect(frames).toHaveBeenCalled();

    frames.mockClear();
    act(() => setReduce(true));
    expect(frames).not.toHaveBeenCalled();
  });

  it("aims the lamp at a finger or a pointer, without stopping a scroll", async () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    motionSetting(false);
    const add = vi.spyOn(window, "addEventListener");
    const user = userEvent.setup();
    renderWithProviders(<><ThemeSwitch /><Stage /></>);
    await user.click(screen.getByRole("switch", { name: "Sparkle mode" }));
    for (const type of ["pointerdown", "pointermove", "touchstart", "touchmove"]) {
      const call = add.mock.calls.find(([name]) => name === type);
      expect(call, type).toBeDefined();
      expect(call?.[2]).toMatchObject({ passive: true });
    }
    add.mockRestore();
  });

  it("never allocates a drawing context in Calm", () => {
    const context = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    renderWithProviders(<Stage />);
    expect(context).not.toHaveBeenCalled();
    context.mockRestore();
  });

  it("pauses the light loop in a hidden tab and releases it on unmount", () => {
    motionSetting(false);
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    const frames = vi.fn(() => 17);
    const cancel = vi.fn();
    vi.stubGlobal("requestAnimationFrame", frames);
    vi.stubGlobal("cancelAnimationFrame", cancel);
    localStorage.setItem("escparty-theme", "sparkle");
    const { unmount } = renderWithProviders(<Stage />);
    expect(frames).toHaveBeenCalledTimes(1);
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(cancel).toHaveBeenCalledWith(17);
    expect(frames).toHaveBeenCalledTimes(1);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(frames).toHaveBeenCalledTimes(2);
    cancel.mockClear();
    unmount();
    expect(cancel).toHaveBeenCalledWith(17);
    hidden.mockRestore();
  });
});
