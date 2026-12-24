/**
 * Rechenlogik für Funktionen mit zwei Veränderlichen: Funktionen mit ihren
 * Ableitungen, Höhenlinien (Marching Squares), kritische Punkte, Randextrema,
 * Extremwerte mit Nebenbedingung und die Anwendungen. Ohne Zeichencode.
 */

export type Pt = [number, number];
export type V3 = [number, number, number];

/** Halbe Seitenlänge des Definitionsbereichs: x und y liegen in [−R, R]. */
export const R = 2;

export type Fn2 = (x: number, y: number) => number;

export type FnId = 'paraboloid' | 'sattel' | 'huegel' | 'welle' | 'ebene' | 'berge' | 'schraeg' | 'quart' | 'affe';
export const FN_IDS: readonly FnId[] = ['sattel', 'paraboloid', 'huegel', 'welle', 'berge', 'schraeg', 'quart', 'affe', 'ebene'];

export type Kind = 'min' | 'max' | 'sattel';

export interface FnDef {
  id: FnId;
  name: { de: string; en: string };
  /** Funktionsterm und Ableitungen im Formelsatz (Dezimalzahlen als {0,5}) */
  term: string;
  fxTerm: string;
  fyTerm: string;
  f: Fn2;
  fx: Fn2;
  fy: Fn2;
  fxx: Fn2;
  fyy: Fn2;
  fxy: Fn2;
  /** Stauchung der z-Achse im Raumbild (1 = gleiche Einheit wie x und y) */
  zs: number;
  /** Abstand der Höhenlinien (Grundeinstellung) */
  step: number;
  /** Stellen mit waagerechter Tangentialebene im Inneren; `truth`: was dort wirklich liegt */
  critical: readonly { p: Pt; truth: Kind | 'none' }[];
}

const g = (x: number, y: number): number => 2 * Math.exp(-(x * x + y * y) / 2);
const H = Math.PI / 2;

