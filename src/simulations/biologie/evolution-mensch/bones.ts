/** Schematische Knochenzeichnungen: Schädel von der Seite, Wirbelsäule, Becken, Fuß. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { TRAITS, type SkullId } from './model';

type Pts = readonly (readonly [number, number])[];
const BONE = '#eadcbd';
const EDGE = '#7d6840';
const DEEP = '#4a3c26';

/** geschlossene oder offene weiche Linie durch alle Punkte (Catmull-Rom) */
export function spline(g: CanvasRenderingContext2D, p: Pts, M: (x: number, y: number) => [number, number], closed = true): void {
  const n = p.length;
  const at = (i: number) => (closed ? p[(i + n) % n]! : p[Math.max(0, Math.min(n - 1, i))]!);
  g.beginPath();
  g.moveTo(...M(p[0]![0], p[0]![1]));
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1);
    const b = at(i);
    const c = at(i + 1);
    const d = at(i + 2);
    g.bezierCurveTo(...M(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6), ...M(c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6), ...M(c[0], c[1]));
  }
  if (closed) g.closePath();
}

interface Skull {
  cap: Pts;
  jaw: Pts;
  eye: [number, number, number, number];
  nose: [number, number];
  /** Zahnreihe von–bis (x) und Höhe (y) */
  teeth: [number, number, number, number];
  /** Hinterhauptsloch */
  hole: [number, number];
}
/** Gesicht nach links, Einheit Zentimeter, Kasten 21 × 20 */
const SKULL: Record<SkullId, Skull> = {
  sapiens: {
    cap: [[3, 8.4], [2.7, 7.2], [2.9, 4.8], [5.4, 1.6], [10, 0.3], [15, 1.6], [18.3, 5.4], [17.9, 9.2], [15.2, 11.6], [11.6, 12.3], [8.9, 12.3], [6.4, 13], [4, 14.1], [2.4, 14.2], [2.4, 12.5], [2.3, 10.6]],
    jaw: [[2.6, 14.7], [2.5, 16.2], [1.9, 18], [3, 19], [6.4, 18.3], [9.7, 16.8], [10.9, 13.2], [10.4, 11.6], [9, 12.9], [7.2, 14.6]],
    eye: [4.6, 8.7, 1.5, 1.4], nose: [3, 11.3], teeth: [2.5, 7, 14.2, 13.6], hole: [11.7, 12.3],
  },
  neandertaler: {
    cap: [[2.7, 8.3], [1.6, 7.2], [2.6, 5.7], [5.6, 2.9], [10.6, 1.5], [15.6, 2.4], [19, 4.9], [20, 7.6], [18.4, 10.1], [15.4, 11.7], [11.8, 12.3], [8.8, 12.4], [5.6, 13.4], [2.6, 14.3], [0.9, 14.1], [0.9, 12.4], [1.6, 10.5]],
    jaw: [[1.2, 14.6], [1.5, 16.6], [2.6, 18.5], [6.4, 18.2], [10, 16.9], [11.2, 13.2], [10.6, 11.7], [9, 13], [6.8, 14.7]],
    eye: [4, 8.9, 1.7, 1.6], nose: [2, 11.4], teeth: [1, 6.4, 14.3, 13.7], hole: [12.2, 12.3],
  },
  erectus: {
    cap: [[3.6, 7.8], [2.3, 6.7], [4, 5.5], [6.8, 3.8], [11, 2.9], [15.4, 4], [18.8, 7.4], [17.2, 9.9], [14.4, 11.5], [11.6, 12.1], [8.8, 12.2], [5.6, 13.2], [2.6, 14.2], [1.1, 14.1], [1.3, 12.4], [2.6, 10.2]],
    jaw: [[1.4, 14.6], [1.9, 16.6], [3.2, 18], [6.8, 17.9], [10.2, 16.7], [11.2, 13], [10.5, 11.5], [9, 12.9], [6.8, 14.6]],
    eye: [4.9, 8.4, 1.5, 1.4], nose: [2.7, 11.2], teeth: [1.2, 6.8, 14.2, 13.5], hole: [12.4, 12.1],
  },
  afarensis: {
    cap: [[4.9, 7.9], [3.9, 7], [5.8, 6], [8.4, 4.6], [11.6, 4.1], [14.6, 5.2], [16.6, 7.8], [15.8, 10], [13.8, 11.5], [11.2, 12], [8.8, 12.1], [5.4, 13.1], [2, 14.1], [0.6, 13.8], [1.4, 12.2], [3.6, 10]],
    jaw: [[1, 14.3], [2, 16.2], [3.8, 17.2], [7.2, 17.1], [10.2, 16.2], [11, 12.8], [10.3, 11.5], [8.9, 12.8], [6.6, 14.3]],
    eye: [6.1, 8.5, 1.35, 1.25], nose: [3.2, 11.2], teeth: [0.8, 6.6, 14, 13.3], hole: [12.2, 11.9],
  },
  schimpanse: {
    cap: [[5.2, 7.7], [3.9, 6.6], [5.8, 5.8], [8.4, 4.9], [11.6, 4.4], [14.8, 5.4], [17, 8], [16.5, 10.4], [14.4, 11.7], [11.2, 12], [8.8, 12.1], [5.2, 13], [1.4, 14.2], [0, 13.6], [1, 12], [3.8, 9.8]],
    jaw: [[0.4, 14.3], [1.8, 16.4], [4, 17.6], [7.6, 17.4], [10.6, 16.2], [11.2, 12.8], [10.4, 11.5], [9, 12.8], [6.6, 14.4]],
    eye: [6.1, 8.4, 1.4, 1.3], nose: [3.2, 11.3], teeth: [0.2, 6.4, 14, 13.2], hole: [14.3, 11.5],
  },
};

