/**
 * Rechenlogik der Bauzeichnungen: Körper als Flächenmodell, Parallelprojektionen
 * mit verdeckten Kanten, Dächer in wahrer Größe, Grundriss, Treppe und
 * Körper aus Würfeln. Ohne Zeichnen.
 *
 * Koordinaten: x nach rechts (Länge), y nach hinten (Tiefe), z nach oben.
 * Die Vorderseite eines Körpers liegt bei y = 0.
 */

export type V3 = readonly [number, number, number];
export type P2 = readonly [number, number];

export interface Solid {
  v: V3[];
  /** Flächen als Folge von Eckpunkten, gegen den Uhrzeigersinn von außen gesehen */
  f: number[][];
}

export const BODY_IDS = ['haus', 'walm', 'pult', 'winkel', 'stufe', 'nut', 'quader'] as const;
export type BodyId = (typeof BODY_IDS)[number];

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a: V3): number => Math.hypot(a[0], a[1], a[2]);

/** Flächennormale (Newell); die Länge ist der doppelte Flächeninhalt. */
export function normal(s: Solid, face: readonly number[]): V3 {
  let n: V3 = [0, 0, 0];
  face.forEach((i, k) => {
    n = add(n, cross(s.v[i]!, s.v[face[(k + 1) % face.length]!]!));
  });
  return n;
}
export const faceArea = (s: Solid, face: readonly number[]): number => length(normal(s, face)) / 2;

/** Vorzeichenbehaftetes Volumen (positiv, wenn alle Flächen nach außen zeigen). */
export function volume(s: Solid): number {
  let sum = 0;
  for (const face of s.f) sum += dot(s.v[face[0]!]!, normal(s, face)) / 2;
  return sum / 3;
}

function orient(s: Solid): Solid {
  return volume(s) < 0 ? { v: s.v, f: s.f.map((face) => [...face].reverse()) } : s;
}

/** Gerades Prisma: Vieleck in einer Ebene, entlang der Achse `axis` von 0 bis `len` verschoben. */
export function prism(poly: readonly P2[], axis: 0 | 1 | 2, len: number): Solid {
  const at = (p: P2, t: number): V3 => (axis === 0 ? [t, p[0], p[1]] : axis === 1 ? [p[0], t, p[1]] : [p[0], p[1], t]);
  const n = poly.length;
  const v = [...poly.map((p) => at(p, 0)), ...poly.map((p) => at(p, len))];
  const f: number[][] = [Array.from({ length: n }, (_, i) => n - 1 - i), Array.from({ length: n }, (_, i) => n + i)];
  for (let i = 0; i < n; i++) f.push([i, (i + 1) % n, ((i + 1) % n) + n, i + n]);
  return orient({ v, f });
}

/** Haus mit Walmdach (First parallel zur Länge a, alle vier Dachflächen gleich geneigt, wenn a > b). */
export function hipHouse(a: number, b: number, h: number, d: number): Solid {
  const inset = Math.min(b, a) / 2;
  const v: V3[] = [
    [0, 0, 0],
    [a, 0, 0],
    [a, b, 0],
    [0, b, 0],
    [0, 0, h],
    [a, 0, h],
    [a, b, h],
    [0, b, h],
    [inset, b / 2, h + d],
    [a - inset, b / 2, h + d],
  ];
  const f = [
    [0, 3, 2, 1],
    [0, 1, 5, 4],
    [1, 2, 6, 5],
    [2, 3, 7, 6],
    [3, 0, 4, 7],
    [4, 5, 9, 8],
    [6, 7, 8, 9],
    [7, 4, 8],
    [5, 6, 9],
  ];
  return orient({ v, f });
}

/**
 * Körper der Ansichten. a Länge (x), b Breite (y), h Wandhöhe, d Dachhöhe.
 * Stufe: Profil mit hoher linker Hälfte; Nut: Rinne oben, längs x.
 */
export function body(id: BodyId, a: number, b: number, h: number, d: number): Solid {
  switch (id) {
    case 'haus':
      return prism([[0, 0], [b, 0], [b, h], [b / 2, h + d], [0, h]], 0, a);
    case 'walm':
      return hipHouse(a, b, h, d);
    case 'pult':
      return prism([[0, 0], [b, 0], [b, h + d], [0, h]], 0, a);
    case 'winkel':
      return prism([[0, 0], [a, 0], [a, b / 2], [b / 2, b / 2], [b / 2, b], [0, b]], 2, h);
    case 'stufe':
      return prism([[0, 0], [a, 0], [a, h / 2], [a / 2, h / 2], [a / 2, h], [0, h]], 1, b);
    case 'nut':
      return prism([[0, 0], [b, 0], [b, h], [(2 * b) / 3, h], [(2 * b) / 3, h / 2], [b / 3, h / 2], [b / 3, h], [0, h]], 0, a);
    default:
      return prism([[0, 0], [a, 0], [a, b], [0, b]], 2, h);
  }
}

