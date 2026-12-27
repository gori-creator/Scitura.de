/**
 * Volumen von Quadern mit Einheitswürfeln: Ein Quader mit Länge a, Breite b
 * und Höhe c (ganze Zahlen) wird Würfel für Würfel gefüllt – erst eine Reihe
 * (a Würfel), dann eine Schicht (b Reihen), dann alle c Schichten:
 * V = a · b · c.
 */
import { joinThousands } from '../../../sim-core';

export type Stage = 'leer' | 'reihe' | 'schicht' | 'voll';
export type UnitId = 'cm' | 'dm' | 'm';

/** Anzahl der Einheitswürfel in einem Füllstand. */
export function stageCount(stage: Stage, a: number, b: number, c: number): number {
  switch (stage) {
    case 'leer':
      return 0;
    case 'reihe':
      return a;
    case 'schicht':
      return a * b;
    case 'voll':
      return a * b * c;
  }
}

/** Füllstand zu einer Anzahl von Würfeln (oder `null`, wenn sie dazwischen liegt). */
export function stageOf(n: number, a: number, b: number, c: number): Stage | null {
  const stages: Stage[] = ['leer', 'reihe', 'schicht', 'voll'];
  // vom größten zum kleinsten, damit z. B. bei b = 1 „Schicht“ vor „Reihe“ gewinnt
  for (const s of [...stages].reverse()) if (stageCount(s, a, b, c) === n) return s;
  return null;
}

/** Lage des k-ten Würfels (Füllreihenfolge): Spalte entlang a, Reihe entlang b, Schicht nach oben. */
export function cubeCell(k: number, a: number, b: number): { col: number; row: number; layer: number } {
  return { col: k % a, row: Math.floor(k / a) % b, layer: Math.floor(k / (a * b)) };
}

export interface DropItem {
  /** Würfel mit Nummer from … to − 1 fallen gemeinsam. */
  from: number;
  to: number;
  kind: 'cube' | 'row' | 'layer';
  /** Beginn und Dauer in Sekunden. */
  start: number;
  duration: number;
}

/**
 * Zeitplan zum Füllen von `from` bis `to` Würfeln: In der ersten Reihe fällt
 * jeder Würfel einzeln, danach kommen ganze Reihen und schließlich ganze
 * Schichten. Zwischen den Abschnitten gibt es eine kurze Pause.
 */
export function fillPlan(a: number, b: number, c: number, from: number, to: number): DropItem[] {
  const items: DropItem[] = [];
  const row = a;
  const layer = a * b;
  const total = Math.min(to, a * b * c);
  let k = Math.max(0, from);
  let t = 0;
  let last: DropItem['kind'] | null = null;
  const timing = {
    cube: { gap: Math.min(0.3, 2.4 / a), duration: 0.5 },
    row: { gap: Math.min(0.45, 2.6 / Math.max(1, b - 1)), duration: 0.55 },
    layer: { gap: Math.min(0.6, 3.4 / Math.max(1, c - 1)), duration: 0.65 },
  };
  while (k < total) {
    const kind: DropItem['kind'] = k < row ? 'cube' : k < layer ? 'row' : 'layer';
    const size = kind === 'cube' ? 1 : kind === 'row' ? row - (k % row) : layer - (k % layer);
    const end = Math.min(total, k + size);
    if (last && last !== kind) t += 0.35;
    items.push({ from: k, to: end, kind, start: t, duration: timing[kind].duration });
    t += timing[kind].gap;
    last = kind;
    k = end;
  }
  return items;
}

/** Gesamtdauer eines Zeitplans in Sekunden. */
export function planDuration(items: readonly DropItem[]): number {
  return items.reduce((m, i) => Math.max(m, i.start + i.duration), 0);
}

export function volume(a: number, b: number, c: number): number {
  return a * b * c;
}

/**
 * Das Volumen in anderen Einheiten: 1 dm³ = 1000 cm³ = 1 l, 1 m³ = 1000 dm³,
 * 1 cm³ = 1 ml.
 */
export function convertVolume(v: number, unit: UnitId): { cm3: number; dm3: number; m3: number; l: number; ml: number } {
  const dm3 = unit === 'cm' ? v / 1000 : unit === 'dm' ? v : v * 1000;
  return { cm3: dm3 * 1000, dm3, m3: dm3 / 1000, l: dm3, ml: dm3 * 1000 };
}

/** Oberfläche des Quaders: O = 2 · (a · b + a · c + b · c). */
export function surfaceArea(a: number, b: number, c: number): number {
  return 2 * (a * b + a * c + b * c);
}

// ───────────────────────── Üben ─────────────────────────

