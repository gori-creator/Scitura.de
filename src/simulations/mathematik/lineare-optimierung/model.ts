/**
 * Rechenlogik der linearen Optimierung mit zwei Variablen (ohne Zeichnen).
 * Bedingungen haben die Form a·x + b·y ≤ c oder ≥ c, dazu immer x ≥ 0 und
 * y ≥ 0. Die Zielfunktion ist z = p·x + q·y.
 */

export type Pt = readonly [number, number];
export type Goal = 'max' | 'min';

export interface Constraint {
  a: number;
  b: number;
  c: number;
  /** true: a·x + b·y ≥ c, sonst ≤ c */
  ge?: boolean;
}

export const EPS = 1e-9;

/** Bedingung als a·x + b·y ≤ c (≥ wird mit −1 malgenommen). */
export const asLe = (k: Constraint): { a: number; b: number; c: number } => (k.ge ? { a: -k.a, b: -k.b, c: -k.c } : { a: k.a, b: k.b, c: k.c });

/** x ≥ 0 und y ≥ 0 */
export const AXIS_CONSTRAINTS: readonly Constraint[] = [
  { a: 1, b: 0, c: 0, ge: true },
  { a: 0, b: 1, c: 0, ge: true },
];

export const satisfies = (k: Constraint, p: Pt, eps = 1e-7): boolean => {
  const l = asLe(k);
  return l.a * p[0] + l.b * p[1] <= l.c + eps;
};

export const isFeasible = (cons: readonly Constraint[], p: Pt): boolean => p[0] >= -1e-7 && p[1] >= -1e-7 && cons.every((k) => satisfies(k, p));

export const value = (p: number, q: number, pt: Pt): number => p * pt[0] + q * pt[1];

/** Vieleck mit einer Halbebene abschneiden (Sutherland-Hodgman). */
export function clip(poly: readonly Pt[], k: Constraint): Pt[] {
  const l = asLe(k);
  const out: Pt[] = [];
  const val = (p: Pt) => l.a * p[0] + l.b * p[1] - l.c;
  for (let i = 0; i < poly.length; i++) {
    const P = poly[i]!;
    const Q = poly[(i + 1) % poly.length]!;
    const vp = val(P);
    const vq = val(Q);
    if (vp <= EPS) out.push(P);
    if ((vp < -EPS && vq > EPS) || (vp > EPS && vq < -EPS)) {
      const t = vp / (vp - vq);
      out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]);
    }
  }
  return out.filter((p, i) => {
    const q = out[(i + 1) % out.length]!;
    return out.length < 2 || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-7;
  });
}

/** Zulässiges Gebiet, auf den Kasten [0, M]² beschnitten (zum Zeichnen). */
export function region(cons: readonly Constraint[], M: number): Pt[] {
  let poly: Pt[] = [
    [0, 0],
    [M, 0],
    [M, M],
    [0, M],
  ];
  for (const k of cons) {
    poly = clip(poly, k);
    if (!poly.length) break;
  }
  return poly;
}

/** Schnittpunkt der beiden Randgeraden, null bei parallelen Geraden. */
export function intersect(k: Constraint, m: Constraint): Pt | null {
  const det = k.a * m.b - m.a * k.b;
  if (Math.abs(det) < EPS) return null;
  const clean = (v: number) => (Math.abs(v - Math.round(v * 1e6) / 1e6) < 1e-9 ? Math.round(v * 1e6) / 1e6 + 0 : v);
  return [clean((k.c * m.b - m.c * k.b) / det), clean((k.a * m.c - m.a * k.c) / det)];
}

/** Großer Kasten, in dem alle Ecken liegen. */
export const BIG = 1e5;

export interface Vertex {
  pt: Pt;
  /** Nummern der Bedingungen, deren Randgeraden sich hier schneiden. Achsen: −1 (x = 0), −2 (y = 0). */
  lines: [number, number];
}

const AXIS_X0: Constraint = { a: 1, b: 0, c: 0 };
const AXIS_Y0: Constraint = { a: 0, b: 1, c: 0 };

/** Randgerade mit Nummer (−1: x = 0, −2: y = 0). */
export const lineOf = (cons: readonly Constraint[], i: number): Constraint => (i === -1 ? AXIS_X0 : i === -2 ? AXIS_Y0 : cons[i]!);

/** Ecken des Gebiets gegen den Uhrzeigersinn, beginnend beim kleinsten x + y. */
export function vertices(cons: readonly Constraint[]): Vertex[] {
  const pts = region(cons, BIG).filter((p) => p[0] < BIG - 1 && p[1] < BIG - 1);
  const ids = [-2, ...cons.map((_, i) => i), -1];
  const out: Vertex[] = pts.map((raw) => {
    const on = ids.filter((i) => {
      const k = lineOf(cons, i);
      return Math.abs(k.a * raw[0] + k.b * raw[1] - k.c) < 1e-5;
    });
    let pt = raw;
    let lines: [number, number] = [on[0] ?? -2, on[1] ?? -1];
    for (let i = 0; i < on.length; i++)
      for (let j = i + 1; j < on.length; j++) {
        const s = intersect(lineOf(cons, on[i]!), lineOf(cons, on[j]!));
        if (s) {
          pt = s;
          lines = [on[i]!, on[j]!];
          i = on.length;
          break;
        }
      }
    return { pt, lines };
  });
  // Reihenfolge: um den Schwerpunkt, Start bei der Ecke mit kleinstem x + y
  const cx = out.reduce((s, v) => s + v.pt[0], 0) / (out.length || 1);
  const cy = out.reduce((s, v) => s + v.pt[1], 0) / (out.length || 1);
  out.sort((u, v) => Math.atan2(u.pt[1] - cy, u.pt[0] - cx) - Math.atan2(v.pt[1] - cy, v.pt[0] - cx));
  let start = 0;
  out.forEach((v, i) => {
    const s = out[start]!;
    const d = v.pt[0] + v.pt[1] - (s.pt[0] + s.pt[1]);
    if (d < -EPS || (Math.abs(d) < EPS && v.pt[1] < s.pt[1])) start = i;
  });
  return [...out.slice(start), ...out.slice(0, start)];
}

