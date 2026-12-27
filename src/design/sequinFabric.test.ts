import { describe, expect, it, vi } from "vitest";
import { sequinFabric } from "./sequinFabric";

function layer() {
  const canvas = document.createElement("canvas");
  const ctx = {
    canvas, setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), restore: vi.fn(),
    translate: vi.fn(), scale: vi.fn(), rotate: vi.fn(), beginPath: vi.fn(), ellipse: vi.fn(),
    fill: vi.fn(), stroke: vi.fn(), arc: vi.fn(), lineTo: vi.fn(), moveTo: vi.fn(),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
  };
  vi.spyOn(canvas, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  return ctx;
}

describe("sequin fabric", () => {
  it("only repaints reflections and responds to the lamp even when time stands still", () => {
    const fabric = layer();
    const light = layer();
    const draw = sequinFabric(fabric.canvas, light.canvas, 390, 844);
    const weave = fabric.ellipse.mock.calls.length;
    expect(weave).toBeGreaterThan(0);
    draw?.(0, 0, 0);
    const left = light.translate.mock.calls;
    light.translate.mockClear();
    draw?.(0, 390, 844);
    expect(light.translate.mock.calls).not.toEqual(left);
    expect(light.clearRect).toHaveBeenCalledTimes(2);
    expect(fabric.ellipse).toHaveBeenCalledTimes(weave);
  });

  it("scales down the backing stores for large displays and tolerates missing canvas support", () => {
    const fabric = layer();
    const light = layer();
    sequinFabric(fabric.canvas, light.canvas, 3840, 2160);
    for (const { canvas } of [fabric, light]) {
      expect(canvas.width * canvas.height).toBeLessThan(1_205_000);
    }
    expect(sequinFabric(document.createElement("canvas"), light.canvas, 390, 844)).toBeUndefined();
  });
});