export const FUNCTIONS: Record<FnId, FnDef> = {
  paraboloid: {
    id: 'paraboloid',
    name: { de: 'Schüssel (Paraboloid)', en: 'Bowl (paraboloid)' },
    term: 'f(x, y) = \\f{1}{2}·(x^{2} + y^{2})',
    fxTerm: 'x',
    fyTerm: 'y',
    f: (x, y) => 0.5 * (x * x + y * y),
    fx: (x) => x,
    fy: (_x, y) => y,
    fxx: () => 1,
    fyy: () => 1,
    fxy: () => 0,
    zs: 0.6,
    step: 0.5,
    critical: [{ p: [0, 0], truth: 'min' }],
  },
  sattel: {
    id: 'sattel',
    name: { de: 'Sattel', en: 'Saddle' },
    term: 'f(x, y) = \\f{1}{2}·(x^{2} − y^{2})',
    fxTerm: 'x',
    fyTerm: '−y',
    f: (x, y) => 0.5 * (x * x - y * y),
    fx: (x) => x,
    fy: (_x, y) => -y,
    fxx: () => 1,
    fyy: () => -1,
    fxy: () => 0,
    zs: 0.8,
    step: 0.5,
    critical: [{ p: [0, 0], truth: 'sattel' }],
  },
  huegel: {
    id: 'huegel',
    name: { de: 'Hügel (Glocke)', en: 'Hill (bell)' },
    term: 'f(x, y) = 2·e^{−(x^{2} + y^{2})/2}',
    fxTerm: '−x·f(x, y)',
    fyTerm: '−y·f(x, y)',
    f: g,
    fx: (x, y) => -x * g(x, y),
    fy: (x, y) => -y * g(x, y),
    fxx: (x, y) => (x * x - 1) * g(x, y),
    fyy: (x, y) => (y * y - 1) * g(x, y),
    fxy: (x, y) => x * y * g(x, y),
    zs: 1,
    step: 0.25,
    critical: [{ p: [0, 0], truth: 'max' }],
  },
  welle: {
    id: 'welle',
    name: { de: 'Welle', en: 'Wave' },
    term: 'f(x, y) = sin x · cos y',
    fxTerm: 'cos x · cos y',
    fyTerm: '−sin x · sin y',
    f: (x, y) => Math.sin(x) * Math.cos(y),
    fx: (x, y) => Math.cos(x) * Math.cos(y),
    fy: (x, y) => -Math.sin(x) * Math.sin(y),
    fxx: (x, y) => -Math.sin(x) * Math.cos(y),
    fyy: (x, y) => -Math.sin(x) * Math.cos(y),
    fxy: (x, y) => -Math.cos(x) * Math.sin(y),
    zs: 1,
    step: 0.25,
    critical: [
      { p: [H, 0], truth: 'max' },
      { p: [-H, 0], truth: 'min' },
      { p: [0, H], truth: 'sattel' },
      { p: [0, -H], truth: 'sattel' },
    ],
  },
  berge: {
    id: 'berge',
    name: { de: 'Gipfel, Mulde, zwei Pässe', en: 'Peak, hollow, two passes' },
    term: 'f(x, y) = \\f{1}{3}x^{3} − x + \\f{1}{3}y^{3} − y',
    fxTerm: 'x^{2} − 1',
    fyTerm: 'y^{2} − 1',
    f: (x, y) => (x * x * x) / 3 - x + (y * y * y) / 3 - y,
    fx: (x) => x * x - 1,
    fy: (_x, y) => y * y - 1,
    fxx: (x) => 2 * x,
    fyy: (_x, y) => 2 * y,
    fxy: () => 0,
    zs: 1,
    step: 0.25,
    critical: [
      { p: [-1, -1], truth: 'max' },
      { p: [1, 1], truth: 'min' },
      { p: [1, -1], truth: 'sattel' },
      { p: [-1, 1], truth: 'sattel' },
    ],
  },
  schraeg: {
    id: 'schraeg',
    name: { de: 'Schräger Sattel', en: 'Slanted saddle' },
    term: 'f(x, y) = \\f{1}{4}x^{2} + x·y + \\f{1}{4}y^{2}',
    fxTerm: '\\f{1}{2}x + y',
    fyTerm: 'x + \\f{1}{2}y',
    f: (x, y) => 0.25 * x * x + x * y + 0.25 * y * y,
    fx: (x, y) => 0.5 * x + y,
    fy: (x, y) => x + 0.5 * y,
    fxx: () => 0.5,
    fyy: () => 0.5,
    fxy: () => 1,
    zs: 0.4,
    step: 0.5,
    critical: [{ p: [0, 0], truth: 'sattel' }],
  },
  quart: {
    id: 'quart',
    name: { de: 'Flache Schüssel (vierte Potenz)', en: 'Flat bowl (fourth power)' },
    term: 'f(x, y) = \\f{1}{8}·(x^{4} + y^{4})',
    fxTerm: '\\f{1}{2}x^{3}',
    fyTerm: '\\f{1}{2}y^{3}',
    f: (x, y) => (x ** 4 + y ** 4) / 8,
    fx: (x) => x ** 3 / 2,
    fy: (_x, y) => y ** 3 / 2,
    fxx: (x) => 1.5 * x * x,
    fyy: (_x, y) => 1.5 * y * y,
    fxy: () => 0,
    zs: 0.6,
    step: 0.5,
    critical: [{ p: [0, 0], truth: 'min' }],
  },
  affe: {
    id: 'affe',
    name: { de: 'Affensattel', en: 'Monkey saddle' },
    term: 'f(x, y) = \\f{1}{4}·(x^{3} − 3x·y^{2})',
    fxTerm: '\\f{3}{4}·(x^{2} − y^{2})',
    fyTerm: '−\\f{3}{2}·x·y',
    f: (x, y) => (x ** 3 - 3 * x * y * y) / 4,
    fx: (x, y) => 0.75 * (x * x - y * y),
    fy: (x, y) => -1.5 * x * y,
    fxx: (x) => 1.5 * x,
    fyy: (x) => -1.5 * x,
    fxy: (_x, y) => -1.5 * y,
    zs: 0.45,
    step: 0.5,
    critical: [{ p: [0, 0], truth: 'none' }],
  },
  ebene: {
    id: 'ebene',
    name: { de: 'Ebene', en: 'Plane' },
    term: 'f(x, y) = {0,5}x − {0,3}y + 1',
    fxTerm: '{0,5}',
    fyTerm: '−{0,3}',
    f: (x, y) => 0.5 * x - 0.3 * y + 1,
    fx: () => 0.5,
    fy: () => -0.3,
    fxx: () => 0,
    fyy: () => 0,
    fxy: () => 0,
    zs: 0.8,
    step: 0.25,
    critical: [],
  },
};