export interface CuboidTask {
  /** Volumen, Oberfläche, fehlende Höhe aus dem Volumen oder Volumen in Litern */
  kind: 'V' | 'O' | 'edge' | 'litre';
  a: number;
  b: number;
  c: number;
  unit: UnitId;
  answer: number;
}

/** Reproduzierbare Aufgabe Nr. q; die Art wechselt reihum: V, O, Höhe, Liter. */
export function cuboidTask(q: number, rand: () => number): CuboidTask {
  const kinds: CuboidTask['kind'][] = ['V', 'O', 'edge', 'litre'];
  const kind = kinds[(q - 1) % 4]!;
  const dim = (max: number) => 1 + Math.floor(rand() * max);
  if (kind === 'litre') {
    const unit: UnitId = rand() < 0.6 ? 'dm' : 'm';
    const max = unit === 'm' ? 3 : 8;
    const a = dim(max);
    const b = dim(max);
    const c = dim(max);
    return { kind, a, b, c, unit, answer: convertVolume(volume(a, b, c), unit).l };
  }
  const unit: UnitId = (['cm', 'dm', 'm'] as const)[Math.floor(rand() * 3)]!;
  const a = 2 + Math.floor(rand() * 7);
  const b = 2 + Math.floor(rand() * 5);
  const c = 2 + Math.floor(rand() * 6);
  const answer = kind === 'V' ? volume(a, b, c) : kind === 'O' ? surfaceArea(a, b, c) : c;
  return { kind, a, b, c, unit, answer };
}

/** Erste Zahl in der Eingabe (Punkte und Leerzeichen als Tausendertrennung erlaubt, Komma als Dezimalzeichen). */
export function parseAmount(text: string): number | null {
  const t = text.replace(/\s/g, '').replace(/(\d)\.(?=\d{3}(?:\D|$))/g, '$1');
  const m = t.match(/\d+(?:[.,]\d+)?/);
  return m ? Number(m[0].replace(',', '.')) : null;
}

export function checkCuboid(task: CuboidTask, text: string): { ok: boolean; got: number | null } {
  const got = parseAmount(joinThousands(text, task.answer));
  return { ok: got !== null && Math.abs(got - task.answer) < 0.01, got };
}

// ───────────────────────── Gleich viele Würfel ─────────────────────────

export interface Shape {
  a: number;
  b: number;
  c: number;
  surface: number;
}

/** Alle Quader aus genau n Einheitswürfeln (a ≤ b ≤ c, gedrehte zählen nicht doppelt), vom längsten zum kompaktesten. */
export function cuboidsWith(n: number): Shape[] {
  const out: Shape[] = [];
  for (let a = 1; a * a * a <= n; a++) {
    if (n % a) continue;
    for (let b = a; a * b * b <= n; b++) {
      if ((n / a) % b) continue;
      const c = n / a / b;
      out.push({ a, b, c, surface: surfaceArea(a, b, c) });
    }
  }
  return out.sort((p, q) => q.surface - p.surface);
}

// ───────────────────────── Körper aus Quadern ─────────────────────────

/** Quaderteil: Ecke (x, d, z) und Ausdehnung w (Breite), t (Tiefe), h (Höhe); `move` = Richtung beim Auseinanderziehen. */
export interface Piece {
  x: number;
  d: number;
  z: number;
  w: number;
  t: number;
  h: number;
  move: [number, number, number];
  /** Lage der Buchstabenmarke auf der Vorderseite (Anteil von Breite und Höhe), falls die Mitte verdeckt ist */
  at?: [number, number];
}

export type BodyKind = 'l' | 'stufe' | 'loch' | 'ecke';

export interface Body {
  /** Umschließender Quader: Breite, Tiefe, Höhe */
  full: [number, number, number];
  /** Zerlegung in Quader */
  pieces: Piece[];
  /** Was zum vollen Quader fehlt */
  gaps: Piece[];
}

const piece = (x: number, d: number, z: number, w: number, t: number, h: number, move: [number, number, number]): Piece => ({ x, d, z, w, t, h, move });

