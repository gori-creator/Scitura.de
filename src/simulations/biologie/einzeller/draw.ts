/** Gezeichnete Zellen: Pantoffeltierchen, Amöbe, Augentierchen, Kieselalgen, Grünalgen, Gewebe, Herz. */
import { mixColor, seededRandom, withAlpha } from '../../../sim-core';

type G = CanvasRenderingContext2D;
export type Pt = readonly [number, number];
export function oval(g: G, x: number, y: number, rx: number, ry: number, color: string, rot = 0): void {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  g.fill();
}
export function line(g: G, pts: readonly Pt[], color: string, width: number): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}
const placed = (g: G, x: number, y: number, a: number, draw: () => void): void => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  draw();
  g.restore();
};

/** Umriss des Pantoffeltierchens, Länge 1, vorn rechts */
function slipper(u: number): Pt {
  const a = u * Math.PI * 2;
  const x = Math.cos(a) * 0.5;
  const wide = 0.155 + 0.035 * Math.cos(a + Math.PI) + (Math.sin(a) > 0 ? -0.03 * Math.exp(-(((x - 0.12) / 0.16) ** 2)) : 0);
  return [x, Math.sin(a) * wide * (1 - 0.1 * Math.cos(2 * a))];
}
/** `fill`: Fülle der vorderen pulsierenden Vakuole 0 … 1, die hintere schlägt im Wechsel */
export function paramecium(g: G, x: number, y: number, len: number, a: number, time: number, o: { fill?: number; back?: boolean; detail?: boolean } = {}): void {
  placed(g, x, y, a, () => {
    const n = Math.round(Math.min(110, 24 + len / 3.2));
    const dir = o.back ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const [px, py] = slipper(i / n);
      const d = Math.hypot(px, py * 3) || 1;
      const beat = Math.sin(time * 14 * dir + i * 0.7) * 0.35;
      const nx = (px / d) * 0.4 + beat * 0.3 - 0.15 * dir;
      const ny = ((py * 3) / d) * 0.9;
      const m = Math.hypot(nx, ny) || 1;
      const l = 0.055 * len;
      line(g, [[px * len, py * len], [px * len + (nx / m) * l, py * len + (ny / m) * l]], '#6f9ab0', Math.max(0.7, len * 0.005));
    }
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const [px, py] = slipper(i / 60);
      if (i) g.lineTo(px * len, py * len);
      else g.moveTo(px * len, py * len);
    }
    g.closePath();
    const fill = g.createLinearGradient(0, -0.2 * len, 0, 0.2 * len);
    fill.addColorStop(0, '#dfeaf0');
    fill.addColorStop(1, '#b4cbd6');
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = '#4d7e93';
    g.lineWidth = Math.max(1, len * 0.009);
    g.stroke();
    // Mundfeld
    g.beginPath();
    g.moveTo(0.28 * len, 0.1 * len);
    g.quadraticCurveTo(0.12 * len, 0.06 * len, 0.02 * len, 0.015 * len);
    g.quadraticCurveTo(0.06 * len, 0.1 * len, 0.2 * len, 0.13 * len);
    g.closePath();
    g.fillStyle = '#7fa6b8';
    g.fill();
    // Großkern, Kleinkern
    oval(g, -0.06 * len, -0.035 * len, 0.095 * len, 0.055 * len, '#8f79b5', -0.2);
    oval(g, 0.03 * len, -0.012 * len, 0.022 * len, 0.02 * len, '#5f4a8c');
    // Nahrungsbläschen wandern durch die Zelle
    for (let i = 0; i < 5; i++) {
      const w = i * 1.256 + time * 0.12;
      oval(g, (-0.04 + 0.27 * Math.cos(w)) * len, (0.01 + 0.085 * Math.sin(w)) * len, 0.022 * len, 0.022 * len, ['#9a8a3c', '#a5964c', '#857a35'][i % 3]!);
    }
    for (const [vx, shift] of [[0.33, 0], [-0.34, 0.5]] as const) {
      const f = o.fill === undefined ? 0.6 : (o.fill + shift) % 1;
      const r = (0.012 + 0.04 * f) * len;
      if (len > 120) for (let i = 0; i < 7; i++) {
        const w = (i * Math.PI * 2) / 7;
        line(g, [[vx * len + Math.cos(w) * r, -0.03 * len + Math.sin(w) * r * 0.9], [vx * len + Math.cos(w) * 0.075 * len, -0.03 * len + Math.sin(w) * 0.07 * len]], withAlpha('#4aa3dd', 0.45 + 0.4 * (1 - f)), len * 0.007);
      }
      oval(g, vx * len, -0.03 * len, r, r, '#f2fbff');
      g.strokeStyle = '#3d93cf';
      g.lineWidth = Math.max(0.8, len * 0.006);
      g.stroke();
    }
  });
}

