/**
 * Enzym, Substrat und Hemmstoff als weiche, räumlich wirkende Formen. Das aktive
 * Zentrum ist eine Tasche, deren Umriss genau zu den beiden Bausteinen des
 * passenden Substrats gehört. Formen, Farben und Größen sind Modell: Ein Enzym ist
 * in Wirklichkeit viel größer als sein Substrat.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bioColors, zoomCircle } from '../../../sim-core/bio';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { type EnzView } from './common';
import { hash, POCKET, type UnitShape } from './model';

type Pt = readonly [number, number];

/** Radius eines Bausteins im Verhältnis zum Enzymradius */
export const UNIT = 0.2;
/** Höhe der Taschenmitte über der Enzymmitte (Anteil des Radius) */
export const POCKET_Y = 0.62;

/** Umriss eines Bausteins mit Radius 1, geschlossen */
function unitShape(k: UnitShape): Pt[] {
  if (k === 'round') return Array.from({ length: 20 }, (_, i): Pt => [Math.cos((i / 20) * 2 * Math.PI), Math.sin((i / 20) * 2 * Math.PI)]);
  if (k === 'hex') return Array.from({ length: 6 }, (_, i): Pt => [Math.cos((i / 6) * 2 * Math.PI), Math.sin((i / 6) * 2 * Math.PI)]);
  return Array.from({ length: 5 }, (_, i): Pt => [1.12 * Math.cos(Math.PI / 2 + (i / 5) * 2 * Math.PI), 1.12 * Math.sin(Math.PI / 2 + (i / 5) * 2 * Math.PI)]);
}

/** Untere Hälfte eines Bausteins von links nach rechts */
function unitFloor(k: UnitShape): Pt[] {
  if (k === 'round') return Array.from({ length: 11 }, (_, i): Pt => [-Math.cos((i / 10) * Math.PI), Math.sin((i / 10) * Math.PI)]);
  if (k === 'hex') return [[-1, 0], [-0.5, 0.87], [0.5, 0.87], [1, 0]];
  return [[-1, 0.2], [0, 1.12], [1, 0.2]];
}

export interface EnzymeOptions {
  rot?: number;
  pocket?: readonly [UnitShape, UnitShape];
  /** 0 = Tasche passt genau, 1 = noch weit und ungenau (vor der induzierten Passform) */
  open?: number;
  /** zweite Bindungsstelle für nicht kompetitive Hemmstoffe */
  side?: boolean;
  /** 0 … 1: Tasche durch den Hemmstoff verformt */
  warp?: number;
  alpha?: number;
  /** Taschenrand hervorheben (Standard ja) */
  rim?: boolean;
}

/** Winkel der zweiten Bindungsstelle (rechts unten) */
const SIDE_ANGLE = 0.32;