/** Abbildung des Schädelkastens in ein Rechteck; alle Arten im gleichen Maßstab */
export function skullMap(r: Rect): { M: (x: number, y: number) => [number, number]; k: number } {
  const k = Math.min(r.w / 21.5, r.h / 20);
  const ox = r.x + (r.w - 20.4 * k) / 2;
  const oy = r.y + (r.h - 19.6 * k) / 2;
  return { M: (x, y) => [ox + x * k, oy + y * k], k };
}
export const holeOf = (id: SkullId): [number, number] => SKULL[id].hole;

export function skull(v: PanelView, r: Rect, id: SkullId): void {
  const g = v.g;
  const s = SKULL[id];
  const { M, k } = skullMap(r);
  const bone = mixColor(BONE, '#3a3020', v.th.dark ? 0.12 : 0);
  const shade = (y0: number, y1: number) => {
    const a = g.createLinearGradient(0, M(0, y0)[1], 0, M(0, y1)[1]);
    a.addColorStop(0, mixColor(bone, '#ffffff', 0.35));
    a.addColorStop(1, mixColor(bone, '#8b744a', 0.28));
    return a;
  };
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.lineWidth = Math.max(1, k * 0.13);
  g.strokeStyle = EDGE;
  spline(g, s.jaw, M);
  g.fillStyle = shade(11, 19);
  g.fill();
  g.stroke();
  spline(g, s.cap, M);
  g.fillStyle = shade(0, 14);
  g.fill();
  g.stroke();
  // Schädelnaht und Schläfe
  g.strokeStyle = withAlpha(EDGE, 0.45);
  g.lineWidth = Math.max(0.8, k * 0.08);
  const top = s.cap.reduce((a, b) => (b[1] < a[1] ? b : a));
  spline(g, [[top[0] - 0.6, top[1] + 0.1], [top[0] - 0.2, top[1] + 2.2], [top[0] - 1.2, top[1] + 4.4], [top[0] + 1.6, 9.4], [top[0] + 4.4, 9.9]], M, false);
  g.stroke();
  // Jochbogen
  spline(g, [[s.eye[0] + 0.7, s.eye[1] + 1.5], [s.eye[0] + 3, s.eye[1] + 2.1], [10.6, 10.9], [10.4, 11.5], [s.eye[0] + 2.8, s.eye[1] + 3], [s.eye[0] + 0.3, s.eye[1] + 3]], M);
  g.fillStyle = mixColor(bone, '#ffffff', 0.12);
  g.fill();
  g.strokeStyle = EDGE;
  g.stroke();
  // Überaugenwulst: Knochenleiste, die Augenhöhle liegt davor
  const t = TRAITS[id];
  if (t.brow) {
    const [bx, by] = s.cap[1]!;
    g.strokeStyle = mixColor(bone, '#8b744a', 0.34);
    g.lineWidth = k * (t.brow === 2 ? 0.95 : 0.55);
    g.beginPath();
    g.moveTo(...M(bx + 0.65, by + 0.25));
    g.quadraticCurveTo(...M(s.eye[0], by - 0.1), ...M(s.eye[0] + 1.5, s.eye[1] - 0.9));
    g.stroke();
  }
  // Augenhöhle und Nase
  g.fillStyle = DEEP;
  g.beginPath();
  g.ellipse(...M(s.eye[0], s.eye[1]), s.eye[2] * k, s.eye[3] * k, -0.2, 0, Math.PI * 2);
  g.fill();
  spline(g, [[s.nose[0] - 0.5, s.nose[1] - 1.1], [s.nose[0] + 0.7, s.nose[1] + 0.2], [s.nose[0] + 0.2, s.nose[1] + 1.1], [s.nose[0] - 0.9, s.nose[1] + 1]], M);
  g.fill();
  // Zähne oben und unten
  const [x0, x1, y0, y1] = s.teeth;
  const n = 7;
  // der lange Eckzahn zuletzt, damit er vor den unteren Zähnen liegt
  for (const i of [0, 1, 3, 4, 5, 6, 2]) {
    const x = x0 + ((i + 0.5) / n) * (x1 - x0);
    const y = y0 + ((i + 0.5) / n) * (y1 - y0);
    const long = t.canine && i === 2 ? 2.2 : 0.75;
    for (const up of [0, 1]) {
      g.beginPath();
      const w = ((x1 - x0) / n) * (long > 1 && up ? 0.6 : 0.44);
      const h = up ? long : t.canine && i === 1 ? 1.2 : 0.7;
      const yy = up ? y : y + 0.85;
      if (up) {
        g.moveTo(...M(x - w, yy - 0.15));
        g.lineTo(...M(x + w, yy - 0.15));
        g.lineTo(...M(x + w * (long > 1 ? 0.1 : 0.8), yy + h));
        g.lineTo(...M(x - w * (long > 1 ? 0.3 : 0.8), yy + h));
      } else {
        g.moveTo(...M(x - w, yy + 0.7));
        g.lineTo(...M(x + w, yy + 0.7));
        g.lineTo(...M(x + w * 0.8, yy + 0.7 - h));
        g.lineTo(...M(x - w * 0.8, yy + 0.7 - h));
      }
      g.closePath();
      g.fillStyle = '#fffaf0';
      g.fill();
      g.strokeStyle = withAlpha(EDGE, 0.7);
      g.lineWidth = Math.max(0.7, k * 0.06);
      g.stroke();
    }
  }
  g.restore();
}

