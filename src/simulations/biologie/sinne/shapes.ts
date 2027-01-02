/** Plastisch gezeichnete Körperteile: Hand, Fingerkuppe, Unterarm, Rücken, Auge, Ohr, Nase, Zunge, Kopf und Gehirn. */
import { mixColor, roundRect, withAlpha } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';

export type Pt = [number, number];
const TAU = Math.PI * 2;

/** Hautfarben; im Dunkelmodus etwas gedämpft */
export function skin(v: PanelView): { base: string; light: string; shade: string; line: string; nail: string; lip: string } {
  const d = (c: string) => (v.th.dark ? mixColor(c, '#1a1410', 0.16) : c);
  return { base: d('#e9b594'), light: d('#f8d7bf'), shade: d('#c98a68'), line: d('#a4684a'), nail: d('#f6cdc6'), lip: d('#c4686a') };
}

export function smooth(g: CanvasRenderingContext2D, p: readonly Pt[], closed = false): void {
  const n = p.length;
  if (n < 2) return;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  g.beginPath();
  if (closed) {
    const m = mid(p[n - 1]!, p[0]!);
    g.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) {
      const q = mid(p[i]!, p[(i + 1) % n]!);
      g.quadraticCurveTo(p[i]![0], p[i]![1], q[0], q[1]);
    }
    g.closePath();
    return;
  }
  g.moveTo(p[0]![0], p[0]![1]);
  for (let i = 1; i < n - 1; i++) {
    const q = mid(p[i]!, p[i + 1]!);
    g.quadraticCurveTo(p[i]![0], p[i]![1], q[0], q[1]);
  }
  g.lineTo(p[n - 1]![0], p[n - 1]![1]);
}

/** Punkt auf einem Linienzug, `t` von 0 bis 1 */
export function along(p: readonly Pt[], t: number): Pt {
  const len = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i]![0], q[1] - p[i]![1]));
  let rest = Math.max(0, Math.min(1, t)) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (rest <= len[i]!) {
      const k = len[i] ? rest / len[i]! : 0;
      return [p[i]![0] + (p[i + 1]![0] - p[i]![0]) * k, p[i]![1] + (p[i + 1]![1] - p[i]![1]) * k];
    }
    rest -= len[i]!;
  }
  return p[p.length - 1]!;
}

function gradient(g: CanvasRenderingContext2D, x0: number, x1: number, c: ReturnType<typeof skin>): CanvasGradient {
  const gr = g.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, c.shade);
  gr.addColorStop(0.35, c.light);
  gr.addColorStop(0.65, c.base);
  gr.addColorStop(1, c.shade);
  return gr;
}

/**
 * Hand von oben mit Unterarm, Finger nach unten. (x, y) ist die Mitte am oberen Rand des
 * Unterarms, `w` die Breite der Handfläche, Gesamthöhe etwa 2,45 · w. `mirror` spiegelt den Daumen.
 */
