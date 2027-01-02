/** Gezeichneter Wald: Bäume, Sträucher, Kräuter, Boden; Blätter und Netzbeutel. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { ink, type PanelView } from '../../../sim-core/bio';
import type { Layer, Leaf, Tree } from './model';

const TAU = Math.PI * 2;
export function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = color;
  g.fill();
}
/** genau auf die Fläche beschnitten, Ecken rund */
export function clipBox(v: PanelView, r: Rect, draw: () => void): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 10);
  v.g.clip();
  draw();
  v.g.restore();
}
/** Foto in der Mitte der Fläche */
export function centred(v: PanelView, key: string, r: Rect): boolean {
  const img = v.image(key);
  if (!img) return false;
  const k = Math.min(r.w / img.width, r.h / img.height);
  v.g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
  return true;
}
/** obere Grenze der Stockwerke als Anteil der Höhe */
export const TOPS: Record<Layer, number> = { b: 0, s: 0.42, k: 0.59, m: 0.74, w: 0.84 };
export const layerRect = (r: Rect, k: Layer): Rect => {
  const next: Record<Layer, number> = { b: TOPS.s, s: TOPS.k, k: TOPS.m, m: TOPS.w, w: 1 };
  return { x: r.x, y: r.y + r.h * TOPS[k], w: r.w, h: r.h * (next[k] - TOPS[k]) };
};

