export type Artwork = "heart" | "phones" | "record" | "star";
export type Point = { x: number; y: number; strength: number };

/** Find specular peaks, not the middle of a flat white area. Inputs are
 * small thumbnails of our own artwork. Coordinates are relative to the art,
 * so a glint stays attached while a card tilts, scrolls or changes size. */
export function highlights({ data, width, height }: ImageData, heart: boolean): Point[] {
  const light = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    return (data[i] * .26 + data[i + 1] * .6 + data[i + 2] * .14) * data[i + 3] / 255;
  };
  const peaks: Point[] = [];
  const radius = 5;
  for (let y = radius; y < height - radius; y++) {
    // Keep flares on the artwork side of the home banner, away from copy.
    for (let x = heart ? Math.max(radius, Math.floor(width * .56)) : radius; x < width - radius; x++) {
      const centre = light(x, y);
      if (centre < 192) continue;
      const around = (light(x - radius, y) + light(x + radius, y) + light(x, y - radius) + light(x, y + radius)) / 4;
      if (centre - around < 28) continue;
      // Let the mirrors on the heart outshine small pieces of confetti.
      const onMirror = x / width > .605 && x / width < .91 && y / height < .8;
      const weight = heart && !onMirror ? .55 : 1;
      peaks.push({ x: x / width, y: y / height, strength: weight * (centre + (centre - around) * .44) });
    }
  }
  peaks.sort((a, b) => b.strength - a.strength);
  const selected: Point[] = [];
  for (const peak of peaks) {
    if (selected.every(p => Math.hypot((p.x - peak.x) * width, (p.y - peak.y) * height) > height * (heart ? .18 : .28))) {
      selected.push(peak);
      if (selected.length === (heart ? 10 : 3)) break;
    }
  }
  return selected;
}

const cache = new Map<Artwork, Promise<Point[]>>();

export function sample(art: Artwork) {
  const cached = cache.get(art);
  if (cached) return cached;
  const heart = art === "heart";
  const image = new Image();
  image.src = heart ? "/art/stage.webp" : "/art/objects.webp";
  const result = image.decode().then(() => {
    const canvas = document.createElement("canvas");
    const width = canvas.width = heart ? 480 : 160;
    const height = canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (!ctx) return [];
    // Match the three CSS background-size and background-position crops.
    const size = heart ? 1 : art === "record" ? 2.95 : 3.09;
    const position = art === "star" ? 1 : art === "record" ? .5095 : 0;
    const w = width * size;
    const h = w * image.naturalHeight / image.naturalWidth;
    ctx.drawImage(image, (width - w) * position, (height - h) / 2, w, h);
    return highlights(ctx.getImageData(0, 0, width, height), heart);
  }).catch(() => {
    cache.delete(art);
    return [];
  });
  cache.set(art, result);
  return result;
}