export interface Edge {
  a: number;
  b: number;
}

/** Kanten eines Körpers; Trennlinien zwischen Flächen in derselben Ebene fallen weg. */
export function edges(s: Solid): Edge[] {
  const map = new Map<string, { a: number; b: number; n: V3[] }>();
  for (const face of s.f) {
    const n = normal(s, face);
    const l = length(n) || 1;
    const unit: V3 = [n[0] / l, n[1] / l, n[2] / l];
    face.forEach((i, k) => {
      const j = face[(k + 1) % face.length]!;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      const e = map.get(key) ?? { a: Math.min(i, j), b: Math.max(i, j), n: [] };
      e.n.push(unit);
      map.set(key, e);
    });
  }
  return [...map.values()].filter((e) => !(e.n.length === 2 && dot(e.n[0]!, e.n[1]!) > 1 - 1e-9)).map(({ a, b }) => ({ a, b }));
}

/* ---------------- Projektionen ---------------- */

export interface Projection {
  /** waagerecht nach rechts */
  u: (p: V3) => number;
  /** senkrecht nach oben */
  v: (p: V3) => number;
  /** Richtung zum Betrachter */
  w: V3;
}

/** Aufriss (Vorderansicht): Blick von vorn. */
export const FRONT: Projection = { u: (p) => p[0], v: (p) => p[2], w: [0, -1, 0] };
/** Seitenansicht von links: Die Vorderseite des Körpers liegt rechts. */
export const leftSide = (depth: number): Projection => ({ u: (p) => depth - p[1], v: (p) => p[2], w: [-1, 0, 0] });
/** Draufsicht (Grundriss): Die Vorderseite des Körpers liegt unten. */
export const TOP: Projection = { u: (p) => p[0], v: (p) => p[1], w: [0, 0, 1] };

/** Schrägbild: Tiefen unter dem Winkel α, mit dem Faktor k. */
export function oblique(alphaDeg: number, k: number): Projection {
  const al = (alphaDeg * Math.PI) / 180;
  const c = k * Math.cos(al);
  const s = k * Math.sin(al);
  return { u: (p) => p[0] + c * p[1], v: (p) => p[2] + s * p[1], w: [c, -1, s] };
}

/** Isometrie: alle drei Kantenrichtungen in wahrer Länge gezeichnet. */
export const ISO: Projection = (() => {
  const c = Math.cos(Math.PI / 6);
  return { u: (p: V3) => (p[0] - p[1]) * c, v: (p: V3) => p[2] + (p[0] + p[1]) * 0.5, w: [-1, -1, 1] as V3 };
})();

/** Drehbarer Körper: um die senkrechte Achse gedreht, leicht von oben gesehen. */
export function turned(azimuthDeg: number, elevationDeg = 24): Projection {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const right: V3 = [Math.cos(az), Math.sin(az), 0];
  const forward: V3 = [-Math.sin(az), Math.cos(az), 0];
  const w: V3 = [-forward[0] * Math.cos(el), -forward[1] * Math.cos(el), Math.sin(el)];
  const up: V3 = [forward[0] * Math.sin(el), forward[1] * Math.sin(el), Math.cos(el)];
  return { u: (p) => dot(p, right), v: (p) => dot(p, up), w };
}

/** Liegt der Punkt (in der Ebene der zwei Achsen i, j) echt im Inneren des Vielecks? */
export function inside(q: P2, poly: readonly P2[], eps = 1e-7): boolean {
  let odd = false;
  for (let k = 0; k < poly.length; k++) {
    const a = poly[k]!;
    const b = poly[(k + 1) % poly.length]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy) < eps) return false;
    if (a[1] > q[1] !== b[1] > q[1] && q[0] < a[0] + ((q[1] - a[1]) / dy) * dx) odd = !odd;
  }
  return odd;
}

