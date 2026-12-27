/**
 * Prisma und Zylinder: Grundfläche G, Umfang u der Grundfläche, Volumen
 * V = G · h, Mantel M = u · h und Oberfläche O = 2 · G + M. Dazu das Abrollen
 * eines Prismas bzw. Zylinders auf dem Boden: Jede Seitenfläche hinterlässt
 * ihren Abdruck, zusammen ergeben sie den Mantel (Rechteck u × h).
 */
import { joinThousands } from '../../../sim-core';

export type Pt = readonly [number, number];
export type BaseId = 'dreieck' | 'neck' | 'kreis';

export interface BaseShape {
  /** Eckpunkte (gegen den Uhrzeigersinn, Schwerpunkt im Ursprung); beim Kreis ein feines Vieleck zum Zeichnen. */
  points: Pt[];
  /** Grundflächeninhalt. */
  area: number;
  /** Umfang der Grundfläche. */
  perimeter: number;
  /** Seitenlängen (beim Kreis leer). */
  sides: number[];
}

/** Gleichschenkliges Dreieck mit Grundseite g und Höhe h_g (Grundseite vorn). */
export function triangleBase(g: number, hg: number): BaseShape {
  const leg = Math.hypot(g / 2, hg);
  return {
    points: [
      [hg / 3, -g / 2],
      [hg / 3, g / 2],
      [(-2 * hg) / 3, 0],
    ],
    area: (g * hg) / 2,
    perimeter: g + 2 * leg,
    sides: [g, leg, leg],
  };
}

/** Seitenlänge, Inkreisradius, Flächeninhalt und Umfang des regelmäßigen n-Ecks mit Umkreisradius r. */
export function regularPolygon(n: number, r: number): { side: number; apothem: number; area: number; perimeter: number } {
  const side = 2 * r * Math.sin(Math.PI / n);
  const apothem = r * Math.cos(Math.PI / n);
  return { side, apothem, area: n * 0.5 * side * apothem, perimeter: n * side };
}

/** Regelmäßiges n-Eck mit Umkreisradius r, eine Seite vorn (senkrecht zur x₁-Achse). */
export function polygonBase(n: number, r: number): BaseShape {
  const q = regularPolygon(n, r);
  const points = Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / n + (i * 2 * Math.PI) / n;
    return [r * Math.cos(a), r * Math.sin(a)] as Pt;
  });
  return { points, area: q.area, perimeter: q.perimeter, sides: Array(n).fill(q.side) };
}

/** Kreis mit Radius r (zum Zeichnen als feines Vieleck). */
export function circleBase(r: number, segments = 72): BaseShape {
  const points = Array.from({ length: segments }, (_, i) => {
    const a = -Math.PI / segments + (i * 2 * Math.PI) / segments;
    return [r * Math.cos(a), r * Math.sin(a)] as Pt;
  });
  return { points, area: Math.PI * r * r, perimeter: 2 * Math.PI * r, sides: [] };
}

export interface Solid {
  base: BaseShape;
  h: number;
  volume: number;
  mantle: number;
  surface: number;
}

export function solid(base: BaseShape, h: number): Solid {
  const mantle = base.perimeter * h;
  return { base, h, volume: base.area * h, mantle, surface: 2 * base.area + mantle };
}

/** Schichten von je 1 Längeneinheit Höhe (die oberste ggf. dünner): Unter- und Oberkante. */
export function slices(h: number): [number, number][] {
  const out: [number, number][] = [];
  for (let z = 0; z < h - 1e-9; z += 1) out.push([z, Math.min(h, z + 1)]);
  return out;
}

/* ------------------------------------------------------------------ */
/* Abrollen                                                            */
/* ------------------------------------------------------------------ */

export interface RollPose {
  /** Lage der Querschnitts-Ecken (u entlang des Bodens, w nach oben). */
  points: Pt[];
  /** Drehwinkel des Körpers (im Uhrzeigersinn) seit dem Start. */
  angle: number;
  /** Bis hierhin abgedruckte Länge auf dem Boden. */
  printed: number;
  /** Anzahl der Seitenflächen, die schon auf dem Boden lagen. */
  faces: number;
}

