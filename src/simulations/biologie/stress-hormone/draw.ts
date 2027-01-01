/** Zeichnungen: Körper mit Gehirn und Nebennieren, Drüsen in der Lupe, Organe, Hormonteilchen, Ader. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, type PanelView } from '../../../sim-core/bio';
import type { Hormone, Organ } from './model';

const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
export type Pt = readonly [number, number];
export const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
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
export const clip = (v: PanelView, r: Rect, draw: () => void): void => {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 11);
  g.clip();
  draw();
  g.restore();
};
export const calm = (v: PanelView, r: Rect): void => {
  const c = v.g.createLinearGradient(0, r.y, 0, r.y + r.h);
  c.addColorStop(0, v.th.dark ? '#1d2836' : '#eef4fa');
  c.addColorStop(1, v.th.dark ? '#151d28' : '#dfe8f1');
  v.g.fillStyle = c;
  v.g.fillRect(r.x, r.y, r.w, r.h);
};
/** Name im Bild auf einer Fläche */
export const tag = (v: PanelView, t: string, x: number, y: number, m?: Rect, size = 13): void => {
  const w = measure(v, t, size, 600) + 10;
  const cx = m ? Math.max(m.x + w / 2 + 3, Math.min(m.x + m.w - w / 2 - 3, x)) : x;
  roundRect(v.g, cx - w / 2, y - 10, w, 20, 7);
  v.g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.86);
  v.g.fill();
  label(v, t, cx, y + 0.5, { size, weight: 600, align: 'center' });
};
export const hormoneColor = (v: PanelView, h: Hormone | 'crh'): string => v.th.series[{ adrenalin: 1, cortisol: 3, acth: 0, tsh: 2, crh: 4 }[h]]!;

/** Hormonteilchen in Modellform: Kreis, Raute, Dreieck, Quadrat */
export function particle(v: PanelView, h: Hormone | 'crh', x: number, y: number, r: number, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  if (h === 'adrenalin' || h === 'crh') g.arc(x, y, r, 0, TAU);
  else if (h === 'cortisol') {
    g.moveTo(x, y - r * 1.25);
    g.lineTo(x + r * 1.1, y);
    g.lineTo(x, y + r * 1.25);
    g.lineTo(x - r * 1.1, y);
  } else if (h === 'acth') {
    g.moveTo(x - r * 1.15, y - r * 0.85);
    g.lineTo(x + r * 1.15, y - r * 0.85);
    g.lineTo(x, y + r * 1.15);
  } else g.rect(x - r * 0.95, y - r * 0.95, r * 1.9, r * 1.9);
  g.closePath();
  const c = hormoneColor(v, h);
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.35);
  gr.addColorStop(0, mixColor(c, '#ffffff', 0.55));
  gr.addColorStop(1, c);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.3);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

/** Ader von der Seite mit Blut */
export function vessel(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  c.addColorStop(0, v.th.dark ? '#5a1f22' : '#d9797a');
  c.addColorStop(0.12, v.th.dark ? '#7a2c2f' : '#f5c4bf');
  c.addColorStop(0.5, v.th.dark ? '#8d3a3b' : '#fbe0dc');
  c.addColorStop(0.88, v.th.dark ? '#7a2c2f' : '#f5c4bf');
  c.addColorStop(1, v.th.dark ? '#5a1f22' : '#d9797a');
  g.fillStyle = c;
  g.fillRect(r.x, r.y, r.w, r.h);
  // rote Blutkörperchen im Hintergrund
  const n = Math.round(r.w / 30);
  for (let i = 0; i < n; i++) {
    const x = r.x + ((i * 30 + rnd(i) * 18 + v.time * 22) % (r.w + 24)) - 12;
    const y = r.y + r.h * (0.24 + 0.52 * rnd(i * 3));
    g.save();
    g.translate(x, y);
    g.rotate(rnd(i * 5) * 3);
    g.beginPath();
    g.ellipse(0, 0, 8.5, 5.4, 0, 0, TAU);
    g.fillStyle = 'rgba(190,42,42,0.55)';
    g.fill();
    g.beginPath();
    g.ellipse(0, 0, 3.6, 2, 0, 0, TAU);
    g.fillStyle = 'rgba(120,20,20,0.35)';
    g.fill();
    g.restore();
  }
}
/** Teilchen, die mit dem Blut wandern; share von 0 bis etwa 1,6 */
export function drift(v: PanelView, r: Rect, h: Hormone, share: number, seed: number, size = 5.5): void {
  const n = Math.min(60, Math.round(share * (r.w / 13)));
  for (let i = 0; i < n; i++) {
    const x = r.x + ((((i * 0.7549 + seed * 0.37) % 1) * r.w + v.time * 22) % r.w);
    particle(v, h, x, r.y + r.h * (0.18 + 0.64 * rnd(i * 2 + seed)), size);
  }
}