export function hand(v: PanelView, x: number, y: number, w: number, mirror = false, palmSide = false, armUp = 0): void {
  const g = v.g;
  const c = skin(v);
  const u = w / 100;
  g.save();
  g.translate(x, y);
  g.scale(mirror ? -u : u, u);
  const parts: (() => void)[] = [];
  const capsule = (a: Pt, b: Pt, wa: number) => () => {
    g.lineCap = 'round';
    g.lineWidth = wa;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
  };
  // Daumen, vier Finger
  const fingers: [Pt, Pt, number][] = [
    [[-32, 118], [-58, 172], 23],
    [[-31, 160], [-36, 218], 21],
    [[-9, 165], [-11, 238], 22],
    [[14, 164], [16, 232], 21],
    [[35, 156], [42, 206], 18],
  ];
  for (const [a, b, wd] of fingers) parts.push(capsule(a, b, wd));
  const palm = () => {
    g.beginPath();
    // `armUp` verlängert den Unterarm nach oben (in Pixeln)
    const top = -armUp / u;
    g.moveTo(-26 - Math.min(9, -top * 0.08), top);
    g.lineTo(-26, 0);
    g.bezierCurveTo(-28, 40, -22, 72, -25, 90);
    g.bezierCurveTo(-36, 108, -46, 128, -42, 150);
    g.bezierCurveTo(-36, 178, 40, 180, 45, 152);
    g.bezierCurveTo(49, 124, 34, 104, 25, 90);
    g.bezierCurveTo(22, 70, 30, 38, 30, 0);
    g.lineTo(30 + Math.min(9, -top * 0.08), top);
    g.closePath();
  };
  // erst alle Umrisse, dann die Flächen: so entsteht eine einzige Silhouette
  g.strokeStyle = c.line;
  fingers.forEach(([a, b, wd]) => capsule(a, b, wd + 3.5)());
  palm();
  g.lineWidth = 3.5;
  g.stroke();
  const gr = gradient(g, -62, 50, c);
  g.strokeStyle = gr;
  g.fillStyle = gr;
  parts.forEach((p) => p());
  palm();
  g.fill();
  // Finger mit eigenem Glanz, Knöchel und Nägel
  for (const [a, b, wd] of fingers) {
    g.strokeStyle = withAlpha(c.light, 0.75);
    g.lineWidth = wd * 0.3;
    g.beginPath();
    g.moveTo(a[0] - 2, a[1] + 8);
    g.lineTo(b[0] - 2, b[1] - 8);
    g.stroke();
    if (palmSide) continue;
    g.save();
    g.translate(b[0], b[1]);
    g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2);
    roundRect(g, -wd * 0.28, -wd * 0.42, wd * 0.56, wd * 0.66, wd * 0.26);
    g.fillStyle = c.nail;
    g.fill();
    g.strokeStyle = withAlpha(c.line, 0.55);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
  g.strokeStyle = withAlpha(c.line, 0.45);
  g.lineWidth = 2.2;
  if (palmSide) {
    for (const l of [
      [[-33, 132], [-6, 142], [26, 132]],
      [[-34, 118], [-6, 128], [30, 112]],
      [[-27, 122], [-6, 100], [2, 62]],
    ] as Pt[][]) {
      smooth(g, l);
      g.stroke();
    }
    for (const [kx, ky] of [[-31, 158], [-9, 163], [14, 162], [35, 154]] as const) {
      g.beginPath();
      g.moveTo(kx - 7, ky + 1);
      g.lineTo(kx + 7, ky);
      g.stroke();
    }
  } else
  for (const [kx, ky] of [[-31, 158], [-9, 163], [14, 162], [35, 154]] as const) {
    g.beginPath();
    g.arc(kx, ky + 7, 8, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  }
  g.restore();
}

/** weicher Glanz in Form eines Pfades */
export function glowPath(v: PanelView, path: () => void, color: string, strength = 1): void {
  const g = v.g;
  g.save();
  g.shadowColor = color;
  g.shadowBlur = 16 * strength;
  g.strokeStyle = color;
  g.lineWidth = 3;
  path();
  g.stroke();
  g.stroke();
  g.restore();
}

/* ---------- Kopf von der Seite (Entwurfsfeld 190 × 250, Blick nach links) ---------- */
export const HEAD_W = 190;
export const HEAD_H = 250;

const HEAD: Pt[] = [
  [100, 6], [140, 8], [172, 32], [186, 70], [180, 112], [160, 146], [152, 178], [158, 232], [164, 250],
  [84, 250], [86, 214], [78, 196], [46, 196], [30, 186], [28, 166], [22, 157], [30, 150], [20, 142], [28, 134],
  [26, 128], [6, 121], [8, 112], [24, 98], [28, 84], [27, 62], [40, 32], [64, 14],
];

export function headPath(g: CanvasRenderingContext2D): void {
  smooth(g, HEAD, true);
}

export function head(v: PanelView): void {
  const g = v.g;
  const c = skin(v);
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.25)';
  g.shadowBlur = 12;
  g.shadowOffsetY = 3;
  headPath(g);
  g.fillStyle = c.base;
  g.fill();
  g.restore();
  headPath(g);
  const gr = g.createRadialGradient(68, 100, 10, 100, 110, 170);
  gr.addColorStop(0, c.light);
  gr.addColorStop(0.55, c.base);
  gr.addColorStop(1, c.shade);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = c.line;
  g.lineWidth = 1.6;
  g.stroke();
}

