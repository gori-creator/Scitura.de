/**
 * Körper aus Grundkörpern (CSG): Jeder Strahl trifft einen Grundkörper in
 * höchstens einem Abschnitt. Vereinigen, Abziehen und Schneiden rechnen nur
 * mit diesen Abschnitten. So stimmen Bild, Rauminhalt und Schnitt überein.
 */
export type Kind = 'q' | 'z' | 'k';
export type Op = '+' | '-' | '&';
export const KINDS: readonly Kind[] = ['q', 'z', 'k'];
export const OPS: readonly Op[] = ['+', '-', '&'];
/** Lage: Mitte (x, y) und Unterkante z; Maße: Breite a, Tiefe b, Höhe c. Alles in mm. */
export interface Body {
  k: Kind;
  op: Op;
  x: number;
  y: number;
  z: number;
  a: number;
  b: number;
  c: number;
}
export const FIELDS = ['x', 'y', 'z', 'a', 'b', 'c'] as const;
export type Field = (typeof FIELDS)[number];
export const LIMITS: Record<Field, readonly [number, number]> = { x: [-40, 40], y: [-40, 40], z: [-40, 60], a: [2, 80], b: [2, 80], c: [2, 80] };
export const MAX_BODIES = 8;

/* ---------------- Speichern im Link ---------------- */
const clampInt = (x: number, f: Field): number => Math.min(LIMITS[f][1], Math.max(LIMITS[f][0], Math.round(x) || 0));
export const encodeBodies = (list: readonly Body[]): string => list.map((q) => `${q.k}${q.op}${FIELDS.map((f) => q[f]).join(',')}`).join(';');
/** Liest den Text aus dem Link; unlesbare Teile werden ausgelassen. */
export function decodeBodies(s: string): Body[] {
  const out: Body[] = [];
  for (const part of s.split(';')) {
    const m = /^([qzk])([+\-&])((?:-?\d{1,3},){5}-?\d{1,3})$/.exec(part.trim());
    if (!m || out.length >= MAX_BODIES) continue;
    const n = m[3]!.split(',').map(Number);
    const q = { k: m[1] as Kind, op: m[2] as Op } as Body;
    FIELDS.forEach((f, i) => (q[f] = clampInt(n[i]!, f)));
    out.push(q);
  }
  if (out[0]) out[0].op = '+';
  return out;
}
export const changed = (list: readonly Body[], i: number, f: Field, delta: number): Body[] => list.map((q, j) => (j === i ? { ...q, [f]: clampInt(q[f] + delta, f) } : q));