function enzymePath(o: EnzymeOptions): { body: Path2D; pocket: Path2D } {
  const open = o.open ?? 0;
  const warp = o.warp ?? 0;
  const [l, r] = o.pocket ?? POCKET;
  const floor: Pt[] = [
    ...unitFloor(l).map(([x, y]): Pt => [x * UNIT - UNIT, y * UNIT]),
    ...unitFloor(r).map(([x, y]): Pt => [x * UNIT + UNIT, y * UNIT]),
  ].map(([x, y]): Pt => {
    // weite Schale statt genauer Passform
    const bowl = Math.sqrt(Math.max(0, 1 - (x / (2.15 * UNIT)) ** 2)) * UNIT * 1.15;
    const wx = x * (1 + 0.2 * open);
    const wy = y + (bowl - y) * 0.75 * open;
    // Verformung: flacher und schief
    return [wx * (1 - 0.16 * warp) + 0.05 * warp, (wy * (1 - 0.62 * warp) - (x + 2 * UNIT) * 0.28 * warp) - POCKET_Y];
  });
  const first = floor[0]!;
  const last = floor[floor.length - 1]!;
  const lip = 0.5;
  const n = 64;
  const a0 = -Math.PI / 2 + lip;
  const a1 = (3 * Math.PI) / 2 - lip;
  const body = new Path2D();
  const rad = (a: number): number => {
    let q = 1 + 0.045 * Math.sin(3 * a + 0.6) + 0.028 * Math.sin(5 * a + 2);
    if (o.side) {
      const d = Math.abs(a - SIDE_ANGLE) / 0.24;
      if (d < 1) q -= 0.3 * (1 - d);
    }
    return q;
  };
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const q = rad(a);
    if (i) body.lineTo(q * Math.cos(a), q * Math.sin(a));
    else body.moveTo(q * Math.cos(a), q * Math.sin(a));
  }
  const wall = 0.055 * open;
  // Lippe links, Tasche, Lippe rechts
  body.quadraticCurveTo(first[0] - 0.02 - wall, -0.96, first[0] - wall * 0.4, -0.8);
  for (const p of floor) body.lineTo(p[0], p[1]);
  body.lineTo(last[0] + wall * 0.4, -0.8);
  body.quadraticCurveTo(last[0] + 0.02 + wall, -0.96, rad(a0) * Math.cos(a0), rad(a0) * Math.sin(a0));
  body.closePath();
  const pocket = new Path2D();
  pocket.moveTo(first[0] - wall * 0.4, -0.78);
  for (const p of floor) pocket.lineTo(p[0], p[1]);
  pocket.lineTo(last[0] + wall * 0.4, -0.78);
  return { body, pocket };
}

export function pocketColor(v: EnzView): string {
  return v.th.series[4]!;
}

