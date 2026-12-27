import {
  BALL_GRID,
  type BallLook,
  type Spot,
  ballCells,
  lampDirection,
} from "./stageLights";

const rgba = ([r, g, b]: readonly number[], a: number) => `rgba(${r}, ${g}, ${b}, ${a})`;

/** Paint the ball, a facet at a time, with its top-left corner at (left, top). */
const paintBall = (
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  size: number,
  look: BallLook,
  lamp: ReturnType<typeof lampDirection>,
  phase: number,
) => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(left + size / 2, top + size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  const cell = size / BALL_GRID;
  ballCells(look, lamp, phase).forEach((colour, index) => {
    if (!colour) return;
    ctx.fillStyle = rgba(colour, 1);
    ctx.fillRect(left + (index % BALL_GRID) * cell, top + Math.floor(index / BALL_GRID) * cell, cell + 0.5, cell + 0.5);
  });
  // The grout between the mirrors.
  ctx.strokeStyle = "rgba(30, 0, 20, 0.3)";
  ctx.lineWidth = 0.5;
  for (let k = 1; k < BALL_GRID; k += 1) {
    ctx.beginPath();
    ctx.moveTo(left + k * cell, top);
    ctx.lineTo(left + k * cell, top + size);
    ctx.moveTo(left, top + k * cell);
    ctx.lineTo(left + size, top + k * cell);
    ctx.stroke();
  }
  ctx.restore();
};

/** How strong the soft glow over the ball is at its brightest, of full white-pink. */
const GLOW = 0.6;

/** Paint one spot: a square, slightly leaning mirror with a soft edge (a faint larger square under a brighter one). */
const paintSpot = (ctx: CanvasRenderingContext2D, spot: Spot) => {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(spot.rotation);
  ctx.fillStyle = rgba(spot.colour, spot.alpha * 0.35);
  ctx.fillRect(-spot.width * 0.65, -spot.height * 0.65, spot.width * 1.3, spot.height * 1.3);
  ctx.fillStyle = rgba(spot.colour, spot.alpha);
  ctx.fillRect(-spot.width / 2, -spot.height / 2, spot.width, spot.height);
  ctx.restore();
};

/**
 * Paint the ball and the light in front of it: the facets, then a soft glow
 * in one colour clipped to its glass, as strong as the most direct glare
 * among `spots`, then those spots over the ball.
 * With `onlyGlare` only the spots over the ball are painted, clipped to it and
 * faded by how far over it they are (the wait has no stage around its ball).
 */
export const paintLitBall = (
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  size: number,
  look: BallLook,
  lamp: ReturnType<typeof lampDirection>,
  phase: number,
  spots: readonly Spot[],
  onlyGlare = false,
) => {
  paintBall(ctx, left, top, size, look, lamp, phase);
  const strongest = spots.reduce((most, spot) => Math.max(most, spot.directness * spot.alpha * spot.glare), 0);
  if (strongest > 0) {
    const tone = look.spotColour ?? look.tints[0];
    const x = left + size / 2;
    const y = top + size / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, size / 2, 0, Math.PI * 2);
    ctx.clip();
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size / 2);
    gradient.addColorStop(0, rgba(tone, GLOW * look.glare * strongest));
    gradient.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = gradient;
    ctx.fillRect(left, top, size, size);
    ctx.restore();
  }
  if (!onlyGlare) {
    for (const spot of spots) paintSpot(ctx, spot);
    return;
  }
  // Only the glare, kept on the ball's glass and fading in as it crosses the rim.
  ctx.save();
  ctx.beginPath();
  ctx.arc(left + size / 2, top + size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  for (const spot of spots) if (spot.glare > 0) paintSpot(ctx, { ...spot, alpha: spot.alpha * spot.glare });
  ctx.restore();
};
