/** Zelluläre Automaten: Lebensspiel mit einstellbarer Regel, Einordnung von Mustern, Regeln 0–255 und Verkehrsmodell. */
import { seededRandom } from '../../../sim-core';

/* ---------------- Gitter ---------------- */
export interface Grid {
  w: number;
  h: number;
  cells: Uint8Array;
}
export type Edge = 'tot' | 'ring';
/** Regel für acht Nachbarn: bei welchen Anzahlen eine Zelle geboren wird bzw. überlebt. */
export interface Rule {
  birth: readonly number[];
  stay: readonly number[];
}
export const LIFE: Rule = { birth: [3], stay: [2, 3] };

export const emptyGrid = (w: number, h: number): Grid => ({ w, h, cells: new Uint8Array(w * h) });
/** Gitter aus Zeilen; `#` lebt. */
export function fromRows(rows: readonly string[], w = Math.max(...rows.map((r) => r.length)), h = rows.length, x0 = 0, y0 = 0): Grid {
  const g = emptyGrid(w, h);
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '#') g.cells[(y + y0) * w + x + x0] = 1;
    }),
  );
  return g;
}
export const toRows = (g: Grid): string[] => Array.from({ length: g.h }, (_, y) => Array.from(g.cells.subarray(y * g.w, (y + 1) * g.w), (c) => (c ? '#' : '.')).join(''));
export const alive = (g: Grid): number => g.cells.reduce((a, b) => a + b, 0);
export const sameGrid = (a: Grid, b: Grid): boolean => a.cells.every((c, i) => c === b.cells[i]);

/** Lebende Nachbarn der Zelle (x, y). */
export function neighbours(g: Grid, x: number, y: number, edge: Edge = 'tot'): number {
  let n = 0;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      let [i, j] = [x + dx, y + dy];
      if (edge === 'ring') {
        i = (i + g.w) % g.w;
        j = (j + g.h) % g.h;
      } else if (i < 0 || j < 0 || i >= g.w || j >= g.h) continue;
      n += g.cells[j * g.w + i]!;
    }
  return n;
}
/** Nächster Zustand einer Zelle. */
export const nextState = (on: boolean, n: number, rule: Rule = LIFE): boolean => (on ? rule.stay : rule.birth).includes(n);
/** Eine Generation weiter; alle Zellen wechseln gleichzeitig. */
export function stepGrid(g: Grid, rule: Rule = LIFE, edge: Edge = 'tot'): Grid {
  const out = emptyGrid(g.w, g.h);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (nextState(g.cells[y * g.w + x] === 1, neighbours(g, x, y, edge), rule)) out.cells[y * g.w + x] = 1;
  return out;
}
export function runGrid(g: Grid, n: number, rule: Rule = LIFE, edge: Edge = 'tot'): Grid[] {
  const out = [g];
  for (let i = 0; i < n; i++) out.push(stepGrid(out[i]!, rule, edge));
  return out;
}

/** Was zeigt Generation n? Vergleich mit den Generationen kurz davor. */
export type Look = { kind: 'leer' | 'still' | 'unruhig' } | { kind: 'blinkt'; period: number } | { kind: 'wandert'; dx: number; dy: number };
export function look(list: readonly Grid[], n: number, edge: Edge): Look {
  const now = list[n]!;
  if (!alive(now)) return { kind: 'leer' };
  if (n >= 1 && sameGrid(now, list[n - 1]!)) return { kind: 'still' };
  for (const p of [2, 3]) if (n >= p && sameGrid(now, list[n - p]!)) return { kind: 'blinkt', period: p };
  if (n >= 4) {
    const old = list[n - 4]!;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && shifted(old, now, dx, dy, edge)) return { kind: 'wandert', dx, dy };
  }
  return { kind: 'unruhig' };
}
/** Ist b dasselbe Muster wie a, nur um (dx, dy) verschoben? */
function shifted(a: Grid, b: Grid, dx: number, dy: number, edge: Edge): boolean {
  if (alive(a) !== alive(b)) return false;
  return a.cells.every((on, i) => {
    if (!on) return true;
    let [x, y] = [(i % a.w) + dx, Math.floor(i / a.w) + dy];
    if (edge === 'ring') {
      x = (x + a.w) % a.w;
      y = (y + a.h) % a.h;
    } else if (x < 0 || y < 0 || x >= a.w || y >= a.h) return false;
    return b.cells[y * a.w + x] === 1;
  });
}