/** Zelle aus verschmolzenen Kreisen */
export function blob(g: G, dots: readonly (readonly [number, number, number])[], fill: string, rim: string, width: number): void {
  for (const [x, y, r] of dots) oval(g, x, y, r + width, r + width, rim);
  for (const [x, y, r] of dots) oval(g, x, y, r, r, fill);
}
export const AMOEBA_RIM = '#8f9bb5';
export const AMOEBA_FILL = '#d3d9e6';
export function foot(x: number, y: number, a: number, len: number, r0: number, r1: number, bend = 0): (readonly [number, number, number])[] {
  const n = Math.max(3, Math.ceil(len / 4));
  const out: [number, number, number][] = [];
  let px = x;
  let py = y;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    out.push([px, py, r0 + (r1 - r0) * u]);
    const w = a + bend * u;
    px += (Math.cos(w) * len) / n;
    py += (Math.sin(w) * len) / n;
  }
  return out;
}
export function granules(g: G, x: number, y: number, r: number, seed: number, time: number, n: number): void {
  const q = seededRandom(seed);
  for (let i = 0; i < n; i++) {
    const a = q() * 6.283;
    const d = Math.sqrt(q()) * r * 0.85;
    oval(g, x + Math.cos(a + Math.sin(time * 0.3 + i) * 0.1) * d, y + Math.sin(a) * d, r * (0.025 + q() * 0.025), r * 0.035, withAlpha(q() > 0.5 ? '#8d8a5a' : '#8790a8', 0.75));
  }
}
/** Amöbe in Ruhe: Länge in Pixeln, Füßchen wechseln langsam */
export function amoeba(g: G, x: number, y: number, len: number, time: number, seed: number): void {
  const r = len * 0.2;
  const dots: (readonly [number, number, number])[] = [[x, y, r], [x - r * 0.6, y + r * 0.2, r * 0.8], [x + r * 0.6, y - r * 0.1, r * 0.8]];
  for (let i = 0; i < 6; i++) {
    const a = seed + i * 1.05 + Math.sin(i * 7 + seed) * 0.25;
    const l = r * (1.1 + 0.6 * Math.sin(time * 0.25 + i * 2 + seed));
    dots.push(...foot(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, a, l + r * 0.3, r * 0.55, r * 0.26, Math.sin(i + seed) * 0.6));
  }
  blob(g, dots, AMOEBA_FILL, AMOEBA_RIM, Math.max(1, len * 0.008));
  granules(g, x, y, r * 1.25, Math.round(seed * 10) + 3, time, 34);
  oval(g, x + r * 0.25, y - r * 0.1, r * 0.3, r * 0.27, '#a58bbd');
  oval(g, x + r * 0.28, y - r * 0.1, r * 0.11, r * 0.1, '#7d5f9c');
  const f = 0.5 + 0.5 * Math.sin(time * 0.5);
  oval(g, x - r * 0.65, y + r * 0.35, r * (0.1 + 0.1 * f), r * (0.1 + 0.1 * f), '#f3fbff');
}
export function euglena(g: G, x: number, y: number, len: number, a: number, time: number): void {
  placed(g, x, y, a, () => {
    const pts: Pt[] = Array.from({ length: 14 }, (_, i) => [len * (0.48 + i * 0.045), Math.sin(time * 9 - i * 0.7) * len * 0.05 * (i / 7)] as const);
    line(g, pts, '#6e7f4a', Math.max(0.8, len * 0.02));
    g.beginPath();
    g.moveTo(-0.55 * len, 0);
    g.quadraticCurveTo(-0.2 * len, -0.19 * len, 0.25 * len, -0.15 * len);
    g.quadraticCurveTo(0.5 * len, -0.1 * len, 0.5 * len, 0);
    g.quadraticCurveTo(0.5 * len, 0.1 * len, 0.25 * len, 0.15 * len);
    g.quadraticCurveTo(-0.2 * len, 0.19 * len, -0.55 * len, 0);
    g.fillStyle = '#a9cf62';
    g.fill();
    g.strokeStyle = '#5f8430';
    g.lineWidth = Math.max(0.8, len * 0.02);
    g.stroke();
    for (let i = 0; i < 9; i++) oval(g, (-0.3 + (i % 5) * 0.13) * len, (i < 5 ? -0.06 : 0.07) * len, 0.06 * len, 0.035 * len, '#5f9a2e', 0.4);
    oval(g, 0.36 * len, -0.05 * len, 0.045 * len, 0.045 * len, '#d2452c');
  });
}
export function diatom(g: G, x: number, y: number, len: number, a: number, round: boolean): void {
  placed(g, x, y, a, () => {
    const body = () => {
      g.beginPath();
      if (round) g.arc(0, 0, len * 0.36, 0, Math.PI * 2);
      else {
        g.moveTo(-len / 2, 0);
        g.quadraticCurveTo(0, -len * 0.3, len / 2, 0);
        g.quadraticCurveTo(0, len * 0.3, -len / 2, 0);
      }
    };
    body();
    g.fillStyle = '#d9b55a';
    g.fill();
    g.save();
    body();
    g.clip();
    for (let i = 0; i < 28; i++) {
      if (round) line(g, [[Math.cos(i * 0.2244) * len * 0.07, Math.sin(i * 0.2244) * len * 0.07], [Math.cos(i * 0.2244) * len * 0.36, Math.sin(i * 0.2244) * len * 0.36]], '#8f6a20', Math.max(0.6, len * 0.008));
      else line(g, [[(-0.5 + i / 28) * len, -len * 0.2], [(-0.5 + i / 28) * len, len * 0.2]], '#8f6a20', Math.max(0.6, len * 0.008));
    }
    if (!round) line(g, [[-len / 2, 0], [len / 2, 0]], '#f3dfa0', len * 0.03);
    g.restore();
    body();
    g.strokeStyle = '#7d5a18';
    g.lineWidth = Math.max(1, len * 0.018);
    g.stroke();
  });
}

