/**
 * Die Zellansicht: eine Modellzelle (2n = 4), stufenlos über `t` durch Meiose I
 * und II (oder zum Vergleich durch die Mitose). Zellform, Spindel und Kernhülle
 * nach der Bildsprache der Mitose-Simulation; alle Maße in Zelleinheiten.
 */
import { mixColor, seededRandom, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, chromatidPoint, drawChromosome, drawOrganelle, label, measure, T, type BioView, type ChromatidPiece } from '../../../sim-core/bio';
import {
  cellsAt,
  CENTROMERE,
  CHIASMA,
  chromosomePoses,
  extent,
  innerSister,
  BUD,
  isPinch,
  LENGTH,
  lerp,
  mitosisBodies,
  mitosisPoses,
  PAIRS,
  second,
  SIDES,
  sideOf,
  smooth,
  T_CROSS,
  T_SPLIT1,
  T_SPLIT2,
  type Body,
  type Ellipse,
  type Kind,
  type Origin,
  type Pinch,
  type Piece,
  type Pose,
} from './model';

export interface CellOptions {
  t: number;
  kind: Kind;
  /** mit Crossing-over */
  co: boolean;
  /** Mitose statt Meiose (Vergleich) */
  mitosis?: boolean;
  /** Strukturen beschriften */
  labels?: boolean;
  /** kleines Bild: ohne Organellen */
  mini?: boolean;
}

interface Frame {
  cx: number;
  cy: number;
  u: number;
}

export const originColor = (v: BioView, origin: Origin): string => (origin === 'p' ? bioColors(v.th).paternal : bioColors(v.th).maternal);

export const toPieces = (v: BioView, pieces: readonly Piece[]): ChromatidPiece[] => pieces.map((p) => ({ to: p.to, color: originColor(v, p.origin) }));

/* ------------------------------------------------------------------ */
/* Zellen                                                              */
/* ------------------------------------------------------------------ */

/** Umriss einer Zelle (Ellipse oder Zelle mit Einschnürung) als Pfad */
function shapePath(g: CanvasRenderingContext2D, f: Frame, shape: Ellipse | Pinch): void {
  g.beginPath();
  if (!isPinch(shape)) {
    g.ellipse(f.cx + shape.x * f.u, f.cy + shape.y * f.u, shape.rx * f.u, shape.ry * f.u, 0, 0, Math.PI * 2);
    return;
  }
  const x = shape.axis === 'x';
  const side = (e: Ellipse) => ({ pos: x ? e.x : e.y, mid: x ? e.y : e.x, along: x ? e.rx : e.ry, half: x ? e.ry : e.rx });
  const a = side(shape.a);
  const b = side(shape.b);
  const from = a.pos - a.along;
  const to = b.pos + b.along;
  const neck = (shape.neck * (a.half + b.half)) / 2;
  const uneven = Math.min(a.half, b.half) < BUD * Math.max(a.half, b.half);
  const round = (s: typeof a, w: number) => s.half * Math.sqrt(Math.max(0, 1 - ((w - s.pos) / s.along) ** 2));
  const half = (w: number): number => {
    // Knospe: beide Umrisse vereinigt, dazwischen ein schmaler werdender Hals
    if (uneven) return Math.max(round(a, w), round(b, w), w > a.pos && w < b.pos ? shape.neck * 0.9 * Math.min(a.half, b.half) : 0);
    if (w <= a.pos) return a.half * Math.sqrt(Math.max(0, 1 - ((w - a.pos) / a.along) ** 2));
    if (w >= b.pos) return b.half * Math.sqrt(Math.max(0, 1 - ((w - b.pos) / b.along) ** 2));
    const lo = w < shape.split;
    const span = lo ? shape.split - a.pos : b.pos - shape.split;
    const d = span > 1e-6 ? Math.min(1, Math.abs(w - shape.split) / span) : 1;
    return lerp(neck, lo ? a.half : b.half, Math.sqrt(Math.max(0, 1 - (1 - d) ** 2)));
  };
  const n = 90;
  const at = (i: number) => from + ((to - from) * (1 - Math.cos((Math.PI * i) / n))) / 2;
  const point = (i: number, dir: -1 | 1, first: boolean) => {
    const w = at(i);
    const c = a.mid + dir * half(w);
    const px = f.cx + (x ? w : c) * f.u;
    const py = f.cy + (x ? c : w) * f.u;
    if (first) g.moveTo(px, py);
    else g.lineTo(px, py);
  };
  for (let i = 0; i <= n; i++) point(i, -1, i === 0);
  for (let i = n; i >= 0; i--) point(i, 1, false);
  g.closePath();
}