/** Ist der Punkt aus der Richtung `w` durch eine Fläche verdeckt? */
export function occluded(s: Solid, p: V3, w: V3): boolean {
  for (const face of s.f) {
    const n = normal(s, face);
    const down = dot(n, w);
    if (Math.abs(down) < 1e-9) continue;
    const t = dot(n, sub(s.v[face[0]!]!, p)) / down;
    if (t < 1e-6) continue;
    const q = add(p, [w[0] * t, w[1] * t, w[2] * t]);
    // auf die Ebene projizieren, in der die Fläche am größten ist
    const ax = Math.abs(n[0]);
    const ay = Math.abs(n[1]);
    const az = Math.abs(n[2]);
    const [i, j] = ax >= ay && ax >= az ? [1, 2] : ay >= az ? [0, 2] : [0, 1];
    const flat = (x: V3): P2 => [x[i!]!, x[j!]!];
    if (inside(flat(q), face.map((k) => flat(s.v[k]!)))) return true;
  }
  return false;
}

export interface Line {
  a: P2;
  b: P2;
  hidden: boolean;
  /** Endpunkte im Raum (für Hervorhebungen) */
  from: V3;
  to: V3;
}

/** Sichtbare und verdeckte Stücke aller Kanten in einer Projektion. */
export function projectLines(s: Solid, pr: Projection, samples = 24): Line[] {
  const out: Line[] = [];
  for (const e of edges(s)) {
    const a = s.v[e.a]!;
    const b = s.v[e.b]!;
    const at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const push = (t0: number, t1: number, hidden: boolean) => {
      const from = at(t0);
      const to = at(t1);
      out.push({ a: [pr.u(from), pr.v(from)], b: [pr.u(to), pr.v(to)], hidden, from, to });
    };
    let start = 0;
    let state = occluded(s, at(0.5 / samples), pr.w);
    for (let i = 1; i < samples; i++) {
      const h = occluded(s, at((i + 0.5) / samples), pr.w);
      if (h !== state) {
        push(start, i / samples, state);
        start = i / samples;
        state = h;
      }
    }
    push(start, 1, state);
  }
  // Kanten, die in Blickrichtung laufen, sind nur Punkte
  return out.filter((l) => Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) > 1e-6);
}