export const fnOf = (id: string): FnDef => FUNCTIONS[(FN_IDS as readonly string[]).includes(id) ? (id as FnId) : 'sattel'];

/** Partielle Ableitung als zentraler Differenzenquotient (unabhängige Kontrolle). */
export function numericPartial(f: Fn2, dir: 'x' | 'y', x: number, y: number, h = 1e-5): number {
  return dir === 'x' ? (f(x + h, y) - f(x - h, y)) / (2 * h) : (f(x, y + h) - f(x, y - h)) / (2 * h);
}

/* ---------------- Gradient, Richtung, Tangentialebene ---------------- */

export const gradient = (F: FnDef, x: number, y: number): Pt => [F.fx(x, y), F.fy(x, y)];
export const norm = (v: Pt): number => Math.hypot(v[0], v[1]);

/** Richtungsableitung in Richtung des Winkels `deg` (0° = x-Richtung). */
export function directional(F: FnDef, x: number, y: number, deg: number): number {
  const a = (deg * Math.PI) / 180;
  return F.fx(x, y) * Math.cos(a) + F.fy(x, y) * Math.sin(a);
}

/** Winkel des Gradienten in Grad von 0 bis 360; null beim Nullvektor. */
export function gradientAngle(v: Pt): number | null {
  if (norm(v) < 1e-9) return null;
  const d = (Math.atan2(v[1], v[0]) * 180) / Math.PI;
  return (d + 360) % 360;
}

/** Wert der Tangentialebene an (x0|y0) an der Stelle (x0+dx | y0+dy). */
export function linearValue(F: FnDef, x0: number, y0: number, dx: number, dy: number): number {
  return F.f(x0, y0) + F.fx(x0, y0) * dx + F.fy(x0, y0) * dy;
}

/* ---------------- Kritische Punkte ---------------- */

export interface Hesse {
  fxx: number;
  fyy: number;
  fxy: number;
  D: number;
  /** Aussage des Kriteriums; 'offen' bei D = 0 */
  verdict: Kind | 'offen';
}

export function hesse(F: FnDef, x: number, y: number): Hesse {
  const fxx = F.fxx(x, y);
  const fyy = F.fyy(x, y);
  const fxy = F.fxy(x, y);
  const D = fxx * fyy - fxy * fxy;
  const verdict = D > 1e-9 ? (fxx > 0 ? 'min' : 'max') : D < -1e-9 ? 'sattel' : 'offen';
  return { fxx, fyy, fxy, D, verdict };
}

export interface Extreme {
  p: Pt;
  value: number;
  /** Liegt der Punkt auf dem Rand des Quadrats? */
  edge: boolean;
}

/** Größter und kleinster Wert auf dem Quadrat [−R, R]² (Gittersuche; die inneren kritischen Stellen zählen mit). */
export function globalExtrema(F: FnDef, n = 200): { max: Extreme; min: Extreme } {
  const at = (p: Pt): Extreme => ({ p, value: F.f(p[0], p[1]), edge: Math.abs(Math.abs(p[0]) - R) < 1e-9 || Math.abs(Math.abs(p[1]) - R) < 1e-9 });
  let max = at([-R, -R]);
  let min = max;
  const visit = (p: Pt) => {
    const e = at(p);
    if (e.value > max.value + 1e-12) max = e;
    if (e.value < min.value - 1e-12) min = e;
  };
  for (const c of F.critical) visit(c.p);
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) visit([-R + (2 * R * i) / n, -R + (2 * R * j) / n]);
  return { max, min };
}