const SUMMER = ['#3f7f35', '#4f9440', '#2f6b2c', '#63a54c'];
const SPRING = ['#8fc45a', '#a6d36c', '#7ab64c', '#bfe08a'];
const AUTUMN = ['#d08a2e', '#c26a25', '#e0aa3e', '#a8541f'];
export interface ForestState {
  tree: Tree;
  /** 0 kahl … 1 dicht belaubt */
  leaf: number;
  month: number;
  flowers: number;
  /** Anteil des Lichts am Boden (0 … 0,5), hellt das Bild unten auf */
  light: number;
}
function trunk(g: CanvasRenderingContext2D, x: number, y0: number, y1: number, w: number, tree: Tree): void {
  const c = g.createLinearGradient(x - w, 0, x + w, 0);
  const [a, b] = tree === 'buche' ? ['#a3a79f', '#6d716b'] : ['#8d6248', '#553a2b'];
  c.addColorStop(0, a!);
  c.addColorStop(1, b!);
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x - w * 0.34, y0);
  g.bezierCurveTo(x - w * 0.45, (y0 + y1) / 2, x - w * 0.5, y1 - w, x - w * 0.95, y1);
  g.lineTo(x + w * 0.95, y1);
  g.bezierCurveTo(x + w * 0.5, y1 - w, x + w * 0.45, (y0 + y1) / 2, x + w * 0.34, y0);
  g.fill();
}
export function beechCrown(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number, leaf: number, colors: readonly string[]): void {
  // Äste
  g.strokeStyle = '#7d817a';
  g.lineCap = 'round';
  const r = seededRandom(seed);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.3;
    const len = 0.78 + r() * 0.2;
    const [ex, ey] = [x + Math.cos(a) * w * 0.5 * len, y + h * 0.42 + Math.sin(a) * h * 0.82 * len];
    g.lineWidth = Math.max(1, w * 0.018);
    g.beginPath();
    g.moveTo(x, y + h * 0.52);
    g.quadraticCurveTo(x + (ex - x) * 0.3, ey + (y + h * 0.5 - ey) * 0.3, ex, ey);
    g.stroke();
    for (const q of [0.55, 0.78]) {
      const [bx, by] = [x + (ex - x) * q, y + h * 0.5 + (ey - y - h * 0.5) * (q + 0.06)];
      g.lineWidth = Math.max(0.7, w * 0.008);
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx + (r() - 0.5) * w * 0.22, by - h * (0.08 + r() * 0.1));
      g.stroke();
    }
  }
  const n = Math.round(190 * leaf);
  const q = seededRandom(seed + 5);
  for (let i = 0; i < n; i++) {
    const a = q() * TAU;
    const d = Math.sqrt(q());
    const px = x + Math.cos(a) * d * w * 0.54;
    const py = y + h * 0.4 + Math.sin(a) * d * h * 0.5;
    const s = w * (0.045 + q() * 0.035);
    g.save();
    g.translate(px, py);
    g.rotate(q() * 3);
    g.beginPath();
    g.ellipse(0, 0, s, s * 0.6, 0, 0, TAU);
    g.fillStyle = colors[Math.floor(q() * colors.length)]!;
    g.globalAlpha *= 0.92;
    g.fill();
    g.restore();
  }
}
export function spruce(g: CanvasRenderingContext2D, x: number, top: number, bottom: number, w: number, color = '#2f5a3c', dark = '#1f4430'): void {
  const n = 7;
  for (let i = n - 1; i >= 0; i--) {
    const y0 = top + ((bottom - top) * i * 0.82) / n;
    const y1 = y0 + ((bottom - top) / n) * 1.75;
    const ww = (w / 2) * (0.22 + (0.78 * (i + 1)) / n);
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x + ww, y1);
    for (let k = 1; k <= 8; k++) g.lineTo(x + ww - (k / 8) * 2 * ww, y1 - (k % 2 ? (y1 - y0) * 0.14 : 0));
    g.closePath();
    g.fillStyle = i % 2 ? color : dark;
    g.fill();
  }
}
export function forest(v: PanelView, r: Rect, s: ForestState): void {
  const g = v.g;
  const dark = v.th.dark;
  const Y = (q: number) => r.y + q * r.h;
  const winter = s.month <= 2 || s.month === 12;
  const colors = s.month >= 10 ? AUTUMN : s.month <= 5 ? SPRING : SUMMER;
  const sky = g.createLinearGradient(0, r.y, 0, Y(TOPS.w));
  const glow = s.light / 0.5;
  sky.addColorStop(0, dark ? '#3c6487' : '#bfe0f5');
  sky.addColorStop(1, dark ? '#486a5e' : '#e6f1de');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  const q = seededRandom(3);
  // ferne Stämme
  for (let i = 0; i < 15; i++) {
    const x = r.x + ((i + q() * 0.8) / 15) * r.w;
    g.fillStyle = withAlpha(s.tree === 'buche' ? '#7f8a82' : '#5b4a3f', 0.28);
    g.fillRect(x, r.y, r.w * 0.008 + q() * 3, r.h * TOPS.m);
  }
  const soilY = Y(TOPS.w);
  // Bäume
  const xs = r.w > 420 ? [0.13, 0.5, 0.87] : [0.2, 0.78];
  const cw = (r.w / xs.length) * 1.12;
  for (const [i, fx] of xs.entries()) {
    const x = r.x + fx * r.w;
    trunk(g, x, Y(0.16), soilY + 3, r.w * (r.w > 420 ? 0.018 : 0.026), s.tree);
    if (s.tree === 'buche') beechCrown(g, x, Y(0.0), cw, r.h * 0.46, 11 + i * 7, s.leaf, colors);
    else spruce(g, x, Y(-0.05), Y(0.5), cw * 0.92);
  }
  // Sträucher
  if (s.tree === 'buche')
    for (const [i, fx] of (r.w > 420 ? [0.3, 0.68] : [0.5]).entries()) {
      const x = r.x + fx * r.w;
      const p = seededRandom(40 + i);
      const sw = r.h * 0.12;
      g.strokeStyle = '#7a5a3c';
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI / 2 + (k - 3) * 0.26;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x, soilY);
        g.quadraticCurveTo(x, soilY - r.h * 0.18, x + Math.cos(a) * sw * 1.5, soilY - r.h * 0.22 + Math.sin(a) * sw * 0.9);
        g.stroke();
      }
      // Sträucher treiben etwas früher aus
      const leaf = Math.min(1, s.leaf + (s.month === 4 ? 0.35 : 0));
      for (let k = 0; k < 70 * leaf; k++) {
        const a = p() * TAU;
        const d = Math.sqrt(p());
        g.beginPath();
        g.ellipse(x + Math.cos(a) * d * sw * 1.5, soilY - r.h * 0.25 + Math.sin(a) * d * sw * 0.85, 7, 4.2, p() * 3, 0, TAU);
        g.fillStyle = colors[Math.floor(p() * colors.length)]!;
        g.fill();
      }
    }
  // Boden mit Laub
  const soil = g.createLinearGradient(0, soilY, 0, r.y + r.h);
  soil.addColorStop(0, '#5d4230');
  soil.addColorStop(1, '#8a6a4a');
  g.fillStyle = soil;
  g.fillRect(r.x, soilY, r.w, r.h);
  const p = seededRandom(8);
  for (let i = 0; i < 26; i++) {
    g.beginPath();
    g.ellipse(r.x + p() * r.w, soilY + 10 + p() * (r.y + r.h - soilY - 12), 3 + p() * 6, 2 + p() * 3, p(), 0, TAU);
    g.fillStyle = withAlpha('#b9a58c', 0.5);
    g.fill();
  }
  // Wurzeln
  g.strokeStyle = s.tree === 'buche' ? '#a58c6e' : '#94694c';
  for (const fx of xs)
    for (let k = 0; k < 6; k++) {
      const x = r.x + fx * r.w;
      const side = (k - 2.5) * r.w * 0.045;
      g.lineWidth = 3.4 - Math.abs(k - 2.5) * 0.6;
      g.beginPath();
      g.moveTo(x + (k - 2.5) * 2, soilY);
      g.bezierCurveTo(x + side * 0.3, soilY + r.h * 0.05, x + side, soilY + r.h * 0.03, x + side * 1.35, soilY + r.h * (s.tree === 'buche' ? 0.13 : 0.06));
      g.stroke();
    }
  for (let i = 0; i < r.w / 5; i++) {
    g.beginPath();
    g.ellipse(r.x + p() * r.w, soilY - 1 + p() * 5, 5, 2.4, p() * 3, 0, TAU);
    g.fillStyle = s.tree === 'buche' ? AUTUMN[Math.floor(p() * 4)]! : '#6b4a33';
    g.globalAlpha = 0.8;
    g.fill();
    g.globalAlpha = 1;
  }
  // Moos
  for (let i = 0; i < 9; i++) {
    const x = r.x + ((i + 0.2 + p() * 0.6) / 9) * r.w;
    for (let k = 0; k < 7; k++) disc(g, x + (k - 3) * 4, soilY - 2 - (3 - Math.abs(k - 3)) * 2, 4.5, k % 2 ? '#6f9a34' : '#5b842b');
  }
  // Kräuter: unter Fichten kaum, im Winter wenig
  const herbs = s.tree === 'fichte' ? 3 : winter ? 4 : Math.round(r.w / 26);
  for (let i = 0; i < herbs; i++) {
    const x = r.x + ((i + p() * 0.8) / herbs) * r.w;
    const h = r.h * (0.06 + p() * 0.07);
    g.strokeStyle = s.month >= 10 ? '#a68a3e' : '#4c8a3a';
    g.lineWidth = 2;
    for (const a of [-0.5, -0.15, 0.2, 0.55]) {
      g.beginPath();
      g.moveTo(x, soilY);
      g.quadraticCurveTo(x + a * h * 0.3, soilY - h * 0.7, x + a * h, soilY - h * (1 - Math.abs(a) * 0.4));
      g.stroke();
    }
  }
  // Buschwindröschen
  const nf = Math.round((r.w / 15) * s.flowers);
  const w = seededRandom(21);
  for (let i = 0; i < nf; i++) {
    const x = r.x + w() * r.w;
    const h = r.h * (0.035 + w() * 0.05);
    g.strokeStyle = '#5b8f3d';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, soilY);
    g.lineTo(x, soilY - h);
    g.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * 3.6, soilY - h + Math.sin(a) * 3.2, 3.2, 1.9, a, 0, TAU);
      g.fillStyle = '#ffffff';
      g.fill();
    }
    disc(g, x, soilY - h, 1.8, '#f0c93c');
  }
  // Schatten unter dem Kronendach
  const shade = g.createLinearGradient(0, Y(0.3), 0, soilY);
  const a = 0.62 * (1 - glow);
  shade.addColorStop(0, withAlpha('#0c2115', 0));
  shade.addColorStop(0.45, withAlpha('#0c2115', a * 0.8));
  shade.addColorStop(1, withAlpha('#0c2115', a));
  g.fillStyle = shade;
  g.fillRect(r.x, Y(0.3), r.w, soilY - Y(0.3) + 6);
  // Lichtstrahlen
  if (glow > 0.12)
    for (let i = 0; i < 5; i++) {
      const x = r.x + r.w * (0.1 + i * 0.2);
      const beam = g.createLinearGradient(0, r.y, 0, soilY);
      beam.addColorStop(0, withAlpha('#fff3b8', 0.34 * glow));
      beam.addColorStop(1, withAlpha('#fff3b8', 0.1 * glow));
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(x + r.w * 0.05, r.y);
      g.lineTo(x + r.w * 0.09, r.y);
      g.lineTo(x + r.w * 0.03, soilY);
      g.lineTo(x - r.w * 0.04, soilY);
      g.fill();
    }
}