function body(v: BioView, f: Frame, cell: Body): void {
  const g = v.g;
  const c = bioColors(v.th);
  const s = cell.shape;
  const e = isPinch(s) ? { x: (s.a.x + s.b.x) / 2, y: (s.a.y + s.b.y) / 2, rx: Math.abs(s.b.x - s.a.x) / 2 + s.a.rx, ry: Math.abs(s.b.y - s.a.y) / 2 + s.a.ry } : s;
  const r = Math.max(e.rx, e.ry) * f.u;
  const px = f.cx + e.x * f.u;
  const py = f.cy + e.y * f.u;
  const grad = g.createRadialGradient(px - r * 0.35, py - r * 0.4, r * 0.08, px, py, r * 1.2);
  const base = cell.role === 'pk' ? mixColor(c.cytoplasm, v.th.text, 0.1) : c.cytoplasm;
  grad.addColorStop(0, mixColor(base, '#ffffff', v.th.dark ? 0.06 : 0.6));
  grad.addColorStop(1, mixColor(base, c.protein, v.th.dark ? 0.12 : 0.14));
  g.save();
  softShadow(g, v.th.dark, f.u * 0.14, f.u * 0.05);
  shapePath(g, f, s);
  g.fillStyle = grad;
  g.fill();
  g.restore();
  g.lineJoin = 'round';
  g.strokeStyle = c.membrane;
  g.lineWidth = Math.max(1.3, f.u * 0.03);
  g.stroke();
}

/** Mitochondrien am Rand (Zierde, nicht maßstäblich) */
function organelles(v: BioView, f: Frame, cell: Body): void {
  if (cell.role === 'pk') return;
  const list = isPinch(cell.shape) ? [cell.shape.a, cell.shape.b] : [cell.shape];
  list.forEach((e, k) => {
    const r = Math.min(e.rx, e.ry);
    if (r < 0.4) return;
    for (const [ang, rot] of [
      [2.3, 0.6],
      [-2.2, -0.5],
      [0.85, 1.1],
    ] as const) {
      const a = k % 2 ? Math.PI - ang : ang;
      drawOrganelle(v.g, v.th, 'mitochondrion', f.cx + (e.x + Math.cos(a) * e.rx * 0.76) * f.u, f.cy + (e.y + Math.sin(a) * e.ry * 0.76) * f.u, f.u * r * 0.11, { angle: rot, alpha: 0.55 });
    }
  });
}