const rotate = ([x, y]: Pt, a: number, [cx, cy]: Pt = [0, 0]): Pt => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};

/**
 * Lage eines Prismenquerschnitts (konvexes Vieleck, gegen den Uhrzeigersinn)
 * beim Abrollen nach rechts, nachdem sich der Körper um `theta` (0 … 2π)
 * gedreht hat. Zu Beginn liegt die Seite 0 auf dem Boden und beginnt bei u = 0.
 * Der Körper kippt jeweils um die rechte Ecke der aufliegenden Seite.
 */
export function rollPolygon(poly: readonly Pt[], theta: number): RollPose {
  const n = poly.length;
  const dir = (i: number) => {
    const a = poly[i % n]!;
    const b = poly[(i + 1) % n]!;
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  };
  const len = (i: number) => Math.hypot(poly[(i + 1) % n]![0] - poly[i % n]![0], poly[(i + 1) % n]![1] - poly[i % n]![1]);
  const t = Math.max(0, Math.min(2 * Math.PI, theta));
  let start = 0; // Weg bis zum Anfang der aufliegenden Seite
  let turned = 0; // bisherige Drehung
  for (let i = 0; i < n; i++) {
    // Außenwinkel an der Ecke i + 1
    let ext = dir(i + 1) - dir(i);
    while (ext <= 0) ext += 2 * Math.PI;
    while (ext > 2 * Math.PI) ext -= 2 * Math.PI;
    const s = len(i);
    if (t <= turned + ext + 1e-12 || i === n - 1) {
      const phi = Math.min(ext, t - turned);
      // Seite i liegt auf dem Boden von start bis start + s
      const base = -dir(i);
      const v0 = poly[i]!;
      const placed = poly.map((p) => {
        const q = rotate([p[0] - v0[0], p[1] - v0[1]], base);
        return [q[0] + start, q[1]] as Pt;
      });
      const pivot: Pt = [start + s, 0];
      const points = placed.map((p) => rotate(p, -phi, pivot));
      // landet die nächste Seite, ist auch sie abgedruckt (nach einer vollen Drehung ist der Mantel komplett)
      const done = phi >= ext - 1e-9 && i < n - 1;
      return { points, angle: turned + phi, printed: start + s + (done ? len(i + 1) : 0), faces: i + 1 + (done ? 1 : 0) };
    }
    turned += ext;
    start += s;
  }
  return { points: [...poly], angle: 0, printed: 0, faces: 0 };
}

/** Kreis mit Radius r nach einer Drehung um `theta`: Mittelpunkt und abgedruckte Länge r · θ. */
export function rollCircle(r: number, theta: number): { center: Pt; angle: number; printed: number } {
  const t = Math.max(0, Math.min(2 * Math.PI, theta));
  return { center: [r * t, r], angle: t, printed: r * t };
}

// ───────────────────────── Üben ─────────────────────────

export interface SolidTask {
  /** Volumen Dreiecksprisma, Volumen Zylinder, Oberfläche Zylinder, Höhe einer Dose aus dem Volumen */
  kind: 'prismV' | 'cylV' | 'cylO' | 'can';
  base: 'dreieck' | 'kreis';
  g: number;
  hg: number;
  r: number;
  h: number;
  /** nur „can“: Volumen in ml */
  volume: number;
  answer: number;
}

/** Reproduzierbare Aufgabe Nr. q; die Arten wechseln reihum. */
export function solidTask(q: number, rand: () => number): SolidTask {
  const kinds: SolidTask['kind'][] = ['prismV', 'cylV', 'cylO', 'can'];
  const kind = kinds[(q - 1) % 4]!;
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)]!;
  if (kind === 'prismV') {
    const g = pick([3, 4, 5, 6] as const);
    const hg = pick([2, 3, 4] as const);
    const h = pick([3, 4, 5, 6, 7, 8] as const);
    return { kind, base: 'dreieck', g, hg, r: 2, h, volume: 0, answer: ((g * hg) / 2) * h };
  }
  if (kind === 'can') {
    const volume = pick([250, 330, 500] as const);
    const r = pick([2.5, 3, 3.5] as const);
    const h = volume / (Math.PI * r * r);
    return { kind, base: 'kreis', g: 4, hg: 3, r, h, volume, answer: h };
  }
  const r = pick([1, 1.5, 2, 2.5, 3] as const);
  const h = pick([2, 3, 4, 5, 6, 8] as const);
  const answer = kind === 'cylV' ? Math.PI * r * r * h : 2 * Math.PI * r * r + 2 * Math.PI * r * h;
  return { kind, base: 'kreis', g: 4, hg: 3, r, h, volume: 0, answer };
}