/** Enzym als weicher Körper mit Tasche oben */
export function drawEnzyme(v: EnzView, x: number, y: number, R: number, o: EnzymeOptions = {}): void {
  const g = v.g;
  const dark = v.th.dark;
  const c = bioColors(v.th).protein;
  const { body, pocket } = enzymePath(o);
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.translate(x, y);
  g.rotate(o.rot ?? 0);
  g.scale(R, R);
  // Schatten
  g.save();
  g.shadowColor = dark ? 'rgba(0,0,0,0.55)' : 'rgba(16,40,60,0.28)';
  g.shadowBlur = Math.min(26, R * 0.22);
  g.shadowOffsetY = Math.min(10, R * 0.08);
  g.fillStyle = c;
  g.fill(body);
  g.restore();
  const gr = g.createRadialGradient(-0.4, -0.45, 0.05, -0.1, -0.1, 1.2);
  gr.addColorStop(0, mixColor(c, '#ffffff', dark ? 0.42 : 0.62));
  gr.addColorStop(0.5, mixColor(c, '#ffffff', dark ? 0.05 : 0.18));
  gr.addColorStop(1, mixColor(c, '#000000', dark ? 0.42 : 0.3));
  g.fillStyle = gr;
  g.fill(body);
  g.save();
  g.clip(body);
  // Oberfläche aus vielen weichen Buckeln (Atomhüllen)
  if (R > 34) {
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4;
      const d = Math.sqrt((i + 0.5) / 46) * 1.02;
      const bx = d * Math.cos(a);
      const by = d * Math.sin(a);
      const br = 0.13 + 0.07 * hash(i + 3);
      const b = g.createRadialGradient(bx - br * 0.35, by - br * 0.4, 0, bx, by, br);
      b.addColorStop(0, `rgba(255,255,255,${dark ? 0.2 : 0.34})`);
      b.addColorStop(0.62, 'rgba(255,255,255,0.02)');
      b.addColorStop(0.92, `rgba(0,30,45,${dark ? 0.24 : 0.15})`);
      b.addColorStop(1, 'rgba(0,30,45,0)');
      g.fillStyle = b;
      g.beginPath();
      g.arc(bx, by, br, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Vertiefung der Tasche
  g.lineJoin = 'round';
  g.strokeStyle = `rgba(0,20,35,${dark ? 0.4 : 0.24})`;
  g.lineWidth = 0.2;
  g.stroke(pocket);
  g.restore();
  if (o.rim !== false) {
    g.strokeStyle = pocketColor(v);
    g.lineWidth = Math.max(1.6 / R, 0.04);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke(pocket);
  }
  g.restore();
}

/** Lage der Tasche (Mitte zwischen den Bausteinen) auf der Zeichenfläche */
export function pocketAt(x: number, y: number, R: number, rot = 0): { x: number; y: number } {
  return { x: x + Math.sin(rot) * POCKET_Y * R, y: y - Math.cos(rot) * POCKET_Y * R };
}

export function unitColor(v: EnzView, k: UnitShape): string {
  return k === 'hex' ? v.th.series[3]! : k === 'round' ? v.th.series[2]! : v.th.series[1]!;
}

/** Ein Baustein mit weichem Licht; `u` = Radius in px */
export function drawUnit(v: EnzView, k: UnitShape, x: number, y: number, u: number, o: { rot?: number; alpha?: number; color?: string } = {}): void {
  const g = v.g;
  const c = o.color ?? unitColor(v, k);
  const pts = unitShape(k);
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.translate(x, y);
  g.rotate(o.rot ?? 0);
  const p = new Path2D();
  // um die halbe Strichbreite kleiner, damit die runden Ecken den Radius nicht vergrößern
  const lw = u * 0.16;
  const s = u - lw * 0.62;
  pts.forEach(([a, b], i) => (i ? p.lineTo(a * s, b * s) : p.moveTo(a * s, b * s)));
  p.closePath();
  g.lineJoin = 'round';
  if (u > 7) {
    g.save();
    g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(40,30,10,0.3)';
    g.shadowBlur = u * 0.35;
    g.shadowOffsetY = u * 0.12;
    g.fillStyle = c;
    g.fill(p);
    g.restore();
  }
  const gr = g.createRadialGradient(-u * 0.32, -u * 0.38, u * 0.05, -u * 0.05, -u * 0.05, u * 1.15);
  gr.addColorStop(0, mixColor(c, '#ffffff', 0.72));
  gr.addColorStop(0.45, mixColor(c, '#ffffff', v.th.dark ? 0.05 : 0.14));
  gr.addColorStop(1, mixColor(c, '#000000', 0.36));
  g.fillStyle = gr;
  g.strokeStyle = gr;
  g.lineWidth = lw;
  g.fill(p);
  g.stroke(p);
  g.restore();
}

/** Substrat aus zwei Bausteinen; `split` 0 … 1 löst die Verbindung */
export function drawSubstrate(v: EnzView, sub: readonly [UnitShape, UnitShape], x: number, y: number, u: number, o: { split?: number; rot?: number; alpha?: number; colors?: readonly [string, string] } = {}): void {
  const g = v.g;
  const split = o.split ?? 0;
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.translate(x, y);
  g.rotate(o.rot ?? 0);
  const d = u * (1 + 0.32 * split);
  // Bindung zwischen den Bausteinen
  if (split < 0.98) {
    g.strokeStyle = withAlpha(mixColor(v.th.text, v.th.bg, 0.25), 1 - split);
    g.lineWidth = u * 0.34;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-u * 0.4, 0);
    g.lineTo(u * 0.4, 0);
    g.stroke();
  }
  drawUnit(v, sub[0], -d, 0, u, { color: o.colors?.[0] });
  drawUnit(v, sub[1], d, 0, u, { color: o.colors?.[1] });
  if (split < 0.98 && u > 5) {
    g.strokeStyle = withAlpha('#ffffff', 0.6 * (1 - split));
    g.lineWidth = u * 0.1;
    g.beginPath();
    g.moveTo(-u * 0.22, -u * 0.04);
    g.lineTo(u * 0.22, -u * 0.04);
    g.stroke();
  }
  g.restore();
}

/** Kompetitiver Hemmstoff: gleiche Kontaktform wie das Substrat, aber ein einziges festes Stück */
export function drawCompetitor(v: EnzView, x: number, y: number, u: number, o: { rot?: number; alpha?: number } = {}): void {
  const c = v.th.series[1]!;
  const g = v.g;
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.translate(x, y);
  g.rotate(o.rot ?? 0);
  g.strokeStyle = mixColor(c, '#000000', 0.12);
  g.lineCap = 'round';
  g.lineWidth = u * 0.9;
  g.beginPath();
  g.moveTo(-u * 0.9, -u * 0.35);
  g.lineTo(u * 0.9, -u * 0.35);
  g.stroke();
  drawUnit(v, 'hex', -u, 0, u, { color: c });
  drawUnit(v, 'round', u, 0, u, { color: c });
  g.restore();
}

/** Keil, der in die zweite Bindungsstelle passt; Spitze zeigt nach links */
export function drawSideInhibitor(v: EnzView, x: number, y: number, R: number, o: { rot?: number; alpha?: number } = {}): void {
  const g = v.g;
  const c = v.th.series[1]!;
  const s = R * 0.21;
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.translate(x, y);
  g.rotate(o.rot ?? 0);
  const p = new Path2D();
  p.moveTo(-s, 0);
  p.lineTo(s * 0.6, -s * 0.86);
  p.quadraticCurveTo(s * 1.5, 0, s * 0.6, s * 0.86);
  p.closePath();
  const gr = g.createRadialGradient(-s * 0.1, -s * 0.4, 0, 0, 0, s * 1.4);
  gr.addColorStop(0, mixColor(c, '#ffffff', 0.7));
  gr.addColorStop(0.5, c);
  gr.addColorStop(1, mixColor(c, '#000000', 0.4));
  g.fillStyle = gr;
  g.strokeStyle = gr;
  g.lineJoin = 'round';
  g.lineWidth = s * 0.14;
  g.fill(p);
  g.stroke(p);
  g.restore();
}

/** Platz des Keils an einem Enzym */
export function sideAt(x: number, y: number, R: number, rot = 0): { x: number; y: number; rot: number } {
  const a = SIDE_ANGLE + rot;
  return { x: x + Math.cos(a) * R * 0.93, y: y + Math.sin(a) * R * 0.93, rot: a };
}

/** Entfaltetes (denaturiertes) Enzym: Die Kette aus Aminosäuren ist ganz, nur die Form ist weg */
export function drawUnfolded(v: EnzView, x: number, y: number, R: number, seed: number): void {
  const g = v.g;
  const c = mixColor(bioColors(v.th).protein, v.th.muted, 0.18);
  const sway = v.still ? 0 : Math.sin(v.time * 1.3 + seed) * 0.06;
  const n = 74;
  const pts = Array.from({ length: n + 1 }, (_, i): Pt => {
    const s = i / n;
    const a = 2 * Math.PI * (1.45 * s) + seed * 1.7 + sway;
    const q = 0.3 + 0.62 * s + 0.24 * Math.sin(12 * s + seed);
    return [x + R * q * Math.cos(a) * 1.05, y + R * q * Math.sin(a) * 0.95];
  });
  const line = (w: number, color: string, dx = 0, dy = 0): void => {
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy)));
    g.strokeStyle = color;
    g.lineWidth = w;
    g.stroke();
  };
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const w = Math.max(3, R * 0.17);
  line(w + 1.4, mixColor(c, '#000000', v.th.dark ? 0.55 : 0.4));
  line(w, c);
  line(w * 0.34, mixColor(c, '#ffffff', 0.55), -w * 0.12, -w * 0.18);
  g.restore();
}