/* ---------- Gang ---------- */

export type Walker = 'schimpanse' | 'afarensis' | 'sapiens';
type Draw = (v: PanelView, r: Rect, id: Walker) => void;

const fillBone = (v: PanelView, lw: number): void => {
  v.g.fillStyle = mixColor(BONE, '#3a3020', v.th.dark ? 0.12 : 0);
  v.g.fill();
  v.g.strokeStyle = EDGE;
  v.g.lineWidth = lw;
  v.g.stroke();
};
/** Kasten 10 × 12 in ein Rechteck einpassen */
function box(r: Rect): { M: (x: number, y: number) => [number, number]; k: number } {
  const k = Math.min(r.w / 10, r.h / 12);
  const ox = r.x + (r.w - 10 * k) / 2;
  const oy = r.y + (r.h - 12 * k) / 2;
  return { M: (x, y) => [ox + x * k, oy + y * k], k };
}

/** Wirbelsäule von der Seite mit Becken und Oberschenkel */
const SPINE: Record<Walker, Pts> = {
  schimpanse: [[2.6, 1.6], [4.6, 2.2], [6.4, 3.8], [7.3, 5.8], [7.2, 7.6]],
  afarensis: [[4.8, 0.7], [5.1, 1.8], [6.1, 3.3], [5.9, 5], [4.9, 6.5], [5.3, 7.9]],
  sapiens: [[5, 0.4], [4.8, 1.9], [5.9, 3.4], [5.9, 4.9], [4.8, 6.5], [5.4, 7.9]],
};
const along = (p: Pts, u: number): [number, number] => {
  const t = u * (p.length - 1);
  const i = Math.min(p.length - 2, Math.floor(t));
  const f = t - i;
  const at = (j: number) => p[Math.max(0, Math.min(p.length - 1, j))]!;
  const c = (k: 0 | 1) => {
    const [a, b, d, e] = [at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k]];
    return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3);
  };
  return [c(0), c(1)];
};
const spine: Draw = (v, r, id) => {
  const g = v.g;
  const { M, k } = box(r);
  const p = SPINE[id];
  // Oberschenkel, dann Becken
  const end = p[p.length - 1]!;
  g.beginPath();
  g.moveTo(...M(end[0] - 0.3, end[1] + 0.9));
  g.lineTo(...M(id === 'schimpanse' ? end[0] - 2.6 : end[0] - 0.1, 11.7));
  g.lineCap = 'round';
  g.strokeStyle = EDGE;
  g.lineWidth = k * 0.78;
  g.stroke();
  g.strokeStyle = mixColor(BONE, '#3a3020', v.th.dark ? 0.12 : 0);
  g.lineWidth = k * 0.62;
  g.stroke();
  const hip: Pts = id === 'schimpanse' ? [[end[0] - 0.9, end[1] - 2.6], [end[0] + 0.5, end[1] - 2.4], [end[0] + 0.6, end[1]], [end[0] + 0.1, end[1] + 1.8], [end[0] - 1.1, end[1] + 1.2], [end[0] - 0.9, end[1] - 0.6]] : [[end[0] - 1.9, end[1] - 1.2], [end[0] - 0.2, end[1] - 1.6], [end[0] + 1.2, end[1] - 0.6], [end[0] + 0.5, end[1] + 0.6], [end[0] + 0.4, end[1] + 1.7], [end[0] - 0.9, end[1] + 1.3], [end[0] - 1.2, end[1] + 0.2]];
  const n = 17;
  for (let i = 0; i < n; i++) {
    const [x, y] = along(p, i / (n - 1));
    const [x2, y2] = along(p, Math.min(1, i / (n - 1) + 0.02));
    const [x1, y1] = along(p, Math.max(0, i / (n - 1) - 0.02));
    const w = Math.atan2(y2 - y1, x2 - x1);
    g.save();
    g.translate(...M(x, y));
    g.rotate(w);
    const q = k * (0.5 + 0.45 * (i / n));
    g.beginPath();
    g.rect(-k * 0.2, -q / 2, k * 0.4, q);
    fillBone(v, 1);
    g.beginPath();
    g.moveTo(-k * 0.1, -q / 2);
    g.lineTo(k * 0.25, -q * 1.15);
    g.strokeStyle = EDGE;
    g.lineWidth = Math.max(1.4, k * 0.16);
    g.stroke();
    g.restore();
  }
  spline(g, hip, M);
  fillBone(v, 1.4);
};