/** Richtungen (Länge 1), in die das Gebiet unbegrenzt weitergeht. */
export function recession(cons: readonly Constraint[]): Pt[] {
  const cand: Pt[] = [
    [1, 0],
    [0, 1],
  ];
  for (const k of cons) {
    const len = Math.hypot(k.a, k.b);
    if (len < EPS) continue;
    cand.push([k.b / len, -k.a / len], [-k.b / len, k.a / len]);
  }
  return cand.filter(
    (d) =>
      d[0] >= -EPS &&
      d[1] >= -EPS &&
      cons.every((k) => {
        const l = asLe(k);
        return l.a * d[0] + l.b * d[1] <= EPS;
      }),
  );
}

export type Status = 'empty' | 'none' | 'point' | 'edge' | 'ray' | 'all';

export interface Solution {
  /** empty: kein zulässiger Punkt; none: kein Optimum (unbegrenzt); point: genau eine Ecke;
   *  edge: ganze Strecke; ray: ganze Halbgerade; all: z ist überall 0 */
  status: Status;
  value: number | null;
  /** optimale Ecken */
  best: Pt[];
  /** Gebiet unbegrenzt (auch wenn es ein Optimum gibt) */
  unbounded: boolean;
}

export function solve(cons: readonly Constraint[], p: number, q: number, goal: Goal): Solution {
  const vs = vertices(cons).map((v) => v.pt);
  const rays = recession(cons);
  const unbounded = rays.length > 0;
  if (!vs.length) return { status: 'empty', value: null, best: [], unbounded: false };
  const s = goal === 'max' ? 1 : -1;
  if (Math.abs(p) < EPS && Math.abs(q) < EPS) return { status: 'all', value: 0, best: vs, unbounded };
  if (rays.some((d) => s * (p * d[0] + q * d[1]) > 1e-7)) return { status: 'none', value: null, best: [], unbounded };
  const top = Math.max(...vs.map((v) => s * value(p, q, v)));
  const best = vs.filter((v) => s * value(p, q, v) > top - 1e-6);
  const flat = rays.some((d) => Math.abs(p * d[0] + q * d[1]) < 1e-7);
  const status: Status = best.length > 1 ? 'edge' : flat ? 'ray' : 'point';
  return { status, value: s * top, best, unbounded };
}

/* ---------------- ganze Zahlen ---------------- */

/** Alle Punkte mit ganzen Koordinaten 0 … M, die alle Bedingungen erfüllen. */
export function latticePoints(cons: readonly Constraint[], M: number): Pt[] {
  const out: Pt[] = [];
  for (let x = 0; x <= M; x++) for (let y = 0; y <= M; y++) if (isFeasible(cons, [x, y])) out.push([x, y]);
  return out;
}

export interface IntSolution {
  status: 'empty' | 'none' | 'ok';
  value: number | null;
  best: Pt[];
}

/** Bestes Paar ganzer Zahlen. Unbegrenzt bedeutet: kein Optimum. */
export function solveInteger(cons: readonly Constraint[], p: number, q: number, goal: Goal, M = 120): IntSolution {
  if (solve(cons, p, q, goal).status === 'none') return { status: 'none', value: null, best: [] };
  const pts = latticePoints(cons, M);
  if (!pts.length) return { status: 'empty', value: null, best: [] };
  const s = goal === 'max' ? 1 : -1;
  const top = Math.max(...pts.map((v) => s * value(p, q, v)));
  return { status: 'ok', value: s * top, best: pts.filter((v) => s * value(p, q, v) > top - 1e-6) };
}

/** Die ganzzahligen Punkte, die durch Auf- oder Abrunden einer Ecke entstehen. */
export function rounded(pt: Pt): Pt[] {
  const fl = (v: number) => (Math.abs(v - Math.round(v)) < 1e-7 ? [Math.round(v)] : [Math.floor(v), Math.ceil(v)]);
  return fl(pt[0]).flatMap((x) => fl(pt[1]).map((y): Pt => [x, y]));
}

/** Bedingung i ist überflüssig: Ohne sie bleibt das Gebiet gleich. */
export function isRedundant(cons: readonly Constraint[], i: number): boolean {
  const rest = cons.filter((_, j) => j !== i);
  if (!vertices(rest).length) return false;
  const l = asLe(cons[i]!);
  const s = solve(rest, l.a, l.b, 'max');
  if (s.status === 'none') return false;
  return (s.value ?? 0) <= l.c + 1e-7;
}
