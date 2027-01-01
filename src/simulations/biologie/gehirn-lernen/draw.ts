/** Zeichnungen: Gehirn von der Seite, Bein, Rückenmark, Synapse. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { AREAS, type Area } from './model';

const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
type Pt = readonly [number, number];
/** feste Streuwerte, damit nichts flackert */
export const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** weiche Linie durch Punkte (Catmull-Rom) */
export function smooth(g: G, p: readonly Pt[], closed = false): void {
  const n = p.length;
  const q = (i: number): Pt => (closed ? p[(i + n) % n]! : p[Math.max(0, Math.min(n - 1, i))]!);
  g.beginPath();
  g.moveTo(p[0]![0], p[0]![1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) g.closePath();
}

/* Umrisse in Einheiten der Hirnhöhe, Stirn links */
const CENTRAL: readonly Pt[] = [[0.62, 0.05], [0.58, 0.17], [0.62, 0.3], [0.57, 0.4], [0.55, 0.5]];
const FISSURE: readonly Pt[] = [[0.3, 0.645], [0.42, 0.57], [0.55, 0.5], [0.72, 0.455], [0.85, 0.44]];
const BACK: readonly Pt[] = [[1.05, 0.2], [1.0, 0.32], [0.97, 0.44], [0.99, 0.58], [0.98, 0.72]];
const LOBE: Record<'stirn' | 'scheitel' | 'schlaefen' | 'hinterhaupt', readonly Pt[]> = {
  stirn: [[0.62, 0.05], [0.44, 0.05], [0.25, 0.12], [0.11, 0.26], [0.05, 0.43], [0.08, 0.57], [0.18, 0.65], [0.3, 0.645], [0.42, 0.57], [0.55, 0.5], [0.57, 0.4], [0.62, 0.3], [0.58, 0.17]],
  scheitel: [[0.62, 0.05], [0.58, 0.17], [0.62, 0.3], [0.57, 0.4], [0.55, 0.5], [0.72, 0.455], [0.85, 0.44], [0.97, 0.44], [1.0, 0.32], [1.05, 0.2], [0.93, 0.1], [0.78, 0.055]],
  schlaefen: [[0.3, 0.645], [0.42, 0.57], [0.55, 0.5], [0.72, 0.455], [0.85, 0.44], [0.97, 0.44], [0.99, 0.58], [0.98, 0.72], [0.82, 0.77], [0.62, 0.84], [0.44, 0.85], [0.32, 0.78]],
  hinterhaupt: [[1.05, 0.2], [1.0, 0.32], [0.97, 0.44], [0.99, 0.58], [0.98, 0.72], [1.1, 0.73], [1.21, 0.66], [1.25, 0.52], [1.21, 0.37], [1.14, 0.27]],
};
/** Mitte eines Bereichs in Einheiten, für Beschriftung und Antippen */
export const SPOT: Record<Area, Pt> = { stirn: [0.32, 0.36], scheitel: [0.8, 0.26], schlaefen: [0.66, 0.65], hinterhaupt: [1.11, 0.5], kleinhirn: [1.02, 0.86], stamm: [0.78, 1.02] };
export const BRAIN_W = 1.3;
export const BRAIN_H = 1.2;

const areaPath = (g: G, a: Area, M: (p: Pt) => Pt, k: number): void => {
  if (a === 'kleinhirn') {
    const [x, y] = M([1.02, 0.85]);
    g.beginPath();
    g.ellipse(x, y, k * 0.19, k * 0.125, -0.12, 0, TAU);
  } else if (a === 'stamm') smooth(g, ([[0.68, 0.8], [0.66, 0.9], [0.7, 1.0], [0.74, 1.1], [0.75, 1.19], [0.85, 1.19], [0.85, 1.08], [0.88, 0.98], [0.9, 0.86], [0.86, 0.78]] as Pt[]).map(M), true);
  else smooth(g, LOBE[a].map(M), true);
};

/** Gehirn von der Seite; (x, y) linke obere Ecke, k Höhe des Großhirns in px; lit: leuchtender Bereich */
export function drawBrain(v: PanelView, x: number, y: number, k: number, colors: Record<Area, string>, lit: Area | null, glow = 1): void {
  const g = v.g;
  const M = (p: Pt): Pt => [x + p[0] * k, y + p[1] * k];
  const order: readonly Area[] = ['stamm', 'kleinhirn', 'stirn', 'scheitel', 'hinterhaupt', 'schlaefen'];
  for (const a of order) {
    const on = a === lit;
    const c = colors[a];
    g.save();
    areaPath(g, a, M, k);
    const base = mixColor('#e3b5a4', c, on ? 0.62 : 0.2);
    const gr = g.createRadialGradient(x + k * 0.5, y + k * 0.12, k * 0.05, x + k * 0.62, y + k * 0.5, k * 0.85);
    gr.addColorStop(0, mixColor(base, '#ffffff', 0.3));
    gr.addColorStop(0.6, base);
    gr.addColorStop(1, mixColor(base, '#5a2f2a', 0.35));
    g.fillStyle = gr;
    g.fill();
    g.clip();
    // Windungen: gewundene Linien um die Mitte, dunkel mit hellem Rand
    const dark = mixColor(base, '#54261f', 0.5);
    const light = mixColor(base, '#ffffff', 0.35);
    if (a === 'stamm') {
      g.strokeStyle = withAlpha(dark, 0.5);
      g.lineWidth = Math.max(0.8, k * 0.006);
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(...M([0.7 + i * 0.045, 0.84]));
        g.quadraticCurveTo(...M([0.73 + i * 0.04, 1.0]), ...M([0.765 + i * 0.022, 1.2]));
        g.stroke();
      }
    } else if (a === 'kleinhirn') {
      for (let i = -6; i <= 6; i++)
        for (const [dy, col, w] of [[0.006, light, 0.005], [0, dark, 0.007]] as const) {
          g.strokeStyle = col;
          g.lineWidth = Math.max(0.7, k * w);
          g.beginPath();
          g.moveTo(...M([0.83, 0.845 + i * 0.019 + dy]));
          g.quadraticCurveTo(...M([1.02, 0.86 + i * 0.026 + dy]), ...M([1.22, 0.82 + i * 0.018 + dy]));
          g.stroke();
        }
    } else {
      for (const [off, col, w] of [[0.011, light, 0.011], [0, dark, 0.013]] as const) {
        g.strokeStyle = col;
        g.lineWidth = Math.max(0.9, k * w);
        g.lineCap = 'round';
        g.lineJoin = 'round';
        for (let r = 1; r <= 9; r++) {
          // jede Windung in Stücken, damit Furchen enden und neu beginnen
          const R = r * 0.073;
          const n = Math.max(4, Math.round(r * 2.2));
          for (let j = 0; j < n; j++) {
            const a0 = (j / n) * TAU + rnd(r * 17) * 2;
            const a1 = a0 + (TAU / n) * (0.72 + 0.25 * rnd(r * 31 + j));
            g.beginPath();
            for (let i = 0; i <= 22; i++) {
              const t = a0 + ((a1 - a0) * i) / 22;
              const wob = 0.024 * Math.sin(t * (4 + r * 1.9) + r * 2.1) + 0.012 * Math.sin(t * (9 + r * 2.7) + r);
              const px = 0.66 + Math.cos(t) * (R + wob) * 1.22 + off * 0.5;
              const py = 0.47 + Math.sin(t) * (R + wob) * 0.92 + off;
              const [X, Y] = M([px, py]);
              if (i) g.lineTo(X, Y);
              else g.moveTo(X, Y);
            }
            g.stroke();
          }
        }
      }
    }
    if (on) {
      g.fillStyle = withAlpha(c, 0.28 * glow);
      g.fillRect(x, y, k * 1.4, k * 1.3);
    }
    g.restore();
  }
  // tiefe Furchen zwischen den Lappen
  g.strokeStyle = 'rgba(84,38,31,0.75)';
  g.lineCap = 'round';
  for (const [line, w] of [[FISSURE, 0.02], [CENTRAL, 0.015], [BACK, 0.01]] as const) {
    g.lineWidth = k * w;
    smooth(g, line.map(M));
    g.stroke();
  }
  if (lit) {
    g.save();
    areaPath(g, lit, M, k);
    g.strokeStyle = colors[lit];
    g.lineWidth = 2.6;
    g.shadowColor = colors[lit];
    g.shadowBlur = 14 * glow;
    g.stroke();
    g.restore();
  }
}
/** Bereich unter einem Punkt (in Einheiten): der nächste Mittelpunkt */
export const areaRects = (x: number, y: number, k: number): { a: Area; r: Rect }[] => AREAS.map((a) => ({ a, r: { x: x + SPOT[a][0] * k - k * (a === 'stamm' ? 0.1 : 0.17), y: y + SPOT[a][1] * k - k * (a === 'kleinhirn' || a === 'stamm' ? 0.1 : 0.15), w: k * (a === 'stamm' ? 0.2 : 0.34), h: k * (a === 'kleinhirn' || a === 'stamm' ? 0.2 : 0.3) } }));

