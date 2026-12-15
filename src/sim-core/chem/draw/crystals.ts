/**
 * Kristallkörper im Teilchenstil „Glossy 3D“: Salzwürfel (mit
 * Wachstumsstufen), Zuckerwürfel (mit Körnung), Kandis (schiefe,
 * abgeflachte Sechseckssäule). Flächen mit Licht aus einer festen Richtung,
 * Glanzstreifen, helle Kanten, weicher Schatten; leicht perspektivisch.
 */
import { seededRandom } from '../../anim';
import { withAlpha } from '../../draw';
import { offscreenCanvas } from '../../sprites';
import type { ChemTheme } from './atoms';
import { CRYSTAL_COLORS, mixColor } from './colors';

type V3 = [number, number, number];
type P2 = [number, number];

export interface Polyhedron {
  /** Ecken (Modelleinheiten, y nach oben) */
  v: V3[];
  /** Flächen als Eckenlisten */
  f: number[][];
}

function rotY(p: V3, a: number): V3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}
function rotX(p: V3, a: number): V3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}
function sub(a: V3, b: V3): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function cross(a: V3, b: V3): V3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function dot(a: V3, b: V3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function norm(a: V3): V3 {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
}

/** Würfel mit Kante 2 (Ecken ±1). */
export function cubePolyhedron(): Polyhedron {
  const v: V3[] = [];
  const f: number[][] = [];
  const quad: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let axis = 0; axis < 3; axis++)
    for (const sgn of [-1, 1]) {
      const idx: number[] = [];
      for (const [u, w] of quad) {
        const p: V3 = [0, 0, 0];
        p[axis] = sgn;
        p[(axis + 1) % 3] = u;
        p[(axis + 2) % 3] = w;
        idx.push(v.length);
        v.push(p);
      }
      f.push(idx);
    }
  return { v, f };
}

/** Schiefe, abgeflachte Sechseckssäule (Kandis; monokline Form angedeutet). */
export function prismPolyhedron(len = 1.6, flat = 0.62, shear = 0.35): Polyhedron {
  const v: V3[] = [];
  const f: number[][] = [];
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const phi = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const y = Math.cos(phi);
      v.push([sx * len + shear * y, y, Math.sin(phi) * flat]);
    }
  }
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    f.push([i, j, j + 6, i + 6]);
  }
  f.push([0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11]);
  return { v, f };
}

/** Achtflächner (Alaun) mit Ecken auf den Achsen, Kante bis ±1. */
export function octahedronPolyhedron(): Polyhedron {
  const v: V3[] = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
  ];
  const f: number[][] = [];
  for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) f.push([x, y, z]);
  return { v, f };
}

const CUBE = cubePolyhedron();
const OCTA = octahedronPolyhedron();
const PRISM = prismPolyhedron();