/* ---------- Körper ---------- */
/** Foto-Ausschnitt 432 × 630; Punkte in Bildpunkten des Ausschnitts */
export const BODY = { w: 432, h: 630 };
export const SPOT = { kopf: [215, 62], hypo: [215, 68], herz: [226, 274], leber: [176, 366], niereL: [180, 398], niereR: [256, 398], hals: [215, 150] } as const;
export interface Body {
  P: (p: Pt) => Pt;
  k: number;
}
/** Körper mit Gehirn, Leber, Nieren und Nebennieren; beat: 0 bis 1 */
export function drawBody(v: PanelView, r: Rect, glow: { kopf?: number; herz?: number; leber?: number; neben?: number }): Body {
  const g = v.g;
  const k = Math.min(r.w / BODY.w, r.h / BODY.h);
  const ox = r.x + (r.w - BODY.w * k) / 2;
  const oy = r.y + r.h - BODY.h * k;
  const P = (p: Pt): Pt => [ox + p[0] * k, oy + p[1] * k];
  const im = v.image('koerper');
  if (im) g.drawImage(im, ox, oy, BODY.w * k, BODY.h * k);
  else {
    g.fillStyle = withAlpha(v.th.series[0]!, 0.16);
    smooth(g, ([[215, 10], [258, 50], [246, 112], [300, 150], [352, 200], [420, 500], [380, 520], [310, 300], [300, 620], [130, 620], [122, 300], [50, 520], [10, 500], [80, 200], [130, 150], [184, 112], [172, 50]] as Pt[]).map(P), true);
    g.fill();
  }
  const halo = (p: Pt, rad: number, s: number | undefined, c: string): void => {
    if (!s) return;
    const [x, y] = P(p);
    const gr = g.createRadialGradient(x, y, 1, x, y, rad * k);
    gr.addColorStop(0, withAlpha(c, 0.75 * s));
    gr.addColorStop(1, withAlpha(c, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, rad * k, 0, TAU);
    g.fill();
  };
  // Gehirn im Kopf
  g.save();
  g.globalAlpha = 0.9;
  const [bx, by] = P([215, 50]);
  g.beginPath();
  g.ellipse(bx, by, 33 * k, 27 * k, 0, 0, TAU);
  const bg = g.createRadialGradient(bx, by - 10 * k, 2, bx, by, 36 * k);
  bg.addColorStop(0, '#f4cabb');
  bg.addColorStop(1, '#c98c7e');
  g.fillStyle = bg;
  g.fill();
  g.strokeStyle = 'rgba(110,50,42,0.6)';
  g.lineWidth = Math.max(0.8, 2 * k);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.3;
    g.beginPath();
    g.moveTo(bx + Math.cos(a) * 9 * k, by + Math.sin(a) * 7 * k);
    g.quadraticCurveTo(bx + Math.cos(a + 0.5) * 22 * k, by + Math.sin(a + 0.5) * 16 * k, bx + Math.cos(a + 0.1) * 29 * k, by + Math.sin(a + 0.1) * 23 * k);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(bx, by - 26 * k);
  g.lineTo(bx, by + 24 * k);
  g.stroke();
  g.restore();
  // Leber (im Bild links, also rechts im Körper)
  const lv = ([[130, 346], [150, 330], [196, 328], [240, 338], [248, 350], [214, 362], [186, 384], [152, 400], [132, 386]] as Pt[]).map(P);
  g.save();
  g.globalAlpha = 0.82;
  const lg = g.createLinearGradient(0, P([0, 328])[1], 0, P([0, 400])[1]);
  lg.addColorStop(0, '#b4614f');
  lg.addColorStop(1, '#7c3428');
  g.fillStyle = lg;
  smooth(g, lv, true);
  g.fill();
  g.restore();
  // Nieren mit Nebennieren
  for (const [x, y, d] of [[176, 424, 1], [254, 424, -1]] as const) {
    const Q = (a: number, b: number): Pt => P([x + a * d, y + b]);
    g.fillStyle = '#a8453c';
    smooth(g, [Q(-4, -24), Q(-17, -12), Q(-19, 8), Q(-9, 25), Q(5, 22), Q(8, 8), Q(2, 0), Q(8, -10), Q(6, -22)], true);
    g.fill();
    g.fillStyle = '#eab14a';
    smooth(g, [Q(-15, -22), Q(-4, -42), Q(8, -28), Q(7, -22), Q(-4, -27)], true);
    g.fill();
    g.strokeStyle = '#a9741e';
    g.lineWidth = Math.max(0.8, 1.6 * k);
    g.stroke();
  }
  halo([215, 58], 55, glow.kopf, '#ffd34d');
  halo([226, 274], 62, glow.herz, '#ff6a55');
  halo([184, 360], 72, glow.leber, '#ffb14d');
  halo([174, 396], 42, glow.neben, '#ffd34d');
  halo([256, 396], 42, glow.neben, '#ffd34d');
  return { P, k };
}
/** Hypothalamus und Hypophyse vergrößert; c, r: Mittelpunkt und Radius der Lupe */
export function drawPituitary(v: PanelView, x: number, y: number, r: number, lit: 'hypothalamus' | 'hypophyse' | null): { hypo: Pt; out: Pt } {
  const g = v.g;
  g.fillStyle = v.th.dark ? '#3a2f33' : '#f8e6df';
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  const S = (p: Pt): Pt => [x + p[0] * r, y + p[1] * r];
  const edge = (on: boolean): void => {
    g.strokeStyle = on ? '#ffb300' : 'rgba(110,50,42,0.7)';
    g.lineWidth = on ? 3.5 : 1.6;
    g.stroke();
  };
  g.fillStyle = '#dba394';
  smooth(g, ([[-1.1, -1.1], [-1.1, -0.35], [-0.6, -0.22], [-0.16, -0.02], [-0.07, 0.24], [0.07, 0.24], [0.16, -0.02], [0.6, -0.22], [1.1, -0.35], [1.1, -1.1]] as Pt[]).map(S), true);
  g.fill();
  edge(lit === 'hypothalamus');
  g.fillStyle = '#c9805f';
  smooth(g, ([[-0.08, 0.2], [-0.34, 0.32], [-0.4, 0.55], [-0.2, 0.74], [0.02, 0.68], [0.22, 0.72], [0.38, 0.54], [0.32, 0.33], [0.08, 0.2]] as Pt[]).map(S), true);
  g.fill();
  edge(lit === 'hypophyse');
  return { hypo: S([0, -0.35]), out: S([0, 0.5]) };
}
/** Niere mit aufgeschnittener Nebenniere: Rinde außen, Mark innen */
export function drawAdrenal(v: PanelView, x: number, y: number, r: number, lit: 'rinde' | 'mark' | null): { rinde: Pt; mark: Pt } {
  const g = v.g;
  g.fillStyle = v.th.dark ? '#33292b' : '#f7ebe3';
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  const S = (p: Pt): Pt => [x + p[0] * r, y + p[1] * r];
  g.fillStyle = '#a8453c';
  smooth(g, ([[-0.9, 1.2], [-0.72, 0.5], [-0.1, 0.24], [0.55, 0.5], [0.9, 1.2]] as Pt[]).map(S), true);
  g.fill();
  const shell = (k: number): Pt[] => ([[-0.68, 0.42], [-0.46, -0.1], [-0.05, -0.58], [0.34, -0.3], [0.62, 0.3], [0.3, 0.2], [-0.08, 0.06], [-0.4, 0.26]] as Pt[]).map(([a, b]) => S([(a + 0.02) * k - 0.02, (b + 0.1) * k - 0.1]));
  g.fillStyle = '#efbd58';
  smooth(g, shell(1), true);
  g.fill();
  g.strokeStyle = lit === 'rinde' ? '#ff9a00' : '#a9741e';
  g.lineWidth = lit === 'rinde' ? 3.8 : 1.6;
  g.stroke();
  g.fillStyle = '#9a4a4f';
  smooth(g, ([[-0.34, 0.08], [-0.2, -0.16], [-0.03, -0.34], [0.17, -0.18], [0.36, 0.08], [0.14, 0.0], [-0.06, -0.1]] as Pt[]).map(S), true);
  g.fill();
  g.strokeStyle = lit === 'mark' ? '#ffd34d' : '#6d2c31';
  g.lineWidth = lit === 'mark' ? 3.8 : 1.3;
  g.stroke();
  return { rinde: S([0.44, 0.1]), mark: S([-0.02, -0.2]) };
}

/* ---------- Organe groß ---------- */
/** x, y Mitte, r halbe Höhe; s Alarm 0 bis 1, val Wert */
export function drawOrgan(v: PanelView, o: Organ, x: number, y: number, r: number, s: number, val: number): void {
  const g = v.g;
  const S = (p: Pt): Pt => [x + p[0] * r, y + p[1] * r];
  const t = v.still ? 0 : v.time;
  if (o === 'herz') {
    const ph = (t * val) / 60 - Math.floor((t * val) / 60);
    const b = ph < 0.3 ? Math.sin((ph / 0.3) * Math.PI) : 0;
    const k = 1 + (0.04 + 0.06 * s) * b;
    const H = ([a, c]: Pt): Pt => [x + a * r * k, y + 0.12 * r + c * r * k];
    for (const [pts, c] of [
      [[[0.02, -0.5], [0.06, -0.95], [0.34, -1.02], [0.44, -0.72]], '#c9342c'],
      [[[-0.34, -0.3], [-0.4, -0.7], [-0.38, -1.0]], '#3f6fb5'],
      [[[0.12, -0.45], [0.26, -0.62], [0.62, -0.62]], '#4d7cc0'],
    ] as const) {
      g.lineCap = 'round';
      for (const [w, col] of [[0.24, mixColor(c, '#000000', 0.35)], [0.2, c]] as const) {
        g.strokeStyle = col;
        g.lineWidth = r * w;
        smooth(g, (pts as readonly Pt[]).map(H));
        g.stroke();
      }
    }
    smooth(g, ([[-0.1, -0.52], [-0.5, -0.48], [-0.72, -0.12], [-0.56, 0.32], [-0.1, 0.68], [0.3, 0.86], [0.56, 0.5], [0.66, 0.04], [0.48, -0.36], [0.2, -0.5]] as Pt[]).map(H), true);
    const gr = g.createRadialGradient(x - r * 0.2, y - r * 0.15, r * 0.1, x, y + r * 0.1, r * 0.95);
    gr.addColorStop(0, '#e8685c');
    gr.addColorStop(0.6, '#c23a34');
    gr.addColorStop(1, '#7e1c1d');
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = '#f0b9a0';
    g.lineWidth = r * 0.035;
    for (const p of [[[0.1, -0.42], [0.06, 0.05], [0.24, 0.5], [0.3, 0.74]], [[0.06, 0.0], [-0.2, 0.2], [-0.3, 0.36]], [[0.1, 0.18], [0.36, 0.22], [0.5, 0.36]]] as const) {
      smooth(g, (p as readonly Pt[]).map(H));
      g.stroke();
    }
  } else if (o === 'bronchien') {
    const q = (val / 130) * 0.62;
    g.beginPath();
    g.arc(x, y, r * 0.95, 0, TAU);
    g.fillStyle = '#e9a79b';
    g.fill();
    g.strokeStyle = '#b36458';
    g.lineWidth = 2;
    g.stroke();
    // Ring aus Muskulatur
    g.strokeStyle = '#b84a44';
    g.lineWidth = r * (0.2 - 0.07 * s);
    g.beginPath();
    g.arc(x, y, r * (q + 0.17), 0, TAU);
    g.stroke();
    // gefaltete Schleimhaut, Falten glätten sich
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * TAU;
      const d = r * (q + 0.05 * (1 - s * 0.8) * Math.sin(a * 11));
      g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.closePath();
    g.fillStyle = v.th.dark ? '#16283a' : '#eaf6ff';
    g.fill();
    g.strokeStyle = '#d98a80';
    g.lineWidth = 3;
    g.stroke();
    // Luftteilchen
    g.fillStyle = withAlpha(v.th.series[0]!, 0.75);
    for (let i = 0; i < 12 + 14 * s; i++) {
      const a = rnd(i * 3) * TAU + t * (0.3 + 0.4 * rnd(i));
      const d = r * q * 0.84 * Math.sqrt((i + 0.5) / 26);
      g.beginPath();
      g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.03, 0, TAU);
      g.fill();
    }
  } else if (o === 'pupille') {
    const eye: Pt[] = [[-1.15, 0.06], [-0.7, -0.44], [0, -0.64], [0.7, -0.44], [1.15, 0.06], [0.6, 0.5], [0, 0.6], [-0.6, 0.5]];
    g.fillStyle = '#e3b193';
    g.beginPath();
    g.ellipse(x, y, r * 1.4, r * 0.98, 0, 0, TAU);
    g.fill();
    g.save();
    smooth(g, eye.map(S), true);
    g.fillStyle = '#fbfbf8';
    g.fill();
    g.clip();
    const ir = r * 0.55;
    const ig = g.createRadialGradient(x, y, ir * 0.2, x, y, ir);
    ig.addColorStop(0, '#b98a45');
    ig.addColorStop(0.55, '#5f8f63');
    ig.addColorStop(1, '#274c43');
    g.beginPath();
    g.arc(x, y, ir, 0, TAU);
    g.fillStyle = ig;
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.16)';
    g.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * ir * 0.3, y + Math.sin(a) * ir * 0.3);
      g.lineTo(x + Math.cos(a + 0.05) * ir * (0.8 + 0.18 * rnd(i)), y + Math.sin(a + 0.05) * ir * (0.8 + 0.18 * rnd(i)));
      g.stroke();
    }
    g.beginPath();
    g.arc(x, y, (ir * val) / 11, 0, TAU);
    g.fillStyle = '#0b0b0d';
    g.fill();
    g.beginPath();
    g.arc(x - ir * 0.3, y - ir * 0.35, ir * 0.13, 0, TAU);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    g.restore();
    smooth(g, eye.map(S), true);
    g.strokeStyle = '#8f5b41';
    g.lineWidth = 2.5;
    g.stroke();
  } else if (o === 'leber') {
    smooth(g, ([[-1.1, -0.1], [-0.85, -0.55], [-0.2, -0.62], [0.55, -0.5], [1.12, -0.36], [1.08, -0.2], [0.5, -0.02], [0.05, 0.28], [-0.5, 0.52], [-0.95, 0.34]] as Pt[]).map(S), true);
    const gr = g.createRadialGradient(x - r * 0.4, y - r * 0.3, r * 0.1, x, y, r * 1.2);
    gr.addColorStop(0, '#c6725c');
    gr.addColorStop(1, '#7c3428');
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = '#5d241b';
    g.lineWidth = 2;
    g.stroke();
    smooth(g, ([[0.12, -0.6], [0.06, -0.2], [0.16, 0.16]] as Pt[]).map(S));
    g.stroke();
    const ves: Rect = { x: x - r * 1.35, y: y + r * 0.64, w: r * 2.7, h: r * 0.3 };
    clip(v, ves, () => vessel(v, ves));
    // Zucker als Sechseck tritt ins Blut über
    const n = Math.round(6 * val);
    for (let i = 0; i < n; i++) {
      const u = (i / n + t * 0.22) % 1;
      const sx = x + r * (-0.75 + 1.1 * ((i * 0.7549) % 1));
      const sy = y + r * (-0.1 + 0.9 * Math.min(1, u * 1.7));
      const mx = sx + (u > 0.58 ? (u - 0.58) * r * 1.6 : 0);
      g.beginPath();
      for (let j = 0; j < 6; j++) g.lineTo(mx + Math.cos((j * TAU) / 6) * r * 0.055, sy + Math.sin((j * TAU) / 6) * r * 0.055);
      g.closePath();
      g.fillStyle = '#ffffff';
      g.fill();
      g.strokeStyle = '#8a5a12';
      g.lineWidth = 1.5;
      g.stroke();
    }
  } else if (o === 'muskel') {
    for (let i = 0; i < 4; i++) {
      const cy = y + r * (-0.66 + i * 0.44);
      roundRect(g, x - r * 1.3, cy - r * 0.16, r * 2.6, r * 0.32, r * 0.15);
      const gr = g.createLinearGradient(0, cy - r * 0.16, 0, cy + r * 0.16);
      gr.addColorStop(0, '#d9776a');
      gr.addColorStop(1, '#a63f38');
      g.fillStyle = gr;
      g.fill();
      g.strokeStyle = 'rgba(90,20,16,0.28)';
      g.lineWidth = 1;
      for (let j = 1; j < 26; j++) {
        g.beginPath();
        g.moveTo(x - r * 1.3 + (j * r * 2.6) / 26, cy - r * 0.15);
        g.lineTo(x - r * 1.3 + (j * r * 2.6) / 26, cy + r * 0.15);
        g.stroke();
      }
    }
    const w = r * (0.045 + 0.04 * val);
    for (let i = 0; i < 3; i++) {
      const cy = y + r * (-0.44 + i * 0.44);
      g.fillStyle = v.th.dark ? '#7a2c2f' : '#f5c4bf';
      g.fillRect(x - r * 1.32, cy - w / 2, r * 2.64, w);
      const n = Math.round(4 * val);
      for (let j = 0; j < n; j++) {
        const u = (j / n + t * 0.06 * val + i * 0.13) % 1;
        g.beginPath();
        g.ellipse(x - r * 1.25 + u * r * 2.5, cy, r * 0.045, Math.min(r * 0.04, w * 0.4), 0, 0, TAU);
        g.fillStyle = '#c4262a';
        g.fill();
      }
    }
  } else {
    // Darmstück mit wandernder Einschnürung
    const amp = 0.2 * (val / 100);
    const edge = (side: number): Pt[] => Array.from({ length: 41 }, (_, i): Pt => {
      const a = -1.3 + (2.6 * i) / 40;
      return [x + a * r, y + side * r * (0.44 - amp * (0.5 + 0.5 * Math.sin(a * 5 - t * 2.2 * (val / 100) - 0.6)))];
    });
    const [up, dn] = [edge(-1), edge(1)];
    const tube = (k: number): void => {
      g.beginPath();
      up.forEach(([a, b], i) => (i ? g.lineTo(a, y + (b - y) * k) : g.moveTo(a, y + (b - y) * k)));
      for (let i = dn.length - 1; i >= 0; i--) g.lineTo(dn[i]![0], y + (dn[i]![1] - y) * k);
      g.closePath();
    };
    tube(1.25);
    g.fillStyle = '#d98b7d';
    g.fill();
    g.strokeStyle = '#9d5347';
    g.lineWidth = 2;
    g.stroke();
    tube(0.92);
    g.fillStyle = '#f6cdbf';
    g.fill();
    for (let i = 0; i < 14; i++) {
      const u = ((i * 0.7549) % 1) * 2.4 - 1.2;
      const a = ((u + 1.2 + t * 0.1 * (val / 100)) % 2.4) - 1.2;
      g.beginPath();
      g.ellipse(x + a * r, y + r * 0.2 * (rnd(i) - 0.5), r * 0.075, r * 0.055, rnd(i * 3) * 3, 0, TAU);
      g.fillStyle = i % 2 ? '#a9793f' : '#8b9a4a';
      g.fill();
    }
  }
}