/** Gibt es in dieser Ansicht eine gestrichelte Strecke, die nicht von einer sichtbaren überdeckt wird? */
export function visibleDashes(lines: readonly Line[]): boolean {
  const on = (q: P2, l: Line): boolean => {
    const dx = l.b[0] - l.a[0];
    const dy = l.b[1] - l.a[1];
    const t = Math.max(0, Math.min(1, ((q[0] - l.a[0]) * dx + (q[1] - l.a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(q[0] - l.a[0] - t * dx, q[1] - l.a[1] - t * dy) < 1e-6;
  };
  const solid = lines.filter((l) => !l.hidden);
  return lines.some((l) => l.hidden && [0.25, 0.5, 0.75].some((t) => !solid.some((s) => on([l.a[0] + (l.b[0] - l.a[0]) * t, l.a[1] + (l.b[1] - l.a[1]) * t], s))));
}

/** Flächen von hinten nach vorn (für gefüllte Ansichten), nur die dem Betrachter zugewandten. */
export function frontFaces(s: Solid, pr: Projection): number[] {
  const depth = (face: readonly number[]) => face.reduce((sum, i) => sum + dot(s.v[i]!, pr.w), 0) / face.length;
  return s.f
    .map((face, i) => ({ i, n: normal(s, face), d: depth(face) }))
    .filter((f) => dot(f.n, pr.w) > 1e-9)
    .sort((x, y) => x.d - y.d)
    .map((f) => f.i);
}

/* ---------------- Dach ---------------- */

export const ROOF_IDS = ['sattel', 'walm', 'pult'] as const;
export type RoofId = (typeof ROOF_IDS)[number];
export const TILES_PER_M2 = 10;

export interface Roof {
  /** Höhe des Dachs über den Wänden */
  rise: number;
  /** wahre Länge der Schräge (Traufe bis First) */
  s: number;
  /** im Grundriss sichtbare Länge derselben Strecke */
  run: number;
  /** Firstlänge */
  ridge: number;
  /** Gratlänge beim Walmdach, sonst 0 */
  hip: number;
  /** Dachflächen: Grundrissfläche und wahre Größe */
  inPlan: number;
  real: number;
  /** Faktor wahre Größe zu Grundriss */
  factor: number;
}

export const percentFromDeg = (deg: number): number => 100 * Math.tan((deg * Math.PI) / 180);
export const degFromPercent = (percent: number): number => (Math.atan(percent / 100) * 180) / Math.PI;

/** Länge a (entlang First), Breite b, Neigung beta in Grad; ohne Dachüberstand. */
export function roof(id: RoofId, a: number, b: number, beta: number): Roof {
  const rad = (beta * Math.PI) / 180;
  const run = id === 'pult' ? b : Math.min(a, b) / 2;
  const s = run / Math.cos(rad);
  const rise = run * Math.tan(rad);
  const ridge = id === 'walm' ? Math.max(0, a - b) : a;
  const inPlan = a * b;
  return { rise, s, run, ridge, hip: id === 'walm' ? Math.hypot(run, run, rise) : 0, inPlan, real: inPlan / Math.cos(rad), factor: 1 / Math.cos(rad) };
}

/**
 * Die Dachflächen als Vielecke in ihrer wahren Größe: x entlang der Traufe,
 * y von der Traufe nach oben. `open` 0 zeigt die Grundrisslänge, 1 die wahre.
 */
export function roofFaces(id: RoofId, a: number, b: number, beta: number, open = 1): { poly: P2[]; count: number }[] {
  const r = roof(id, a, b, beta);
  const depth = r.run + (r.s - r.run) * open;
  if (id !== 'walm') return [{ poly: [[0, 0], [a, 0], [a, depth], [0, depth]], count: id === 'pult' ? 1 : 2 }];
  // Walm: gilt für a ≥ b
  const inset = Math.min(a, b) / 2;
  return [
    { poly: [[0, 0], [a, 0], [a - inset, depth], [inset, depth]], count: 2 },
    { poly: [[0, 0], [Math.min(a, b), 0], [inset, depth]], count: 2 },
  ];
}

export function polygonArea(poly: readonly P2[]): number {
  let sum = 0;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]!;
    sum += p[0] * q[1] - q[0] * p[1];
  });
  return Math.abs(sum) / 2;
}

/* ---------------- Grundriss ---------------- */
/* Alle Maße in Dezimetern (1 dm = 10 cm), y nach unten wie auf dem Blatt. */

export interface Room {
  id: string;
  name: { de: string; en: string };
  x: number;
  y: number;
  w: number;
  d: number;
}
export interface Door {
  /** Angelpunkt und Türbreite; Viertelkreis in Grad (0 = rechts, 90 = unten), `from` ist das offene Blatt */
  x: number;
  y: number;
  width: number;
  from: number;
  to: number;
  /** Öffnung in der Wand */
  gap: { x: number; y: number; w: number; d: number };
}
export interface Window {
  x: number;
  y: number;
  w: number;
  d: number;
}
export interface Plan {
  w: number;
  d: number;
  rooms: Room[];
  doors: Door[];
  windows: Window[];
}

const name = (de: string, en: string) => ({ de, en });
/** Zwei Wohnungen; Innenmaße der Räume, Zwischenwände 2 dm. */
export const PLANS = {
  wohnung: {
    w: 87,
    d: 67,
    rooms: [
      { id: 'wohnen', name: name('Wohnen', 'Living'), x: 0, y: 0, w: 50, d: 40 },
      { id: 'schlafen', name: name('Schlafen', 'Bedroom'), x: 52, y: 0, w: 35, d: 40 },
      { id: 'kueche', name: name('Küche', 'Kitchen'), x: 0, y: 42, w: 30, d: 25 },
      { id: 'flur', name: name('Flur', 'Hall'), x: 32, y: 42, w: 20, d: 25 },
      { id: 'bad', name: name('Bad', 'Bath'), x: 54, y: 42, w: 33, d: 25 },
    ],
    doors: [
      { x: 36, y: 40, width: 9, from: 270, to: 360, gap: { x: 36, y: 40, w: 9, d: 2 } },
      { x: 32, y: 50, width: 9, from: 0, to: 90, gap: { x: 30, y: 50, w: 2, d: 9 } },
      { x: 54, y: 50, width: 8, from: 0, to: 90, gap: { x: 52, y: 50, w: 2, d: 8 } },
      { x: 52, y: 22, width: 9, from: 0, to: 90, gap: { x: 50, y: 22, w: 2, d: 9 } },
      { x: 37, y: 67, width: 10, from: 270, to: 360, gap: { x: 37, y: 67, w: 10, d: 3.6 } },
    ],
    windows: [
      { x: 10, y: -3.6, w: 18, d: 3.6 },
      { x: 61, y: -3.6, w: 16, d: 3.6 },
      { x: -3.6, y: 50, w: 3.6, d: 10 },
      { x: 87, y: 50, w: 3.6, d: 8 },
    ],
  },
  studio: {
    w: 72,
    d: 52,
    rooms: [
      { id: 'zimmer', name: name('Zimmer', 'Room'), x: 0, y: 0, w: 45, d: 52 },
      { id: 'kueche', name: name('Küche', 'Kitchen'), x: 47, y: 0, w: 25, d: 24 },
      { id: 'bad', name: name('Bad', 'Bath'), x: 47, y: 26, w: 25, d: 26 },
    ],
    doors: [
      { x: 47, y: 10, width: 9, from: 0, to: 90, gap: { x: 45, y: 10, w: 2, d: 9 } },
      { x: 47, y: 32, width: 8, from: 0, to: 90, gap: { x: 45, y: 32, w: 2, d: 8 } },
      { x: 12, y: 52, width: 10, from: 270, to: 360, gap: { x: 12, y: 52, w: 10, d: 3.6 } },
    ],
    windows: [
      { x: 14, y: -3.6, w: 18, d: 3.6 },
      { x: 72, y: 6, w: 3.6, d: 10 },
    ],
  },
} satisfies Record<string, Plan>;
export type PlanId = keyof typeof PLANS;
export const PLAN_IDS = Object.keys(PLANS) as PlanId[];

/** Fläche in m². */
export const roomArea = (r: { w: number; d: number }): number => (r.w * r.d) / 100;
export const planArea = (id: PlanId): number => PLANS[id].rooms.reduce((s, r) => s + roomArea(r), 0);

/** Länge auf dem Blatt in cm bei Maßstab 1 : m. */
export const onPaper = (meters: number, scale: number): number => (meters * 100) / scale;
export const inReality = (cm: number, scale: number): number => (cm * scale) / 100;

export const FURNITURE = {
  bett: { name: name('Bett', 'Bed'), w: 10, d: 20 },
  doppelbett: { name: name('Doppelbett', 'Double bed'), w: 16, d: 20 },
  sofa: { name: name('Sofa', 'Sofa'), w: 20, d: 9 },
  tisch: { name: name('Esstisch', 'Dining table'), w: 14, d: 8 },
  schreibtisch: { name: name('Schreibtisch', 'Desk'), w: 14, d: 7 },
  schrank: { name: name('Schrank', 'Wardrobe'), w: 16, d: 6 },
} as const;
export type FurnitureId = keyof typeof FURNITURE;
export const FURNITURE_IDS = Object.keys(FURNITURE) as FurnitureId[];

export interface Piece {
  id: FurnitureId;
  /** linke obere Ecke in dm */
  x: number;
  y: number;
  /** um 90° gedreht */
  turned: boolean;
}

export const footprint = (p: Piece): { x: number; y: number; w: number; d: number } => {
  const f = FURNITURE[p.id];
  return { x: p.x, y: p.y, w: p.turned ? f.d : f.w, d: p.turned ? f.w : f.d };
};

export const overlap = (a: { x: number; y: number; w: number; d: number }, b: { x: number; y: number; w: number; d: number }): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d;

export type Fit = { ok: true; room: Room } | { ok: false; reason: 'wall' | 'furniture' };

/** Passt das Möbelstück ganz in einen Raum und steht es frei von anderen? */
export function fits(plan: Plan, p: Piece, others: readonly Piece[]): Fit {
  const f = footprint(p);
  const room = plan.rooms.find((r) => f.x >= r.x && f.y >= r.y && f.x + f.w <= r.x + r.w && f.y + f.d <= r.y + r.d);
  if (!room) return { ok: false, reason: 'wall' };
  return others.some((o) => overlap(f, footprint(o))) ? { ok: false, reason: 'furniture' } : { ok: true, room };
}

export const MAX_PIECES = 8;
/** Gestellte Möbel im Link: „bett:5:10:0;sofa:20:3:1“. Unsinniges wird ausgelassen. */
export function parsePieces(text: string): Piece[] {
  const out: Piece[] = [];
  for (const part of String(text).slice(0, 400).split(';')) {
    const m = /^([a-z]+):(\d{1,2}):(\d{1,2}):([01])$/.exec(part);
    if (m && (FURNITURE_IDS as string[]).includes(m[1]!) && out.length < MAX_PIECES) out.push({ id: m[1] as FurnitureId, x: Number(m[2]), y: Number(m[3]), turned: m[4] === '1' });
  }
  return out;
}
export const writePieces = (list: readonly Piece[]): string => list.map((p) => `${p.id}:${p.x}:${p.y}:${p.turned ? 1 : 0}`).join(';');

/* ---------------- Schnitt und Treppe ---------------- */

export interface Stair {
  /** Steigung s in cm */
  rise: number;
  /** Auftritt a in cm */
  going: number;
  /** Schrittmaß 2s + a in cm */
  stride: number;
  /** Länge des geraden Laufs in m (ein Auftritt weniger als Steigungen) */
  run: number;
  /** Neigung der Treppe in Grad */
  angle: number;
}

/** Ein gerader Treppenlauf: Geschosshöhe in m, Zahl der Steigungen, Auftritt in cm. */
export function stair(storey: number, steps: number, going: number): Stair {
  const rise = (storey * 100) / steps;
  return { rise, going, stride: 2 * rise + going, run: ((steps - 1) * going) / 100, angle: (Math.atan(rise / going) * 180) / Math.PI };
}

/** Einordnung nach der Faustregel 2s + a ≈ 63 cm (keine Bauvorschrift). */
export const strideVerdict = (stride: number): 'short' | 'good' | 'long' => (stride < 60 ? 'short' : stride > 65 ? 'long' : 'good');

/* ---------------- Körper aus Würfeln ---------------- */

export const GRID = 3;
export const TOP_HEIGHT = 3;
/** heights[Zeile][Spalte]; Zeile 0 liegt hinten, Spalte 0 links. */
export type Heights = number[][];

/** „120/310/200“: drei Zeilen von hinten nach vorn. */
export function parseHeights(text: string, fallback = '000/000/000'): Heights {
  const ok = /^[0-3]{3}(\/[0-3]{3}){2}$/.test(String(text));
  return (ok ? String(text) : fallback).split('/').map((row) => row.split('').map(Number));
}
export const writeHeights = (h: Heights): string => h.map((row) => row.join('')).join('/');

export const cubeCount = (h: Heights): number => h.flat().reduce((s, x) => s + x, 0);
/** Aufriss: höchster Turm je Spalte, von links nach rechts. */
export const frontProfile = (h: Heights): number[] => [0, 1, 2].map((c) => Math.max(...h.map((row) => row[c]!)));
/** Seitenansicht von links: höchster Turm je Zeile; links im Bild liegt hinten. */
export const sideProfile = (h: Heights): number[] => h.map((row) => Math.max(...row));
export const topCells = (h: Heights): boolean[][] => h.map((row) => row.map((x) => x > 0));
export const viewsKey = (h: Heights): string => `${frontProfile(h).join('')}|${sideProfile(h).join('')}|${h.map((row) => row.map((x) => (x ? 1 : 0)).join('')).join('')}`;

/** Alle Würfelkörper mit denselben drei Ansichten wie `h`. */
export function sameViews(h: Heights): Heights[] {
  const front = frontProfile(h);
  const side = sideProfile(h);
  const cells: [number, number][] = [];
  h.forEach((row, r) => row.forEach((x, c) => x > 0 && cells.push([r, c])));
  const key = viewsKey(h);
  const out: Heights[] = [];
  const work: Heights = h.map((row) => row.map(() => 0));
  const go = (i: number) => {
    if (i === cells.length) {
      if (viewsKey(work) === key) out.push(work.map((row) => [...row]));
      return;
    }
    const [r, c] = cells[i]!;
    const max = Math.min(front[c]!, side[r]!);
    for (let x = 1; x <= max; x++) {
      work[r]![c] = x;
      go(i + 1);
    }
    work[r]![c] = 0;
  };
  go(0);
  return out;
}

/** Einheitswürfel als Körper (Ecke bei x, y, z). */
export function cubeSolid(x: number, y: number, z: number): Solid {
  const s = prism([[0, 0], [1, 0], [1, 1], [0, 1]], 2, 1);
  return { v: s.v.map((p) => [p[0] + x, p[1] + y, p[2] + z] as V3), f: s.f };
}

/** Würfel von hinten nach vorn für die Blickrichtung; y = 0 ist die vordere Zeile. */
export function cubesBackToFront(h: Heights, pr: Projection): V3[] {
  const out: V3[] = [];
  h.forEach((row, r) =>
    row.forEach((n, c) => {
      for (let z = 0; z < n; z++) out.push([c, GRID - 1 - r, z]);
    }),
  );
  const d = (p: V3) => dot([p[0] + 0.5, p[1] + 0.5, p[2] + 0.5], pr.w);
  return out.sort((a, b) => d(a) - d(b));
}
