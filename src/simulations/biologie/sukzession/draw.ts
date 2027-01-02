/** Gezeichnete Pflanzen, Steine und der Boden. Farben aus dem Farbschema abgeleitet. */
import { mixColor, roundRect, seededRandom, withAlpha, type Theme } from '../../../sim-core';

const TAU = Math.PI * 2;

export interface Pal {
  skyTop: string;
  skyLow: string;
  leaf: string;
  leafDark: string;
  leafLight: string;
  trunk: string;
  birch: string;
  mark: string;
  rock: string;
  rockLight: string;
  soil: string;
  humus: string;
  bare: string;
  pink: string;
  red: string;
  yellow: string;
  white: string;
  lichenA: string;
  lichenB: string;
  straw: string;
}

export function pal(th: Theme): Pal {
  const [blue, red, green, orange, violet] = th.series as [string, string, string, string, string];
  const white = '#ffffff';
  const black = '#000000';
  const base = th.dark ? '#111820' : white;
  const earth = mixColor(orange, black, 0.52);
  return {
    skyTop: mixColor(blue, base, th.dark ? 0.62 : 0.68),
    skyLow: mixColor(blue, base, th.dark ? 0.78 : 0.9),
    leaf: mixColor(green, black, th.dark ? 0.12 : 0.04),
    leafDark: mixColor(green, black, 0.36),
    leafLight: mixColor(green, '#f4f0a0', 0.42),
    trunk: mixColor(earth, '#8b9088', 0.4),
    birch: mixColor(white, '#8b9088', th.dark ? 0.25 : 0.08),
    mark: mixColor(black, earth, 0.25),
    rock: mixColor('#8a8f98', base, th.dark ? 0.18 : 0.06),
    rockLight: mixColor('#b9bec6', base, th.dark ? 0.24 : 0.04),
    soil: mixColor(earth, base, th.dark ? 0.1 : 0.16),
    humus: mixColor(earth, black, 0.35),
    bare: mixColor(mixColor(orange, black, 0.3), '#b8b0a4', 0.5),
    pink: mixColor(red, violet, 0.55),
    red,
    yellow: mixColor(orange, '#ffe14d', 0.6),
    white: mixColor(white, '#8b9088', th.dark ? 0.15 : 0),
    lichenA: mixColor(orange, '#ffe14d', 0.5),
    lichenB: mixColor(green, '#d9e0d8', 0.72),
    straw: mixColor(orange, '#eadc9a', 0.62),
  };
}

export function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.beginPath();
  g.arc(x, y, Math.max(0.3, r), 0, TAU);
  g.fillStyle = color;
  g.fill();
}

/** Kugel mit Licht von oben links */
export function ball(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.34));
  gr.addColorStop(0.55, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.24));
  g.beginPath();
  g.arc(x, y, Math.max(0.3, r), 0, TAU);
  g.fillStyle = gr;
  g.fill();
}

export function shadow(g: CanvasRenderingContext2D, x: number, y: number, rx: number): void {
  g.beginPath();
  g.ellipse(x, y, rx, Math.max(1.5, rx * 0.16), 0, 0, TAU);
  g.fillStyle = 'rgba(0,0,0,0.2)';
  g.fill();
}

export function boulder(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, r: number, seed: number): void {
  const q = seededRandom(seed);
  const pts = Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI + (i / 6) * Math.PI;
    const k = i === 0 || i === 6 ? 1 : 0.72 + q() * 0.38;
    return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * 0.72 * k] as const;
  });
  const gr = g.createLinearGradient(x - r, y - r, x + r * 0.6, y);
  gr.addColorStop(0, p.rockLight);
  gr.addColorStop(1, mixColor(p.rock, '#000000', 0.22));
  g.beginPath();
  g.moveTo(pts[0]![0], y + r * 0.1);
  for (const [px, py] of pts) g.lineTo(px, py);
  g.lineTo(pts[6]![0], y + r * 0.1);
  g.closePath();
  g.fillStyle = gr;
  g.fill();
}