const skin = (g: G, x0: number, y0: number, x1: number, y1: number): CanvasGradient => {
  const c = g.createLinearGradient(x0, y0, x1, y1);
  c.addColorStop(0, '#e8b594');
  c.addColorStop(0.5, '#d99d7a');
  c.addColorStop(1, '#b97a59');
  return c;
};
/** Sitzendes Bein von der Seite: Oberschenkel nach links, Knie rechts; kick 0 bis 1. Gibt Kniesehne und Muskel zurück. */
export function drawLeg(v: PanelView, kx: number, ky: number, k: number, kick: number, tense: number): { tendon: Pt; muscle: Pt } {
  const g = v.g;
  g.save();
  // Stuhlkante
  g.fillStyle = '#7c5a3a';
  g.fillRect(kx - k * 1.28, ky + k * 0.2, k * 1.1, k * 0.09);
  g.fillStyle = '#5e432a';
  g.fillRect(kx - k * 1.28, ky + k * 0.29, k * 1.1, k * 0.03);
  for (const a of [-1.2, -0.32]) g.fillRect(kx + k * a, ky + k * 0.3, k * 0.08, k * 0.78);
  // Unterschenkel dreht sich um das Knie
  g.save();
  g.translate(kx, ky + k * 0.02);
  g.rotate(-kick * 0.95);
  g.fillStyle = skin(g, k * 0.18, 0, -k * 0.18, 0);
  smooth(g, ([[0.13, -0.08], [0.15, 0.1], [0.12, 0.25], [0.11, 0.55], [0.09, 0.8], [0.1, 0.9], [-0.06, 0.92], [-0.06, 0.78], [-0.11, 0.55], [-0.18, 0.32], [-0.14, 0.12], [-0.1, -0.02]] as Pt[]).map(([a, b]): Pt => [a * k, b * k]), true);
  g.fill();
  // Turnschuh
  g.fillStyle = '#2f5d8c';
  smooth(g, ([[-0.1, 0.84], [-0.09, 0.98], [0.1, 1.0], [0.34, 1.0], [0.36, 0.95], [0.24, 0.89], [0.13, 0.82], [0.02, 0.84]] as Pt[]).map(([a, b]): Pt => [a * k, b * k]), true);
  g.fill();
  g.strokeStyle = '#f4f6f8';
  g.lineWidth = k * 0.035;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-k * 0.09, k * 1.0);
  g.lineTo(k * 0.34, k * 1.0);
  g.stroke();
  g.lineWidth = k * 0.014;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(k * (0.1 + i * 0.05), k * (0.86 + i * 0.025));
    g.lineTo(k * (0.05 + i * 0.05), k * (0.91 + i * 0.02));
    g.stroke();
  }
  g.restore();
  // Oberschenkel
  g.fillStyle = skin(g, 0, ky - k * 0.24, 0, ky + k * 0.24);
  smooth(g, ([[-1.3, -0.25], [-0.9, -0.27], [-0.5, -0.24], [-0.15, -0.18], [0.08, -0.15], [0.16, -0.04], [0.14, 0.09], [0, 0.15], [-0.25, 0.17], [-0.6, 0.21], [-1.3, 0.23]] as Pt[]).map(([a, b]): Pt => [kx + a * k, ky + b * k]), true);
  g.fill();
  // Streckmuskel mit Sehne über die Kniescheibe
  const h = 0.075 + 0.035 * tense;
  g.fillStyle = mixColor('#c65a4c', '#e02f22', tense);
  smooth(g, ([[-1.22, -0.14], [-0.95, -0.14 - h], [-0.65, -0.13 - h], [-0.34, -0.13], [-0.34, -0.09], [-0.65, -0.1 + h * 0.5], [-0.95, -0.1 + h * 0.5], [-1.22, -0.1]] as Pt[]).map(([a, b]): Pt => [kx + a * k, ky + b * k]), true);
  g.fill();
  g.strokeStyle = 'rgba(90,20,16,0.4)';
  g.lineWidth = Math.max(0.8, k * 0.008);
  for (let i = -1; i <= 1; i++) {
    g.beginPath();
    g.moveTo(kx - k * 1.15, ky - k * (0.12 - i * 0.012));
    g.quadraticCurveTo(kx - k * 0.78, ky - k * (0.13 - i * (h * 0.55)), kx - k * 0.38, ky - k * (0.11 - i * 0.008));
    g.stroke();
  }
  g.strokeStyle = '#f3ead6';
  g.lineWidth = k * 0.035;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(kx - k * 0.34, ky - k * 0.11);
  g.quadraticCurveTo(kx + k * 0.12, ky - k * 0.12, kx + k * 0.1 + kick * k * 0.06, ky + k * 0.14);
  g.stroke();
  g.restore();
  return { tendon: [kx + k * 0.13, ky + k * 0.06], muscle: [kx - k * 0.78, ky - k * 0.12] };
}
/** Querschnitt des Rückenmarks, r Radius; gibt Eingang (hinten) und Ausgang (vorn) zurück */
export function drawCord(v: PanelView, x: number, y: number, r: number): { in: Pt; out: Pt; mid: Pt } {
  const g = v.g;
  g.save();
  const c = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r * 1.2);
  c.addColorStop(0, '#fbf3df');
  c.addColorStop(1, '#dcc9a0');
  g.beginPath();
  g.ellipse(x, y, r * 1.15, r, 0, 0, TAU);
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = '#a98f60';
  g.lineWidth = 1.6;
  g.stroke();
  // graue Substanz in Schmetterlingsform
  g.fillStyle = '#b9a3a0';
  smooth(g, ([[0, -0.1], [0.3, -0.25], [0.5, -0.72], [0.66, -0.7], [0.55, -0.2], [0.68, 0.3], [0.55, 0.62], [0.32, 0.5], [0.18, 0.16], [0, 0.1], [-0.18, 0.16], [-0.32, 0.5], [-0.55, 0.62], [-0.68, 0.3], [-0.55, -0.2], [-0.66, -0.7], [-0.5, -0.72], [-0.3, -0.25]] as Pt[]).map(([a, b]): Pt => [x + a * r, y + b * r]), true);
  g.fill();
  g.restore();
  return { in: [x + r * 0.58, y - r * 0.62], out: [x + r * 0.5, y + r * 0.5], mid: [x + r * 0.5, y - r * 0.05] };
}