/** Wassermolekül als kleine Kugeln */
export function drawWater(v: EnzView, x: number, y: number, r: number, alpha = 1): void {
  const c = bioColors(v.th).water;
  const dark = v.th.dark;
  drawSphere(v.g, x - r * 0.75, y + r * 0.55, r * 0.55, mixColor(c, '#ffffff', 0.7), { dark, alpha });
  drawSphere(v.g, x + r * 0.75, y + r * 0.55, r * 0.55, mixColor(c, '#ffffff', 0.7), { dark, alpha });
  drawSphere(v.g, x, y, r, c, { dark, alpha });
}

/* ---------- viele Enzyme im Kreislauf ---------- */

export type EnzymeState = 'working' | 'free' | 'blocked' | 'both' | 'unfolded';

export interface FieldOptions {
  /** Zustand je Enzym (Reihenfolge = Rang im Umlauf) */
  states: readonly EnzymeState[];
  /** Umsetzungen je Sekunde im Bild (0 = steht) */
  speed: number;
  sub?: readonly [UnitShape, UnitShape];
  /** freie Substrat-Teilchen */
  substrate: number;
  /** freie Hemmstoff-Teilchen */
  inhibitor?: number;
  kind?: 'ohne' | 'komp' | 'nicht';
  /** nur leere Enzyme zeigen (Lösung verdeckt) */
  hide?: boolean;
}

