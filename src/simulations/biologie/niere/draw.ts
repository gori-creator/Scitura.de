/** Bausteine: Teilchen, Nierenmodell mit Nummern, Kanälchen, Hautschnitt. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { label, type PanelView } from '../../../sim-core/bio';
import type { Sub } from './model';

export const TAU = Math.PI * 2;
export type Ctx = CanvasRenderingContext2D;
export function clipBox(v: PanelView, r: Rect, draw: () => void, radius = 10): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, radius);
  v.g.clip();
  draw();
  v.g.restore();
}
export function disc(g: Ctx, x: number, y: number, r: number, color: string): void {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = color;
  g.fill();
}
export function ball(g: Ctx, x: number, y: number, r: number, color: string): void {
  const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  q.addColorStop(0, mixColor(color, '#ffffff', 0.55));
  q.addColorStop(1, color);
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = q;
  g.fill();
}
/** Punkt mit Nummer */
export function tag(v: PanelView, x: number, y: number, text: string, on: boolean, color: string, r = 12): void {
  disc(v.g, x, y, r, on ? color : v.th.dark ? '#22303f' : '#ffffff');
  v.g.strokeStyle = color;
  v.g.lineWidth = 2;
  v.g.beginPath();
  v.g.arc(x, y, r, 0, TAU);
  v.g.stroke();
  label(v, text, x, y + 0.5, { size: r * 1.1, weight: 750, align: 'center', color: on ? (v.th.dark ? '#10161f' : '#ffffff') : v.th.text });
}

/** Modellfarben der Stoffe */
export const SUB_COLOR: Record<Sub, string> = { wasser: '#2f86d6', salz: '#1f9e77', zucker: '#e0851b', harnstoff: '#8a4fd0', eiweiss: '#c9578f', zelle: '#b3261e' };
/** Teilchen; `k` ist der Radius des Zuckerteilchens in Pixeln */
export function particle(v: PanelView, s: Sub, x: number, y: number, k: number, turn = 0): void {
  const g = v.g;
  const c = SUB_COLOR[s];
  if (s === 'wasser') ball(g, x, y, k * 0.55, c);
  else if (s === 'salz') {
    ball(g, x - k * 0.45, y, k * 0.5, c);
    ball(g, x + k * 0.4, y, k * 0.62, mixColor(c, '#ffffff', 0.35));
  } else if (s === 'zucker') {
    g.beginPath();
    for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(turn + (i * TAU) / 6) * k, y + Math.sin(turn + (i * TAU) / 6) * k);
    g.closePath();
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = mixColor(c, '#ffffff', 0.5);
    g.lineWidth = Math.max(1, k * 0.2);
    g.stroke();
  } else if (s === 'harnstoff') {
    for (let i = 0; i < 3; i++) ball(g, x + Math.cos(turn + (i * TAU) / 3) * k * 0.5, y + Math.sin(turn + (i * TAU) / 3) * k * 0.5, k * 0.46, c);
  } else if (s === 'eiweiss') {
    for (let i = 0; i < 7; i++) ball(g, x + Math.cos(turn + i * 2.3) * k * 1.7 * (0.4 + 0.1 * (i % 5)), y + Math.sin(turn + i * 2.3) * k * 1.7 * (0.4 + 0.1 * (i % 5)), k * 1.15, c);
  } else {
    const img = v.image('erythrozyt-rund');
    const r = k * 4.6;
    if (img) g.drawImage(img, x - r, y - r, 2 * r, 2 * r);
    else {
      disc(g, x, y, r, '#c2312f');
      disc(g, x, y, r * 0.45, '#9a1f1f');
    }
  }
}

/** Stellen im Foto des Nierenmodells (Anteile des Bilds): Rinde, Mark, Nierenbecken, Harnleiter, Blutgefäße */
export const SPOTS: readonly (readonly [number, number])[] = [
  [0.55, 0.085],
  [0.7, 0.44],
  [0.49, 0.41],
  [0.285, 0.84],
  [0.21, 0.475],
];
/** Nierenmodell in der Fläche; gibt die Lage des ganzen Fotos zurück */
export function kidney(v: PanelView, r: Rect): Rect {
  const k = Math.min(r.w / 0.73, r.h / 0.94);
  const z: Rect = { x: r.x + r.w / 2 - 0.505 * k, y: r.y + r.h / 2 - 0.5 * k, w: k, h: k };
  const img = v.image('nierenmodell');
  if (img) v.g.drawImage(img, z.x, z.y, z.w, z.h);
  else {
    v.g.beginPath();
    v.g.ellipse(z.x + k * 0.55, z.y + k * 0.5, k * 0.25, k * 0.42, 0, 0, TAU);
    v.g.fillStyle = '#b5483f';
    v.g.fill();
  }
  return z;
}