const pelvis: Draw = (v, r, id) => {
  const g = v.g;
  const { M, k } = box(r);
  // rechte Hälfte; links gespiegelt an x = 5
  const half: Pts =
    id === 'schimpanse'
      ? [[5.6, 5], [5.9, 2.2], [6.6, 0.6], [8, 0.9], [8.1, 3], [7.1, 5.6], [7.5, 7], [7.1, 8.4], [6.1, 9.8], [5.3, 9.3], [6.2, 8], [6.1, 6.6]]
      : id === 'afarensis'
        ? [[5.8, 4.3], [6.6, 2.5], [8.6, 2], [9.9, 3], [9.3, 4.6], [7.8, 5.6], [8.1, 6.8], [7.3, 8], [6.2, 9], [5.2, 8.6], [6.5, 7.4], [6.5, 5.9]]
        : [[5.8, 4.2], [6.6, 2.4], [8.5, 1.9], [9.6, 3.2], [9, 5], [7.9, 5.9], [8.2, 7.1], [7.3, 8.3], [6.3, 9.3], [5.2, 8.7], [6.6, 7.6], [6.6, 6]];
  for (const m of [1, -1]) {
    const Q = (x: number, y: number) => M(5 + m * (x - 5), y);
    // Oberschenkel: beim Menschen und bei Lucy zur Mitte geneigt
    g.beginPath();
    g.moveTo(...Q(7.5, 6.9));
    g.lineTo(...Q(8.5, 7.5));
    g.lineTo(...Q(id === 'schimpanse' ? 8.2 : 7.1, 12));
    g.lineCap = 'round';
    g.strokeStyle = EDGE;
    g.lineWidth = k * 0.95;
    g.stroke();
    g.strokeStyle = mixColor(BONE, '#3a3020', v.th.dark ? 0.12 : 0);
    g.lineWidth = k * 0.78;
    g.stroke();
    spline(g, half, Q);
    fillBone(v, 1.4);
    g.beginPath();
    g.arc(...Q(7.5, 6.9), k * 0.55, 0, Math.PI * 2);
    fillBone(v, 1.2);
  }
  // Kreuzbein
  const low = id === 'schimpanse' ? 6.6 : 6.2;
  spline(g, [[4.1, id === 'schimpanse' ? 3.4 : 3.2], [5.9, id === 'schimpanse' ? 3.4 : 3.2], [5.6, 4.8], [5, low], [4.4, 4.8]], M);
  fillBone(v, 1.4);
};

