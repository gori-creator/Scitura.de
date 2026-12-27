/**
 * Mikroskopisches Sehfeld: Präparate in Weltkoordinaten (µm), damit die
 * Größenverhältnisse stimmen. Jedes Präparat hat mehrere Ebenen in
 * verschiedener Tiefe; Ebenen außerhalb der Schärfentiefe werden unscharf.
 * Alles ist reproduzierbar (`seededRandom` je Feld des Präparats).
 */
import { mixColor, offscreenCanvas, seededRandom, withAlpha } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import { blurRadius, fieldDiameterMm, illumination, type Objective, type SpecimenId } from './model';

type G = CanvasRenderingContext2D;
type Theme = BioView['th'];

/** sichtbarer Bereich in µm */
interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Pixel je µm */
  s: number;
}

export interface Stain {
  light: string;
  iodine: string;
  blue: string;
  green: string;
  violet: string;
}

/** Färbungen aus den Reihenfarben, vor hellem Lampenlicht */
export function stains(th: Theme): Stain {
  const [blue, , green, orange, violet] = th.series as [string, string, string, string, string];
  return {
    light: mixColor('#fdfbf4', orange, 0.015),
    iodine: mixColor(orange, '#6b4a10', th.dark ? 0.45 : 0.3),
    blue: mixColor(blue, '#1d2a6b', th.dark ? 0.45 : 0.25),
    green: mixColor(green, '#7dbb2e', 0.55),
    violet: mixColor(violet, '#2b1a55', th.dark ? 0.4 : 0.2),
  };
}