const smooth = (t: number): number => {
  const q = Math.min(1, Math.max(0, t));
  return q * q * (3 - 2 * q);
};

/**
 * Enzyme in einem Raster, dazwischen freie Teilchen. Die Zahl je Zustand bleibt
 * gleich, aber die Zustände wandern: Ein Enzym gibt Produkte ab, ein anderes bindet.
 */
export function drawField(v: EnzView, r: Rect, o: FieldOptions): void {
  const g = v.g;
  const n = o.states.length;
  const sub = o.sub ?? POCKET;
  // Raster mit möglichst quadratischen Feldern
  let cols = 1;
  let best = 0;
  for (let c = 1; c <= n; c++) {
    const rows = Math.ceil(n / c);
    const s = Math.min(r.w / c, r.h / rows);
    if (s > best + 0.01) {
      best = s;
      cols = c;
    }
  }
  const rows = Math.ceil(n / cols);
  const cw = r.w / cols;
  const ch = r.h / rows;
  const R = Math.min(cw * 0.33, ch * 0.31, 58);
  const u = R * UNIT;
  const t = v.still ? 0 : v.time;
  const shift = t * o.speed;
  const centers = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? n - cols * (rows - 1) : cols;
    const cx = r.x + r.w / 2 + ((i % cols) - (inRow - 1) / 2) * cw + (hash(i + 5) - 0.5) * cw * 0.12;
    const cy = r.y + ch * (row + 0.56) + (hash(i + 15) - 0.5) * ch * 0.1;
    return { x: cx + Math.sin(t * 0.9 + i * 2.1) * R * 0.05, y: cy + Math.cos(t * 0.8 + i * 1.3) * R * 0.05, rot: (hash(i + 25) - 0.5) * 0.8 + Math.sin(t * 0.7 + i) * 0.06 };
  });
  // freie Teilchen: zuerst, also hinter den Enzymen, und nie auf einem Enzym
  const free = (count: number, seed: number, paint: (x: number, y: number, rot: number, k: number) => void): void => {
    let made = 0;
    for (let k = 0; made < count && k < count * 14 + 40; k++) {
      const bx = r.x + u * 2 + hash(k * 2 + seed) * (r.w - u * 4);
      const by = r.y + u * 2 + hash(k * 2 + seed + 1) * (r.h - u * 4);
      if (centers.some((c) => Math.hypot(c.x - bx, c.y - by) < R * 1.02 + u * 2.6)) continue;
      const wob = R * 0.09;
      paint(bx + Math.sin(t * 1.7 + k * 1.9) * wob, by + Math.cos(t * 1.4 + k * 2.7) * wob, hash(k + seed + 7) * 6.28 + t * 0.5 * (k % 2 ? 1 : -1), k);
      made++;
    }
  };
  free(o.substrate, 100, (x, y, rot) => drawSubstrate(v, sub, x, y, u, { rot }));
  if (o.inhibitor) free(o.inhibitor, 900, (x, y, rot) => (o.kind === 'nicht' ? drawSideInhibitor(v, x, y, R, { rot }) : drawCompetitor(v, x, y, u, { rot })));
  // bei verdeckter Lösung sind alle Enzyme gefaltet und leer
  const folded = o.hide ? o.states : o.states.filter((x) => x !== 'unfolded');
  const m = folded.length;
  centers.forEach((c, i) => {
    // Entfaltete Enzyme bleiben entfaltet; nur unter den gefalteten wandert der Rang
    const perm = (i * 7) % n;
    if (perm >= m) return drawUnfolded(v, c.x, c.y, R * 0.92, i + 1);
    const pos = (((perm + shift) % m) + m) % m;
    const idx = Math.floor(pos);
    const part = pos - idx;
    const state = o.hide ? 'free' : folded[idx]!;
    const prev = o.hide ? 'free' : folded[(idx - 1 + m) % m]!;
    const next = o.hide ? 'free' : folded[(idx + 1) % m]!;
    const nicht = o.kind === 'nicht';
    const withSide = nicht && (state === 'blocked' || state === 'both');
    drawEnzyme(v, c.x, c.y, R, { rot: c.rot, side: nicht, warp: withSide ? 0.85 : 0 });
    const p = pocketAt(c.x, c.y, R, c.rot);
    const out = { x: Math.sin(c.rot), y: -Math.cos(c.rot) };
    const side = { x: Math.cos(c.rot), y: Math.sin(c.rot) };
    if (state === 'working') {
      const come = prev === 'working' || o.speed === 0 ? 1 : smooth(part / 0.45);
      const far = (1 - come) * R * 0.9;
      const leave = next === 'working' || o.speed === 0 ? 0 : smooth((part - 0.55) / 0.45);
      if (leave > 0) {
        // Produkte lösen sich getrennt
        for (const [k, s] of [
          [0, -1],
          [1, 1],
        ] as const) drawUnit(v, sub[k], p.x + s * side.x * u * (1 + leave * 1.8) + out.x * leave * R * 0.7, p.y + s * side.y * u * (1 + leave * 1.8) + out.y * leave * R * 0.7, u, { alpha: 1 - leave * 0.6, rot: c.rot });
      } else drawSubstrate(v, sub, p.x + out.x * far, p.y + out.y * far, u, { rot: c.rot, alpha: 0.35 + 0.65 * come });
    } else if (state === 'blocked' && !nicht) {
      const come = prev === 'blocked' || o.speed === 0 ? 1 : smooth(part / 0.45);
      drawCompetitor(v, p.x + out.x * (1 - come) * R * 0.9, p.y + out.y * (1 - come) * R * 0.9, u, { rot: c.rot, alpha: 0.35 + 0.65 * come });
    }
    else if (state === 'both') drawSubstrate(v, sub, p.x + out.x * R * 0.1, p.y + out.y * R * 0.1, u, { rot: c.rot + 0.12 });
    if (withSide) {
      const s = sideAt(c.x, c.y, R, c.rot);
      drawSideInhibitor(v, s.x, s.y, R, { rot: s.rot });
    }
  });
  g.globalAlpha = 1;
}

/** Runder Ausschnitt mit Teilchen */
export function drawFieldZoom(v: EnzView, cx: number, cy: number, rad: number, o: FieldOptions, from?: { x: number; y: number }): void {
  const q = rad * 0.8;
  zoomCircle(v, cx, cy, rad, () => drawField(v, { x: cx - q, y: cy - q, w: 2 * q, h: 2 * q }, o), from);
}