/** Vier Körper in je drei Größen (Variante 0 … 2). */
export function makeBody(kind: BodyKind, variant = 0): Body {
  const v = Math.max(0, Math.min(2, Math.floor(variant)));
  if (kind === 'l') {
    const [W, T, H, w, h] = ([[8, 3, 6, 3, 2], [10, 4, 7, 4, 3], [7, 2, 8, 2, 2]] as const)[v]!;
    return {
      full: [W, T, H],
      pieces: [piece(0, 0, 0, W, T, h, [0, 0, 0]), piece(0, 0, h, w, T, H - h, [0, 0, 1])],
      gaps: [piece(w, 0, h, W - w, T, H - h, [1, 0, 0.6])],
    };
  }
  if (kind === 'stufe') {
    const [n, T, h] = ([[3, 4, 2], [2, 5, 2], [4, 3, 1]] as const)[v]!;
    return {
      full: [3 * n, T, 3 * h],
      pieces: [piece(0, 0, 0, 3 * n, T, h, [0, 0, 0]), piece(0, 0, h, 2 * n, T, h, [0, 0, 1]), piece(0, 0, 2 * h, n, T, h, [0, 0, 2])],
      gaps: [piece(2 * n, 0, h, n, T, 2 * h, [1, 0, 0]), piece(n, 0, 2 * h, n, T, h, [0.3, 0, 1.2])],
    };
  }
  if (kind === 'loch') {
    const [W, T, H, w, h] = ([[8, 3, 6, 2, 2], [9, 4, 7, 3, 3], [6, 2, 6, 2, 2]] as const)[v]!;
    const l = (W - w) / 2;
    const u = (H - h) / 2;
    return {
      full: [W, T, H],
      pieces: [
        piece(0, 0, 0, W, T, u, [0, 0, -1]),
        piece(0, 0, u, l, T, h, [-1, 0, 0]),
        piece(l + w, 0, u, l, T, h, [1, 0, 0]),
        piece(0, 0, u + h, W, T, u, [0, 0, 1]),
      ],
      gaps: [piece(l, 0, u, w, T, h, [0, -2.2, 0])],
    };
  }
  const [W, T, H, w, t, h] = ([[6, 4, 5, 3, 2, 2], [8, 5, 6, 4, 3, 3], [5, 4, 4, 2, 2, 2]] as const)[v]!;
  return {
    full: [W, T, H],
    pieces: [piece(0, 0, 0, W, T, H - h, [0, 0, 0]), { ...piece(0, t, H - h, W, T - t, h, [0, 0.6, 1]), at: [0.82, 0.5] }, piece(0, 0, H - h, W - w, t, h, [-0.6, -0.6, 1])],
    gaps: [piece(W - w, 0, H - h, w, t, h, [1, -0.6, 0.6])],
  };
}

export const pieceVolume = (p: Piece): number => p.w * p.t * p.h;
export const bodyVolume = (b: Body): number => b.pieces.reduce((s, p) => s + pieceVolume(p), 0);

// ───────────────────────── Kanten vervielfachen ─────────────────────────

export function grown(a: number, b: number, c: number, fa: number, fb: number, fc: number) {
  const v0 = volume(a, b, c);
  const v1 = volume(a * fa, b * fb, c * fc);
  const o0 = surfaceArea(a, b, c);
  const o1 = surfaceArea(a * fa, b * fb, c * fc);
  return { v0, v1, o0, o1, fv: v1 / v0, fo: o1 / o0 };
}

// ───────────────────────── Im Alltag ─────────────────────────

/** Aquarien, innen: Länge, Breite, Höhe in cm. */
export const TANKS = { '1': [60, 30, 40], '2': [80, 35, 40], '3': [100, 40, 50] } as const;
/** Kartons und kleine Schachteln in cm (Länge, Breite, Höhe). */
export const CARTONS = { '1': [40, 30, 20], '2': [30, 20, 15], '3': [50, 40, 30] } as const;
export const SMALL = { '1': [10, 10, 5], '2': [12, 8, 6], '3': [15, 10, 8] } as const;
/** Sandkasten und Schwimmbecken: Länge und Breite in m. */
export const SANDBOX = [3, 2] as const;
export const POOL = [8, 4] as const;

export function packing(carton: readonly [number, number, number], small: readonly [number, number, number], turned: boolean) {
  const size: [number, number, number] = turned ? [small[1], small[0], small[2]] : [small[0], small[1], small[2]];
  const n = [0, 1, 2].map((i) => Math.floor(carton[i]! / size[i]!)) as [number, number, number];
  const rest = [0, 1, 2].map((i) => carton[i]! - n[i]! * size[i]!) as [number, number, number];
  return { size, n, rest, count: n[0] * n[1] * n[2] };
}

/** Liter in einem Quader mit Kanten in cm. */
export const litres = (a: number, b: number, c: number): number => (a * b * c) / 1000;

/** Minuten und Sekunden, um `l` Liter bei `rate` Litern pro Minute einzufüllen (auf Sekunden gerundet). */
export function fillTime(l: number, rate: number): { h: number; min: number; s: number } {
  const total = Math.round((l / Math.max(0.001, rate)) * 60);
  return { h: Math.floor(total / 3600), min: Math.floor((total % 3600) / 60), s: total % 60 };
}