/** Grünalgenzelle mit zwei Geißeln; `a`: Richtung der Geißeln */
export function alga(g: G, x: number, y: number, r: number, a: number, time: number, tails = true): void {
  placed(g, x, y, a, () => {
    if (tails) for (const s of [-1, 1]) line(g, Array.from({ length: 10 }, (_, i) => [r * (0.9 + i * 0.16), s * r * (0.12 + i * 0.07) + Math.sin(time * 8 - i * 0.8) * r * 0.12 * (i / 5)] as const), '#7d9458', Math.max(0.8, r * 0.07));
    oval(g, 0, 0, r, r * 0.86, '#dcecc0');
    g.strokeStyle = '#5b8a35';
    g.lineWidth = Math.max(0.8, r * 0.07);
    g.stroke();
    g.beginPath();
    g.arc(-r * 0.05, 0, r * 0.68, 0.7, Math.PI * 2 - 0.7);
    g.arc(r * 0.12, 0, r * 0.36, Math.PI * 2 - 0.9, 0.9, true);
    g.closePath();
    g.fillStyle = '#6aa936';
    g.fill();
    if (r > 7) {
      oval(g, r * 0.15, 0, r * 0.2, r * 0.2, '#a58bbd');
      oval(g, r * 0.5, -r * 0.48, r * 0.1, r * 0.1, '#d2452c');
    }
  });
}