const hash = (a: number, b: number, c = 0): number => (((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) >>> 0) + 1;
const rnd = (a: number, b: number, c = 0) => seededRandom(hash(a + 5000, b + 5000, c));

/** geschlossene, weiche Kurve durch die Punkte */
function blob(g: G, pts: [number, number][]): void {
  const n = pts.length;
  g.beginPath();
  g.moveTo((pts[n - 1]![0] + pts[0]![0]) / 2, (pts[n - 1]![1] + pts[0]![1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % n]!;
    g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  g.closePath();
}

function ring(rand: () => number, x: number, y: number, rx: number, ry: number, n: number, rough: number, turn = 0): [number, number][] {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + rand() * (2.2 / n);
    const k = 1 + (rand() - 0.5) * rough;
    const u = Math.cos(a) * rx * k;
    const v = Math.sin(a) * ry * k;
    return [x + u * c - v * s, y + u * s + v * c];
  });
}

function dot(g: G, x: number, y: number, r: number): void {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** Luftblase: typisches Fundstück in Präparaten */
function bubble(g: G, x: number, y: number, r: number): void {
  const grad = g.createRadialGradient(x, y, r * 0.55, x, y, r);
  grad.addColorStop(0, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.55, 'rgba(120,120,125,0.25)');
  grad.addColorStop(0.9, 'rgba(25,25,30,0.8)');
  grad.addColorStop(1, 'rgba(25,25,30,0)');
  g.fillStyle = grad;
  dot(g, x, y, r);
}

/* ------------------------------------------------------------ Zwiebelhaut */

const ROW = 64;
const LEN = 300;
/** Grenze zwischen zwei Zellreihen: leicht gewellt */
const rowY = (i: number, x: number): number => i * ROW + Math.sin(x / 190 + i * 2.3) * 9 + Math.sin(x / 61 + i * 5.1) * 3;
/** Querwand k in Reihe i (mit Schräge) */
function endWall(i: number, k: number): { x: number; slant: number } {
  const r = rnd(i, k, 1);
  const shift = rnd(i, 0, 2)() * LEN;
  return { x: k * LEN + shift + (r() - 0.5) * 150, slant: (r() - 0.5) * 70 };
}

function onion(g: G, b: Box, col: Stain): void {
  const wall = col.iodine;
  const lw = Math.max(0.9, 3.6 * b.s);
  // Iod färbt das ganze Häutchen zart gelb
  g.fillStyle = withAlpha(mixColor(wall, '#ffd23a', 0.8), 0.17);
  g.fillRect(b.x0 - 20, b.y0 - 20, b.x1 - b.x0 + 40, b.y1 - b.y0 + 40);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const i0 = Math.floor(b.y0 / ROW) - 1;
  const i1 = Math.ceil(b.y1 / ROW) + 1;
  for (let i = i0; i <= i1; i++) {
    const k0 = Math.floor(b.x0 / LEN) - 3;
    const k1 = Math.ceil(b.x1 / LEN) + 2;
    for (let k = k0; k < k1; k++) {
      const a = endWall(i, k);
      const c = endWall(i, k + 1);
      const xa = a.x - a.slant / 2;
      const xb = c.x - c.slant / 2;
      const xc = c.x + c.slant / 2;
      const xd = a.x + a.slant / 2;
      if (Math.max(xb, xc) < b.x0 || Math.min(xa, xd) > b.x1) continue;
      const r = rnd(i, k, 3);
      const path = (): void => {
        g.beginPath();
        g.moveTo(xa, rowY(i, xa));
        for (let j = 1; j <= 8; j++) {
          const x = xa + ((xb - xa) * j) / 8;
          g.lineTo(x, rowY(i, x));
        }
        g.quadraticCurveTo((xb + xc) / 2 + (r() - 0.5) * 22, (rowY(i, xb) + rowY(i + 1, xc)) / 2, xc, rowY(i + 1, xc));
        for (let j = 1; j <= 8; j++) {
          const x = xc + ((xd - xc) * j) / 8;
          g.lineTo(x, rowY(i + 1, x));
        }
        g.closePath();
      };
      path();
      g.fillStyle = withAlpha(wall, 0.05 + r() * 0.1);
      g.fill();
      path();
      g.strokeStyle = withAlpha(wall, 0.75);
      g.lineWidth = lw;
      g.stroke();
      const cy = (rowY(i, (xa + xb) / 2) + rowY(i + 1, (xa + xb) / 2)) / 2;
      const wide = xb - xa;
      const hi = rowY(i + 1, (xa + xb) / 2) - rowY(i, (xa + xb) / 2);
      // zweite, feine Linie: Wand mit Dicke, dahinter der Plasmasaum
      if (b.s > 0.5) {
        g.save();
        path();
        g.clip();
        path();
        g.strokeStyle = withAlpha(wall, 0.16);
        g.lineWidth = 11;
        g.stroke();
        g.restore();
        // Plasmastränge
        g.strokeStyle = withAlpha(wall, 0.13);
        g.lineWidth = 1.6;
        g.beginPath();
        for (let j = 0; j < 4; j++) {
          const x = xa + wide * (0.12 + r() * 0.76);
          g.moveTo(x, cy - hi * 0.4);
          g.bezierCurveTo(x + 30 * (r() - 0.5), cy - 10, x + 60 * (r() - 0.5), cy + 10, x + 50 * (r() - 0.5), cy + hi * 0.4);
        }
        g.stroke();
        g.fillStyle = withAlpha(wall, 0.2);
        for (let j = 0; j < 45; j++) dot(g, xa + wide * (0.05 + r() * 0.9), cy + hi * (r() - 0.5) * 0.82, 0.6 + r() * 1.5);
      }
      // Zellkern, oft nahe an einer Wand
      const nx = xa + wide * (0.2 + r() * 0.6);
      const ny = cy + hi * (r() - 0.5) * 0.42;
      const nr = 12 + r() * 4;
      const nucleus = ring(r, nx, ny, nr * 1.25, nr * 0.82, 9, 0.14, (r() - 0.5) * 0.7);
      blob(g, nucleus);
      g.fillStyle = withAlpha(wall, 0.5);
      g.fill();
      g.strokeStyle = withAlpha(wall, 0.8);
      g.lineWidth = Math.max(0.3, 1.4 * b.s);
      g.stroke();
      if (b.s > 0.5) {
        g.fillStyle = withAlpha(wall, 0.75);
        dot(g, nx - 3 + r() * 6, ny - 2 + r() * 4, 2.6 + r());
        for (let j = 0; j < 12; j++) dot(g, nx + nr * (r() - 0.5) * 1.6, ny + nr * (r() - 0.5), 1);
      }
    }
  }
}

/** ferne Unreinheiten und Luftblasen über dem Präparat */
function debris(g: G, b: Box, seed: number, color: string): void {
  const C = 900;
  for (let i = Math.floor(b.x0 / C) - 1; i <= b.x1 / C; i++) {
    for (let j = Math.floor(b.y0 / C) - 1; j <= b.y1 / C; j++) {
      const r = rnd(i, j, seed);
      if (r() < 0.22) bubble(g, (i + r()) * C, (j + r()) * C, 22 + r() * 55);
      g.fillStyle = withAlpha(color, 0.35);
      for (let k = 0; k < 4; k++) dot(g, (i + r()) * C, (j + r()) * C, 2 + r() * 5);
    }
  }
}

/* ------------------------------------------------------------ Wasserpest */

const LEAF_W = 2300;
const LEAF_L = 9000;
/** halbe Blattbreite an der Stelle y (µm); Blatt steht senkrecht, Spitze oben */
export function leafHalf(y: number): number {
  const t = (y + 2600) / LEAF_L;
  if (t <= 0 || t >= 1) return 0;
  return (LEAF_W / 2) * Math.min(1, Math.sin(Math.PI * Math.pow(t, 0.55)) * 1.12);
}

function leafPath(g: G): void {
  g.beginPath();
  g.moveTo(0, -2600);
  for (const side of [1, -1]) {
    for (let k = 0; k <= 90; k++) {
      const y = -2600 + (side === 1 ? k : 90 - k) * (LEAF_L / 90);
      g.lineTo(side * leafHalf(y), y);
    }
  }
  g.closePath();
}

interface LeafCell {
  x: number;
  y: number;
  w: number;
  h: number;
  seed: number;
}

/** Zellen einer Blattschicht im Ausschnitt (Reihen längs des Blatts) */
export function leafCells(b: { x0: number; y0: number; x1: number; y1: number }, layer: number): LeafCell[] {
  const out: LeafCell[] = [];
  const CW = 40;
  const CL = 115;
  for (let i = Math.floor(b.x0 / CW) - 1; i <= Math.ceil(b.x1 / CW); i++) {
    const rib = Math.abs(i) <= 2;
    const len = rib ? 190 : CL;
    const x = i * CW + (layer ? 17 : 0);
    const shift = rnd(i, layer, 7)() * len;
    for (let k = Math.floor((b.y0 - shift) / len) - 1; k <= Math.ceil((b.y1 - shift) / len); k++) {
      const r = rnd(i, k, 11 + layer);
      const y = k * len + shift + (r() - 0.5) * len * 0.3;
      const next = (k + 1) * len + shift + (rnd(i, k + 1, 11 + layer)() - 0.5) * len * 0.3;
      if (Math.abs(x + CW / 2) > leafHalf(y + (next - y) / 2) - 8) continue;
      out.push({ x, y, w: CW, h: next - y, seed: hash(i, k, layer + 20) });
    }
  }
  return out;
}

/** Punkt auf dem Weg entlang der Zellwand (abgerundetes Rechteck), s ∈ [0, 1) */
function onWall(c: LeafCell, s: number, inset: number): { x: number; y: number; a: number } {
  const w = c.w - 2 * inset;
  const h = c.h - 2 * inset;
  const per = 2 * (w + h);
  let d = (((s % 1) + 1) % 1) * per;
  const x0 = c.x + inset;
  const y0 = c.y + inset;
  if (d < h) return { x: x0, y: y0 + h - d, a: Math.PI / 2 };
  d -= h;
  if (d < w) return { x: x0 + d, y: y0, a: 0 };
  d -= w;
  if (d < h) return { x: x0 + w, y: y0 + d, a: Math.PI / 2 };
  return { x: x0 + w - (d - h), y: y0 + h, a: 0 };
}

/** Geschwindigkeit der Plasmaströmung in µm/s */
const STREAM = 9;

function elodea(g: G, b: Box, col: Stain, layer: number, time: number): void {
  const wall = mixColor(col.green, '#2f4418', 0.55);
  if (layer === 0) {
    leafPath(g);
    g.fillStyle = withAlpha(col.green, 0.12);
    g.fill();
  }
  // Randzähne
  if (layer === 0) {
    g.fillStyle = withAlpha(wall, 0.55);
    for (let y = -2400; y < 6300; y += 190) {
      if (y < b.y0 - 200 || y > b.y1 + 200) continue;
      for (const side of [-1, 1]) {
        const x = side * leafHalf(y);
        g.beginPath();
        g.moveTo(x - side * 6, y + 70);
        g.quadraticCurveTo(x + side * 40, y + 10, x + side * 28, y - 45);
        g.quadraticCurveTo(x + side * 8, y, x - side * 6, y - 25);
        g.fill();
      }
    }
  }
  const lw = Math.max(0.4, 2.4 * b.s);
  g.lineJoin = 'round';
  for (const c of leafCells(b, layer)) {
    const r = seededRandom(c.seed);
    const rib = Math.abs(Math.round((c.x - (layer ? 17 : 0)) / 40)) <= 2;
    if (b.s > 0.2) {
      const j = () => (r() - 0.5) * 7;
      g.beginPath();
      g.moveTo(c.x + 5 + j(), c.y + j());
      g.lineTo(c.x + c.w - 5 + j(), c.y + j());
      g.quadraticCurveTo(c.x + c.w, c.y, c.x + c.w, c.y + 7);
      g.lineTo(c.x + c.w + j() * 0.5, c.y + c.h - 7);
      g.quadraticCurveTo(c.x + c.w, c.y + c.h, c.x + c.w - 6, c.y + c.h);
      g.lineTo(c.x + 5, c.y + c.h + j());
      g.quadraticCurveTo(c.x, c.y + c.h, c.x, c.y + c.h - 6);
      g.lineTo(c.x + j() * 0.5, c.y + 6);
      g.quadraticCurveTo(c.x, c.y, c.x + 5, c.y);
      g.fillStyle = withAlpha(col.green, rib ? 0.05 : 0.07 + r() * 0.06);
      g.fill();
      g.strokeStyle = withAlpha(wall, layer ? 0.4 : 0.6);
      g.lineWidth = lw;
      g.stroke();
    } else {
      g.fillStyle = withAlpha(col.green, rib ? 0.1 : 0.14 + r() * 0.2);
      g.fillRect(c.x + 4, c.y + 4, c.w - 8, c.h - 8);
      g.strokeStyle = withAlpha(wall, 0.35);
      g.lineWidth = lw;
      g.strokeRect(c.x, c.y, c.w, c.h);
      continue;
    }
    // Chloroplasten (≈ 5 µm) entlang der Wand, alle in derselben Richtung unterwegs
    const n = rib ? 7 : 17 + Math.floor(r() * 9);
    const per = 2 * (c.w + c.h);
    const dir = r() < 0.5 ? 1 : -1;
    for (let k = 0; k < n; k++) {
      const s = (k + r() * 0.8) / n + (dir * time * STREAM) / per;
      const p = onWall(c, s, 5.5 + r() * 3);
      g.fillStyle = withAlpha(mixColor(col.green, '#24430c', 0.25 + r() * 0.3), layer ? 0.7 : 0.9);
      g.beginPath();
      g.ellipse(p.x, p.y, 3.4 + r(), 2.3 + r() * 0.5, p.a + (r() - 0.5) * 0.5, 0, Math.PI * 2);
      g.fill();
      if (b.s > 0.7) {
        g.fillStyle = withAlpha('#17300a', 0.4);
        dot(g, p.x + r() * 2 - 1, p.y + r() * 2 - 1, 0.8);
      }
    }
  }
}

/* ------------------------------------------------------------ Mundschleimhaut */

const CHEEK = 120;

function cheekCell(g: G, b: Box, col: Stain, r: () => number, x: number, y: number): void {
  const rad = 24 + r() * 7;
  const n = 6 + Math.floor(r() * 3);
  const turn = r() * Math.PI;
  const pts = ring(r, x, y, rad * (1 + r() * 0.2), rad * (0.8 + r() * 0.2), n, 0.42, turn);
  // Ecken betonen: flache Zellen mit kantigem Umriss
  const poly: [number, number][] = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length]!;
    poly.push(p, [p[0] * 0.85 + q[0] * 0.15, p[1] * 0.85 + q[1] * 0.15], [(p[0] + q[0]) / 2 + (r() - 0.5) * 6, (p[1] + q[1]) / 2 + (r() - 0.5) * 6], [p[0] * 0.15 + q[0] * 0.85, p[1] * 0.15 + q[1] * 0.85]);
  });
  blob(g, poly);
  const grad = g.createRadialGradient(x, y, 4, x, y, rad * 1.2);
  grad.addColorStop(0, withAlpha(col.blue, 0.2));
  grad.addColorStop(1, withAlpha(col.blue, 0.09));
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = withAlpha(col.blue, 0.5);
  g.lineWidth = Math.max(0.3, 1.1 * b.s);
  g.stroke();
  if (b.s > 0.5) {
    // umgeschlagener Rand und Falten
    const p = pts[0]!;
    const q = pts[1]!;
    const s = pts[2]!;
    g.fillStyle = withAlpha(col.blue, 0.17);
    g.beginPath();
    g.moveTo(p[0], p[1]);
    g.quadraticCurveTo(q[0], q[1], s[0], s[1]);
    g.quadraticCurveTo(x + (q[0] - x) * 0.45, y + (q[1] - y) * 0.45, p[0], p[1]);
    g.fill();
    g.strokeStyle = withAlpha(col.blue, 0.22);
    g.lineWidth = 0.9;
    g.beginPath();
    const t = pts[4]!;
    g.moveTo(x + (t[0] - x) * 0.9, y + (t[1] - y) * 0.9);
    g.quadraticCurveTo(x - 8 + r() * 6, y + 9, x + (pts[3]![0] - x) * 0.5, y + (pts[3]![1] - y) * 0.5);
    g.stroke();
    g.fillStyle = withAlpha(col.blue, 0.3);
    for (let k = 0; k < 55; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * rad * 0.78;
      dot(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.35 + r() * 0.7);
    }
    // Bakterien auf der Zelle
    g.fillStyle = withAlpha(col.violet, 0.75);
    for (let k = 0; k < 16; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * rad * 0.95;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.3, 0.65, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  const nx = x + (r() - 0.5) * 9;
  const ny = y + (r() - 0.5) * 9;
  blob(g, ring(r, nx, ny, 5.2, 4.1, 8, 0.12, r() * 3));
  g.fillStyle = withAlpha(col.blue, 0.78);
  g.fill();
  if (b.s > 0.5) {
    g.strokeStyle = withAlpha(col.blue, 0.35);
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = withAlpha(col.violet, 0.7);
    for (let k = 0; k < 9; k++) dot(g, nx + (r() - 0.5) * 6, ny + (r() - 0.5) * 4, 0.7);
  }
}

function cheek(g: G, b: Box, col: Stain, layer: number): void {
  for (let i = Math.floor(b.x0 / CHEEK) - 1; i <= b.x1 / CHEEK + 1; i++) {
    for (let j = Math.floor(b.y0 / CHEEK) - 1; j <= b.y1 / CHEEK + 1; j++) {
      const r = rnd(i, j, 31 + layer);
      const x = (i + 0.2 + r() * 0.6) * CHEEK;
      const y = (j + 0.2 + r() * 0.6) * CHEEK;
      if (layer === 1) {
        // Zellen, die etwas höher liegen (Häufchen)
        if (r() < 0.2) cheekCell(g, b, col, r, x, y);
        continue;
      }
      const u = r();
      const center = i === 0 && j === 0;
      if (center) cheekCell(g, b, col, r, 62, 45);
      else if (u < 0.62) cheekCell(g, b, col, r, x, y);
      if (u > 0.4 && u < 0.62) cheekCell(g, b, col, r, x + 36, y + 14);
      if (b.s > 0.2) {
        // freie Bakterien im Speichel
        g.fillStyle = withAlpha(col.violet, 0.6);
        for (let k = 0; k < 9; k++) dot(g, (i + r()) * CHEEK, (j + r()) * CHEEK, 0.6 + r() * 0.5);
      }
    }
  }
}

/* ------------------------------------------------------------ Bakterien */

function bacteria(g: G, b: Box, col: Stain): void {
  // zarte, ungleichmäßige Reste der Färbung
  const F = 420;
  for (let i = Math.floor(b.x0 / F) - 1; i <= b.x1 / F + 1; i++) {
    for (let j = Math.floor(b.y0 / F) - 1; j <= b.y1 / F + 1; j++) {
      const r = rnd(i, j, 41);
      const x = (i + r()) * F;
      const y = (j + r()) * F;
      const rad = 90 + r() * 220;
      const grad = g.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, withAlpha(col.violet, 0.02 + r() * 0.07));
      grad.addColorStop(1, withAlpha(col.violet, 0));
      g.fillStyle = grad;
      dot(g, x, y, rad);
    }
  }
  // Unter 4× sind 2 µm kleiner als ein Bildpunkt: nur der Schleier bleibt
  if (b.s < 0.2) return;
  const fine = b.s > 0.6;
  const C = 45;
  // Mindestgröße, damit die Formen bei 40× als Punkte und Stäbchen sichtbar sind
  const k = Math.max(1, 0.75 / b.s);
  for (let i = Math.floor(b.x0 / C); i <= b.x1 / C; i++) {
    for (let j = Math.floor(b.y0 / C); j <= b.y1 / C; j++) {
      const r = rnd(i, j, 43);
      const cluster = r() < 0.12;
      const n = fine ? (cluster ? 22 : Math.floor(r() * 7)) : cluster ? 8 : 1;
      const kind = r();
      const cx = (i + r()) * C;
      const cy = (j + r()) * C;
      g.fillStyle = withAlpha(col.violet, fine ? 0.82 : 0.45);
      g.strokeStyle = g.fillStyle;
      g.lineCap = 'round';
      for (let m = 0; m < n; m++) {
        const x = cluster ? cx + (r() - 0.5) * 22 : (i + r()) * C;
        const y = cluster ? cy + (r() - 0.5) * 22 : (j + r()) * C;
        if (!fine) {
          const d = Math.max(1.6 / b.s, 2);
          g.fillRect(x, y, d, d);
        } else if (kind < 0.62) {
          const a = r() * Math.PI;
          const len = 0.9 + r() * 1.4;
          g.lineWidth = 0.85 * k;
          g.beginPath();
          g.moveTo(x - Math.cos(a) * len, y - Math.sin(a) * len);
          g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
          g.stroke();
        } else dot(g, x, y, 0.65 * k);
      }
    }
  }
}