/** Flechte: gelappter Fleck */
export function lichen(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, r: number, seed: number): void {
  const q = seededRandom(seed);
  const color = q() < 0.5 ? p.lichenA : p.lichenB;
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, r, r * 0.55, 0, 0, TAU);
  g.fill();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + q();
    disc(g, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.46, r * (0.22 + q() * 0.16), color);
  }
  disc(g, x, y, r * 0.3, mixColor(color, '#000000', 0.18));
}

export function moss(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, r: number): void {
  const c = mixColor(p.leaf, p.leafLight, 0.35);
  ball(g, x - r * 0.65, y - r * 0.15, r * 0.55, c);
  ball(g, x + r * 0.65, y - r * 0.15, r * 0.52, c);
  ball(g, x, y - r * 0.35, r * 0.72, c);
}

export function grass(g: CanvasRenderingContext2D, color: string, x: number, y: number, h: number, sway = 0, blades = 7): void {
  g.strokeStyle = color;
  g.lineCap = 'round';
  for (let i = 0; i < blades; i++) {
    const t = blades < 2 ? 0 : i / (blades - 1) - 0.5;
    const len = h * (1 - Math.abs(t) * 0.5);
    g.lineWidth = Math.max(0.8, h * 0.05);
    g.beginPath();
    g.moveTo(x + t * h * 0.3, y);
    g.quadraticCurveTo(x + t * h * 0.5, y - len * 0.7, x + t * h * 1.05 + sway, y - len);
    g.stroke();
  }
}

/** Blume auf Stiel; `core` in der Mitte */
export function flower(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, h: number, petal: string, core: string, sway = 0): void {
  g.strokeStyle = p.leafDark;
  g.lineWidth = Math.max(0.8, h * 0.07);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x, y - h * 0.5, x + sway, y - h);
  g.stroke();
  g.fillStyle = p.leaf;
  g.beginPath();
  g.ellipse(x + h * 0.14, y - h * 0.3, h * 0.17, h * 0.07, -0.5, 0, TAU);
  g.fill();
  const r = Math.max(1.3, h * 0.17);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    disc(g, x + sway + Math.cos(a) * r * 0.75, y - h + Math.sin(a) * r * 0.75, r * 0.62, petal);
  }
  disc(g, x + sway, y - h, r * 0.5, core);
}

/** Weidenröschen: hoher Stiel mit schmalen Blättern und pinker Blütenähre */
export function fireweed(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, h: number, sway = 0): void {
  g.strokeStyle = mixColor(p.leafDark, p.red, 0.25);
  g.lineWidth = Math.max(0.9, h * 0.035);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x, y - h * 0.55, x + sway, y - h);
  g.stroke();
  g.fillStyle = p.leaf;
  for (let i = 0; i < 6; i++) {
    const t = 0.12 + i * 0.09;
    const s = i % 2 ? 1 : -1;
    g.beginPath();
    g.ellipse(x + sway * t * t + s * h * 0.1, y - h * t - h * 0.03, h * 0.12, h * 0.025, -s * 0.55, 0, TAU);
    g.fill();
  }
  for (let i = 0; i < 9; i++) {
    const t = 0.66 + (i / 9) * 0.34;
    const s = i % 2 ? 1 : -1;
    const w = h * 0.085 * (1.15 - t * 0.6);
    const [cx, cy] = [x + sway * t * t + s * w, y - h * t];
    disc(g, cx, cy, h * 0.036 * (1.5 - t * 0.6), i % 3 ? p.pink : mixColor(p.pink, '#ffffff', 0.25));
  }
  disc(g, x + sway, y - h, h * 0.022, mixColor(p.pink, '#000000', 0.2));
}