/** Gehirn im Kopf: Mitte (105, 66) */
export function brain(v: PanelView, cx = 106, cy = 62, rx = 66, ry = 45): void {
  const g = v.g;
  const base = v.th.dark ? '#a77b8a' : '#e6a9b6';
  const path = () => {
    const pts: Pt[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const k = 1 + (i % 2 ? 0.035 : -0.02);
      const sy = Math.sin(a) > 0 ? 0.74 : 1;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * sy]);
    }
    smooth(g, pts, true);
  };
  // Kleinhirn und Hirnstamm
  g.fillStyle = mixColor(base, '#5a2d3c', 0.22);
  g.beginPath();
  g.ellipse(cx + rx * 0.55, cy + ry * 0.72, rx * 0.34, ry * 0.3, -0.2, 0, TAU);
  g.fill();
  g.strokeStyle = mixColor(base, '#5a2d3c', 0.22);
  g.lineCap = 'round';
  g.lineWidth = rx * 0.17;
  g.beginPath();
  g.moveTo(cx + rx * 0.18, cy + ry * 0.5);
  g.quadraticCurveTo(cx + rx * 0.35, cy + ry * 1.1, cx + rx * 0.34, cy + ry * 1.55);
  g.stroke();
  path();
  const gr = g.createRadialGradient(cx - rx * 0.35, cy - ry * 0.5, 4, cx, cy, rx * 1.15);
  gr.addColorStop(0, mixColor(base, '#ffffff', 0.4));
  gr.addColorStop(1, mixColor(base, '#5a2d3c', 0.28));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = mixColor(base, '#5a2d3c', 0.5);
  g.lineWidth = 1.4;
  g.stroke();
  // Windungen
  g.strokeStyle = withAlpha('#7a3f52', 0.55);
  g.lineWidth = 1.5;
  const folds: Pt[][] = [
    [[-0.75, -0.1], [-0.55, -0.35], [-0.35, -0.2], [-0.25, -0.55], [0, -0.7]],
    [[-0.6, 0.25], [-0.35, 0.05], [-0.1, 0.2], [0.15, -0.05], [0.05, -0.35], [0.3, -0.5]],
    [[0.25, -0.8], [0.3, -0.5], [0.55, -0.4], [0.5, -0.1], [0.75, 0]],
    [[-0.4, -0.75], [-0.5, -0.55], [-0.75, -0.45]],
    [[0.25, 0.35], [0.45, 0.15], [0.7, 0.35]],
    [[-0.3, 0.45], [0, 0.4], [0.15, 0.55]],
  ];
  for (const f of folds) {
    smooth(g, f.map(([a, b]) => [cx + a * rx, cy + b * ry] as Pt));
    g.stroke();
  }
}

export function eye(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  const white = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
  white.addColorStop(0, '#ffffff');
  white.addColorStop(1, '#c3ccd6');
  g.fillStyle = white;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.fillStyle = '#4b7fb3';
  g.beginPath();
  g.ellipse(x - r * 0.66, y, r * 0.22, r * 0.46, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#10151c';
  g.beginPath();
  g.ellipse(x - r * 0.74, y, r * 0.11, r * 0.24, 0, 0, TAU);
  g.fill();
  g.strokeStyle = skin(v).line;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y, r + 2, Math.PI * 0.72, Math.PI * 1.5);
  g.stroke();
  g.restore();
}

export function earPath(g: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  smooth(g, [[x - 9 * s, y - 20 * s], [x + 6 * s, y - 25 * s], [x + 16 * s, y - 12 * s], [x + 13 * s, y + 5 * s], [x + 5 * s, y + 14 * s], [x + 2 * s, y + 24 * s], [x - 7 * s, y + 22 * s], [x - 9 * s, y + 8 * s], [x - 13 * s, y - 4 * s]], true);
}
export function ear(v: PanelView, x: number, y: number, s = 1): void {
  const g = v.g;
  const c = skin(v);
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.25)';
  g.shadowBlur = 5;
  earPath(g, x, y, s);
  const gr = g.createRadialGradient(x - 4 * s, y - 8 * s, 2, x, y, 28 * s);
  gr.addColorStop(0, c.light);
  gr.addColorStop(1, c.shade);
  g.fillStyle = gr;
  g.fill();
  g.restore();
  g.strokeStyle = c.line;
  g.lineWidth = 1.4;
  earPath(g, x, y, s);
  g.stroke();
  g.lineWidth = 2.4;
  smooth(g, [[x - 5 * s, y - 14 * s], [x + 6 * s, y - 18 * s], [x + 10 * s, y - 8 * s], [x + 6 * s, y + 2 * s], [x - 1 * s, y + 6 * s], [x - 5 * s, y + 1 * s]]);
  g.stroke();
}