/** Lichtrichtung (von oben links vorn). */
const LIGHT: V3 = norm([-0.5, 0.8, 0.55]);
/** Halbvektor für Glanz (Betrachter auf +z). */
const HALF: V3 = norm([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);

export interface ProjectedFace {
  pts: P2[];
  /** Normale nach der Drehung */
  n: V3;
  /** Helligkeit 0…1 (Lambert) */
  lam: number;
  /** zum Betrachter gewandt */
  front: boolean;
  center: V3;
}

export interface ProjectOptions {
  cx: number;
  cy: number;
  /** px je Modelleinheit */
  s: number;
  yaw: number;
  pitch: number;
  /** Streckung je Achse */
  dims?: V3;
  /** Abstand des Auges in Modelleinheiten (Standard 9; Infinity = ohne Perspektive) */
  eye?: number;
}

/** Körper drehen und (leicht perspektivisch) in die Bildebene projizieren. */
export function projectPolyhedron(solid: Polyhedron, o: ProjectOptions): { faces: ProjectedFace[]; pts: P2[]; rot: V3[] } {
  const d = o.dims ?? [1, 1, 1];
  const eye = o.eye ?? 9;
  const rot = solid.v.map((p) => rotX(rotY([p[0] * d[0], p[1] * d[1], p[2] * d[2]], o.yaw), o.pitch));
  const pts = rot.map((p) => {
    const k = Number.isFinite(eye) ? eye / (eye - p[2]) : 1;
    return [o.cx + p[0] * o.s * k, o.cy - p[1] * o.s * k] as P2;
  });
  const faces = solid.f.map((idx) => {
    const a = rot[idx[0]!]!;
    const b = rot[idx[1]!]!;
    const c = rot[idx[2]!]!;
    const center: V3 = [0, 0, 0];
    for (const i of idx) for (let k = 0; k < 3; k++) center[k] = center[k]! + rot[i]![k]! / idx.length;
    let n = norm(cross(sub(b, a), sub(c, a)));
    if (dot(n, center) < 0) n = [-n[0], -n[1], -n[2]];
    // sichtbar, wenn die Fläche zum Auge zeigt (Perspektive berücksichtigt)
    const toEye: V3 = Number.isFinite(eye) ? sub([0, 0, eye], center) : [0, 0, 1];
    return { pts: idx.map((i) => pts[i]!), n, lam: Math.max(0, dot(n, LIGHT)), front: dot(n, toEye) > 1e-6, center };
  });
  return { faces, pts, rot };
}

function polyPath(g: CanvasRenderingContext2D, pts: readonly P2[]): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

/** Flächenton aus der Helligkeit (0,55 = Grundfarbe). */
function tone(color: string, lam: number, dark: boolean): string {
  const k = lam - 0.55;
  return k > 0 ? mixColor(color, '#ffffff', Math.min(0.7, k * (dark ? 0.9 : 1.2))) : mixColor(color, '#000000', Math.min(0.45, -k * (dark ? 0.7 : 0.5)));
}

/** Konvexe Hülle (Umriss des Körpers). */
export function convexHull(points: readonly P2[]): P2[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const crossZ = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: P2[]) => {
    const out: P2[] = [];
    for (const q of list) {
      while (out.length >= 2 && crossZ(out[out.length - 2]!, out[out.length - 1]!, q) <= 0) out.pop();
      out.push(q);
    }
    return out;
  };
  const lower = half(p);
  const upper = half([...p].reverse());
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

const grainCache = new Map<string, HTMLCanvasElement>();
const TILE = 96;

/** Kornstruktur eines Zuckerwürfels (Kachel, vorgerendert). */
function grainTile(color: string, seed: number, dpr: number): HTMLCanvasElement {
  const key = `${color}|${seed}|${dpr}`;
  const hit = grainCache.get(key);
  if (hit) return hit;
  if (grainCache.size > 32) grainCache.clear();
  const { canvas, g } = offscreenCanvas(TILE, TILE, dpr);
  g.fillStyle = mixColor(color, '#000000', 0.06);
  g.fillRect(0, 0, TILE, TILE);
  const rnd = seededRandom(seed);
  for (let i = 0; i < 520; i++) {
    const x = rnd() * TILE;
    const y = rnd() * TILE;
    const s = 2 + rnd() * 4.2;
    const ang = rnd() * Math.PI;
    const v = rnd();
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.fillStyle = v < 0.5 ? mixColor(color, '#000000', 0.05 + v * 0.25) : mixColor(color, '#ffffff', (v - 0.5) * 1.6);
    g.beginPath();
    g.moveTo(-s / 2, 0);
    g.lineTo(0, -s * 0.36);
    g.lineTo(s / 2, 0);
    g.lineTo(0, s * 0.36);
    g.closePath();
    g.fill();
    if (v > 0.93) {
      g.fillStyle = 'rgba(255,255,255,0.95)';
      g.fillRect(-0.6, -0.6, 1.2, 1.2);
    }
    g.restore();
  }
  grainCache.set(key, canvas);
  return canvas;
}

/** Vierzackiger Lichtfunke. */
function sparkle(g: CanvasRenderingContext2D, x: number, y: number, s: number, alpha: number): void {
  g.fillStyle = `rgba(255,255,255,${alpha})`;
  g.beginPath();
  g.moveTo(x - s, y);
  g.quadraticCurveTo(x, y, x, y - s);
  g.quadraticCurveTo(x, y, x + s, y);
  g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y);
  g.fill();
}

export type CrystalKind = 'salt' | 'sugar' | 'kandis' | 'alum' | 'cube';