/* ---------------- Höhenlinien ---------------- */

export interface Box2 {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
export const SQUARE: Box2 = { x0: -R, x1: R, y0: -R, y1: R };

export type Segment = [Pt, Pt];

/** Strecken der Höhenlinie f(x, y) = c nach dem Verfahren „Marching Squares“ auf n × n Feldern. */
export function contourSegments(f: Fn2, c: number, box: Box2 = SQUARE, n = 64): Segment[] {
  const dx = (box.x1 - box.x0) / n;
  const dy = (box.y1 - box.y0) / n;
  const val: number[][] = [];
  for (let j = 0; j <= n; j++) {
    val.push([]);
    for (let i = 0; i <= n; i++) {
      const d = f(box.x0 + i * dx, box.y0 + j * dy) - c;
      // Gitterpunkte genau auf der Höhe zählen als „darüber“, damit keine Lücken entstehen
      val[j]!.push(Math.abs(d) < 1e-12 ? 1e-12 : d);
    }
  }
  const out: Segment[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = box.x0 + i * dx;
      const y = box.y0 + j * dy;
      const corners: [Pt, number][] = [
        [[x, y], val[j]![i]!],
        [[x + dx, y], val[j]![i + 1]!],
        [[x + dx, y + dy], val[j + 1]![i + 1]!],
        [[x, y + dy], val[j + 1]![i]!],
      ];
      const cuts: Pt[] = [];
      for (let k = 0; k < 4; k++) {
        const [p, a] = corners[k]!;
        const [q, b] = corners[(k + 1) % 4]!;
        if (a > 0 !== b > 0) {
          const t = a / (a - b);
          cuts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        }
      }
      if (cuts.length === 2) {
        // Liegt die Linie auf zwei Feldkanten (Ecke genau auf der Höhe), nicht schräg abkürzen
        const via = corners.find(
          ([k, a]) => a === 1e-12 && cuts.every((p) => Math.hypot(p[0] - k[0], p[1] - k[1]) > dx / 2 && (Math.abs(p[0] - k[0]) < 1e-9 || Math.abs(p[1] - k[1]) < 1e-9)),
        );
        if (via) out.push([cuts[0]!, via[0]], [via[0], cuts[1]!]);
        else out.push([cuts[0]!, cuts[1]!]);
      }
      else if (cuts.length === 4) {
        // Sattel im Feld: der Wert in der Mitte entscheidet, welche Ecken verbunden sind
        const mid = f(x + dx / 2, y + dy / 2) - c;
        if (mid > 0 === corners[0]![1] > 0) out.push([cuts[0]!, cuts[1]!], [cuts[2]!, cuts[3]!]);
        else out.push([cuts[3]!, cuts[0]!], [cuts[1]!, cuts[2]!]);
      }
    }
  return out;
}

/** Vielfache von `step` zwischen kleinstem und größtem Wert auf dem Bereich. */
export function levelsFor(f: Fn2, step: number, box: Box2 = SQUARE): number[] {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i <= 40; i++)
    for (let j = 0; j <= 40; j++) {
      const z = f(box.x0 + ((box.x1 - box.x0) * i) / 40, box.y0 + ((box.y1 - box.y0) * j) / 40);
      lo = Math.min(lo, z);
      hi = Math.max(hi, z);
    }
  const out: number[] = [];
  for (let k = Math.ceil(lo / step + 1e-6); k * step < hi - 1e-9; k++) out.push(Math.round(k * step * 1e6) / 1e6);
  return out;
}

/* ---------------- Nebenbedingung ---------------- */