/* ------------------------------------------------------------ Ebenen und Bild */

interface Layer {
  /** Tiefe in µm (Schärfeebene 0 = Hauptschicht) */
  z: number;
  animated?: boolean;
  draw: (g: G, b: Box, col: Stain, time: number) => void;
}

export const LAYERS: Record<SpecimenId, Layer[]> = {
  zwiebel: [
    { z: 0, draw: (g, b, col) => onion(g, b, col) },
    { z: 30, draw: (g, b, col) => debris(g, b, 51, col.iodine) },
  ],
  wasserpest: [
    { z: -14, animated: true, draw: (g, b, col, t) => elodea(g, b, col, 1, t * 0.8 + 3) },
    { z: 0, animated: true, draw: (g, b, col, t) => elodea(g, b, col, 0, t) },
    { z: 45, draw: (g, b, col) => debris(g, b, 53, col.green) },
  ],
  mund: [
    { z: 0, draw: (g, b, col) => cheek(g, b, col, 0) },
    { z: 9, draw: (g, b, col) => cheek(g, b, col, 1) },
    { z: 35, draw: (g, b, col) => debris(g, b, 57, col.blue) },
  ],
  bakterien: [
    { z: 0, draw: (g, b, col) => bacteria(g, b, col) },
    { z: 25, draw: (g, b, col) => debris(g, b, 59, col.violet) },
  ],
};