/** Geißel und Mittelstück der fertigen Spermienzellen */
function tails(v: BioView, f: Frame, cells: readonly Body[], grow: number): void {
  const g = v.g;
  const c = bioColors(v.th);
  g.save();
  g.lineCap = 'round';
  cells.forEach((cell, i) => {
    const e = cell.shape as Ellipse;
    const dir = e.x < 0 ? -1 : 1;
    const x0 = e.x + dir * e.rx * 0.95;
    const len = 1.05 * grow;
    const at = (s: number) => ({ x: f.cx + (x0 + dir * s * len) * f.u, y: f.cy + (e.y + Math.sin(s * 9 + i * 1.3) * 0.13 * Math.min(1, s * 3)) * f.u });
    g.strokeStyle = mixColor(c.membrane, v.th.text, 0.15);
    for (let k = 0; k < 24; k++) {
      const a = at(k / 24);
      const b = at((k + 1) / 24);
      g.lineWidth = Math.max(1, f.u * lerp(0.055, 0.015, k / 24));
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
    drawOrganelle(g, v.th, 'mitochondrion', f.cx + (x0 + dir * 0.1 * grow) * f.u, f.cy + e.y * f.u, f.u * 0.1 * grow, { angle: 0 });
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Kern, Spindel, Chromosomen                                          */
/* ------------------------------------------------------------------ */

/** Kernhülle: ganz oder in Stücke zerfallen (`broken` 0 bis 1) */
function envelope(v: BioView, f: Frame, x: number, y: number, rx: number, ry: number, alpha: number, broken: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  const c = bioColors(v.th).nucleus;
  const px = f.cx + x * f.u;
  const py = f.cy + y * f.u;
  g.save();
  const grad = g.createRadialGradient(px - rx * f.u * 0.3, py - ry * f.u * 0.35, f.u * 0.03, px, py, Math.max(rx, ry) * f.u);
  grad.addColorStop(0, withAlpha(mixColor(c, '#ffffff', 0.7), v.th.dark ? 0.2 : 0.75));
  grad.addColorStop(1, withAlpha(c, v.th.dark ? 0.3 : 0.24));
  g.globalAlpha = alpha * (1 - broken);
  g.beginPath();
  g.ellipse(px, py, rx * f.u, ry * f.u, 0, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.globalAlpha = alpha;
  g.strokeStyle = mixColor(c, '#000000', v.th.dark ? 0 : 0.2);
  g.lineCap = 'round';
  g.lineWidth = Math.max(1, f.u * 0.024);
  const pieces = 9;
  for (let i = 0; i < pieces; i++) {
    const a0 = (i / pieces) * Math.PI * 2 + broken * 0.3;
    const a1 = ((i + 1) / pieces) * Math.PI * 2 - broken * 0.3 + (broken < 0.02 ? 0.02 : 0);
    const out = broken * (0.08 + 0.05 * (i % 3)) * Math.min(1, rx * 1.4);
    const mid = (a0 + a1) / 2;
    g.beginPath();
    g.ellipse(px + Math.cos(mid) * out * f.u, py + Math.sin(mid) * out * f.u, rx * f.u, ry * f.u, 0, a0, a1);
    g.stroke();
  }
  g.restore();
}

/** Entschraubte, schon verdoppelte DNA-Fäden im Kern (vor der Verdichtung) */
function threads(v: BioView, f: Frame, r: number, alpha: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  g.save();
  g.globalAlpha = alpha;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const homes: [Origin, number, number, number][] = [
    ['p', -0.3, -0.24, 1.1],
    ['m', 0.34, 0.2, 1.1],
    ['p', -0.2, 0.36, 0.75],
    ['m', 0.26, -0.34, 0.75],
  ];
  homes.forEach(([origin, hx, hy, span], i) => {
    const rand = seededRandom(311 + i * 17);
    const p1 = rand() * 6;
    const p2 = rand() * 6;
    const dir = rand() * Math.PI;
    for (const k of [0, 1]) {
      g.strokeStyle = withAlpha(originColor(v, origin), 0.92);
      g.lineWidth = Math.max(1.1, f.u * 0.024);
      g.beginPath();
      for (let j = 0; j <= 40; j++) {
        const s = j / 40 - 0.5;
        const along = s * span + 0.1 * Math.sin(s * 14 + p2);
        const wave = 0.16 * Math.sin(s * 15 + p1) + 0.08 * Math.sin(s * 26 + p2);
        let x = hx + Math.cos(dir) * along - Math.sin(dir) * wave;
        let y = hy + Math.sin(dir) * along + Math.cos(dir) * wave;
        const d = Math.hypot(x, y);
        if (d > 0.84) {
          x *= 0.84 / d;
          y *= 0.84 / d;
        }
        const px = f.cx + (x * r + k * 0.036) * f.u;
        const py = f.cy + (y * r + k * 0.036) * f.u;
        if (j === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
    }
  });
  g.restore();
}

function centriole(v: BioView, f: Frame, x: number, y: number, alpha: number): void {
  if (alpha <= 0.01) return;
  const g = v.g;
  const col = mixColor(bioColors(v.th).protein, '#000000', v.th.dark ? 0 : 0.2);
  const w = f.u * 0.12;
  const h = f.u * 0.056;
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
    g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = mixColor(col, '#000000', 0.35);
    g.lineWidth = 0.8;
    g.strokeRect(-w / 2, -h / 2, w, h);
    g.restore();
  }
  g.restore();
}

interface Pole {
  x: number;
  y: number;
  /** Ziele: Chromosomen, die von diesem Pol aus gezogen werden */
  to: { x: number; y: number }[];
}

interface Spindle {
  alpha: number;
  reach: number;
  poles: [Pole, Pole];
}

/** Spindeln zum Zeitpunkt `t` mit ihren Fasern */
function spindles(o: CellOptions, poses: readonly Pose[]): Spindle[] {
  const t = o.t;
  const out: Spindle[] = [];
  const one = smooth(t, 17, 24) * (1 - smooth(t, 48, 54));
  const pull = smooth(t, T_SPLIT1, 47);
  if (o.mitosis) {
    if (one > 0) {
      const px = lerp(0.82, 1.45, pull);
      out.push({
        alpha: one,
        reach: smooth(t, 20, 29),
        poles: [-1, 1].map((e) => ({ x: e * px, y: 0, to: poses.filter((p) => p.chromatids.length === 2 || (p.chromatids[0]!.sister === 0) === e < 0) })) as unknown as [Pole, Pole],
      });
    }
    return out;
  }
  if (one > 0 && t < T_SPLIT2) {
    const egg = o.kind === 'ei';
    const x: [number, number] = egg ? [lerp(0.08, -0.62, pull), lerp(1.04, 1.3, pull)] : [lerp(-0.82, -1.4, pull), lerp(0.82, 1.4, pull)];
    out.push({
      alpha: one,
      reach: smooth(t, 22, 30),
      // jedes Chromosom hängt nur an EINEM Pol
      poles: ([-1, 1] as const).map((e, i) => ({ x: x[i]!, y: 0, to: poses.filter((p) => sideOf(p.pair, p.origin) === e) })) as unknown as [Pole, Pole],
    });
  }
  const two = smooth(t, 58, 64) * (1 - smooth(t, 82, 87));
  if (two > 0) {
    const far = smooth(t, T_SPLIT2, 82);
    for (const side of [-1, 1] as const) {
      const c = second(side, o.kind);
      const up = o.kind === 'sp' ? lerp(0.56, 0.95, far) : side === -1 ? lerp(0.38, 0.62, far) : lerp(0.3, 0.42, far);
      const down = o.kind === 'sp' ? up : side === -1 ? lerp(0.45, 0.8, far) : up;
      const mine = poses.filter((p) => sideOf(p.pair, p.origin) === side);
      out.push({
        alpha: two,
        reach: smooth(t, 62, 69),
        poles: ([0, 1] as const).map((k) => ({ x: c.cx, y: c.plate + (k === 0 ? -up : down), to: mine.filter((p) => p.chromatids.length === 2 || p.chromatids[0]!.sister === k) })) as unknown as [Pole, Pole],
      });
    }
  }
  return out;
}

function drawSpindle(v: BioView, f: Frame, s: Spindle): void {
  const g = v.g;
  const col = bioColors(v.th).protein;
  const [a, b] = s.poles;
  g.save();
  g.globalAlpha = s.alpha;
  g.lineCap = 'round';
  // Polfasern von Pol zu Pol
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  g.strokeStyle = withAlpha(col, 0.4);
  g.lineWidth = Math.max(0.8, f.u * 0.009);
  for (const k of [-0.42, -0.2, 0.2, 0.42]) {
    const nx = (-dy / len) * k * Math.min(1.4, len * 0.6);
    const ny = (dx / len) * k * Math.min(1.4, len * 0.6);
    g.beginPath();
    g.moveTo(f.cx + a.x * f.u, f.cy + a.y * f.u);
    g.bezierCurveTo(f.cx + (a.x + dx * 0.3 + nx) * f.u, f.cy + (a.y + dy * 0.3 + ny) * f.u, f.cx + (a.x + dx * 0.7 + nx) * f.u, f.cy + (a.y + dy * 0.7 + ny) * f.u, f.cx + b.x * f.u, f.cy + b.y * f.u);
    g.stroke();
  }
  // Fasern zu den Centromeren
  g.strokeStyle = withAlpha(col, 0.95);
  g.lineWidth = Math.max(1, f.u * 0.015);
  for (const p of s.poles) {
    for (const c of p.to) {
      g.beginPath();
      g.moveTo(f.cx + p.x * f.u, f.cy + p.y * f.u);
      g.lineTo(f.cx + lerp(p.x, c.x, s.reach) * f.u, f.cy + lerp(p.y, c.y, s.reach) * f.u);
      g.stroke();
    }
  }
  g.restore();
}

function chromosomeSize(f: Frame, p: Pose): { length: number; width: number } {
  return { length: LENGTH[p.pair] * p.len * f.u, width: Math.max(1.2, 0.082 * p.thick * f.u) };
}

function chromosomes(v: BioView, f: Frame, poses: readonly Pose[]): void {
  for (const p of poses) {
    if (p.alpha <= 0.01) continue;
    drawChromosome(v.g, v.th, f.cx + p.x * f.u, f.cy + p.y * f.u, {
      ...chromosomeSize(f, p),
      chromatids: p.chromatids.map((c) => toPieces(v, c.pieces)),
      centromere: CENTROMERE,
      angle: p.angle,
      pull: p.pull,
      alpha: p.alpha,
    });
  }
}

/** Überkreuzungsstellen (Chiasmata) zwischen den Nicht-Schwesterchromatiden */
function chiasmata(v: BioView, f: Frame, poses: readonly Pose[], t: number): { x: number; y: number }[] {
  const alpha = smooth(t, T_CROSS - 2, T_CROSS) * (1 - smooth(t, T_SPLIT1, T_SPLIT1 + 3));
  if (alpha <= 0) return [];
  const g = v.g;
  const out: { x: number; y: number }[] = [];
  g.save();
  g.globalAlpha = alpha;
  for (const pair of PAIRS) {
    const ends = poses
      .filter((p) => p.pair === pair)
      .map((p) => {
        const side = sideOf(pair, p.origin, SIDES);
        const q = chromatidPoint(CHIASMA[pair], innerSister(side) === 0 ? -1 : 1, { ...chromosomeSize(f, p), centromere: CENTROMERE, pull: p.pull });
        const cos = Math.cos(p.angle);
        const sin = Math.sin(p.angle);
        return { side, x: f.cx + p.x * f.u + cos * q.x - sin * q.y, y: f.cy + p.y * f.u + sin * q.x + cos * q.y };
      })
      .sort((a, b) => a.side - b.side);
    const a = ends[0]!;
    const b = ends[1]!;
    const h = f.u * 0.04;
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.2, f.u * 0.022);
    for (const [from, to, dy] of [
      [a, b, 1],
      [b, a, 1],
    ] as const) {
      g.strokeStyle = originColor(v, from === a ? 'p' : 'm');
      if (pair === 'kurz') g.strokeStyle = originColor(v, from === a ? 'm' : 'p');
      g.beginPath();
      g.moveTo(from.x, from.y - h * dy);
      g.lineTo(to.x, to.y + h * dy);
      g.stroke();
    }
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    g.strokeStyle = withAlpha(v.th.series[3]!, 0.95);
    g.lineWidth = Math.max(1.2, f.u * 0.018);
    g.beginPath();
    g.arc(mx, my, Math.max(f.u * 0.085, Math.hypot(b.x - a.x, b.y - a.y) / 2 + 2), 0, Math.PI * 2);
    g.stroke();
    out.push({ x: (mx - f.cx) / f.u, y: (my - f.cy) / f.u });
  }
  g.restore();
  return out;
}

/* ------------------------------------------------------------------ */
/* Beschriftungen                                                      */
/* ------------------------------------------------------------------ */

interface Note {
  text: string;
  x: number;
  y: number;
  corner: 'tl' | 'tr' | 'bl' | 'br';
}

function notes(v: BioView, o: CellOptions, poses: readonly Pose[], spin: readonly Spindle[], chi: readonly { x: number; y: number }[]): Note[] {
  const t = o.t;
  const egg = o.kind === 'ei';
  const first = poses.find((p) => p.pair === 'lang' && p.origin === 'p')!;
  const partner = poses.find((p) => p.pair === 'lang' && p.origin === 'm')!;
  const fibre = (i: number, k: 0 | 1): Note[] => {
    const s = spin[i];
    const c = s?.poles[k].to[0];
    return s && c ? [{ text: T(v, 'Spindelfaser', 'spindle fibre'), x: lerp(s.poles[k].x, c.x, 0.45), y: lerp(s.poles[k].y, c.y, 0.45), corner: 'bl' }] : [];
  };
  const big = egg ? -0.26 : -0.86;
  if (t < 9) {
    const r = egg ? 0.76 : 0.68;
    return [
      { text: T(v, 'Kernhülle', 'nuclear envelope'), x: -r * 0.7, y: -r * 0.7, corner: 'tl' },
      { text: T(v, 'DNA, schon verdoppelt', 'DNA, already copied'), x: -0.26, y: 0.28, corner: 'bl' },
    ];
  }
  if (t < 26) {
    return [
      { text: t < 17 ? T(v, 'Chromosom (2 Chromatiden)', 'chromosome (2 chromatids)') : T(v, 'homologes Paar', 'homologous pair'), x: first.x, y: first.y, corner: 'tl' },
      ...(chi.length ? [{ text: T(v, 'Crossing-over', 'crossing over'), x: chi[0]!.x, y: chi[0]!.y, corner: 'bl' as const }] : []),
    ];
  }
  if (t < 36) {
    return [{ text: T(v, 'väterlich und mütterlich gegenüber', 'paternal and maternal opposite'), x: Math.min(first.x, partner.x), y: first.y, corner: 'tl' }, ...fibre(0, 0)];
  }
  if (t < 48) {
    return [{ text: T(v, 'Chromosom aus 2 Chromatiden', 'chromosome with 2 chromatids'), x: first.x, y: first.y, corner: 'tl' }, ...fibre(0, 0)];
  }
  if (t < 58) {
    return [
      { text: egg ? T(v, 'große Zelle', 'large cell') : T(v, '2 Zellen', '2 cells'), x: big - 0.4, y: -0.55, corner: 'tl' },
      ...(egg ? [{ text: T(v, '1. Polkörperchen', '1st polar body'), x: 1.12, y: -0.3, corner: 'tr' as const }] : []),
    ];
  }
  if (t < 72) {
    return [{ text: T(v, 'keine neue DNA-Verdopplung', 'no further DNA replication'), x: first.x, y: first.y, corner: 'tl' }, ...fibre(0, 0)];
  }
  if (t < 82) {
    return [{ text: T(v, 'Chromatiden trennen sich', 'chromatids separate'), x: first.x, y: first.y, corner: 'tl' }, ...fibre(0, 1)];
  }
  if (egg) {
    return [
      { text: T(v, 'Eizelle', 'egg cell'), x: -0.85, y: 0.65, corner: 'bl' },
      { text: T(v, '3 Polkörperchen', '3 polar bodies'), x: 1.12, y: -0.45, corner: 'tr' },
    ];
  }
  return [{ text: t < 90 ? T(v, 'Zellteilung', 'cell division') : t < 96 ? T(v, '4 Zellen', '4 cells') : T(v, '4 Spermienzellen', '4 sperm cells'), x: -1.2, y: -0.8, corner: 'tl' }];
}

function mitosisNotes(v: BioView, o: CellOptions, poses: readonly Pose[]): Note[] {
  const t = o.t;
  const first = poses.find((p) => p.pair === 'lang' && p.origin === 'p')!;
  if (t >= 54) return [{ text: T(v, '2 gleiche Zellen', '2 identical cells'), x: -1.2, y: -0.7, corner: 'tl' }];
  if (t >= 36) return [{ text: T(v, 'Chromatiden trennen sich', 'chromatids separate'), x: first.x, y: first.y, corner: 'tl' }];
  if (t >= 20) return [{ text: T(v, 'jedes Chromosom einzeln', 'each chromosome on its own'), x: first.x, y: first.y, corner: 'tl' }];
  return [];
}

function drawNotes(v: BioView, box: Rect, f: Frame, list: readonly Note[]): void {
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

/* ------------------------------------------------------------------ */

/** Zeichnet die Zelle(n) zum Zeitpunkt `o.t` mittig in `box`. */
export function drawCell(v: BioView, box: Rect, o: CellOptions): void {
  const g = v.g;
  const t = o.t;
  const egg = o.kind === 'ei' && !o.mitosis;
  const cells = o.mitosis ? mitosisBodies(t) : cellsAt(t, o.kind);
  const tail = !o.mitosis && !egg ? smooth(t, 92, 99) : 0;
  const zona = egg ? smooth(t, 92, 98) : 0;
  const pad = o.labels ? (box.w < 420 ? 17 : 20) : 2;
  const size = extent(cells);
  // die Kamera rückt stetig zurück, wenn die Zellen mehr Platz brauchen
  const w = size.w + 1.0 * tail;
  const h = size.h + 0.06 * zona;
  const u = Math.min(box.w / (2 * w + 0.16), (box.h - 2 * pad) / (2 * h + 0.16));
  if (!(u > 4)) return;
  const f: Frame = { cx: box.x + box.w / 2, cy: box.y + box.h / 2, u };
  g.save();
  if (tail > 0) tails(v, f, cells, tail);
  if (zona > 0) {
    for (const c of cells) {
      if (c.role !== 'ei') continue;
      shapePath(g, f, c.shape);
      g.strokeStyle = withAlpha(bioColors(v.th).protein, 0.22 * zona);
      g.lineWidth = f.u * 0.13;
      g.stroke();
    }
  }
  for (const c of cells) {
    body(v, f, c);
    if (!o.mini && tail < 0.5) organelles(v, f, c);
  }

  // Kern zu Beginn
  const r = egg ? 0.76 : 0.68;
  const gone = o.mitosis ? smooth(t, 14, 22) : smooth(t, 19, 26);
  envelope(v, f, 0, 0, r, r, 1 - smooth(t, 22, 27), gone);
  threads(v, f, r, 1 - smooth(t, 8, 14));

  const poses = o.mitosis ? mitosisPoses(t) : chromosomePoses(t, o.co, o.kind);

  // Kernhüllen nach den Teilungen
  if (o.mitosis) {
    const a = smooth(t, 47, 53);
    for (const e of [-1, 1]) envelope(v, f, e * lerp(0.86, 0.88, smooth(t, 54, 60)), 0, 0.56, 0.62, a, 1 - smooth(t, 48, 56));
  } else {
    const mid = smooth(t, 47, 52) * (1 - smooth(t, 57, 62));
    if (mid > 0) {
      for (const side of [-1, 1] as const) {
        const c = second(side, o.kind);
        const small = egg && side === 1;
        envelope(v, f, c.cx + (egg && side === -1 ? 0.26 : small ? -0.03 : 0), 0, small ? 0.19 : 0.44, small ? 0.26 : 0.58, mid, smooth(t, 57, 62));
      }
    }
    const end = smooth(t, 83, 89);
    if (end > 0) {
      for (const side of [-1, 1] as const) {
        for (const k of [0, 1] as const) {
          const mine = poses.filter((p) => sideOf(p.pair, p.origin) === side && p.chromatids[0]!.sister === k);
          const x = mine.reduce((s, p) => s + p.x, 0) / mine.length;
          const s = mine[0]!.len;
          envelope(v, f, x - 0.04 * s, mine[0]!.y, 0.53 * s, 0.27 * s, end, 1 - smooth(t, 84, 90));
        }
      }
    }
  }

  const spin = spindles(o, poses);
  for (const s of spin) drawSpindle(v, f, s);
  chromosomes(v, f, poses);
  const chi = !o.mitosis && o.co ? chiasmata(v, f, poses, t) : [];
  // Centriolen (tierische Zelle; Eizellen haben in der Meiose keine)
  if (!egg) {
    const start = smooth(t, 9, 14);
    if (start < 1) centriole(v, f, 0.64, -0.62, 1 - start);
    for (const s of spin) for (const p of s.poles) centriole(v, f, p.x, p.y, s.alpha);
  }
  g.restore();
  if (o.labels) drawNotes(v, box, f, o.mitosis ? mitosisNotes(v, o, poses) : notes(v, o, poses, spin, chi));
}