const foot: Draw = (v, r, id) => {
  const g = v.g;
  const { M, k } = box(r);
  const skin = v.th.dark ? '#b98a72' : '#dbab92';
  const edge = '#7a4f3c';
  const toe = (x: number, y: number, a: number, len: number, w: number) => {
    g.save();
    g.translate(...M(x, y));
    g.rotate(a);
    g.beginPath();
    g.ellipse(0, -len * k * 0.5, w * k, len * k * 0.62, 0, 0, Math.PI * 2);
    g.fillStyle = skin;
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
  };
  if (id === 'schimpanse') {
    toe(3.6, 7.2, -0.95, 2.6, 0.62);
    for (const [x, y, a, l] of [[4.6, 3.6, -0.1, 2.3], [5.5, 3.5, 0, 2.5], [6.4, 3.8, 0.08, 2.3], [7.1, 4.4, 0.2, 1.9]] as const) toe(x, y, a, l, 0.44);
    spline(g, [[4.1, 3.8], [5.8, 3.2], [7.4, 4.3], [7.2, 7], [6.6, 10], [5.4, 11.4], [4.2, 10.4], [3.9, 8], [3.5, 6]], M);
  } else {
    const wide = id === 'afarensis' ? 0.25 : 0;
    toe(3.9 - wide, 2.6, -0.06 - wide, 1.5, 0.62);
    for (const [x, y, l] of [[5, 2.4, 1.1], [5.8, 2.7, 0.95], [6.5, 3.1, 0.85], [7.1, 3.7, 0.75]] as const) toe(x, y, 0.1, l, 0.38);
    spline(g, [[3.4 - wide, 2.9], [5.2, 2.2], [7.3, 3.5], [7.4, 6], [6.9, 8.6], [6.6, 10.6], [5.3, 11.7], [4.1, 10.6], [4.4, 8.4], [4.6, 6.4], [3.7, 4.6]], M);
  }
  g.fillStyle = skin;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 1.6;
  g.stroke();
  // belastete Stellen beim Auftreten dunkler
  g.fillStyle = withAlpha(edge, 0.2);
  for (const [x, y, a, b] of id === 'schimpanse' ? ([[5.4, 9.6, 1, 1.5], [6.2, 6, 0.9, 1.9]] as const) : ([[5.3, 10.2, 1, 1.1], [5.2, 4.1, 1.5, 0.9], [6.5, 7, 0.45, 2]] as const)) {
    g.beginPath();
    g.ellipse(...M(x, y), a * k, b * k, 0, 0, Math.PI * 2);
    g.fill();
  }
};

/** Schädel mit Hinterhauptsloch und der Achse der Wirbelsäule */
const head: Draw = (v, r, id) => {
  const g = v.g;
  const q = { x: r.x, y: r.y, w: r.w, h: r.h * 0.86 };
  const { M, k } = skullMap(q);
  const [hx, hy] = holeOf(id);
  const [x, y] = M(hx, hy);
  const a = id === 'schimpanse' ? 0.62 : id === 'afarensis' ? 0.14 : 0.04;
  // Halswirbel hinter dem Schädel
  for (let i = 0; i < 6; i++) {
    g.save();
    g.translate(x + Math.sin(a) * (i + 0.6) * k * 1.5, y + Math.cos(a) * (i + 0.6) * k * 1.5);
    g.rotate(-a);
    g.beginPath();
    g.rect(-k * 1.2, -k * 0.55, k * 2.4, k * 1.1);
    fillBone(v, 1.1);
    g.restore();
  }
  skull(v, q, id);
  g.beginPath();
  g.arc(x, y, Math.max(4, k * 0.75), 0, Math.PI * 2);
  g.fillStyle = v.th.series[3]!;
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2;
  g.stroke();
};

export const GAIT = { kopf: head, wirbel: spine, becken: pelvis, fuss: foot } as const;