export interface FieldOptions {
  id: SpecimenId;
  objective: Objective;
  /** Stellung des Feintriebs in µm (0 = Hauptschicht scharf) */
  focus: number;
  aperture: number;
  /** Ausschnitt in µm */
  sx: number;
  sy: number;
  time: number;
}

type Off = ReturnType<typeof offscreenCanvas>;

export class FieldRenderer {
  private cache = new Map<number, { key: string; off: Off }>();
  private temp: Off[] = [];

  private buffer(i: number, w: number, h: number): Off {
    let c = this.temp[i];
    if (!c || c.canvas.width !== w || c.canvas.height !== h) c = this.temp[i] = offscreenCanvas(w, h, 1);
    c.g.clearRect(0, 0, w, h);
    return c;
  }

  /** Unschärfe durch stufenweises Verkleinern und Vergrößern (ohne `ctx.filter`, läuft überall) */
  private blurred(src: HTMLCanvasElement, radius: number): HTMLCanvasElement {
    const factor = 1 + radius * 1.15;
    const sizes: number[] = [];
    let f = 2;
    while (f < factor) {
      sizes.push(f);
      f *= 2;
    }
    sizes.push(factor);
    let cur = src;
    let n = 0;
    const step = (div: number): void => {
      const w = Math.max(2, Math.round(src.width / div));
      const c = this.buffer(n++, w, w);
      c.g.drawImage(cur, 0, 0, w, w);
      cur = c.canvas;
    };
    for (const d of sizes) step(d);
    for (let i = sizes.length - 2; i >= 0; i--) step(sizes[i]!);
    step(1);
    return cur;
  }

