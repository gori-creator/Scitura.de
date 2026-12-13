/**
 * Teilchenbilder der Luft: N₂, O₂, Ar, CO₂ und H₂O als Kugeln in den
 * Atomfarben des Themas (Teilchenform wie in `verbrennung/particles.ts`),
 * Kästen mit 100 bzw. 2500 Teilchen und Kalk-Körnchen im Kalkwasser.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere } from '../../../sim-core/chem';
import { label, measure, type View } from './common';
import { hash, PARTS, type Mix, type Part } from './model';

export type MolKind = 'o2' | 'n2' | 'ar' | 'co2' | 'h2o' | 'so2' | 'fuel';

/** Farbe eines Atoms nach Elementsymbol */
export function atomColor(v: View, el: string): string {
  switch (el) {
    case 'O':
      return v.colors.o;
    case 'N':
      return v.colors.n;
    case 'C':
      return v.colors.c;
    case 'H':
      return v.colors.h;
    case 'S':
      return v.colors.s;
    case 'Ar':
      return v.colors.noble;
    default:
      return v.colors.c;
  }
}

/** Atome eines Teilchens relativ zur Mitte (in Radien) */
function layout(kind: MolKind): [string, number, number, number][] {
  switch (kind) {
    case 'o2':
      return [
        ['O', -0.55, 0, 1],
        ['O', 0.55, 0, 1],
      ];
    case 'n2':
      return [
        ['N', -0.55, 0, 1],
        ['N', 0.55, 0, 1],
      ];
    case 'ar':
      return [['Ar', 0, 0, 1.1]];
    case 'co2':
      return [
        ['O', -1.05, 0, 0.9],
        ['C', 0, 0, 0.85],
        ['O', 1.05, 0, 0.9],
      ];
    case 'so2':
      return [
        ['O', -0.95, 0.45, 0.85],
        ['S', 0, -0.1, 1.05],
        ['O', 0.95, 0.45, 0.85],
      ];
    case 'h2o':
      return [
        ['H', -0.7, 0.55, 0.6],
        ['O', 0, 0, 0.95],
        ['H', 0.7, 0.55, 0.6],
      ];
    default:
      // Ausschnitt einer Kohlenwasserstoffkette
      return [
        ['C', -1.1, 0.25, 0.8],
        ['C', -0.35, -0.25, 0.8],
        ['C', 0.4, 0.25, 0.8],
        ['C', 1.15, -0.25, 0.8],
      ];
  }
}

/** Ein Teilchen an (x, y) mit Atomradius r und Drehwinkel */
export function drawMol(v: View, x: number, y: number, kind: MolKind, r: number, angle = 0, alpha = 1): void {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  // hintere Atome zuerst, damit die Kugeln sich sauber überdecken
  const atoms = layout(kind).sort((a, b) => a[3] - b[3]);
  for (const [el, dx, dy, k] of atoms) {
    drawSphere(v.g, x + (dx * c - dy * s) * r, y + (dx * s + dy * c) * r, r * k, atomColor(v, el), { dark: v.th.dark, alpha });
  }
}

/** Teilchenart eines Luftbestandteils */
export function molOf(part: Part): MolKind {
  return part;
}

/** Farbe eines Bestandteils für Kreis, Balken und Legende */
export function partColor(v: View, part: Part): string {
  switch (part) {
    case 'n2':
      return v.colors.n;
    case 'o2':
      return v.colors.o;
    case 'ar':
      return v.colors.noble;
    default:
      return v.th.series[3]!;
  }
}

/**
 * Reihenfolge der Teilchen auf dem Raster: feste, durchmischte Plätze
 * (gleiches Bild bei gleichen Zahlen).
 */
export function shuffledKinds(counts: Record<Part, number>, seed = 7): Part[] {
  const list: Part[] = [];
  for (const p of PARTS) for (let i = 0; i < counts[p]; i++) list.push(p);
  const order = list.map((p, i) => ({ p, k: hash(i * 3.7 + seed) }));
  order.sort((a, b) => a.k - b.k);
  return order.map((o) => o.p);
}