/* ---------- Kanälchen ---------- */
/** Stützpunkte: Weg in Prozent, Lage in der Fläche */
const WAY: readonly (readonly [number, number, number])[] = [
  [0, 0.215, 0.2],
  [7, 0.31, 0.1],
  [14, 0.42, 0.155],
  [21, 0.335, 0.26],
  [28, 0.455, 0.305],
  [35, 0.43, 0.43],
  [47, 0.43, 0.82],
  [52, 0.49, 0.925],
  [57, 0.55, 0.82],
  [72, 0.55, 0.4],
  [75, 0.59, 0.2],
  [79, 0.68, 0.11],
  [82, 0.73, 0.235],
  [86, 0.865, 0.2],
  [93, 0.9, 0.58],
  [100, 0.9, 0.96],
];
export interface WayPoint {
  at: number;
  x: number;
  y: number;
}
const spline = (a: number, b: number, c: number, d: number, t: number): number => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export const TRACK: readonly WayPoint[] = (() => {
  const out: WayPoint[] = [];
  const P = (i: number) => WAY[Math.max(0, Math.min(WAY.length - 1, i))]!;
  for (let i = 0; i < WAY.length - 1; i++)
    for (let j = 0; j < 12; j++) {
      const t = j / 12;
      out.push({ at: P(i)[0] + (P(i + 1)[0] - P(i)[0]) * t, x: spline(P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1], t), y: spline(P(i - 1)[2], P(i)[2], P(i + 1)[2], P(i + 2)[2], t) });
    }
  const e = P(WAY.length);
  out.push({ at: e[0], x: e[1], y: e[2] });
  return out;
})();
export const wayAt = (at: number): WayPoint => TRACK.reduce((m, p) => (Math.abs(p.at - at) < Math.abs(m.at - at) ? p : m));

