/**
 * Die Zellansicht: eine Modellzelle (2n = 4), stufenlos über `t` gezeichnet.
 * Tierzelle mit Centriolen und Einschnürung, Pflanzenzelle mit Zellwand und
 * Zellplatte ohne Centriolen. Alle Maße in Einheiten der halben Zellhöhe.
 */
import { roundRect, seededRandom, softShadow, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { bioColors, drawChromosome, drawOrganelle, label, measure, T, type BioView } from '../../../sim-core/bio';
import { CHROMOSOMES, cellShape, chromosomePoses, clamp01, condensed, DAUGHTER_X, halfHeight, smooth, T_DIVIDE, type CellShape, type Pose } from './model';

export interface CellOptions {
  t: number;
  plant: boolean;
  /** Strukturen beschriften */
  labels?: boolean;
  /** kleines Bild: ohne Organellen und feine Einzelheiten */
  mini?: boolean;
}

interface Frame {
  cx: number;
  cy: number;
  u: number;
}

const NUC_R = 0.68;
const DAUGHTER_R = 0.57;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const originColor = (v: BioView, origin: 'p' | 'm'): string => (origin === 'p' ? bioColors(v.th).paternal : bioColors(v.th).maternal);

const poleX = (t: number): number => 1.12 + 0.38 * smooth(t, 60, 76);

/** Feste, leicht gewellte Fäden (Chromatin) je Chromosom, im Einheitskreis */
const THREADS: readonly { x: number; y: number }[][] = CHROMOSOMES.map((c, i) => {
  const rand = seededRandom(311 + i * 17);
  const home = [
    { x: -0.34, y: -0.28 },
    { x: 0.36, y: -0.3 },
    { x: 0.28, y: 0.34 },
    { x: -0.32, y: 0.32 },
  ][i]!;
  const span = c.pair === 'lang' ? 1.25 : 0.85;
  const f1 = 2 + rand() * 1.2;
  const f2 = 3.4 + rand() * 1.5;
  const p1 = rand() * 6;
  const p2 = rand() * 6;
  const dir = rand() * Math.PI;
  const pts: { x: number; y: number }[] = [];
  for (let k = 0; k <= 40; k++) {
    const s = k / 40 - 0.5;
    const along = s * span;
    const wave = 0.17 * Math.sin(f1 * s * 6 + p1) + 0.09 * Math.sin(f2 * s * 6 + p2);
    const loop = 0.1 * Math.sin(s * 14 + p2);
    let x = home.x + Math.cos(dir) * (along + loop) - Math.sin(dir) * wave;
    let y = home.y + Math.sin(dir) * (along + loop) + Math.cos(dir) * wave;
    const r = Math.hypot(x, y);
    if (r > 0.82) {
      x *= 0.82 / r;
      y *= 0.82 / r;
    }
    pts.push({ x, y });
  }
  return pts;
});

/** Umriss der Tierzelle (ganz oder eine Hälfte) */
function animalPath(g: CanvasRenderingContext2D, f: Frame, s: CellShape, side: -1 | 0 | 1): void {
  const from = side === 1 ? 0 : -s.a;
  const to = side === -1 ? 0 : s.a;
  const shift = side * s.gap;
  const n = 72;
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * (1 - Math.cos((Math.PI * i) / n))) / 2;
    const px = f.cx + (x + shift) * f.u;
    const py = f.cy - halfHeight(x, s) * f.u;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  for (let i = n; i >= 0; i--) {
    const x = from + ((to - from) * (1 - Math.cos((Math.PI * i) / n))) / 2;
    g.lineTo(f.cx + (x + shift) * f.u, f.cy + halfHeight(x, s) * f.u);
  }
  g.closePath();
}

function cytoplasmFill(v: BioView, f: Frame, x: number, r: number): CanvasGradient {
  const c = bioColors(v.th).cytoplasm;
  const px = f.cx + x * f.u;
  const grad = v.g.createRadialGradient(px - r * f.u * 0.35, f.cy - r * f.u * 0.4, f.u * 0.1, px, f.cy, r * f.u * 1.25);
  grad.addColorStop(0, mixColor(c, '#ffffff', v.th.dark ? 0.06 : 0.6));
  grad.addColorStop(1, mixColor(c, bioColors(v.th).protein, v.th.dark ? 0.12 : 0.14));
  return grad;
}

