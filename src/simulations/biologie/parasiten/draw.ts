/** Gezeichnete Teile: Bandwurmglieder, Ei, Finne, Zeckenlarve, Wiese, Schnitt durch den Zweig, Nest. */
import { mixColor, roundRect, seededRandom, type Rect } from '../../../sim-core';
import { type PanelView } from '../../../sim-core/bio';
import { STAGES } from './model';

export const TAU = Math.PI * 2;
export function disc(v: PanelView, x: number, y: number, r: number, fill: string, edge?: string, lw = 1.5): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = fill;
  g.fill();
  if (!edge) return;
  g.strokeStyle = edge;
  g.lineWidth = lw;
  g.stroke();
}
export function clipBox(v: PanelView, r: Rect, draw: () => void): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 10);
  v.g.clip();
  draw();
  v.g.restore();
}
/** Bandwurm: kleiner Kopf mit Saugnäpfen, die Glieder werden nach hinten größer */
export function worm(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const n = 46;
  const at = (i: number): [number, number, number] => {
    const t = i / n;
    return [x + Math.sin(t * TAU * 2.2) * r * 0.62, y - r * 0.66 + t * r * 1.36, r * (0.025 + 0.1 * t)];
  };
  for (let i = 1; i <= n; i++) {
    const [ax, ay] = at(i - 1);
    const [bx, by, w] = at(i);
    const a = Math.atan2(by - ay, bx - ax);
    const len = Math.hypot(bx - ax, by - ay);
    g.save();
    g.translate((ax + bx) / 2, (ay + by) / 2);
    g.rotate(a);
    roundRect(g, -len / 2, -w, len * 1.02, 2 * w, Math.min(len / 2, w) * 0.5);
    g.fillStyle = '#efe6c4';
    g.fill();
    g.strokeStyle = '#a8965f';
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
  const [hx, hy] = at(0);
  disc(v, hx, hy - r * 0.03, r * 0.075, '#f4ecd0', '#a8965f', 1.2);
  for (const s of [-1, 1]) disc(v, hx + s * r * 0.032, hy - r * 0.04, r * 0.022, '#8f7c48');
}
/** reifes Glied und stark vergrößertes Ei mit gestreifter Schale und sechs Häkchen */
export function egg(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  disc(v, x, y, r, '#8a5a2b', '#4f3114', 2);
  g.strokeStyle = 'rgba(60,35,12,0.65)';
  g.lineWidth = Math.max(1, r * 0.035);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76);
    g.lineTo(x + Math.cos(a) * r * 0.97, y + Math.sin(a) * r * 0.97);
    g.stroke();
  }
  disc(v, x, y, r * 0.72, '#f3e2b4', '#a37a3a', 1.4);
  g.strokeStyle = '#6b4a1e';
  g.lineWidth = Math.max(1.2, r * 0.05);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 0.18, y + Math.sin(a) * r * 0.18);
    g.quadraticCurveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, x + Math.cos(a + 0.5) * r * 0.5, y + Math.sin(a + 0.5) * r * 0.5);
    g.stroke();
  }
}
/** Finne: Blase mit eingestülptem Kopf */
export function cyst(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  g.beginPath();
  g.ellipse(x, y, r * 1.25, r, 0.2, 0, TAU);
  g.fillStyle = 'rgba(247,250,250,0.9)';
  g.fill();
  g.strokeStyle = '#8fa3ad';
  g.lineWidth = 1.6;
  g.stroke();
  disc(v, x + r * 0.3, y - r * 0.05, r * 0.34, '#efe6c4', '#a8965f', 1.2);
}
/** Muskelfasern als Hintergrund */
export function muscle(v: PanelView, b: Rect): void {
  const g = v.g;
  g.fillStyle = '#b4453f';
  g.fillRect(b.x, b.y, b.w, b.h);
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = i % 2 ? '#c9605a' : '#93302c';
    g.lineWidth = b.h * 0.05;
    g.beginPath();
    const y = b.y + ((i + 0.5) / 9) * b.h;
    g.moveTo(b.x, y);
    g.bezierCurveTo(b.x + b.w * 0.3, y - b.h * 0.05, b.x + b.w * 0.6, y + b.h * 0.05, b.x + b.w, y);
    g.stroke();
  }
}
/** rohes Fleisch mit Fettrand */
export function meat(v: PanelView, x: number, y: number, s: number, cysts: boolean): void {
  const g = v.g;
  const shape = (k: number) => {
    g.beginPath();
    for (let i = 0; i <= 50; i++) {
      const a = (i / 50) * TAU;
      const q = s * k * (1 + 0.1 * Math.sin(a * 2 + 0.6) + 0.06 * Math.sin(a * 3));
      g.lineTo(x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q * 0.78);
    }
    g.closePath();
  };
  shape(1);
  g.fillStyle = '#f6e3d3';
  g.fill();
  g.strokeStyle = '#c49a80';
  g.lineWidth = 1.5;
  g.stroke();
  shape(0.86);
  g.fillStyle = '#b8403c';
  g.fill();
  const r = seededRandom(4);
  g.strokeStyle = 'rgba(250,225,210,0.75)';
  for (let i = 0; i < 9; i++) {
    g.lineWidth = 0.8 + r() * 1.5;
    const px = x + (r() - 0.5) * s * 1.5;
    const py = y + (r() - 0.5) * s * 0.8;
    g.beginPath();
    g.moveTo(px, py);
    g.quadraticCurveTo(px + s * 0.12, py + s * 0.1, px + s * 0.28, py + (r() - 0.5) * s * 0.2);
    g.stroke();
  }
  if (cysts) for (const [a, b] of [[-0.55, -0.1], [0.05, 0.25], [0.5, -0.2]] as const) cyst(v, x + a * s, y + b * s, s * 0.1);
}
/** Büschel Gras */
export function grass(v: PanelView, x: number, y: number, w: number, h: number, seed = 1, n = 16): void {
  const g = v.g;
  const r = seededRandom(seed);
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const bx = x + ((i + r()) / n) * w;
    const t = h * (0.55 + 0.45 * r());
    g.strokeStyle = ['#4f8a3a', '#6aa84f', '#3f7530'][i % 3]!;
    g.lineWidth = Math.max(1.4, h * 0.025);
    g.beginPath();
    g.moveTo(bx, y);
    g.quadraticCurveTo(bx + (r() - 0.5) * h * 0.1, y - t * 0.6, bx + (r() - 0.5) * h * 0.4, y - t);
    g.stroke();
  }
}
/** Zecke von oben, schematisch: Zahl der Beine je Stufe; Stufe 0 als Eihaufen */
export function tick(v: PanelView, x: number, y: number, s: number, stage: number): void {
  const g = v.g;
  if (stage === 0) {
    const r = seededRandom(8);
    for (let i = 0; i < 26; i++) {
      const a = r() * TAU;
      const d = Math.sqrt(r()) * s * 0.75;
      disc(v, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, s * 0.17, '#a9683a', '#5f3415', 1);
    }
    return;
  }
  const per = STAGES[stage]!.legs / 2;
  g.strokeStyle = v.th.dark ? '#c08a66' : '#5b2f1c';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = Math.max(1.3, s * 0.09);
  for (const k of [-1, 1])
    for (let i = 0; i < per; i++) {
      const a = -0.95 + (i / (per - 1)) * 1.75;
      const p = (d: number, b: number): [number, number] => [x + k * Math.cos(a + b) * s * d, y + Math.sin(a + b) * s * d];
      g.beginPath();
      g.moveTo(...p(0.4, 0));
      g.lineTo(...p(0.85, -0.12));
      g.lineTo(...p(1.2, 0.1));
      g.stroke();
    }
  g.beginPath();
  g.ellipse(x, y - s * 0.68, s * 0.15, s * 0.2, 0, 0, TAU);
  g.fillStyle = '#4a2414';
  g.fill();
  g.beginPath();
  g.ellipse(x, y, s * 0.5, s * 0.62, 0, 0, TAU);
  const c = g.createRadialGradient(x - s * 0.15, y - s * 0.1, s * 0.05, x, y, s * 0.65);
  c.addColorStop(0, stage === 1 ? '#c99462' : '#b8603a');
  c.addColorStop(1, stage === 1 ? '#94602f' : '#7a3319');
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = '#4a2414';
  g.lineWidth = 1.3;
  g.stroke();
  g.beginPath();
  g.ellipse(x, y - s * 0.26, s * 0.33, s * 0.33, 0, 0, TAU);
  g.fillStyle = stage === 1 ? '#8a5430' : '#3f2015';
  g.fill();
}
/** Schuppenwurz: blasse, rötliche Blütenstände ohne grüne Blätter */
export function toothwort(v: PanelView, r: Rect): void {
  const g = v.g;
  const base = r.y + r.h;
  for (const [u, k, a] of [[0.34, 0.8, -0.1], [0.52, 1, 0.02], [0.7, 0.72, 0.12]] as const) {
    const x = r.x + r.w * u;
    const h = r.h * 0.94 * k;
    g.save();
    g.translate(x, base);
    g.rotate(a);
    g.strokeStyle = '#e8d3cf';
    g.lineWidth = Math.max(5, h * 0.07);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -h * 0.9);
    g.stroke();
    for (let i = 0; i < 11; i++) {
      const y = -h * (0.3 + i * 0.062);
      const s = i % 2 ? 1 : -1;
      const w = h * 0.12 * (1 - i * 0.045);
      g.beginPath();
      g.ellipse(s * w * 0.75, y, w, w * 0.55, s * 0.5, 0, TAU);
      g.fillStyle = i % 3 ? '#d79bb0' : '#e9bfcb';
      g.fill();
      g.strokeStyle = '#a5647c';
      g.lineWidth = 1;
      g.stroke();
    }
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse((i % 2 ? 1 : -1) * h * 0.035, -h * (0.06 + i * 0.07), h * 0.045, h * 0.03, 0, 0, TAU);
      g.fillStyle = '#f2e6e0';
      g.fill();
      g.strokeStyle = '#c2a79f';
      g.stroke();
    }
    g.restore();
  }
}
export function sun(v: PanelView, x: number, y: number, r: number, k: number): void {
  const g = v.g;
  g.save();
  g.globalAlpha = 0.25 + 0.75 * k;
  g.strokeStyle = '#f2a900';
  g.lineWidth = Math.max(2, r * 0.16);
  g.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35);
    g.lineTo(x + Math.cos(a) * r * (1.4 + 0.6 * k), y + Math.sin(a) * r * (1.4 + 0.6 * k));
    g.stroke();
  }
  disc(v, x, y, r, '#ffd24a', '#d99a00', 1.5);
  g.restore();
}
const SHELL = [
  { base: '#b9c29a', spot: '#5c5a34', spots: 1 },
  { base: '#4fa9c4', spot: '#4fa9c4', spots: 0 },
] as const;
/** Kuckucksei ohne Ähnlichkeit: hellgrau mit rötlichen Flecken */
const PLAIN = { base: '#e8e2da', spot: '#9a5a48', spots: 1 };
/** Ei; `like` null: Ei des Wirts, sonst Kuckucksei mit dieser Ähnlichkeit */
export function shell(v: PanelView, x: number, y: number, r: number, angle: number, host: number, like: number | null, seed: number): void {
  const g = v.g;
  const h = SHELL[host]!;
  const k = like ?? 1;
  const base = mixColor(PLAIN.base, h.base, k);
  const spot = mixColor(PLAIN.spot, h.spot, k);
  const dens = PLAIN.spots * (1 - k) + h.spots * k;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  const path = () => {
    g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * TAU;
      g.lineTo(Math.cos(a) * r * (Math.cos(a) > 0 ? 1.34 : 1.14), Math.sin(a) * r * 0.9);
    }
    g.closePath();
  };
  path();
  const c = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.35);
  c.addColorStop(0, mixColor(base, '#ffffff', 0.45));
  c.addColorStop(1, mixColor(base, '#000000', 0.18));
  g.fillStyle = c;
  g.fill();
  g.save();
  path();
  g.clip();
  const q = seededRandom(seed);
  for (let i = 0; i < 34; i++) {
    const [a, d, s] = [q() * TAU, Math.sqrt(q()), 0.4 + q()];
    if (i / 34 > dens) continue;
    g.globalAlpha = 0.75;
    g.beginPath();
    g.ellipse(Math.cos(a) * d * r * 1.25, Math.sin(a) * d * r * 0.88, r * 0.085 * s, r * 0.06 * s, a, 0, TAU);
    g.fillStyle = spot;
    g.fill();
  }
  g.restore();
  g.strokeStyle = mixColor(base, '#000000', 0.5);
  g.lineWidth = 1.2;
  path();
  g.stroke();
  g.restore();
}
/** Nest von oben mit vier Eiern des Wirts und einem Kuckucksei */
export function nest(v: PanelView, x: number, y: number, R: number, host: number, like: number, mark = true): void {
  const g = v.g;
  disc(v, x, y, R, '#8a6a3c');
  const r = seededRandom(21);
  g.lineCap = 'round';
  for (let i = 0; i < 230; i++) {
    const a = r() * TAU;
    const d = R * (0.66 + 0.34 * r());
    const t = a + Math.PI / 2 + (r() - 0.5) * 0.7;
    const l = R * (0.16 + 0.2 * r());
    g.strokeStyle = ['#c9a566', '#a37f45', '#e0c48c', '#7a5a2e'][i % 4]!;
    g.lineWidth = Math.max(1, R * 0.014);
    g.beginPath();
    g.moveTo(x + Math.cos(a) * d - Math.cos(t) * l, y + Math.sin(a) * d - Math.sin(t) * l);
    g.quadraticCurveTo(x + Math.cos(a) * d * 1.04, y + Math.sin(a) * d * 1.04, x + Math.cos(a) * d + Math.cos(t) * l, y + Math.sin(a) * d + Math.sin(t) * l);
    g.stroke();
  }
  const inner = g.createRadialGradient(x, y, R * 0.1, x, y, R * 0.7);
  inner.addColorStop(0, '#4b3517');
  inner.addColorStop(1, '#6f5228');
  disc(v, x, y, R * 0.66, '#5a4120');
  g.beginPath();
  g.arc(x, y, R * 0.66, 0, TAU);
  g.fillStyle = inner;
  g.fill();
  const e = R * 0.185;
  const own: readonly [number, number, number][] = [[-0.33, -0.22, 0.5], [0.02, -0.36, -0.4], [-0.3, 0.24, -0.6], [0, 0.16, 1.3]];
  own.forEach(([a, b, t], i) => shell(v, x + a * R, y + b * R, e, t, host, null, 40 + i));
  // etwas größer als die Eier des Wirts
  const [cx, cy] = [x + R * 0.42, y - R * 0.04];
  shell(v, cx, cy, e * 1.14, 1.2, host, like, 77);
  if (!mark) return;
  g.beginPath();
  g.arc(cx, cy, e * 1.7, 0, TAU);
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2;
  g.setLineDash([5, 4]);
  g.stroke();
  g.setLineDash([]);
}