export type ConstraintId = 'produkt' | 'abstand' | 'kreis' | 'sattelkreis';
export const CONSTRAINT_IDS: readonly ConstraintId[] = ['produkt', 'abstand', 'kreis', 'sattelkreis'];

export interface Constraint {
  id: ConstraintId;
  name: { de: string; en: string };
  term: string;
  /** Nebenbedingung als Text mit dem Wert c */
  cond: (c: string) => string;
  f: Fn2;
  grad: (x: number, y: number) => Pt;
  /** Nebenbedingung g(x, y) = c */
  g: Fn2;
  gradG: (x: number, y: number) => Pt;
  /** Punkt auf der Nebenbedingung für t von 0 bis 1 */
  path: (t: number, c: number) => Pt;
  /** Stellen, an denen die Gradienten parallel sind */
  extrema: (c: number) => { p: Pt; kind: 'max' | 'min' }[];
  box: Box2;
  step: number;
  cDefault: number;
}

const line = (from: Pt, to: Pt, t: number): Pt => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
const circle = (t: number, r: number): Pt => [r * Math.cos(2 * Math.PI * t), r * Math.sin(2 * Math.PI * t)];

export const CONSTRAINTS: Record<ConstraintId, Constraint> = {
  produkt: {
    id: 'produkt',
    name: { de: 'Größtes Produkt auf einer Geraden', en: 'Largest product on a line' },
    term: 'f(x, y) = x·y',
    cond: (c) => `x + y = ${c}`,
    f: (x, y) => x * y,
    grad: (x, y) => [y, x],
    g: (x, y) => x + y,
    gradG: () => [1, 1],
    path: (t, c) => line([c - R, R], [R, c - R], t),
    extrema: (c) => [{ p: [c / 2, c / 2], kind: 'max' }],
    box: SQUARE,
    step: 0.5,
    cDefault: 2,
  },
  abstand: {
    id: 'abstand',
    name: { de: 'Kleinster Abstand zum Ursprung', en: 'Shortest distance to the origin' },
    term: 'f(x, y) = x^{2} + y^{2}',
    cond: (c) => `x + 2y = ${c}`,
    f: (x, y) => x * x + y * y,
    grad: (x, y) => [2 * x, 2 * y],
    g: (x, y) => x + 2 * y,
    gradG: () => [1, 2],
    path: (t, c) => line([-R, (c + R) / 2], [R, (c - R) / 2], t),
    extrema: (c) => [{ p: [c / 5, (2 * c) / 5], kind: 'min' }],
    box: SQUARE,
    step: 1,
    cDefault: 2,
  },
  kreis: {
    id: 'kreis',
    name: { de: 'Ebene über einem Kreis', en: 'A plane above a circle' },
    term: 'f(x, y) = x + y',
    cond: (c) => `x^{2} + y^{2} = ${c}^{2}`,
    f: (x, y) => x + y,
    grad: () => [1, 1],
    g: (x, y) => x * x + y * y,
    gradG: (x, y) => [2 * x, 2 * y],
    path: (t, c) => circle(t, c),
    extrema: (c) => [
      { p: [c * Math.SQRT1_2, c * Math.SQRT1_2], kind: 'max' },
      { p: [-c * Math.SQRT1_2, -c * Math.SQRT1_2], kind: 'min' },
    ],
    box: SQUARE,
    step: 0.5,
    cDefault: 1.5,
  },
  sattelkreis: {
    id: 'sattelkreis',
    name: { de: 'Sattel über einem Kreis', en: 'A saddle above a circle' },
    term: 'f(x, y) = x^{2} − y^{2}',
    cond: (c) => `x^{2} + y^{2} = ${c}^{2}`,
    f: (x, y) => x * x - y * y,
    grad: (x, y) => [2 * x, -2 * y],
    g: (x, y) => x * x + y * y,
    gradG: (x, y) => [2 * x, 2 * y],
    path: (t, c) => circle(t, c),
    extrema: (c) => [
      { p: [c, 0], kind: 'max' },
      { p: [0, c], kind: 'min' },
      { p: [-c, 0], kind: 'max' },
      { p: [0, -c], kind: 'min' },
    ],
    box: SQUARE,
    step: 0.5,
    cDefault: 1.5,
  },
};