export interface BoxOptions {
  /** Anzahl der Teilchen je Art */
  counts: Record<Part, number>;
  /** leichte Bewegung */
  time?: number;
  still?: boolean;
  /** eine Art hervorheben (andere blass) */
  focus?: Part | null;
  /** Wasserdampf-Teilchen zusätzlich (Anzahl) */
  water?: number;
  seed?: number;
  /** Rahmen zeichnen */
  frame?: boolean;
}

/**
 * Kasten mit Teilchen auf einem Raster (leicht verwackelt). Gibt den
 * Teilchenradius zurück.
 */
export function drawParticleGrid(v: View, r: Rect, o: BoxOptions): number {
  const g = v.g;
  const kinds = shuffledKinds(o.counts, o.seed ?? 7);
  const water = Math.max(0, Math.round(o.water ?? 0));
  const n = kinds.length + water;
  if (n === 0 || r.w < 10 || r.h < 10) return 0;
  // Rasterteilung: möglichst quadratische Zellen
  let cols = Math.max(1, Math.round(Math.sqrt((n * r.w) / r.h)));
  let rows = Math.ceil(n / cols);
  while (rows * (r.w / cols) > r.h * 1.02 && cols < n) {
    cols++;
    rows = Math.ceil(n / cols);
  }
  const cw = r.w / cols;
  const ch = r.h / rows;
  const cell = Math.min(cw, ch);
  const rad = Math.max(0.8, cell * 0.2);
  if (o.frame !== false) {
    g.save();
    roundRect(g, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 8);
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.04 : 0.02);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.18);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
  const all: (Part | 'h2o')[] = [...kinds];
  for (let i = 0; i < water; i++) all.splice(Math.floor(hash(i * 5.1 + 2) * (all.length + 1)), 0, 'h2o');
  const t = o.still ? 0 : (o.time ?? 0);
  all.forEach((kind, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const jx = (hash(i * 1.3 + 0.4) - 0.5) * cw * 0.3 + (o.still ? 0 : Math.sin(t * 1.7 + i) * cw * 0.06);
    const jy = (hash(i * 2.9 + 1.1) - 0.5) * ch * 0.3 + (o.still ? 0 : Math.cos(t * 1.3 + i * 0.7) * ch * 0.06);
    const x = r.x + (col + 0.5) * cw + jx;
    const y = r.y + (row + 0.5) * ch + jy;
    const ang = hash(i * 4.7) * Math.PI + (o.still ? 0 : t * 0.4 * (hash(i) - 0.5));
    const faded = o.focus && kind !== o.focus;
    if (rad < 2.2) {
      // sehr kleine Teilchen: nur Punkte
      g.save();
      g.globalAlpha = faded ? 0.25 : 1;
      g.fillStyle = kind === 'h2o' ? v.colors.h : partColor(v, kind);
      g.beginPath();
      g.arc(x, y, kind === 'co2' ? rad * 2.4 : rad * 1.25, 0, Math.PI * 2);
      g.fill();
      g.restore();
      return;
    }
    const kindRad = kind === 'co2' ? rad * 0.8 : kind === 'ar' ? rad * 1.05 : rad;
    drawMol(v, x, y, kind, kindRad, ang, faded ? 0.25 : 1);
  });
  return rad;
}

/** Ein Kreis um ein Teilchen (z. B. das eine CO₂ unter 2500) mit Beschriftung */
export function ringAround(v: View, x: number, y: number, rad: number, text: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  const w = measure(v, text, 12, 700);
  const tx = Math.max(x - w / 2, Math.min(x + rad + 6, x + 40));
  label(v, text, tx, y - rad - 10, { size: 12, weight: 700, color: v.th.series[3], halo: true });
}