/** Erste Zahl in der Eingabe (Komma oder Punkt), sonst null. */
export function parseNumber(text: string): number | null {
  const m = text.replace(/\s/g, '').match(/\d+(?:[.,]\d+)?/);
  return m ? Number(m[0].replace(',', '.')) : null;
}

/** Richtig bei höchstens 0,5 % bzw. 0,051 Abweichung (π ≈ 3,14 und Runden auf eine Stelle sind erlaubt). */
export function checkSolid(task: SolidTask, text: string): { ok: boolean; got: number | null } {
  const got = parseNumber(joinThousands(text, task.answer));
  return { ok: got !== null && Math.abs(got - task.answer) <= Math.max(0.051, 0.005 * task.answer), got };
}

// ───────────────────────── Besondere Grundflächen ─────────────────────────

export type GroundId = 'trapez' | 'rdreieck' | 'lform' | 'parallel';

export interface GroundDims {
  /** Breite bzw. Grundseite a */
  a: number;
  /** Höhe der Grundfläche */
  h: number;
  /** Trapez: zweite parallele Seite c */
  c: number;
  /** L-Profil: Dicke d */
  d: number;
  /** Parallelogramm: Versatz s */
  s: number;
}

export interface Ground {
  /** Eckpunkte (x nach rechts, y nach oben, ab 0). */
  pts: Pt[];
  /** Teilflächen der Zerlegung. */
  parts: { pts: Pt[]; area: number }[];
  area: number;
  perimeter: number;
  /** wirksame Maße (nach dem Begrenzen) */
  dims: GroundDims;
}

export function polygonArea(pts: readonly Pt[]): number {
  return Math.abs(pts.reduce((s, p, i) => s + (p[0] * pts[(i + 1) % pts.length]![1] - pts[(i + 1) % pts.length]![0] * p[1]) / 2, 0));
}

export function polygonPerimeter(pts: readonly Pt[]): number {
  return pts.reduce((s, p, i) => s + Math.hypot(pts[(i + 1) % pts.length]![0] - p[0], pts[(i + 1) % pts.length]![1] - p[1]), 0);
}

export function ground(kind: GroundId, raw: GroundDims): Ground {
  const dims = { ...raw, d: Math.max(0.5, Math.min(raw.d, raw.a - 1, raw.h - 1)), s: Math.min(raw.s, raw.a) };
  const { a, h, c, d, s } = dims;
  let pts: Pt[];
  let parts: Pt[][];
  if (kind === 'trapez') {
    // a oben, c unten (Kasten, Graben)
    const x0 = Math.max(0, (c - a) / 2);
    const x1 = Math.max(0, (a - c) / 2);
    pts = [
      [x1, 0],
      [x1 + c, 0],
      [x0 + a, h],
      [x0, h],
    ];
    const lo = Math.max(x0, x1);
    const hi = lo + Math.min(a, c);
    parts = [
      [
        [lo, 0],
        [hi, 0],
        [hi, h],
        [lo, h],
      ],
    ];
    if (a !== c) {
      const left: Pt[] = c < a ? [[lo, 0], [lo, h], [x0, h]] : [[x1, 0], [lo, 0], [lo, h]];
      const right: Pt[] = c < a ? [[hi, 0], [x0 + a, h], [hi, h]] : [[hi, 0], [x1 + c, 0], [hi, h]];
      parts = [left, ...parts, right];
    }
  } else if (kind === 'rdreieck') {
    pts = [
      [0, 0],
      [a, 0],
      [0, h],
    ];
    parts = [pts];
  } else if (kind === 'lform') {
    pts = [
      [0, 0],
      [a, 0],
      [a, d],
      [d, d],
      [d, h],
      [0, h],
    ];
    parts = [
      [
        [0, 0],
        [a, 0],
        [a, d],
        [0, d],
      ],
      [
        [0, d],
        [d, d],
        [d, h],
        [0, h],
      ],
    ];
  } else {
    pts = [
      [0, 0],
      [a, 0],
      [a + s, h],
      [s, h],
    ];
    parts = [
      [
        [0, 0],
        [s, 0],
        [s, h],
      ],
      [
        [s, 0],
        [a, 0],
        [a + s, h],
        [s, h],
      ],
    ];
  }
  return { pts, parts: parts.map((p) => ({ pts: p, area: polygonArea(p) })), area: polygonArea(pts), perimeter: polygonPerimeter(pts), dims };
}