export const constraintOf = (id: string): Constraint => CONSTRAINTS[(CONSTRAINT_IDS as readonly string[]).includes(id) ? (id as ConstraintId) : 'produkt'];

/** Sind die beiden Gradienten am Punkt parallel? Maß: |sin| des Winkels zwischen ihnen. */
export function parallelMeasure(a: Pt, b: Pt): number {
  const n = norm(a) * norm(b);
  return n < 1e-12 ? 0 : Math.abs(a[0] * b[1] - a[1] * b[0]) / n;
}

/* ---------------- Anwendungen ---------------- */

/** Erfundene Wanderkarte: Koordinaten in km, Höhe in m. */
export const hillHeight: Fn2 = (x, y) => 200 + 400 * Math.exp(-((x - 0.8) ** 2 + (y - 0.6) ** 2) / 0.8) + 250 * Math.exp(-((x + 1) ** 2 + (y + 0.7) ** 2) / 0.6);
export const PATH: readonly Pt[] = [
  [-1.8, -1.6],
  [-1.1, -0.8],
  [-0.2, -0.7],
  [0.5, -0.3],
  [0.8, 0.6],
];
const pieces = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i]![0], p[1] - PATH[i]![1]));
export const PATH_LENGTH = pieces.reduce((s, x) => s + x, 0);

/** Punkt und Laufrichtung nach der Strecke `s` (km) auf dem Weg. */
export function walk(s: number): { p: Pt; dir: Pt } {
  let rest = Math.max(0, Math.min(PATH_LENGTH, s));
  let i = 0;
  while (i < pieces.length - 1 && rest > pieces[i]!) rest -= pieces[i++]!;
  const a = PATH[i]!;
  const b = PATH[i + 1]!;
  const len = pieces[i]!;
  return { p: line(a, b, rest / len), dir: [(b[0] - a[0]) / len, (b[1] - a[1]) / len] };
}

/** Steigung in Prozent entlang des Wegs (Höhenmeter je 100 m waagerecht). */
export function pathSlope(s: number): number {
  const { p, dir } = walk(s);
  const fx = numericPartial(hillHeight, 'x', p[0], p[1]);
  const fy = numericPartial(hillHeight, 'y', p[0], p[1]);
  return ((fx * dir[0] + fy * dir[1]) / 1000) * 100;
}

export const cylinder = (r: number, h: number) => ({
  V: Math.PI * r * r * h,
  Vr: 2 * Math.PI * r * h,
  Vh: Math.PI * r * r,
});

/** Rechteck mit Umfang U und Seite a: Fläche A = a · (U/2 − a). */
export const rectArea = (a: number, U: number): number => a * (U / 2 - a);

export const DATA: readonly Pt[] = [
  [1, 1.5],
  [2, 2],
  [3, 3.5],
  [4, 3.5],
  [5, 5],
];

/** Summe der Fehlerquadrate der Geraden y = m·x + b. */
export const squareSum = (m: number, b: number, data: readonly Pt[] = DATA): number => data.reduce((s, [x, y]) => s + (y - m * x - b) ** 2, 0);

/** Ausgleichsgerade aus den Normalgleichungen ∂S/∂m = 0 und ∂S/∂b = 0. */
export function regression(data: readonly Pt[] = DATA): { m: number; b: number; S: number } {
  const n = data.length;
  const sx = data.reduce((s, p) => s + p[0], 0);
  const sy = data.reduce((s, p) => s + p[1], 0);
  const sxx = data.reduce((s, p) => s + p[0] * p[0], 0);
  const sxy = data.reduce((s, p) => s + p[0] * p[1], 0);
  const m = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const b = (sy - m * sx) / n;
  return { m, b, S: squareSum(m, b, data) };
}