export function nosePath(g: CanvasRenderingContext2D): void {
  smooth(g, [[27, 84], [24, 98], [8, 112], [6, 121], [20, 127], [32, 123], [40, 116], [34, 98]], true);
}
export function nose(v: PanelView): void {
  const g = v.g;
  const c = skin(v);
  nosePath(g);
  const gr = g.createRadialGradient(18, 108, 2, 24, 108, 30);
  gr.addColorStop(0, c.light);
  gr.addColorStop(1, c.base);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = c.line;
  g.lineWidth = 1.4;
  smooth(g, [[27, 84], [24, 98], [8, 112], [6, 121], [20, 127], [30, 124]]);
  g.stroke();
  // Nasenflügel und Nasenloch
  g.beginPath();
  g.arc(29, 117, 7, -Math.PI * 0.7, Math.PI * 0.55);
  g.stroke();
  g.fillStyle = mixColor(c.line, '#2a120c', 0.5);
  g.beginPath();
  g.ellipse(21, 124, 6, 2.6, 0.15, 0, TAU);
  g.fill();
}

/** Zunge von oben mit Geschmacksknospen; `dots` sind die Farben der fünf Richtungen, überall gemischt. */
export function tongue(v: PanelView, cx: number, top: number, w: number, h: number, dots: readonly string[], lit: ReadonlySet<number>): void {
  const g = v.g;
  const path = () =>
    smooth(g, [[cx - w * 0.43, top], [cx + w * 0.43, top], [cx + w * 0.5, top + h * 0.35], [cx + w * 0.43, top + h * 0.72], [cx + w * 0.24, top + h * 0.96], [cx, top + h], [cx - w * 0.24, top + h * 0.96], [cx - w * 0.43, top + h * 0.72], [cx - w * 0.5, top + h * 0.35]], true);
  const base = v.th.dark ? '#b9656d' : '#e4838b';
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.28)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 3;
  path();
  g.fillStyle = base;
  g.fill();
  g.restore();
  path();
  const gr = g.createRadialGradient(cx - w * 0.15, top + h * 0.3, 4, cx, top + h * 0.45, h * 0.75);
  gr.addColorStop(0, mixColor(base, '#ffffff', 0.32));
  gr.addColorStop(1, mixColor(base, '#5b1f28', 0.22));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = mixColor(base, '#5b1f28', 0.45);
  g.lineWidth = 1.5;
  g.stroke();
  g.strokeStyle = withAlpha('#5b1f28', 0.3);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx, top + h * 0.06);
  g.quadraticCurveTo(cx - w * 0.02, top + h * 0.5, cx, top + h * 0.84);
  g.stroke();
  // Knospen in einem versetzten Raster: jede Richtung kommt vorne, hinten und an den Seiten vor
  const cols = 7;
  const rows = 8;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const px = cx - w * 0.36 + ((i + (j % 2) * 0.5) * w * 0.72) / (cols - 0.5);
      const py = top + h * 0.09 + (j * h * 0.8) / (rows - 1);
      const edge = j > rows - 3 ? 1 - (j - rows + 3) * 0.24 : 1;
      if (Math.abs(px - cx) > w * 0.4 * edge) continue;
      const k = (i + 2 * j) % 5;
      const on = lit.has(k);
      const rad = Math.max(2.2, w * (on ? 0.036 : 0.024));
      g.fillStyle = dots[k]!;
      g.globalAlpha = on ? 1 : 0.5;
      g.beginPath();
      g.arc(px, py, rad, 0, TAU);
      g.fill();
      g.strokeStyle = on ? '#ffffff' : withAlpha('#5b1f28', 0.6);
      g.lineWidth = on ? 1.6 : 0.8;
      g.stroke();
      g.globalAlpha = 1;
    }
}