export interface CrystalOptions {
  /** Salzwürfel (mit Wachstumsstufen), Zuckerwürfel (mit Körnung), Kandis, Alaun (Achtflächner) oder glatter Würfel in Stofffarbe (`cube`, z. B. Metallwürfel) */
  kind: CrystalKind;
  /** Mitte des Körpers */
  x: number;
  y: number;
  /** Kantenlänge (Würfel) bzw. Länge (Kandis) in px */
  size: number;
  theme: ChemTheme;
  /** Drehung um die senkrechte Achse (rad; Standard je Art) */
  yaw?: number;
  /** Neigung zum Betrachter (rad; Standard je Art) */
  pitch?: number;
  /** Eigene Stofffarbe statt `CRYSTAL_COLORS` */
  color?: string;
  /** Schatten (Standard ja) */
  shadow?: boolean;
  /** Startwert für Körnung und Funkeln */
  seed?: number;
  /** Streckung je Achse (z. B. flacher Zuckerwürfel) */
  dims?: V3;
  /** Pixeldichte für die Körnung (Standard 2) */
  dpr?: number;
}

const DEFAULTS: Record<CrystalKind, { yaw: number; pitch: number; seed: number }> = {
  salt: { yaw: 0.62, pitch: 0.45, seed: 3 },
  sugar: { yaw: 0.78, pitch: 0.42, seed: 5 },
  kandis: { yaw: 0.35, pitch: 0.38, seed: 9 },
  alum: { yaw: 0.5, pitch: 0.3, seed: 7 },
  cube: { yaw: 0.5, pitch: 0.38, seed: 11 },
};

/** Farbe eines Kristallkörpers (Salz leicht kühl getönt, damit er sich vom Zucker abhebt). */
export function crystalColor(kind: CrystalKind, theme: Pick<ChemTheme, 'series'>): string {
  if (kind === 'salt') return mixColor(CRYSTAL_COLORS.salt, theme.series[0]!, 0.06);
  return CRYSTAL_COLORS[kind];
}