/** Herzmuskelzelle: gestreift, mit Kern, leicht verzweigt */
export function heartCell(g: G, x: number, y: number, w: number, h: number): void {
  g.save();
  g.beginPath();
  g.moveTo(x - w / 2, y - h * 0.3);
  g.lineTo(x + w * 0.25, y - h * 0.34);
  g.lineTo(x + w / 2, y - h * 0.5);
  g.lineTo(x + w / 2, y - h * 0.12);
  g.lineTo(x + w * 0.34, y);
  g.lineTo(x + w / 2, y + h * 0.14);
  g.lineTo(x + w / 2, y + h * 0.5);
  g.lineTo(x + w * 0.22, y + h * 0.36);
  g.lineTo(x - w / 2, y + h * 0.32);
  g.closePath();
  g.fillStyle = '#d9776f';
  g.fill();
  g.strokeStyle = '#8c3a36';
  g.lineWidth = Math.max(1, h * 0.03);
  g.stroke();
  g.clip();
  for (let i = 0; i < 26; i++) line(g, [[x - w / 2 + (i * w) / 26, y - h], [x - w / 2 + (i * w) / 26, y + h]], withAlpha('#9c3f3a', 0.5), Math.max(0.8, w * 0.008));
  oval(g, x - w * 0.1, y, w * 0.1, h * 0.14, '#5f4a8c');
  g.restore();
}
/** Herz von vorn: Kammern, Hauptschlagader, Lungenarterie */
export function heart(g: G, x: number, y: number, s: number): void {
  line(g, [[x + s * 0.02, y - s * 0.1], [x + s * 0.02, y - s * 0.34], [x + s * 0.16, y - s * 0.43], [x + s * 0.27, y - s * 0.34], [x + s * 0.28, y - s * 0.2]], '#c9433d', s * 0.11);
  line(g, [[x - s * 0.18, y - s * 0.46], [x - s * 0.18, y - s * 0.08]], '#5d7fb8', s * 0.1);
  line(g, [[x + s * 0.1, y - s * 0.08], [x + s * 0.08, y - s * 0.27], [x + s * 0.3, y - s * 0.3]], '#6f8fc4', s * 0.09);
  g.beginPath();
  g.moveTo(x + s * 0.12, y + s * 0.46);
  g.bezierCurveTo(x - s * 0.34, y + s * 0.3, x - s * 0.42, y - s * 0.02, x - s * 0.24, y - s * 0.16);
  g.bezierCurveTo(x - s * 0.1, y - s * 0.25, x + s * 0.22, y - s * 0.26, x + s * 0.33, y - s * 0.1);
  g.bezierCurveTo(x + s * 0.44, y + s * 0.08, x + s * 0.34, y + s * 0.34, x + s * 0.12, y + s * 0.46);
  const f = g.createRadialGradient(x - s * 0.08, y - s * 0.02, s * 0.04, x, y + s * 0.08, s * 0.5);
  f.addColorStop(0, '#e58078');
  f.addColorStop(1, '#a83a36');
  g.fillStyle = f;
  g.fill();
  line(g, [[x + s * 0.02, y - s * 0.16], [x + s * 0.1, y + s * 0.1], [x + s * 0.13, y + s * 0.38]], '#e9b65a', s * 0.022);
  line(g, [[x + s * 0.07, y + s * 0.02], [x + s * 0.2, y + s * 0.14]], '#c9433d', s * 0.018);
}
/** Blattzelle: Zellwand, Vakuole, Kern, Blattgrünkörner */
export function leafCell(g: G, x: number, y: number, w: number, h: number, seed = 1): void {
  g.fillStyle = mixColor('#9cc46a', '#ffffff', 0.25);
  g.fillRect(x - w / 2, y - h / 2, w, h);
  g.strokeStyle = '#4f7a2c';
  g.lineWidth = Math.max(1.5, w * 0.05);
  g.strokeRect(x - w / 2, y - h / 2, w, h);
  oval(g, x, y, w * 0.26, h * 0.34, '#dceff7');
  const q = seededRandom(seed);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + q() * 0.3;
    oval(g, x + Math.cos(a) * w * 0.35, y + Math.sin(a) * h * 0.4, w * 0.075, w * 0.055, '#3f8a2b', a + 1.57);
  }
  oval(g, x + w * 0.3, y - h * 0.2, w * 0.1, w * 0.1, '#8f79b5');
}