export function bush(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, h: number, seed: number, berries?: string): void {
  const q = seededRandom(seed);
  g.strokeStyle = p.trunk;
  g.lineWidth = Math.max(0.8, h * 0.04);
  g.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + i * h * 0.1, y - h * 0.4, x + i * h * 0.28, y - h * 0.6);
    g.stroke();
  }
  const spots = [
    [-0.42, 0.34, 0.3],
    [0.42, 0.34, 0.3],
    [-0.2, 0.62, 0.32],
    [0.23, 0.64, 0.3],
    [0, 0.4, 0.38],
  ] as const;
  spots.forEach(([dx, dy, r], i) => ball(g, x + dx * h, y - dy * h, r * h, i % 2 ? p.leaf : mixColor(p.leaf, p.leafDark, 0.35)));
  for (let i = 0; i < 26; i++) {
    const a = q() * TAU;
    const d = Math.sqrt(q());
    g.beginPath();
    g.ellipse(x + Math.cos(a) * d * h * 0.62, y - h * 0.5 + Math.sin(a) * d * h * 0.4, h * 0.05, h * 0.028, q() * 3, 0, TAU);
    g.fillStyle = p.leafLight;
    g.fill();
  }
  if (berries) for (let i = 0; i < 9; i++) disc(g, x + (q() - 0.5) * h * 1.05, y - h * (0.28 + q() * 0.55), Math.max(1.2, h * 0.04), berries);
}

export function birch(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, h: number, seed: number, sway = 0): void {
  const q = seededRandom(seed);
  const w = Math.max(1.6, h * 0.045);
  g.beginPath();
  g.moveTo(x - w, y);
  g.quadraticCurveTo(x - w * 0.5, y - h * 0.5, x + sway * 0.6 - w * 0.2, y - h * 0.92);
  g.lineTo(x + sway * 0.6 + w * 0.2, y - h * 0.92);
  g.quadraticCurveTo(x + w * 0.5, y - h * 0.5, x + w, y);
  g.closePath();
  const gr = g.createLinearGradient(x - w, 0, x + w, 0);
  gr.addColorStop(0, p.birch);
  gr.addColorStop(1, mixColor(p.birch, '#000000', 0.28));
  g.fillStyle = gr;
  g.fill();
  g.fillStyle = p.mark;
  for (let i = 0; i < 7; i++) {
    const t = 0.05 + q() * 0.6;
    const ww = w * (1 - t * 0.5);
    g.fillRect(x - ww * (q() < 0.5 ? 1 : 0), y - h * t, ww, Math.max(1, h * 0.008));
  }
  g.strokeStyle = mixColor(p.birch, '#000000', 0.45);
  g.lineWidth = Math.max(0.6, w * 0.25);
  for (let i = 0; i < 5; i++) {
    const t = 0.48 + i * 0.09;
    const s = i % 2 ? 1 : -1;
    g.beginPath();
    g.moveTo(x + sway * t * 0.5, y - h * t);
    g.lineTo(x + s * h * 0.15 + sway * t, y - h * (t + 0.11));
    g.stroke();
  }
  const leaf = mixColor(p.leaf, p.leafLight, 0.5);
  for (let i = 0; i < 95; i++) {
    const a = q() * TAU;
    const d = Math.sqrt(q());
    g.beginPath();
    g.ellipse(x + sway + Math.cos(a) * d * h * 0.23, y - h * 0.73 + Math.sin(a) * d * h * 0.28, h * 0.026, h * 0.018, q() * 3, 0, TAU);
    g.fillStyle = i % 3 === 0 ? p.leaf : i % 3 === 1 ? leaf : p.leafLight;
    g.fill();
  }
}