/* ---------- Hautschnitt ---------- */
export const SKIN = { top: 0.27, epi: 0.375, derm: 0.72 } as const;
/** Stellen der Nummern im Hautschnitt (Anteile der Fläche) */
export const SKIN_SPOTS: readonly (readonly [number, number])[] = [
  [0.05, 0.325],
  [0.05, 0.56],
  [0.05, 0.87],
  [0.66, 0.6],
  [0.9, 0.655],
  [0.845, 0.345],
  [0.33, 0.14],
];
/** Schnitt durch die Haut; `flow` Weite der Gefäße 0–1, `sweat` 0–1, `evap` verdunsteter Anteil */
export function skin(v: PanelView, q: Rect, flow: number, sweat: number, evap: number): void {
  const g = v.g;
  const X = (u: number) => q.x + u * q.w;
  const Y = (u: number) => q.y + u * q.h;
  const s = Math.min(q.w / 440, q.h / 400);
  const time = v.still ? 1 : v.time;
  const air = g.createLinearGradient(0, q.y, 0, Y(SKIN.top));
  air.addColorStop(0, v.th.dark ? '#22384c' : '#d5e9f7');
  air.addColorStop(1, v.th.dark ? '#35506a' : '#f2f8fc');
  g.fillStyle = air;
  g.fillRect(q.x, q.y, q.w, q.h);
  // Unterhaut mit Fettzellen
  g.fillStyle = '#e9b98f';
  g.fillRect(q.x, Y(SKIN.derm) - 8, q.w, q.h);
  const rnd = seededRandom(5);
  const fat = 21 * s;
  for (let j = 0; Y(SKIN.derm) + j * fat * 1.7 < q.y + q.h + fat * 2; j++)
    for (let i = -1; q.x + i * fat * 1.95 < q.x + q.w + fat * 2; i++) {
      const fx = q.x + (i + (j % 2) * 0.5) * fat * 1.95 + (rnd() - 0.5) * 6 * s;
      const fy = Y(SKIN.derm) + fat * 0.7 + j * fat * 1.7 + (rnd() - 0.5) * 6 * s;
      const c = g.createRadialGradient(fx - fat * 0.3, fy - fat * 0.3, 1, fx, fy, fat);
      c.addColorStop(0, '#fff3c4');
      c.addColorStop(1, '#f0cf78');
      g.beginPath();
      g.arc(fx, fy, fat * (0.86 + rnd() * 0.1), 0, TAU);
      g.fillStyle = c;
      g.fill();
      g.strokeStyle = 'rgba(176,122,48,0.5)';
      g.lineWidth = 1.2;
      g.stroke();
    }
  // Lederhaut
  const wave = (u: number, y: number, a: number, n: number) => Y(y) + Math.sin(u * n) * a * s;
  const band = (y0: (u: number) => number, y1: (u: number) => number, fill: string | CanvasGradient) => {
    g.beginPath();
    for (let u = -0.01; u <= 1.02; u += 0.01) g.lineTo(X(u), y0(u));
    for (let u = 1.02; u >= -0.02; u -= 0.01) g.lineTo(X(u), y1(u));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  const top = (u: number) => wave(u, SKIN.top, 2, 26);
  const mid = (u: number) => wave(u, SKIN.epi, 8, 62);
  const low = (u: number) => wave(u, SKIN.derm, 5, 14);
  const derm = g.createLinearGradient(0, Y(SKIN.epi), 0, Y(SKIN.derm));
  derm.addColorStop(0, '#f3b9a4');
  derm.addColorStop(1, '#e39a88');
  band(mid, low, derm);
  g.strokeStyle = 'rgba(255,235,225,0.4)';
  g.lineWidth = 1.5;
  for (let i = 0; i < 46; i++) {
    const [fx, fy] = [X(rnd()), Y(SKIN.epi + 0.05 + rnd() * (SKIN.derm - SKIN.epi - 0.08))];
    g.beginPath();
    g.moveTo(fx, fy);
    g.quadraticCurveTo(fx + 14 * s, fy - 7 * s + rnd() * 14 * s, fx + 30 * s, fy);
    g.stroke();
  }
  // Oberhaut mit Hornschicht
  const epi = g.createLinearGradient(0, Y(SKIN.top), 0, Y(SKIN.epi) + 8 * s);
  epi.addColorStop(0, '#c98a63');
  epi.addColorStop(0.2, '#d9a07a');
  epi.addColorStop(1, '#b9694f');
  band(top, mid, epi);
  g.fillStyle = 'rgba(110,50,40,0.45)';
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 48; i++) {
      const u = (i + (j % 2) * 0.5) / 47;
      g.beginPath();
      g.ellipse(X(u), Y(SKIN.top) + (16 + j * 10) * s, (2.3 + j * 0.2) * s, (1.3 + j * 0.5) * s, 0, 0, TAU);
      g.fill();
    }
  // Gefäße: Arterie und Vene unten, Schlingen bis unter die Oberhaut
  const w = (2.2 + 7.5 * flow) * s;
  const ay = SKIN.derm - 0.065;
  const line = (c: string, lw: number, path: () => void) => {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    path();
    g.stroke();
  };
  for (const [c, dy, lw] of [
    ['#c4302c', 0, w],
    ['#3d63b8', 0.03, w * 1.15],
  ] as const)
    line(c, lw, () => {
      for (let u = -0.03; u <= 1.04; u += 0.02) g.lineTo(X(u), wave(u, ay + dy, 4, 17));
    });
  for (const u of [0.155, 0.47, 0.565, 0.765, 0.945]) {
    const h = SKIN.epi + 0.05;
    const tip = g.createLinearGradient(X(u) - 9 * s, 0, X(u) + 9 * s, 0);
    tip.addColorStop(0, '#c4302c');
    tip.addColorStop(1, '#3d63b8');
    g.strokeStyle = tip;
    g.lineWidth = w * 0.62;
    g.beginPath();
    g.moveTo(X(u) - 8 * s, Y(ay));
    g.bezierCurveTo(X(u) - 14 * s, Y(h + 0.1), X(u) - 9 * s, Y(h), X(u), Y(h));
    g.bezierCurveTo(X(u) + 9 * s, Y(h), X(u) + 14 * s, Y(h + 0.12), X(u) + 8 * s, Y(ay + 0.03));
    g.stroke();
  }
  // Blutkörperchen in der Arterie
  for (let i = 0; i < 9; i++) {
    const u = (i / 9 + time * (0.02 + 0.07 * flow)) % 1;
    disc(g, X(u), wave(u, ay, 4, 17), w * 0.28, '#f08a80');
  }
  // Haar mit Wurzel, Talgdrüse und Haarbalgmuskel; bei Kälte richtet es sich auf
  const cold = Math.max(0, 1 - flow * 2.4);
  const [hx, hy] = [0.33, 0.665];
  const lean = 0.075 * (1 - cold * 0.85);
  const sx = hx - lean * 0.55;
  const ex = hx - lean * 1.5;
  line('#a85f48', 15 * s, () => {
    g.moveTo(X(hx), Y(hy));
    g.quadraticCurveTo(X(hx), Y(0.45), X(sx), Y(SKIN.top));
  });
  line('#e8b096', 10 * s, () => {
    g.moveTo(X(hx), Y(hy));
    g.quadraticCurveTo(X(hx), Y(0.45), X(sx), Y(SKIN.top));
  });
  disc(g, X(hx), Y(hy), 10 * s, '#a85f48');
  disc(g, X(hx), Y(hy) + 2 * s, 5 * s, '#5b3322');
  for (const [dx, dy, r] of [
    [14, 0, 8],
    [21, 9, 8],
    [12, 13, 7],
  ] as const)
    disc(g, X(hx - lean * 0.2) + dx * s, Y(0.46) + dy * s, r * s, '#f2d07c');
  line('#9c4138', (4 + 3 * cold) * s, () => {
    g.moveTo(X(hx) - 5 * s, Y(0.6));
    g.lineTo(X(hx - 0.1), Y(SKIN.epi + 0.045));
  });
  line('#4a2c1d', 4.2 * s, () => {
    g.moveTo(X(hx), Y(hy));
    g.quadraticCurveTo(X(hx), Y(0.45), X(sx), Y(SKIN.top));
    g.quadraticCurveTo(X(sx - lean * 0.3), Y(0.16), X(ex), Y(0.02));
  });
  // Schweißdrüse: Knäuel, Gang, Pore
  const gx = 0.66;
  line('#5f8fb5', 9 * s, () => {
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU * 2.6;
      g.lineTo(X(gx) + Math.cos(a) * (19 - i * 0.16) * s, Y(0.655) - 4 * s + Math.sin(a * 0.97) * (13 - i * 0.14) * s);
    }
    for (let i = 0; i <= 30; i++) g.lineTo(X(gx) + Math.sin(i * 0.62) * 6 * s, Y(0.62 - ((0.62 - SKIN.top) * i) / 30));
  });
  line('#bfe2f5', 4 * s, () => {
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU * 2.6;
      g.lineTo(X(gx) + Math.cos(a) * (19 - i * 0.16) * s, Y(0.655) - 4 * s + Math.sin(a * 0.97) * (13 - i * 0.14) * s);
    }
    for (let i = 0; i <= 30; i++) g.lineTo(X(gx) + Math.sin(i * 0.62) * 6 * s, Y(0.62 - ((0.62 - SKIN.top) * i) / 30));
  });
  // Tastkörperchen in einer Ausbuchtung der Lederhaut
  const [tx, ty] = [X(0.845), Y(SKIN.epi + 0.065)];
  g.beginPath();
  g.ellipse(tx, ty, 9 * s, 15 * s, 0, 0, TAU);
  g.fillStyle = '#f7e3a1';
  g.fill();
  line('#a07a1c', 2 * s, () => {
    for (let i = 0; i <= 24; i++) g.lineTo(tx + Math.sin(i * 1.3) * 6.5 * s, ty - 12 * s + i * s);
    g.quadraticCurveTo(tx + 4 * s, Y(0.6), tx - 10 * s, Y(SKIN.derm + 0.04));
  });
  // Schweiß auf der Haut und Dampf
  const n = Math.round(9 * sweat);
  for (let i = 0; i < n; i++) {
    const u = (gx + ((i * 0.37) % 1) - 0.5 + 1) % 1;
    const wet = (4 + 7 * sweat * (1 - 0.6 * evap)) * s * (i % 2 ? 0.8 : 1);
    g.beginPath();
    g.ellipse(X(u), top(u) - wet * 0.35, wet * 1.25, wet, 0, 0, TAU);
    const c = g.createRadialGradient(X(u) - wet * 0.4, top(u) - wet, 1, X(u), top(u), wet * 1.5);
    c.addColorStop(0, '#ffffff');
    c.addColorStop(0.5, '#a9d8f2');
    c.addColorStop(1, '#5fa6cf');
    g.fillStyle = c;
    g.fill();
  }
  const m = Math.round(26 * sweat * evap);
  for (let i = 0; i < m; i++) {
    const u = (i * 0.618) % 1;
    const k = (i * 0.37 + time * 0.16) % 1;
    disc(g, X(u) + Math.sin(k * 7 + i) * 6 * s, Y(SKIN.top) - 10 * s - k * (SKIN.top * q.h - 12 * s), 3 * s, withAlpha(v.th.dark ? '#9fd2f2' : '#2f86d6', 0.75 * (1 - k)));
  }
}