  /** Sehfeld als Kreis um (cx, cy) mit Radius `rad` zeichnen. `dpr` = Gerätepixel je logischem Pixel. */
  draw(g: G, th: Theme, cx: number, cy: number, rad: number, dpr: number, o: FieldOptions): void {
    const col = stains(th);
    const size = Math.ceil(2 * rad);
    const s = (2 * rad) / (fieldDiameterMm(o.objective) * 1000);
    const q = Math.min(2, dpr);
    g.save();
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = col.light;
    g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
    const half = rad / s;
    const box: Box = { x0: o.sx - half, x1: o.sx + half, y0: o.sy - half, y1: o.sy + half, s };
    LAYERS[o.id].forEach((layer, i) => {
      const t = layer.animated && o.objective > 4 ? o.time : 0;
      const key = `${o.id}|${o.objective}|${o.sx}|${o.sy}|${size}|${q}|${th.dark}|${t.toFixed(2)}`;
      let c = this.cache.get(i);
      if (!c || c.key !== key) {
        const px = Math.ceil(size * q);
        const off = c && c.off.canvas.width === px ? c.off : offscreenCanvas(size, size, q);
        off.g.save();
        off.g.clearRect(0, 0, size, size);
        off.g.translate(rad, rad);
        off.g.scale(s, s);
        off.g.translate(-o.sx, -o.sy);
        layer.draw(off.g, box, col, t);
        off.g.restore();
        c = { key, off };
        this.cache.set(i, c);
      }
      const radius = blurRadius(o.focus, layer.z, o.objective, rad) * q;
      const img = radius > 0.25 ? this.blurred(c.off.canvas, radius) : c.off.canvas;
      // weit außerhalb der Schärfeebene verblassen die Strukturen
      g.globalAlpha = 1 / (1 + radius / (q * 45));
      g.drawImage(img, cx - rad, cy - rad, size, size);
      g.globalAlpha = 1;
    });
    // Licht: Randabschattung, Schleier bei offener Blende, Dunkelheit bei enger Blende
    const light = illumination(o.aperture, o.objective);
    if (light.veil > 0) {
      g.fillStyle = withAlpha('#fffdf6', light.veil);
      g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
    }
    const vig = g.createRadialGradient(cx, cy, rad * 0.45, cx, cy, rad);
    vig.addColorStop(0, 'rgba(40,30,10,0)');
    vig.addColorStop(1, `rgba(40,30,10,${0.2 + (1 - light.bright) * 0.3})`);
    g.fillStyle = vig;
    g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
    const dim = (1 - light.bright) * 0.85 + (th.dark ? 0.08 : 0);
    if (dim > 0) {
      g.fillStyle = `rgba(12,10,6,${Math.min(0.92, dim)})`;
      g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
    }
    g.restore();
  }
}