// ───────────────────────── Hohlzylinder ─────────────────────────

export type MaterialId = 'stahl' | 'kupfer' | 'beton' | 'kunststoff';

/** Dichte in g/cm³ */
export const DENSITY: Record<MaterialId, number> = { stahl: 7.9, kupfer: 8.9, beton: 2.4, kunststoff: 1.4 };

export function tube(ra: number, ri: number, h: number, material: MaterialId) {
  const inner = Math.max(0, Math.min(ri, ra - 0.5));
  const volume = Math.PI * (ra * ra - inner * inner) * h;
  return { ra, ri: inner, h, outer: Math.PI * ra * ra * h, hole: Math.PI * inner * inner * h, volume, density: DENSITY[material], mass: volume * DENSITY[material] };
}

// ───────────────────────── Dose ─────────────────────────

/** Oberfläche einer Dose mit Volumen V (cm³) und Radius r. */
export const canSurface = (v: number, r: number): number => 2 * Math.PI * r * r + (2 * v) / r;
export const canHeight = (v: number, r: number): number => v / (Math.PI * r * r);
/** Radius mit der kleinsten Oberfläche; dort gilt h = 2r. */
export const bestRadius = (v: number): number => Math.cbrt(v / (2 * Math.PI));

// ───────────────────────── Füllen ─────────────────────────

export type TankId = 'tonne' | 'aquarium' | 'rinne';

/** Maße in cm: Regentonne (r, h), Aquarium (l, b, h), Rinne (b oben, Tiefe h, Länge l). */
export const TANKS = {
  tonne: { r: 30, h: 90, l: 0, b: 0 },
  aquarium: { r: 0, h: 40, l: 80, b: 35 },
  rinne: { r: 0, h: 30, l: 150, b: 60 },
} as const;

/** Fassungsvermögen in cm³. */
export function tankVolume(id: TankId): number {
  const t = TANKS[id];
  if (id === 'tonne') return Math.PI * t.r * t.r * t.h;
  if (id === 'aquarium') return t.l * t.b * t.h;
  return (t.b * t.h * t.l) / 2;
}

/** Füllhöhe in cm beim Anteil f (0 … 1) des Fassungsvermögens. */
export function fillHeight(id: TankId, f: number): number {
  const share = Math.max(0, Math.min(1, f));
  return TANKS[id].h * (id === 'rinne' ? Math.sqrt(share) : share);
}

// ───────────────────────── Verändern ─────────────────────────

export function cylinderValues(r: number, h: number) {
  const g = Math.PI * r * r;
  const mantle = 2 * Math.PI * r * h;
  return { volume: g * h, mantle, surface: 2 * g + mantle };
}

export function scaled(r: number, h: number, kr: number, kh: number) {
  const a = cylinderValues(r, h);
  const b = cylinderValues(r * kr, h * kh);
  return { a, b, fv: b.volume / a.volume, fm: b.mantle / a.mantle, fo: b.surface / a.surface };
}

// ───────────────────────── Netz zum Klappen ─────────────────────────

export type NetId = 'dreieck' | 'rechteck' | 'trapez' | 'neck' | 'kreis';