/* ---------- Laub im Netz ---------- */
export function leafShape(g: CanvasRenderingContext2D, kind: Leaf, x: number, y: number, s: number, rot: number, color: string): void {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = color;
  g.strokeStyle = withAlpha('#3a2413', 0.6);
  g.lineWidth = 1;
  const oval = (cx: number, cy: number, a: number, b: number, t: number): void => {
    g.save();
    g.translate(cx, cy);
    g.rotate(t);
    g.beginPath();
    g.moveTo(-a, 0);
    g.quadraticCurveTo(-a * 0.2, -b * 1.5, a, 0);
    g.quadraticCurveTo(-a * 0.2, b * 1.5, -a, 0);
    g.fill();
    g.beginPath();
    g.moveTo(-a, 0);
    g.lineTo(a, 0);
    g.stroke();
    g.restore();
  };
  if (kind === 'buche') {
    oval(0, 0, s, s * 0.5, 0);
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      g.moveTo(k * s * 0.3, 0);
      g.lineTo(k * s * 0.3 + s * 0.16, -s * 0.28);
      g.moveTo(k * s * 0.3, 0);
      g.lineTo(k * s * 0.3 + s * 0.16, s * 0.28);
      g.stroke();
    }
  } else if (kind === 'esche') {
    g.beginPath();
    g.moveTo(-s * 1.1, 0);
    g.lineTo(s * 0.7, 0);
    g.stroke();
    for (let k = 0; k < 4; k++) {
      const cx = -s * 0.8 + k * s * 0.42;
      oval(cx + s * 0.1, -s * 0.27, s * 0.34, s * 0.19, -1);
      oval(cx + s * 0.1, s * 0.27, s * 0.34, s * 0.19, 1);
    }
    oval(s * 0.85, 0, s * 0.34, s * 0.2, 0);
  } else {
    g.strokeStyle = color;
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.moveTo(-s * 0.6 + k * s * 0.2, -s * 0.4 + (k % 2) * s * 0.5);
      g.lineTo(s * 0.2 + k * s * 0.12, s * 0.35 - (k % 3) * s * 0.4);
      g.stroke();
    }
  }
  g.restore();
}
export function netBag(v: PanelView, r: Rect, kind: Leaf, rest: number, mesh: number, seed: number): void {
  const g = v.g;
  const q = seededRandom(seed);
  const neck = r.h * 0.14;
  const shape = (): void => {
    g.beginPath();
    g.moveTo(r.x + r.w * 0.38, r.y + neck);
    g.bezierCurveTo(r.x - r.w * 0.05, r.y + neck * 1.9, r.x - r.w * 0.02, r.y + r.h, r.x + r.w * 0.24, r.y + r.h);
    g.lineTo(r.x + r.w * 0.76, r.y + r.h);
    g.bezierCurveTo(r.x + r.w * 1.02, r.y + r.h, r.x + r.w * 1.05, r.y + neck * 1.9, r.x + r.w * 0.62, r.y + neck);
    g.closePath();
  };
  shape();
  g.fillStyle = withAlpha(ink(v), 0.55);
  g.fill();
  g.save();
  g.clip();
  // Krümel, die entstanden sind
  const hum = (1 - rest) * r.h * 0.2;
  g.fillStyle = '#3d2a1c';
  for (let i = 0; i < 150 * (1 - rest); i++) disc(g, r.x + q() * r.w, r.y + r.h - 2 - q() * hum, 1.5 + q() * 2.2, i % 3 ? '#4a3221' : '#2f2016');
  // Blätter von unten nach oben
  const n = 30;
  const c = kind === 'esche' ? ['#a89a3c', '#8f8a35', '#b7a548', '#7d7630'] : kind === 'fichte' ? ['#8a5a30', '#6f4424', '#9c6a3a', '#7a7a3a'] : ['#9a6230', '#b67a3c', '#7e4d27', '#c08c4c'];
  const all = Array.from({ length: n }, () => [q(), q(), q(), q()] as const);
  for (let i = 0; i < Math.round(n * rest); i++) {
    const [a, b, t, k] = all[i]!;
    const row = i / n;
    leafShape(g, kind, r.x + r.w * (0.14 + a * 0.72), r.y + r.h - hum - r.h * 0.05 - row * r.h * 0.64 - b * r.h * 0.06, r.w * 0.17, t * 6, c[Math.floor(k * 4)]!);
  }
  // Maschen
  g.strokeStyle = withAlpha(v.th.dark ? '#e8eef4' : '#33475b', mesh > 8 ? 0.55 : 0.28);
  g.lineWidth = mesh > 8 ? 1.3 : 0.8;
  g.beginPath();
  for (let d = -r.h; d < r.w + r.h; d += mesh) {
    g.moveTo(r.x + d, r.y);
    g.lineTo(r.x + d + r.h, r.y + r.h);
    g.moveTo(r.x + d, r.y);
    g.lineTo(r.x + d - r.h, r.y + r.h);
  }
  g.stroke();
  g.restore();
  shape();
  g.strokeStyle = v.th.dark ? '#aebccb' : '#4c5f73';
  g.lineWidth = 2;
  g.stroke();
  // Schnur
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(r.x + r.w * 0.36, r.y + neck);
  g.lineTo(r.x + r.w * 0.64, r.y + neck);
  g.stroke();
  g.strokeStyle = v.th.dark ? '#aebccb' : '#4c5f73';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(r.x + r.w * 0.4, r.y + neck);
  g.quadraticCurveTo(r.x + r.w * 0.32, r.y, r.x + r.w * 0.5, r.y + 2);
  g.quadraticCurveTo(r.x + r.w * 0.68, r.y, r.x + r.w * 0.6, r.y + neck);
  g.stroke();
}