/** Kristallkörper mit Facetten, Glanz, hellen Kanten und weichem Schatten. */
export function drawCrystalSolid(g: CanvasRenderingContext2D, o: CrystalOptions): void {
  const t = o.theme;
  const dark = t.dark;
  const def = DEFAULTS[o.kind];
  const color = o.color ?? crystalColor(o.kind, t);
  const solid = o.kind === 'kandis' ? PRISM : o.kind === 'alum' ? OCTA : CUBE;
  // Würfel: Kante 2 Einheiten; Kandis: Länge 2·1,6 Einheiten
  const s = o.kind === 'kandis' ? o.size / 3.2 : o.size / 2; // Alaun: Spitzenabstand = size
  const { faces, pts, rot } = projectPolyhedron(solid, { cx: o.x, cy: o.y, s, yaw: o.yaw ?? def.yaw, pitch: o.pitch ?? def.pitch, dims: o.dims });
  const front = faces.filter((f) => f.front).sort((a, b) => a.center[2] - b.center[2]);
  let bottom = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  for (const [x, y] of pts) {
    bottom = Math.max(bottom, y);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
  }
  const width = maxX - minX;
  const seed = o.seed ?? def.seed;
  const rnd = seededRandom(seed);
  g.save();
  g.lineJoin = 'round';

  if (o.shadow !== false) {
    const cx = (minX + maxX) / 2 + width * 0.08;
    const grad = g.createRadialGradient(cx, bottom, 0, cx, bottom, width * 0.62);
    grad.addColorStop(0, dark ? 'rgba(0,0,0,0.55)' : 'rgba(15,25,45,0.28)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(cx, bottom, width * 0.62, width * 0.13, 0, 0, Math.PI * 2);
    g.fill();
  }

  front.forEach((f, fi) => {
    const base = tone(color, f.lam, dark);
    const [p0, , p2] = [f.pts[0]!, f.pts[1]!, f.pts[2]!];
    polyPath(g, f.pts);
    const lg = g.createLinearGradient(p0[0], p0[1], p2[0], p2[1]);
    lg.addColorStop(0, mixColor(base, '#ffffff', 0.18));
    lg.addColorStop(1, mixColor(base, '#000000', 0.12));
    g.fillStyle = lg;
    g.fill();
    if (o.kind === 'sugar' && f.pts.length === 4 && typeof document !== 'undefined') {
      // Körnung affin auf die Fläche abbilden (Parallelogramm)
      const tile = grainTile(color, seed + fi, o.dpr ?? 2);
      const [q0, q1, , q3] = f.pts as [P2, P2, P2, P2];
      g.save();
      polyPath(g, f.pts);
      g.clip();
      const m = g.getTransform();
      g.transform((q1[0] - q0[0]) / TILE, (q1[1] - q0[1]) / TILE, (q3[0] - q0[0]) / TILE, (q3[1] - q0[1]) / TILE, q0[0], q0[1]);
      g.drawImage(tile, 0, 0, TILE, TILE);
      g.setTransform(m);
      // Licht der Fläche über die Körnung
      g.fillStyle = f.lam < 0.55 ? `rgba(0,0,0,${(0.55 - f.lam) * (dark ? 0.9 : 0.6)})` : `rgba(255,255,255,${(f.lam - 0.55) * 0.5})`;
      polyPath(g, f.pts);
      g.fill();
      g.restore();
    }
    if (o.kind === 'salt' && f.pts.length === 4) {
      // Wachstumsstufen (Trichterkristall)
      const c2 = f.pts.reduce((acc, p) => [acc[0] + p[0] / 4, acc[1] + p[1] / 4] as P2, [0, 0] as P2);
      for (const k of [0.72, 0.46, 0.22]) {
        const inset = f.pts.map(([x, y]) => [c2[0] + (x - c2[0]) * k, c2[1] + (y - c2[1]) * k] as P2);
        polyPath(g, inset);
        g.strokeStyle = withAlpha('#ffffff', 0.45);
        g.lineWidth = 1;
        g.stroke();
        g.save();
        g.translate(0.8, 0.9);
        polyPath(g, inset);
        g.strokeStyle = withAlpha(mixColor(color, '#000000', 0.6), 0.18);
        g.stroke();
        g.restore();
      }
    }
    // Glanzstreifen
    const spec = Math.pow(Math.max(0, dot(f.n, HALF)), 10);
    const a = 0.12 + spec * 0.55;
    const sg = g.createLinearGradient(p0[0], p0[1], p2[0], p2[1]);
    sg.addColorStop(0.3, 'rgba(255,255,255,0)');
    sg.addColorStop(0.42, `rgba(255,255,255,${a})`);
    sg.addColorStop(0.5, `rgba(255,255,255,${a * 0.25})`);
    sg.addColorStop(0.56, `rgba(255,255,255,${a * 0.6})`);
    sg.addColorStop(0.66, 'rgba(255,255,255,0)');
    polyPath(g, f.pts);
    g.fillStyle = sg;
    g.fill();
  });

  // helle Kanten
  g.strokeStyle = withAlpha('#ffffff', 0.55);
  g.lineWidth = 1.3;
  for (const f of front) {
    polyPath(g, f.pts);
    g.stroke();
  }
  // Umriss (auf hellem Grund dunkler, damit weiße Kristalle sichtbar bleiben)
  polyPath(g, convexHull(front.flatMap((f) => f.pts)));
  g.strokeStyle = withAlpha(mixColor(color, dark ? '#000000' : t.text, 0.65), 0.55);
  g.lineWidth = 1.2;
  g.stroke();

  // Funkeln an der vordersten oberen Ecke, bei Zucker zusätzlich auf den Flächen
  let best = 0;
  for (let i = 1; i < rot.length; i++) if (rot[i]![1] + rot[i]![2] > rot[best]![1] + rot[best]![2]) best = i;
  const tip = pts[best]!;
  sparkle(g, tip[0], tip[1], width * 0.06, 0.95);
  if (o.kind === 'sugar') {
    for (let i = 0; i < 5; i++) {
      const f = front[front.length - 1 - (i % front.length)]!;
      const c2 = f.pts.reduce((acc, q) => [acc[0] + q[0] / f.pts.length, acc[1] + q[1] / f.pts.length] as P2, [0, 0] as P2);
      sparkle(g, c2[0] + (rnd() - 0.5) * width * 0.4, c2[1] + (rnd() - 0.5) * width * 0.25, 2 + rnd() * 3, 0.8);
    }
  }
  g.restore();
}
