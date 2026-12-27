/** Two layers keep the fabric still when the spotlight moves. Each scale
 * has a fixed position, tilt, iridescent tint and reflection direction. */
type Scale = { x: number; y: number; angle: number; phase: number; shine: number };

const silks = [
  ["#574ad0", "#87e8ff", "#9e87ff"],
  ["#865ff5", "#f7e9ff", "#7d95ff"],
  ["#7382d2", "#a5fff2", "#59adff"],
  ["#b658c0", "#ffdae7", "#ad81ff"],
  ["#515bcb", "#c5bfff", "#677afc"],
  ["#927de1", "#fff4d7", "#ffc9ec"],
];

export function sequinFabric(fabric: HTMLCanvasElement, light: HTMLCanvasElement, width: number, height: number) {
  const base = fabric.getContext("2d");
  const glow = light.getContext("2d");
  if (!base || !glow || !width || !height) return;
  const density = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1_200_000 / (width * height)));
  for (const ctx of [base, glow]) {
    ctx.canvas.width = Math.round(width * density);
    ctx.canvas.height = Math.round(height * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
  }

  // A repeatable weave avoids changing the fabric when a phone's address
  // bar collapses. Draw top to bottom so the rows overlap at the seam.
  const span = Math.max(19, width / 52);
  const scales: Scale[] = [];
  let seed = 375;
  const next = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let row = 0; row * span * .8 < height + span; row++) {
    for (let col = -1; col * span < width + span; col++) {
      const x = (col + (row % 2) * .5 + .13 * next()) * span;
      const y = (row * .8 + .1 * next() - .5) * span;
      const angle = .21 * Math.sin(x / 88 + y / 120) + (next() - .5) * .35;
      const fold = Math.sin(x / 94 + Math.sin(y / 183) * 2.4);
      const phase = next() * Math.PI * 2;
      const shine = next();
      const [shadow, pearl, edge] = silks[Math.floor(next() * silks.length)];
      const slope = .55 * Math.cos(phase);
      base.save();
      base.translate(x, y);
      base.rotate(angle);
      base.scale(span, span);
      const foil = base.createLinearGradient(-.52, slope, .52, -slope);
      foil.addColorStop(0, edge);
      foil.addColorStop(.08, shadow);
      foil.addColorStop(.43 + slope * .35, pearl);
      foil.addColorStop(.86, edge);
      foil.addColorStop(1, shadow);
      base.globalAlpha = .34 + .35 * shine + .23 * fold;
      base.beginPath();
      base.ellipse(0, 0, .54, .69, 0, 0, Math.PI * 2);
      base.fillStyle = foil;
      base.fill();
      base.strokeStyle = "#e9faff";
      base.lineWidth = .022;
      base.stroke();
      base.fillStyle = "#221141";
      base.beginPath();
      base.arc(0, -.34, .047, 0, Math.PI * 2);
      base.fill();
      base.restore();
      scales.push({ x, y, angle, phase, shine });
    }
  }

  return (time: number, lampX: number, lampY: number) => {
    glow.clearRect(0, 0, width, height);
    const reach = 6 * span;
    for (const { x, y, angle, phase, shine } of scales) {
      // Specular light follows the finger. Gentle bands travel independently
      // when the app is on a stand or on the TV.
      const distance = ((x - lampX) ** 2 + (y - lampY) ** 2) / reach ** 2;
      const near = Math.max(0, 1 - distance);
      if (!near && shine < .73) continue;
      const wave = .5 + .5 * Math.cos(x / 108 + y / 161 - time * .82 + phase * .42);
      const flash = Math.max(0, Math.cos(phase + time * 1.45)) ** 6;
      const strength = (.12 + .85 * flash) * (wave ** 5 * shine + near);
      if (strength < .04) continue;
      glow.save();
      glow.translate(x, y);
      glow.rotate(angle);
      glow.scale(span, span);
      glow.fillStyle = "#e8faff";
      glow.globalAlpha = Math.min(.9, strength * .76);
      glow.beginPath();
      glow.ellipse(0, -.07, .46, .52, 0, 0, Math.PI * 2);
      glow.fill();
      if (strength > .42 && shine > .84) {
        glow.globalAlpha = Math.min(1, (strength - .42) * 2.4);
        glow.rotate(.31);
        for (let i = 0; i < 4; i++) {
          glow.rotate(Math.PI / 2);
          glow.beginPath();
          glow.moveTo(-.09, 0);
          glow.lineTo(0, 1.56 * strength);
          glow.lineTo(.09, 0);
          glow.fill();
        }
      }
      glow.restore();
    }
  };
}