function body(v: BioView, f: Frame, s: CellShape, o: CellOptions): void {
  const g = v.g;
  const c = bioColors(v.th);
  if (o.plant) {
    const w = 2 * s.a * f.u;
    const h = 2 * s.b * f.u;
    const wall = Math.max(4, f.u * 0.09);
    g.save();
    softShadow(g, v.th.dark, f.u * 0.14, f.u * 0.05);
    roundRect(g, f.cx - w / 2, f.cy - h / 2, w, h, f.u * 0.22);
    g.fillStyle = mixColor(c.wall, v.th.dark ? '#000000' : '#ffffff', 0.15);
    g.fill();
    g.restore();
    g.strokeStyle = mixColor(c.wall, '#000000', 0.3);
    g.lineWidth = 1.2;
    g.stroke();
    roundRect(g, f.cx - w / 2 + wall, f.cy - h / 2 + wall, w - 2 * wall, h - 2 * wall, f.u * 0.16);
    g.fillStyle = cytoplasmFill(v, f, 0, s.a);
    g.fill();
    g.strokeStyle = c.membrane;
    g.lineWidth = Math.max(1.2, f.u * 0.014);
    g.stroke();
    return;
  }
  const sides: readonly (-1 | 0 | 1)[] = o.t >= T_DIVIDE ? [-1, 1] : [0];
  for (const side of sides) {
    g.save();
    softShadow(g, v.th.dark, f.u * 0.14, f.u * 0.05);
    animalPath(g, f, s, side);
    g.fillStyle = cytoplasmFill(v, f, side * (s.a / 2 + s.gap), side === 0 ? s.a : s.a / 2);
    g.fill();
    g.restore();
    g.lineJoin = 'round';
    g.strokeStyle = c.membrane;
    g.lineWidth = Math.max(2, f.u * 0.035);
    g.stroke();
  }
}

/** Organellen am Rand (nur zur Zierde, nicht maßstäblich) */
function organelles(v: BioView, f: Frame, s: CellShape, o: CellOptions): void {
  const c = bioColors(v.th);
  const spots: [number, number, number][] = [
    [-0.72, -0.55, 0.5],
    [-0.76, 0.5, -0.4],
    [0.74, 0.54, 0.6],
    [0.82, -0.3, -1.1],
    [-0.9, 0.02, 1.5],
    [0.55, -0.72, 0.2],
  ];
  if (o.plant) {
    for (const [fx, fy, w, h] of [
      [-0.74, -0.52, 0.27, 0.2],
      [0.74, 0.54, 0.3, 0.19],
      [-0.72, 0.56, 0.22, 0.17],
    ] as const) {
      v.g.beginPath();
      v.g.ellipse(f.cx + fx * s.a * f.u, f.cy + fy * s.b * f.u, w * f.u, h * f.u, fx * 0.3, 0, Math.PI * 2);
      v.g.fillStyle = withAlpha(c.vacuole, v.th.dark ? 0.25 : 0.17);
      v.g.fill();
      v.g.strokeStyle = withAlpha(c.vacuole, 0.5);
      v.g.lineWidth = 1;
      v.g.stroke();
    }
  }
  spots.forEach(([fx, fy, a], i) => {
    if (o.plant && i < 3) return;
    // während der Einschnürung wandern sie an den Rand der Tochterzellen
    const w = s.d > 0 ? s.d / (s.a / 2) : 0;
    const side = Math.sign(fx);
    const ang = Math.atan2(fy, fx * 0.8);
    const x = lerp(fx * s.a * 0.93, side * (s.d + s.gap) + Math.cos(ang) * (s.a - s.d) * 0.8, w);
    const y = lerp(fy * s.b * 0.92, Math.sin(ang) * s.b * 0.8, w);
    drawOrganelle(v.g, v.th, 'mitochondrion', f.cx + x * f.u, f.cy + y * f.u, f.u * 0.11, { angle: a, alpha: 0.6 });
  });
}