/* ---------------- Strahlen ---------------- */
export type Vec = readonly [number, number, number];
/** Abschnitt eines Strahls im Material; `ba`/`bb`: Körper, dessen Fläche dort beginnt oder endet. */
export interface Span {
  t0: number;
  t1: number;
  ba: number;
  bb: number;
}
const EPS = 1e-6;
/** Abschnitt, in dem der Strahl `o + t · d` im Grundkörper liegt. */
export function hitBody(q: Body, o: Vec, d: Vec): readonly [number, number] | null {
  // Auf den Einheitskörper mit Halbmaß 1 umrechnen
  const ra = q.a / 2;
  const rb = q.b / 2;
  const rc = q.c / 2;
  const ox = (o[0] - q.x) / ra;
  const oy = (o[1] - q.y) / rb;
  const oz = (o[2] - q.z - rc) / rc;
  const dx = d[0] / ra;
  const dy = d[1] / rb;
  const dz = d[2] / rc;
  let lo = -Infinity;
  let hi = Infinity;
  const slab = (p: number, s: number): boolean => {
    if (Math.abs(s) < 1e-12) return Math.abs(p) <= 1;
    const t1 = (-1 - p) / s;
    const t2 = (1 - p) / s;
    lo = Math.max(lo, Math.min(t1, t2));
    hi = Math.min(hi, Math.max(t1, t2));
    return lo < hi;
  };
  const round = (A: number, B: number, C: number): boolean => {
    if (A < 1e-18) return C <= 0;
    const disc = B * B - A * C;
    if (disc <= 0) return false;
    const w = Math.sqrt(disc);
    lo = Math.max(lo, (-B - w) / A);
    hi = Math.min(hi, (-B + w) / A);
    return lo < hi;
  };
  let ok: boolean;
  if (q.k === 'q') ok = slab(ox, dx) && slab(oy, dy) && slab(oz, dz);
  else if (q.k === 'z') ok = slab(oz, dz) && round(dx * dx + dy * dy, ox * dx + oy * dy, ox * ox + oy * oy - 1);
  else ok = round(dx * dx + dy * dy + dz * dz, ox * dx + oy * dy + oz * dz, ox * ox + oy * oy + oz * oz - 1);
  return ok && lo < hi ? [lo, hi] : null;
}
/** Verknüpft die Abschnitte mit dem nächsten Körper. */
function combine(list: readonly Span[], op: Op, s: Span | null): Span[] {
  if (!s) return op === '&' ? [] : [...list];
  const out: Span[] = [];
  if (op === '-') {
    for (const p of list) {
      if (p.t1 <= s.t0 || p.t0 >= s.t1) out.push(p);
      else {
        if (s.t0 - p.t0 > EPS) out.push({ ...p, t1: s.t0, bb: s.ba });
        if (p.t1 - s.t1 > EPS) out.push({ ...p, t0: s.t1, ba: s.bb });
      }
    }
    return out;
  }
  if (op === '&') {
    for (const p of list) {
      const a = p.t0 >= s.t0 ? p : s;
      const b = p.t1 <= s.t1 ? p : s;
      if (b.t1 - a.t0 > EPS) out.push({ t0: a.t0, ba: a.ba, t1: b.t1, bb: b.bb });
    }
    return out;
  }
  let cur = { ...s };
  for (const p of list) {
    if (p.t1 < cur.t0 - EPS || p.t0 > cur.t1 + EPS) out.push(p);
    else {
      // Bei gleicher Fläche behält der ältere Körper seine Farbe
      if (p.t0 <= cur.t0 + EPS) cur = { ...cur, t0: Math.min(p.t0, cur.t0), ba: p.ba };
      if (p.t1 >= cur.t1 - EPS) cur = { ...cur, t1: Math.max(p.t1, cur.t1), bb: p.bb };
    }
  }
  out.push(cur);
  return out.sort((a, b) => a.t0 - b.t0);
}
export function castRay(list: readonly Body[], o: Vec, d: Vec): Span[] {
  let spans: Span[] = [];
  list.forEach((q, i) => {
    const h = hitBody(q, o, d);
    spans = combine(spans, i === 0 ? '+' : q.op, h && { t0: h[0], t1: h[1], ba: i, bb: i });
  });
  return spans;
}
/** Liegt der Punkt im Grundkörper? */
export function inBody(q: Body, p: Vec): boolean {
  const u = (2 * (p[0] - q.x)) / q.a;
  const w = (2 * (p[1] - q.y)) / q.b;
  const h = (2 * (p[2] - q.z)) / q.c - 1;
  if (q.k === 'q') return Math.max(Math.abs(u), Math.abs(w), Math.abs(h)) <= 1;
  return q.k === 'z' ? u * u + w * w <= 1 && Math.abs(h) <= 1 : u * u + w * w + h * h <= 1;
}
/** Liegt der Punkt im fertigen Modell? Dieselbe Rechnung Schritt für Schritt. */
export function inModel(list: readonly Body[], p: Vec): boolean {
  let inside = false;
  list.forEach((q, i) => {
    const at = inBody(q, p);
    const op = i === 0 ? '+' : q.op;
    inside = op === '+' ? inside || at : op === '-' ? inside && !at : inside && at;
  });
  return inside;
}
/** Nach außen zeigende Normale des Grundkörpers im Oberflächenpunkt; `face` unterscheidet Teilflächen. */
export function normalAt(q: Body, p: Vec): { n: Vec; face: number } {
  const u = (2 * (p[0] - q.x)) / q.a;
  const w = (2 * (p[1] - q.y)) / q.b;
  const h = (2 * (p[2] - q.z)) / q.c - 1;
  if (q.k === 'k') return { n: unit([u / q.a, w / q.b, h / q.c]), face: 0 };
  const [au, aw, ah] = [Math.abs(u), Math.abs(w), Math.abs(h)];
  if (q.k === 'z') {
    const side = Math.hypot(u, w);
    return ah >= side ? { n: [0, 0, Math.sign(h)], face: h > 0 ? 5 : 4 } : { n: unit([u / q.a, w / q.b, 0]), face: 0 };
  }
  if (ah >= au && ah >= aw) return { n: [0, 0, Math.sign(h)], face: h > 0 ? 5 : 4 };
  return au >= aw ? { n: [Math.sign(u), 0, 0], face: u > 0 ? 1 : 0 } : { n: [0, Math.sign(w), 0], face: w > 0 ? 3 : 2 };
}
export function unit(v: Vec): Vec {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

/* ---------------- Maße des Modells ---------------- */
export interface Box {
  lo: Vec;
  hi: Vec;
}
/** Quader um alle hinzugefügten Körper. */
export function bounds(list: readonly Body[]): Box {
  const plus = list.filter((q, i) => i === 0 || q.op === '+');
  if (!plus.length) return { lo: [-20, -20, 0], hi: [20, 20, 40] };
  return {
    lo: [Math.min(...plus.map((q) => q.x - q.a / 2)), Math.min(...plus.map((q) => q.y - q.b / 2)), Math.min(...plus.map((q) => q.z))],
    hi: [Math.max(...plus.map((q) => q.x + q.a / 2)), Math.max(...plus.map((q) => q.y + q.b / 2)), Math.max(...plus.map((q) => q.z + q.c))],
  };
}
/** Senkrechte Säule des Rasters: Abschnitte im Material von unten nach oben. */
export interface Column {
  x: number;
  y: number;
  spans: Span[];
}
export interface Measured {
  /** Rauminhalt in mm³. */
  volume: number;
  /** Stützen unter Überhängen in mm³. */
  support: number;
  lo: number;
  hi: number;
  columns: Column[];
  /** Raster: Spalten je Richtung und Maße einer Zelle. */
  n: number;
  cell: readonly [number, number];
}
/** Kosinus von 45°: Flachere Unterseiten brauchen Stützen. */
export const OVERHANG = Math.SQRT1_2;
/** Unterseiten einer Säule, die in der Luft beginnen und zu flach sind: [von, bis] der Stütze. */
export function supports(list: readonly Body[], col: Column): [number, number][] {
  const out: [number, number][] = [];
  col.spans.forEach((s, i) => {
    const floor = i ? col.spans[i - 1]!.t1 : 0;
    if (s.t0 <= floor + 0.01 || s.t0 <= 0.01) return;
    const { n } = normalAt(list[s.ba]!, [col.x, col.y, s.t0]);
    if (Math.abs(n[2]) > OVERHANG + 1e-9) out.push([Math.max(0, floor), s.t0]);
  });
  return out;
}
export function measureModel(list: readonly Body[], n = 96): Measured {
  const { lo, hi } = bounds(list);
  const cell = [(hi[0] - lo[0]) / n, (hi[1] - lo[1]) / n] as const;
  const area = cell[0] * cell[1];
  const m: Measured = { volume: 0, support: 0, lo: Infinity, hi: -Infinity, columns: [], n, cell };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = lo[0] + (i + 0.5) * cell[0];
      const y = lo[1] + (j + 0.5) * cell[1];
      const col: Column = { x, y, spans: castRay(list, [x, y, 0], [0, 0, 1]) };
      m.columns.push(col);
      for (const s of col.spans) {
        m.volume += (s.t1 - s.t0) * area;
        m.lo = Math.min(m.lo, s.t0);
        m.hi = Math.max(m.hi, s.t1);
      }
      for (const [a, b] of supports(list, col)) m.support += (b - a) * area;
    }
  if (m.volume === 0) m.lo = m.hi = 0;
  return m;
}
/** Rasterkanten einer Achse: An jeder Körperkante beginnt eine neue Zelle, damit Quader genau aufgehen. */
function gridLines(edges: readonly number[], lo: number, hi: number, n: number): number[] {
  const cuts = [lo, ...edges.filter((e) => e > lo && e < hi), hi].sort((a, b) => a - b);
  const out = [lo];
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1]!, cuts[i]!];
    if (b - a < 1e-9) continue;
    const k = Math.max(1, Math.ceil(((b - a) / (hi - lo)) * n));
    for (let j = 1; j <= k; j++) out.push(a + ((b - a) * j) / k);
  }
  return out;
}
/**
 * Rauminhalt in mm³ für die Anzeige, genauer als das gleichmäßige Raster von `measureModel`:
 * Jede Zeile wird genau an den Rändern der Körper geteilt. Zwischen den Rändern ist die Höhe von
 * Quadern und Zylindern konstant, nur Kugeln brauchen viele Zellen.
 */
export function volumeOf(list: readonly Body[], rows = 240): number {
  const { lo, hi } = bounds(list);
  const ys = gridLines(list.flatMap((q) => [q.y - q.b / 2, q.y + q.b / 2]), lo[1], hi[1], rows);
  const cells = list.some((q) => q.k === 'k') ? 60 : 1;
  let sum = 0;
  for (let j = 1; j < ys.length; j++) {
    const y = (ys[j]! + ys[j - 1]!) / 2;
    const edges = list.flatMap((q) => {
      const t = Math.abs((y - q.y) / (q.b / 2));
      if (t >= 1) return [];
      const half = (q.a / 2) * (q.k === 'q' ? 1 : Math.sqrt(1 - t * t));
      return [q.x - half, q.x + half];
    });
    const xs = gridLines(edges, lo[0], hi[0], cells);
    for (let i = 1; i < xs.length; i++) {
      const area = (xs[i]! - xs[i - 1]!) * (ys[j]! - ys[j - 1]!);
      for (const s of castRay(list, [(xs[i]! + xs[i - 1]!) / 2, y, 0], [0, 0, 1])) sum += (s.t1 - s.t0) * area;
    }
  }
  return sum;
}