/* ---------------- Startmuster ---------------- */
export const WORLD_W = 40;
export const WORLD_H = 26;
export const MAX_GEN = 200;
export const PATTERNS = ['block', 'blinker', 'pulsar', 'gleiter', 'segler', 'fuenfer', 'kanone', 'zufall'] as const;
export type PatternId = (typeof PATTERNS)[number];
const PULSAR = ['..###...###..', '.............', '#....#.#....#', '#....#.#....#', '#....#.#....#', '..###...###..', '.............', '..###...###..', '#....#.#....#', '#....#.#....#', '#....#.#....#', '.............', '..###...###..'];
/** Zeilen und Lage (Spalte, Zeile) auf dem Gitter. */
export const SHAPES: Record<Exclude<PatternId, 'zufall'>, { rows: readonly string[]; at: readonly [number, number] }> = {
  block: { rows: ['##', '##'], at: [19, 12] },
  blinker: { rows: ['###'], at: [18, 12] },
  pulsar: { rows: PULSAR, at: [13, 6] },
  gleiter: { rows: ['.#.', '..#', '###'], at: [3, 3] },
  segler: { rows: ['#..#.', '....#', '#...#', '.####'], at: [3, 11] },
  fuenfer: { rows: ['.##', '##.', '.#.'], at: [19, 11] },
  kanone: {
    rows: [
      '........................#...........',
      '......................#.#...........',
      '............##......##............##',
      '...........#...#....##............##',
      '##........#.....#...##..............',
      '##........#...#.##....#.#...........',
      '..........#.....#.......#...........',
      '...........#...#....................',
      '............##......................',
    ],
    at: [1, 1],
  },
};
/** Zufälliges, aber immer gleiches Startfeld: etwa 3 von 10 Zellen leben. */
export function randomGrid(w: number, h: number, seed = 85): Grid {
  const rand = seededRandom(seed);
  const g = emptyGrid(w, h);
  for (let i = 0; i < g.cells.length; i++) g.cells[i] = rand() < 0.3 ? 1 : 0;
  return g;
}
export function startGrid(id: PatternId): Grid {
  if (id === 'zufall') return randomGrid(WORLD_W, WORLD_H);
  const s = SHAPES[id];
  return fromRows(s.rows, WORLD_W, WORLD_H, s.at[0], s.at[1]);
}

/* ---------------- Regel einstellen ---------------- */
/** Ziffern 0–8 aus einem Text, jede höchstens einmal, aufsteigend. */
export const digits = (s: string): number[] => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((d) => s.includes(String(d)));
export const RULES = [
  { id: 'leben', birth: '3', stay: '23' },
  { id: 'high', birth: '36', stay: '23' },
  { id: 'ewig', birth: '3', stay: '012345678' },
  { id: 'saat', birth: '2', stay: '' },
] as const;
export const TRY_W = 30;
export const TRY_H = 20;
export const MAX_TRY = 60;
/** Startmuster zum Ausprobieren einer Regel: eine kleine Gruppe in der Mitte. */
export const tryStart = (): Grid => fromRows(['.##.', '##..', '.#.#', '..##'], TRY_W, TRY_H, 13, 8);

