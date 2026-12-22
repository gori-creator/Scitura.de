/**
 * Ansicht „Objekte“: ein Bild aus fünf Figuren. Jede Figur ist ein Objekt mit
 * eigenen Attributwerten; Methodenaufrufe ändern den Zustand.
 */
import { txt, type Txt } from '../../../sim-core/info';

export type Shape = 'Kreis' | 'Rechteck' | 'Dreieck';
export interface Figure {
  key: string;
  cls: Shape;
  x: number;
  y: number;
  /** Kreis: Radius, sonst Breite. */
  size: number;
  /** Höhe (nur Rechteck und Dreieck). */
  high: number;
  color: number;
}
export const COLORS = ['blau', 'rot', 'grün', 'orange', 'lila'] as const;
export const WORLD = { w: 200, h: 120 } as const;
/** Schrittweite von `verschiebe`. */
export const STEP = 10;
/** Kleinste und größte erlaubte Größe. */
export const SIZE = { min: 5, max: 80 } as const;
export const START: readonly Figure[] = [
  { key: 'sonne', cls: 'Kreis', x: 170, y: 100, size: 10, high: 0, color: 3 },
  { key: 'haus', cls: 'Rechteck', x: 60, y: 30, size: 40, high: 40, color: 1 },
  { key: 'dach', cls: 'Dreieck', x: 60, y: 60, size: 40, high: 20, color: 4 },
  { key: 'baum', cls: 'Kreis', x: 140, y: 40, size: 10, high: 0, color: 2 },
  { key: 'stamm', cls: 'Rechteck', x: 140, y: 20, size: 10, high: 20, color: 3 },
];

/** Attribute mit ihren Werten in fester Reihenfolge (so stehen sie auf der Objektkarte). */
export function attrsOf(f: Figure): [string, string][] {
  const size: [string, string][] =
    f.cls === 'Kreis'
      ? [['radius', String(f.size)]]
      : [
          ['breite', String(f.size)],
          ['höhe', String(f.high)],
        ];
  return [['x', String(f.x)], ['y', String(f.y)], ...size, ['farbe', `"${COLORS[f.color]}"`]];
}
export function areaOf(f: Figure): number {
  return f.cls === 'Kreis' ? Math.PI * f.size * f.size : f.cls === 'Rechteck' ? f.size * f.high : (f.size * f.high) / 2;
}

/* ---------------- Methodenaufrufe ---------------- */
/** Kurzzeichen der Aufrufe im Link: Richtung, Farbe, Größe, Flächeninhalt. */
export type Op = 'r' | 'l' | 'u' | 'd' | 'p' | 'm' | 'i' | '0' | '1' | '2' | '3' | '4';
export interface Call {
  who: number;
  op: Op;
}
export const MAX_CALLS = 24;
const LETTERS = 'abcde';
/** Liest die Aufrufe aus dem Link; Unlesbares wird übersprungen. */
export function readCalls(raw: string): Call[] {
  return [...raw.matchAll(/([a-e])([rludpmi0-4])/g)].slice(0, MAX_CALLS).map((m) => ({ who: LETTERS.indexOf(m[1]!), op: m[2] as Op }));
}
export const writeCalls = (calls: readonly Call[]): string => calls.map((c) => LETTERS[c.who]! + c.op).join('');
export const MOVES: Partial<Record<Op, readonly [number, number]>> = { r: [STEP, 0], l: [-STEP, 0], u: [0, STEP], d: [0, -STEP] };
/** Aufruf in der Lehrsprache, ohne den Namen des Objekts. */
export function callText(op: Op): string {
  const mv = MOVES[op];
  if (mv) return `verschiebe(${mv[0]}, ${mv[1]})`;
  if (op === 'p') return 'skaliere(2)';
  if (op === 'm') return 'skaliere(0.5)';
  if (op === 'i') return 'inhalt()';
  return `setze_farbe("${COLORS[Number(op)]}")`;
}
/** Führt einen Aufruf aus. Passt das Ergebnis nicht ins Bild, bleibt alles, wie es war. */
export function applyOp(f: Figure, op: Op): Figure {
  const mv = MOVES[op];
  if (mv) {
    const [x, y] = [f.x + mv[0], f.y + mv[1]];
    return x < 0 || x > WORLD.w || y < 0 || y > WORLD.h ? f : { ...f, x, y };
  }
  if (op === 'p' || op === 'm') {
    const k = op === 'p' ? 2 : 0.5;
    const sizes = f.cls === 'Kreis' ? [f.size * k] : [f.size * k, f.high * k];
    if (sizes.some((s) => s < SIZE.min || s > SIZE.max)) return f;
    return { ...f, size: sizes[0]!, high: sizes[1] ?? 0 };
  }
  return op === 'i' ? f : { ...f, color: Number(op) };
}
export interface WorldState {
  figures: Figure[];
  last: { call: Call; before: Figure; after: Figure } | null;
}
export function runCalls(calls: readonly Call[]): WorldState {
  const figures = START.map((f) => ({ ...f }));
  let last: WorldState['last'] = null;
  for (const call of calls) {
    const before = figures[call.who]!;
    const after = applyOp(before, call.op);
    figures[call.who] = after;
    last = { call, before, after };
  }
  return { figures, last };
}

/* ---------------- Aufträge ---------------- */
export interface Goal {
  name: Txt;
  /** Bedingungen: Objekt, Attribut, Wert. */
  want: readonly (readonly [string, string, string])[];
  /** Kürzeste Lösung als Aufrufe. */
  solution: string;
}
export const GOALS: readonly Goal[] = [
  { name: txt('Frei ausprobieren', 'Try freely'), want: [], solution: '' },
  { name: txt('Herbst', 'Autumn'), want: [['baum', 'farbe', '"orange"']], solution: 'd3' },
  {
    name: txt('Sonnenuntergang', 'Sunset'),
    want: [
      ['sonne', 'farbe', '"rot"'],
      ['sonne', 'y', '70'],
    ],
    solution: 'a1adadad',
  },
  {
    name: txt('Umzug', 'Moving house'),
    want: [
      ['haus', 'x', '90'],
      ['dach', 'x', '90'],
    ],
    solution: 'brbrbrcrcrcr',
  },
  {
    name: txt('Der Baum wächst', 'The tree grows'),
    want: [
      ['baum', 'radius', '20'],
      ['baum', 'y', '50'],
    ],
    solution: 'dpdu',
  },
  {
    name: txt('Gartenhaus', 'Garden shed'),
    want: [
      ['haus', 'breite', '20'],
      ['haus', 'y', '20'],
      ['dach', 'höhe', '10'],
      ['dach', 'y', '40'],
    ],
    solution: 'bmbdcmcdcd',
  },
];
export const met = (s: WorldState, [who, attr, value]: Goal['want'][number]): boolean => attrsOf(s.figures.find((f) => f.key === who)!).some(([a, v]) => a === attr && v === value);
