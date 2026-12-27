import { afterEach, describe, expect, it } from "vitest";
import { renderWithProviders, screen, userEvent } from "../test/test-utils";
import { EncoreArt, StarFilter } from "./StarFilter";
import { highlights } from "./highlights";
import { ThemeSwitch } from "./ThemeSwitch";

function thumbnail() {
  const width = 80;
  const height = 40;
  const data = new Uint8ClampedArray(width * height * 4);
  const pixel = (x: number, y: number, value: number, alpha = 255) =>
    data.set([value, value, value, alpha], 4 * (y * width + x));
  return { pixel, image: { data, width, height } as ImageData };
}

afterEach(() => localStorage.clear());

describe("StarFilter", () => {
  it("lights the brightest point on each reflection and ignores flat or transparent pixels", () => {
    const { pixel, image } = thumbnail();
    pixel(20, 10, 255);
    pixel(21, 10, 235);
    pixel(40, 10, 255, 0);
    pixel(55, 20, 170);
    pixel(60, 30, 230);
    expect(highlights(image, false)).toMatchObject([{ x: .25, y: .25 }, { x: .75, y: .75 }]);
    image.data.fill(255);
    expect(highlights(image, false)).toEqual([]);
  });

  it("keeps the banner copy clear and gives the heart priority over confetti", () => {
    const { pixel, image } = thumbnail();
    pixel(20, 10, 255);
    pixel(60, 20, 220);
    pixel(74, 30, 255);
    expect(highlights(image, true)).toMatchObject([{ x: .75, y: .5 }, { x: .925, y: .75 }]);
  });

  it("keeps the same artwork in Calm and mounts decorative reflections only in Sparkle", async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<><ThemeSwitch /><EncoreArt art="phones" /><StarFilter art="heart" /></>);
    const toggle = screen.getByRole("switch", { name: "Sparkle mode" });
    const art = container.querySelector(".art-phones");
    expect(art).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".star-field")).toBeNull();
    await user.click(toggle);
    expect(container.querySelectorAll(".star-field")).toHaveLength(2);
    expect(art?.firstElementChild).toHaveAttribute("aria-hidden", "true");
    await user.click(toggle);
    expect(container.querySelector(".star-field")).toBeNull();
    expect(art).toBeInTheDocument();
  });
});