/* ---------------- Eigenes Muster ---------------- */
export const EDIT = 7;
export const VIEW_W = 29;
export const VIEW_H = 25;
export const MAX_DRAW = 100;
/** Startfeld als 14 Hex-Zeichen: je Zeile zwei (7 Bit). */
export function encodeCells(g: Grid): string {
  return toRows(g)
    .map((r) =>
      parseInt([...r].map((c) => (c === '#' ? 1 : 0)).join(''), 2)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
}
export function decodeCells(s: string): Grid {
  const g = emptyGrid(EDIT, EDIT);
  if (!/^[0-9a-f]{14}$/i.test(s)) return g;
  for (let y = 0; y < EDIT; y++) {
    const bits = parseInt(s.slice(2 * y, 2 * y + 2), 16) & 127;
    for (let x = 0; x < EDIT; x++) g.cells[y * EDIT + x] = (bits >> (EDIT - 1 - x)) & 1;
  }
  return g;
}
type Point = readonly [number, number];
const SPAN = 4096;
const keyOf = (x: number, y: number): number => (y + SPAN / 2) * SPAN + x + SPAN / 2;
const pointOf = (k: number): Point => [(k % SPAN) - SPAN / 2, Math.floor(k / SPAN) - SPAN / 2];
/** Lebensspiel ohne Rand: nur die lebenden Zellen werden gemerkt. */
export function stepOpen(cells: ReadonlySet<number>): Set<number> {
  const count = new Map<number, number>();
  for (const k of cells) for (const d of [-SPAN - 1, -SPAN, -SPAN + 1, -1, 1, SPAN - 1, SPAN, SPAN + 1]) count.set(k + d, (count.get(k + d) ?? 0) + 1);
  const out = new Set<number>();
  for (const [k, n] of count) if (nextState(cells.has(k), n)) out.add(k);
  return out;
}
export const openCells = (g: Grid): Set<number> => new Set([...g.cells].flatMap((c, i) => (c ? [keyOf(i % g.w, Math.floor(i / g.w))] : [])));
export type Fate =
  { kind: 'leer' | 'tot'; at: number } | { kind: 'still'; at: number } | { kind: 'blinkt'; at: number; period: number } | { kind: 'wandert'; at: number; period: number; dx: number; dy: number } | { kind: 'offen'; at: number };
/** Einordnung: Wann kehrt die Form zum ersten Mal wieder, und an welcher Stelle? */
export function fateOf(list: readonly ReadonlySet<number>[]): Fate {
  const seen = new Map<string, { t: number; x: number; y: number }>();
  for (let t = 0; t < list.length; t++) {
    const pts = [...list[t]!].map(pointOf);
    if (!pts.length) return { kind: t ? 'tot' : 'leer', at: t };
    const x = Math.min(...pts.map((p) => p[0]));
    const y = Math.min(...pts.map((p) => p[1]));
    const shape = pts
      .map((p) => keyOf(p[0] - x, p[1] - y))
      .sort((a, b) => a - b)
      .join();
    const old = seen.get(shape);
    if (old) {
      const [dx, dy, period] = [x - old.x, y - old.y, t - old.t];
      if (dx || dy) return { kind: 'wandert', at: old.t, period, dx, dy };
      return period === 1 ? { kind: 'still', at: old.t } : { kind: 'blinkt', at: old.t, period };
    }
    seen.set(shape, { t, x, y });
  }
  return { kind: 'offen', at: list.length - 1 };
}
export function runOpen(g: Grid, n = MAX_DRAW): Set<number>[] {
  const out = [openCells(g)];
  for (let i = 0; i < n; i++) out.push(stepOpen(out[i]!));
  return out;
}
/** Ausschnitt um das Startfeld. */
export function windowOf(cells: ReadonlySet<number>): Grid {
  const g = emptyGrid(VIEW_W, VIEW_H);
  const [ox, oy] = [(VIEW_W - EDIT) / 2, (VIEW_H - EDIT) / 2];
  for (const k of cells) {
    const [x, y] = pointOf(k);
    const [i, j] = [x + ox, y + oy];
    if (i >= 0 && j >= 0 && i < VIEW_W && j < VIEW_H) g.cells[j * VIEW_W + i] = 1;
  }
  return g;
}

/* ---------------- Eine Reihe: Regeln 0 bis 255 ---------------- */
export const LINE_W = 63;
export const MAX_LINE = 31;
/** Nachbarschaften in der üblichen Reihenfolge 111, 110, …, 000. */
export const TRIPLES = ['111', '110', '101', '100', '011', '010', '001', '000'] as const;
/** Ergebnis der Regel für die Nachbarschaft mit dem Wert k (000 = 0 … 111 = 7). */
export const ruleBit = (rule: number, k: number): number => (rule >> k) & 1;
export const ruleBits = (rule: number): string => rule.toString(2).padStart(8, '0');
/** Nächste Reihe; die Reihe ist zum Ring geschlossen. */
export function stepLine(row: readonly number[], rule: number): number[] {
  const n = row.length;
  return row.map((c, i) => ruleBit(rule, 4 * row[(i + n - 1) % n]! + 2 * c + row[(i + 1) % n]!));
}
export function runLine(row: readonly number[], rule: number, n: number): number[][] {
  const out = [[...row]];
  for (let i = 0; i < n; i++) out.push(stepLine(out[i]!, rule));
  return out;
}
export type LineStart = 'eine' | 'zufall';
export function lineStart(kind: LineStart): number[] {
  if (kind === 'eine') return Array.from({ length: LINE_W }, (_, i) => (i === (LINE_W - 1) / 2 ? 1 : 0));
  const rand = seededRandom(30);
  return Array.from({ length: LINE_W }, () => (rand() < 0.5 ? 1 : 0));
}
/** Regeln, zu denen es einen eigenen Satz gibt. */
export const KNOWN = [0, 30, 90, 110, 184, 204, 250, 254, 255] as const;

/* ---------------- Stau ---------------- */
export const ROAD = 30;
export const MAX_ROAD = 30;
export const TRAFFIC = 184;
export const carsFor = (density: number): number => Math.round((density * ROAD) / 100);
/** Autos zufällig, aber immer gleich auf die Ringstraße verteilen. */
export function roadStart(density: number): number[] {
  const rand = seededRandom(density * 31 + 7);
  const order = Array.from({ length: ROAD }, (_, i) => [rand(), i] as const).sort((a, b) => a[0] - b[0]);
  const row: number[] = new Array(ROAD).fill(0);
  for (const [, i] of order.slice(0, carsFor(density))) row[i] = 1;
  return row;
}
/** Kann das Auto auf Feld i im nächsten Takt fahren? */
export const canMove = (row: readonly number[], i: number): boolean => row[i] === 1 && row[(i + 1) % row.length] === 0;
export const moving = (row: readonly number[]): number => row.filter((_, i) => canMove(row, i)).length;
/** Fahrende Autos am Ende des Laufs. */
export const flowAt = (density: number): number => moving(runLine(roadStart(density), TRAFFIC, MAX_ROAD).at(-1)!);