export function beech(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, h: number, seed: number, sway = 0): void {
  const q = seededRandom(seed);
  const w = Math.max(2, h * 0.055);
  const gr = g.createLinearGradient(x - w, 0, x + w, 0);
  gr.addColorStop(0, mixColor(p.trunk, '#ffffff', 0.28));
  gr.addColorStop(1, mixColor(p.trunk, '#000000', 0.25));
  g.beginPath();
  g.moveTo(x - w * 1.5, y);
  g.quadraticCurveTo(x - w * 0.55, y - h * 0.08, x - w * 0.45, y - h * 0.6);
  g.lineTo(x + w * 0.45, y - h * 0.6);
  g.quadraticCurveTo(x + w * 0.55, y - h * 0.08, x + w * 1.5, y);
  g.closePath();
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = p.trunk;
  g.lineWidth = w * 0.45;
  g.lineCap = 'round';
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(x, y - h * 0.42);
    g.quadraticCurveTo(x + s * h * 0.06, y - h * 0.58, x + s * h * 0.18 + sway * 0.5, y - h * 0.66);
    g.stroke();
  }
  const cy = y - h * 0.68;
  const spots = [
    [-0.2, -0.02, 0.17],
    [0.2, -0.02, 0.17],
    [-0.11, 0.14, 0.16],
    [0.12, 0.15, 0.16],
    [0, -0.08, 0.2],
    [-0.13, -0.16, 0.14],
    [0.13, -0.16, 0.14],
    [0, 0.08, 0.2],
  ] as const;
  for (const [dx, dy, r] of spots) ball(g, x + dx * h + sway * 0.6, cy + dy * h, r * h, mixColor(p.leafDark, p.leaf, 0.35 + q() * 0.4));
  for (let i = 0; i < 70; i++) {
    const a = q() * TAU;
    const d = Math.sqrt(q());
    g.beginPath();
    g.ellipse(x + sway + Math.cos(a) * d * h * 0.33, cy - h * 0.02 + Math.sin(a) * d * h * 0.28, h * 0.022, h * 0.013, q() * 3, 0, TAU);
    g.fillStyle = q() < 0.5 ? p.leaf : p.leafLight;
    g.fill();
  }
}

export function stump(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, r: number): void {
  const gr = g.createLinearGradient(x - r, 0, x + r, 0);
  gr.addColorStop(0, mixColor(p.trunk, '#ffffff', 0.15));
  gr.addColorStop(1, mixColor(p.trunk, '#000000', 0.35));
  g.beginPath();
  g.moveTo(x - r * 1.4, y);
  g.quadraticCurveTo(x - r * 0.9, y - r * 0.4, x - r * 0.8, y - r * 1.1);
  g.lineTo(x + r * 0.8, y - r * 1.1);
  g.quadraticCurveTo(x + r * 0.9, y - r * 0.4, x + r * 1.4, y);
  g.closePath();
  g.fillStyle = gr;
  g.fill();
  g.beginPath();
  g.ellipse(x, y - r * 1.1, r * 0.8, r * 0.28, 0, 0, TAU);
  g.fillStyle = mixColor(p.straw, p.trunk, 0.25);
  g.fill();
  g.strokeStyle = withAlpha(p.mark, 0.5);
  g.lineWidth = 0.8;
  g.beginPath();
  g.ellipse(x, y - r * 1.1, r * 0.42, r * 0.14, 0, 0, TAU);
  g.stroke();
}

/** liegender Stamm; `angle` im Bogenmaß */
export function log(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, len: number, h: number, angle = 0, color?: string): void {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  const c = color ?? p.trunk;
  const gr = g.createLinearGradient(0, -h / 2, 0, h / 2);
  gr.addColorStop(0, mixColor(c, '#ffffff', 0.25));
  gr.addColorStop(1, mixColor(c, '#000000', 0.35));
  roundRect(g, -len / 2, -h / 2, len, h, h / 2);
  g.fillStyle = gr;
  g.fill();
  g.beginPath();
  g.ellipse(len / 2 - h * 0.25, 0, h * 0.25, h * 0.42, 0, 0, TAU);
  g.fillStyle = mixColor(p.straw, c, 0.3);
  g.fill();
  g.restore();
}