/** Lage des n-ten Teilchens im Raster (für ringAround) */
export function gridSpot(r: Rect, n: number, index: number): { x: number; y: number; cell: number } {
  let cols = Math.max(1, Math.round(Math.sqrt((n * r.w) / r.h)));
  let rows = Math.ceil(n / cols);
  while (rows * (r.w / cols) > r.h * 1.02 && cols < n) {
    cols++;
    rows = Math.ceil(n / cols);
  }
  const cw = r.w / cols;
  const ch = r.h / rows;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return { x: r.x + (col + 0.5) * cw, y: r.y + (row + 0.5) * ch, cell: Math.min(cw, ch) };
}

/**
 * Teilchenbild im Kalkwasser: gelöste Kalk-Teilchen (Calcium-Ionen als
 * Kugeln mit Hydroxid-Partnern vereinfacht), Kohlenstoffdioxid-Teilchen
 * und Kalk-Körnchen (je mehr Trübung, desto mehr Körnchen).
 */
export function drawLimeParticles(v: View, box: Rect, milk: number, co2In: number, still: boolean, time: number): void {
  const g = v.g;
  const t = still ? 0 : time;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const R = box.w / 2;
  // Wasser als blasse Punkte
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.16);
  for (let i = 0; i < 70; i++) {
    const a = hash(i * 1.7) * Math.PI * 2;
    const d = Math.sqrt(hash(i * 3.1 + 1)) * R * 0.95;
    g.beginPath();
    g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * 0.035, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  const grains = Math.round(milk * 14);
  const dissolved = Math.max(0, 10 - grains);
  // gelöster Kalk: grüne Kugeln
  for (let i = 0; i < dissolved; i++) {
    const a = hash(i * 5.3 + 2) * Math.PI * 2 + (still ? 0 : t * 0.2);
    const d = (0.2 + 0.7 * hash(i * 2.2)) * R;
    drawSphereSimple(v, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * 0.075, v.colors.alkaline);
  }
  // Kalk-Körnchen: kleine weiße Klumpen
  for (let i = 0; i < grains; i++) {
    const a = hash(i * 7.9 + 4) * Math.PI * 2;
    const d = (0.15 + 0.75 * hash(i * 4.4 + 3)) * R;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d + (still ? 0 : Math.sin(t + i) * 2);
    g.save();
    g.fillStyle = v.th.dark ? '#e8eef5' : '#ffffff';
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < 7; k++) {
      const b = (k / 7) * Math.PI * 2;
      const rr = R * (0.08 + 0.03 * hash(i * 11 + k));
      if (k === 0) g.moveTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr);
      else g.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
  // Kohlenstoffdioxid kommt mit den Blasen
  const co2 = Math.min(6, Math.round(co2In));
  for (let i = 0; i < co2; i++) {
    const a = hash(i * 9.1 + 6) * Math.PI * 2 + (still ? 0 : t * 0.5);
    const d = (0.3 + 0.55 * hash(i * 6.6)) * R;
    drawMol(v, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 'co2', R * 0.06, a);
  }
}

function drawSphereSimple(v: View, x: number, y: number, r: number, color: string): void {
  drawSphere(v.g, x, y, r, color, { dark: v.th.dark });
}

/** Kasten-Legende der Bestandteile; gibt die Höhe zurück */
export function partLegend(v: View, x: number, y: number, w: number, parts: readonly Part[], text: (p: Part) => string): number {
  let cx = x;
  let cy = y;
  for (const p of parts) {
    const s = text(p);
    const iw = 15 + measure(v, s, 12) + 14;
    if (cx > x && cx + iw > x + w) {
      cx = x;
      cy += 18;
    }
    v.g.save();
    v.g.fillStyle = partColor(v, p);
    v.g.beginPath();
    v.g.arc(cx + 5, cy, 5, 0, Math.PI * 2);
    v.g.fill();
    v.g.restore();
    label(v, s, cx + 15, cy, { size: 12, color: v.th.muted });
    cx += iw;
  }
  return cy - y + 18;
}

/** Summe einer Mischung (zur Prüfung) */
export function mixTotal(m: Mix): number {
  return PARTS.reduce((s, p) => s + m[p], 0);
}