function cellPlate(v: BioView, f: Frame, s: CellShape, t: number): void {
  const grow = smooth(t, 75, 89);
  if (grow <= 0 && t < 75) return;
  const g = v.g;
  const c = bioColors(v.th);
  const h = (s.b - 0.07) * f.u * Math.max(0.12, grow);
  const solid = smooth(t, 80, T_DIVIDE);
  const rand = seededRandom(5);
  // Vesikel sammeln sich in der Mitte und verschmelzen zur Platte
  g.fillStyle = mixColor(c.wall, '#ffffff', 0.2);
  g.strokeStyle = mixColor(c.wall, '#000000', 0.3);
  g.lineWidth = 1;
  for (let i = 0; i < 17; i++) {
    const y = -1 + (2 * i) / 16;
    const jitter = (rand() - 0.5) * 0.12 * (1 - solid);
    g.globalAlpha = smooth(t, 74, 77) * (1 - smooth(t, 85, T_DIVIDE));
    g.beginPath();
    g.arc(f.cx + jitter * f.u, f.cy + y * h, f.u * 0.04, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.globalAlpha = 1;
  if (solid > 0) {
    const w = Math.max(3, f.u * 0.09) * solid;
    g.fillStyle = mixColor(c.wall, v.th.dark ? '#000000' : '#ffffff', 0.15);
    g.fillRect(f.cx - w / 2, f.cy - h, w, 2 * h);
    g.strokeStyle = c.membrane;
    g.lineWidth = Math.max(1, f.u * 0.012);
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(f.cx + (k * w) / 2, f.cy - h);
      g.lineTo(f.cx + (k * w) / 2, f.cy + h);
      g.stroke();
    }
  }
}

function spindle(v: BioView, f: Frame, s: CellShape, o: CellOptions, poses: Pose[]): void {
  const t = o.t;
  const alpha = smooth(t, 36, 46) * (1 - smooth(t, 76, 86));
  if (alpha <= 0) return;
  const g = v.g;
  const col = bioColors(v.th).protein;
  const px = poleX(t) * smooth(t, 32, 47) + 0.35 * (1 - smooth(t, 32, 47));
  g.save();
  g.globalAlpha = alpha;
  g.lineCap = 'round';
  // Polfasern: von Pol zu Pol
  g.strokeStyle = withAlpha(col, 0.45);
  g.lineWidth = Math.max(0.8, f.u * 0.01);
  for (const k of [-1.35, -0.85, -0.35, 0.35, 0.85, 1.35]) {
    const end = o.plant ? k * 0.12 : 0;
    g.beginPath();
    g.moveTo(f.cx - px * f.u, f.cy + end * f.u);
    g.bezierCurveTo(f.cx - px * f.u * 0.4, f.cy + k * f.u * 0.8, f.cx + px * f.u * 0.4, f.cy + k * f.u * 0.8, f.cx + px * f.u, f.cy + end * f.u);
    g.stroke();
  }
  // Fasern zu den Centromeren
  g.strokeStyle = withAlpha(col, 0.95);
  g.lineWidth = Math.max(1, f.u * 0.016);
  const reach = smooth(t, 40, 51);
  for (const p of poses) {
    const ends: (-1 | 1)[] = p.side === 0 ? [-1, 1] : [p.side];
    for (const e of ends) {
      const x0 = e * px;
      const y0 = o.plant ? p.y * 0.3 : 0;
      const tx = p.x + (p.side === 0 ? e * 0.05 : 0);
      g.beginPath();
      g.moveTo(f.cx + x0 * f.u, f.cy + y0 * f.u);
      g.lineTo(f.cx + lerp(x0, tx, reach) * f.u, f.cy + lerp(y0, p.y, reach) * f.u);
      g.stroke();
    }
  }
  // Strahlen um die Pole (Tierzelle)
  if (!o.plant) {
    g.strokeStyle = withAlpha(col, 0.55);
    g.lineWidth = Math.max(0.8, f.u * 0.01);
    for (const e of [-1, 1]) {
      for (let k = -3; k <= 3; k++) {
        const a = (e < 0 ? Math.PI : 0) + k * 0.6;
        const x = e * px + Math.cos(a) * 0.3;
        const y = Math.sin(a) * 0.3;
        if (Math.abs(y) > halfHeight(x, s) - 0.04) continue;
        g.beginPath();
        g.moveTo(f.cx + e * px * f.u, f.cy);
        g.lineTo(f.cx + x * f.u, f.cy + y * f.u);
        g.stroke();
      }
    }
  }
  g.restore();
}

/** Kernhülle: ganz oder in Stücke zerfallen (`broken` 0 bis 1) */
function envelope(v: BioView, f: Frame, x: number, r: number, alpha: number, broken: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  const c = bioColors(v.th).nucleus;
  const px = f.cx + x * f.u;
  g.save();
  g.globalAlpha = alpha;
  const grad = g.createRadialGradient(px - r * f.u * 0.3, f.cy - r * f.u * 0.35, f.u * 0.05, px, f.cy, r * f.u);
  grad.addColorStop(0, withAlpha(mixColor(c, '#ffffff', 0.7), v.th.dark ? 0.2 : 0.75));
  grad.addColorStop(1, withAlpha(c, v.th.dark ? 0.3 : 0.24));
  g.globalAlpha = alpha * (1 - broken);
  g.beginPath();
  g.arc(px, f.cy, r * f.u, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.globalAlpha = alpha;
  const pieces = 9;
  const gap = broken * 0.3 + 0.0;
  g.strokeStyle = mixColor(c, '#000000', v.th.dark ? 0 : 0.2);
  g.lineCap = 'round';
  for (let i = 0; i < pieces; i++) {
    const a0 = (i / pieces) * Math.PI * 2 + gap;
    const a1 = ((i + 1) / pieces) * Math.PI * 2 - gap;
    const out = broken * (0.08 + 0.05 * (i % 3));
    const mid = (a0 + a1) / 2;
    const ox = px + Math.cos(mid) * out * f.u;
    const oy = f.cy + Math.sin(mid) * out * f.u;
    for (const [dr, w] of [
      [0, 0.03],
      [-0.055, 0.012],
    ] as const) {
      g.lineWidth = Math.max(1, f.u * w);
      g.beginPath();
      g.arc(ox, oy, Math.max(1, (r + dr) * f.u), a0 - (broken < 0.02 ? 0.02 : 0), a1 + (broken < 0.02 ? 0.02 : 0));
      g.stroke();
    }
  }
  g.restore();
}

/** Entschraubte Fäden im Kern; `copied` 0 bis 4: wie viele Chromosomen verdoppelt sind */
function threads(v: BioView, f: Frame, x: number, r: number, alpha: number, copied: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  g.save();
  g.globalAlpha = alpha;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  THREADS.forEach((pts, i) => {
    const col = originColor(v, CHROMOSOMES[i]!.origin);
    const copy = clamp01(copied - i);
    for (const [k, part] of [
      [0, 1],
      [1, copy],
    ] as const) {
      if (part <= 0) continue;
      g.strokeStyle = withAlpha(col, 0.92);
      g.lineWidth = Math.max(1.1, f.u * 0.026);
      g.beginPath();
      const n = Math.max(1, Math.round((pts.length - 1) * part));
      for (let j = 0; j <= n; j++) {
        const p = pts[j]!;
        const px = f.cx + (x + p.x * r + k * 0.038) * f.u;
        const py = f.cy + (p.y * r + k * 0.038) * f.u;
        if (j === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
    }
  });
  g.restore();
}

function nucleolus(v: BioView, f: Frame, x: number, alpha: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  g.save();
  g.globalAlpha = alpha * 0.75;
  g.fillStyle = mixColor(bioColors(v.th).nucleus, '#000000', 0.3);
  g.beginPath();
  g.arc(f.cx + (x + 0.06) * f.u, f.cy + 0.04 * f.u, 0.12 * f.u, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function centriole(v: BioView, f: Frame, x: number, y: number, alpha: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  const col = mixColor(bioColors(v.th).protein, '#000000', v.th.dark ? 0 : 0.2);
  const w = f.u * 0.13;
  const h = f.u * 0.062;
  g.save();
  g.globalAlpha = alpha;
  g.translate(f.cx + x * f.u, f.cy + y * f.u);
  for (const [dx, dy, rot] of [
    [-0.35, -0.1, 0.35],
    [0.4, 0.45, 0.35 + Math.PI / 2],
  ] as const) {
    g.save();
    g.translate(dx * w, dy * w);
    g.rotate(rot);
    const grad = g.createLinearGradient(0, -h / 2, 0, h / 2);
    grad.addColorStop(0, mixColor(col, '#ffffff', 0.6));
    grad.addColorStop(1, col);
    g.fillStyle = grad;
    roundRect(g, -w / 2, -h / 2, w, h, h / 3);
    g.fill();
    g.strokeStyle = mixColor(col, '#000000', 0.35);
    g.lineWidth = 0.8;
    g.stroke();
    g.beginPath();
    for (const k of [-0.2, 0.2]) {
      g.moveTo(-w / 2 + 1, k * h);
      g.lineTo(w / 2 - 1, k * h);
    }
    g.stroke();
    g.restore();
  }
  g.restore();
}

/** Lage der Centriolenpaare: eines vor der S-Phase, danach zwei */
export function centrioles(t: number, gap: number): { x: number; y: number; alpha: number }[] {
  const move = smooth(t, 32, 47);
  const home = smooth(t, 78, 92);
  return ([-1, 1] as const).map((side) => {
    const start = side === -1 ? { x: 0.82, y: -0.66 } : { x: 1.06, y: -0.42 };
    const end = { x: side * (1.05 + gap), y: -0.7 };
    return {
      x: lerp(lerp(start.x, side * poleX(t), move), end.x, home),
      y: lerp(lerp(start.y, 0, move), end.y, home),
      // vor der Verdopplung liegt nur ein Paar (das linke beginnt neben dem rechten)
      alpha: side === 1 || t >= 32 ? 1 : smooth(t, 14, 24),
    };
  });
}

function chromosomes(v: BioView, f: Frame, poses: Pose[], gap: number, t: number): void {
  for (const p of poses) {
    if (p.alpha <= 0.01) continue;
    const color = originColor(v, p.chrom.origin);
    const two = p.side === 0;
    drawChromosome(v.g, v.th, f.cx + (p.x + (t >= T_DIVIDE ? p.side * gap : 0)) * f.u, f.cy + p.y * f.u, {
      length: p.chrom.length * p.len * f.u,
      width: Math.max(1.2, 0.085 * p.thick * f.u),
      chromatids: two ? [[{ to: 1, color }], [{ to: 1, color }]] : [[{ to: 1, color }]],
      centromere: 0.42,
      angle: p.angle,
      pull: p.pull,
      alpha: p.alpha,
    });
  }
}

interface Note {
  text: string;
  /** Punkt, auf den die Linie zeigt (Einheiten) */
  x: number;
  y: number;
  corner: 'tl' | 'tr' | 'bl' | 'br';
}

function notes(v: BioView, o: CellOptions, s: CellShape): Note[] {
  const t = o.t;
  const rim: Note = o.plant
    ? { text: T(v, 'Zellwand', 'cell wall'), x: s.a * 0.7, y: s.b - 0.03, corner: 'br' }
    : { text: T(v, 'Zellmembran', 'cell membrane'), x: s.a * 0.72, y: halfHeight(s.a * 0.72, s), corner: 'br' };
  const cent = centrioles(t, s.gap)[1]!;
  const centNote: Note[] = o.plant ? [] : [{ text: T(v, 'Centriolen', 'centrioles'), x: cent.x, y: cent.y, corner: 'tr' }];
  const lang = chromosomePoses(t).filter((p) => p.chrom.id === 'lang-v')[0]!;
  if (t < 32) {
    return [
      { text: T(v, 'Kernhülle', 'nuclear envelope'), x: -0.48, y: -0.48, corner: 'tl' },
      { text: T(v, 'DNA-Fäden (Chromatin)', 'DNA threads (chromatin)'), x: -0.22, y: 0.24, corner: 'bl' },
      ...centNote,
      rim,
    ];
  }
  if (t < 48) {
    return [
      ...(t < 45 ? [{ text: T(v, 'Kernhülle', 'nuclear envelope'), x: -0.48, y: 0.48, corner: 'bl' as const }] : []),
      { text: T(v, 'Chromosom (2 Chromatiden)', 'chromosome (2 chromatids)'), x: lang.x, y: lang.y, corner: 'tl' },
      ...centNote,
      rim,
    ];
  }
  if (t < 60) {
    return [
      { text: T(v, 'Chromosom (2 Chromatiden)', 'chromosome (2 chromatids)'), x: lang.x - 0.04, y: lang.y, corner: 'tl' },
      { text: T(v, 'Spindelfaser', 'spindle fibre'), x: -0.6, y: 0.16, corner: 'bl' },
      ...centNote,
      rim,
    ];
  }
  if (t < 74) {
    return [
      { text: T(v, 'Chromosom (1 Chromatid)', 'chromosome (1 chromatid)'), x: lang.x, y: lang.y, corner: 'tl' },
      { text: T(v, 'Spindelfaser', 'spindle fibre'), x: -poleX(t) * 0.8, y: 0.05, corner: 'bl' },
      ...centNote,
      rim,
    ];
  }
  const nuc: Note = { text: T(v, 'neue Kernhülle', 'new nuclear envelope'), x: -DAUGHTER_X - s.gap - 0.2, y: -0.52, corner: 'tl' };
  if (t < T_DIVIDE) {
    return [nuc, o.plant ? { text: T(v, 'Zellplatte', 'cell plate'), x: 0, y: 0.6, corner: 'bl' } : { text: T(v, 'Einschnürung', 'cleavage furrow'), x: 0, y: halfHeight(0, s), corner: 'bl' }, rim];
  }
  return [{ ...nuc, text: T(v, 'Zellkern', 'nucleus') }, ...(o.plant ? [{ text: T(v, 'neue Zellwand', 'new cell wall'), x: 0, y: 0.6, corner: 'bl' as const }] : []), rim];
}

function drawNotes(v: BioView, box: Rect, f: Frame, list: Note[]): void {
  const g = v.g;
  const size = box.w < 420 ? 11 : 13;
  for (const n of list) {
    const left = n.corner[1] === 'l';
    const top = n.corner[0] === 't';
    const x = left ? box.x + 4 : box.x + box.w - 4;
    const y = top ? box.y + 8 : box.y + box.h - 8;
    const w = measure(v, n.text, size);
    const sx = left ? x + Math.min(w * 0.7, 60) : x - Math.min(w * 0.7, 60);
    const sy = top ? y + size * 0.75 : y - size * 0.75;
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(f.cx + n.x * f.u, f.cy + n.y * f.u);
    g.stroke();
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(f.cx + n.x * f.u, f.cy + n.y * f.u, 2.2, 0, Math.PI * 2);
    g.fill();
    label(v, n.text, x, y, { size, align: left ? 'left' : 'right', halo: true });
  }
}

/** Zeichnet die Zelle zum Zeitpunkt `o.t` mittig in `box`. */
export function drawCell(v: BioView, box: Rect, o: CellOptions): void {
  const g = v.g;
  const t = o.t;
  const s = cellShape(t, o.plant);
  // Platz für Beschriftungen oben und unten lassen
  const pad = o.labels ? (box.w < 420 ? 17 : 20) : 2;
  // mit der Streckung der Zelle rückt der Ausschnitt stetig zurück
  const u = Math.min(box.w / (2 * (s.a + s.gap) + 0.24), (box.h - 2 * pad) / 2.24);
  if (!(u > 4)) return;
  const f: Frame = { cx: box.x + box.w / 2, cy: box.y + box.h / 2, u };
  g.save();
  body(v, f, s, o);
  if (!o.mini) organelles(v, f, s, o);
  if (o.plant) cellPlate(v, f, s, t);

  // Kern vor der Teilung
  const broken = smooth(t, 40, 47);
  const before = t < 60 ? 1 - smooth(t, 44, 48) : 0;
  envelope(v, f, 0, NUC_R, before, broken);
  const copied = 4 * clamp01((t - 12) / 12);
  if (t < 60) {
    threads(v, f, 0, NUC_R, 1 - condensed(t), copied);
    nucleolus(v, f, 0, 1 - smooth(t, 32, 40));
  }
  // neue Kerne
  const after = smooth(t, 75, 84);
  const gap = t >= T_DIVIDE ? s.gap : 0;
  if (after > 0) {
    for (const side of [-1, 1]) {
      const x = side * (DAUGHTER_X + gap);
      envelope(v, f, x, DAUGHTER_R, after, 1 - smooth(t, 76, 86));
      threads(v, f, x, DAUGHTER_R, 1 - condensed(t), 0);
      nucleolus(v, f, x, smooth(t, 84, 92));
    }
  }

  const poses = chromosomePoses(t);
  spindle(v, f, s, o, poses);
  chromosomes(v, f, poses, s.gap, t);
  if (!o.plant) for (const c of centrioles(t, gap)) centriole(v, f, c.x, c.y, c.alpha);
  g.restore();
  if (o.labels) drawNotes(v, box, f, notes(v, o, s));
}