/** Grundfläche für das Netz (gegen den Uhrzeigersinn, Seite 0 liegt unten), mit exaktem G und u. */
export function netBase(id: NetId, d: { g: number; hg: number; c: number; r: number; n: number }): { pts: Pt[]; area: number; perimeter: number } {
  if (id === 'kreis' || id === 'neck') {
    const n = id === 'kreis' ? 48 : d.n;
    const pts = Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 - Math.PI / n + (i * 2 * Math.PI) / n;
      return [d.r * Math.cos(a), d.r * Math.sin(a)] as Pt;
    });
    return id === 'kreis' ? { pts, area: Math.PI * d.r * d.r, perimeter: 2 * Math.PI * d.r } : { pts, area: polygonArea(pts), perimeter: polygonPerimeter(pts) };
  }
  const inset = (d.g - d.c) / 2;
  const pts: Pt[] =
    id === 'dreieck'
      ? [
          [0, 0],
          [d.g, 0],
          [d.g / 2, d.hg],
        ]
      : id === 'rechteck'
        ? [
            [0, 0],
            [d.g, 0],
            [d.g, d.hg],
            [0, d.hg],
          ]
        : [
            [0, 0],
            [d.g, 0],
            [d.g - inset, d.hg],
            [inset, d.hg],
          ];
  return { pts, area: polygonArea(pts), perimeter: polygonPerimeter(pts) };
}

export interface NetFaceSpec {
  points: Pt[];
  parent: number;
  hinge?: [Pt, Pt];
  angle?: number;
  kind: 'mantle' | 'base';
}

/**
 * Netz eines geraden Prismas der Höhe H über `pts`: Die Mantelflächen liegen als
 * Streifen entlang x (Seite 0 bleibt liegen), Grund- und Deckfläche hängen an
 * Seite 0 (y = 0 bzw. y = H).
 */
export function netFaces(pts: readonly Pt[], H: number): NetFaceSpec[] {
  const n = pts.length;
  const edge = (i: number) => {
    const a = pts[((i % n) + n) % n]!;
    const b = pts[(((i + 1) % n) + n) % n]!;
    return { a, len: Math.hypot(b[0] - a[0], b[1] - a[1]), dir: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  const exterior = (i: number) => {
    let e = edge(i).dir - edge(i - 1).dir;
    while (e <= 0) e += 2 * Math.PI;
    while (e > 2 * Math.PI) e -= 2 * Math.PI;
    return e;
  };
  const rect = (x0: number, x1: number): Pt[] => [
    [x0, 0],
    [x1, 0],
    [x1, H],
    [x0, H],
  ];
  const out: NetFaceSpec[] = [{ points: rect(0, edge(0).len), parent: -1, kind: 'mantle' }];
  const forward = Math.ceil((n - 1) / 2);
  let x = edge(0).len;
  for (let k = 1; k <= forward; k++) {
    const len = edge(k).len;
    out.push({ points: rect(x, x + len), parent: out.length - 1, hinge: [[x, 0], [x, H]], angle: exterior(k), kind: 'mantle' });
    x += len;
  }
  let left = 0;
  let parent = 0;
  for (let m = 1; m < n - forward; m++) {
    const len = edge(n - m).len;
    out.push({ points: rect(left - len, left), parent, hinge: [[left, 0], [left, H]], angle: exterior(n - m + 1), kind: 'mantle' });
    parent = out.length - 1;
    left -= len;
  }
  const first = edge(0);
  const u = [Math.cos(first.dir), Math.sin(first.dir)] as const;
  const local = pts.map(([px, py]) => {
    const dx = px - first.a[0];
    const dy = py - first.a[1];
    return [dx * u[0] + dy * u[1], -dx * u[1] + dy * u[0]] as Pt;
  });
  out.push({ points: local.map(([a, b]) => [a, -b] as Pt), parent: 0, hinge: [[0, 0], [first.len, 0]], kind: 'base' });
  out.push({ points: local.map(([a, b]) => [a, H + b] as Pt), parent: 0, hinge: [[0, H], [first.len, H]], kind: 'base' });
  return out;
}
