/**
 * Wachstum von Laufzeiten: sechs Klassen, größtes n in gegebener Zeit, Dauer
 * bei gegebenem n, Vergleich zweier Funktionen „auf Dauer“.
 */
import { txt, type Txt } from '../../../sim-core/info';

export const CLASSES = ['eins', 'log', 'n', 'nlog', 'n2', '2n'] as const;
export type Growth = (typeof CLASSES)[number];
export const isGrowth = (s: string): s is Growth => (CLASSES as readonly string[]).includes(s);

export const TERM: Record<Growth, string> = { eins: '1', log: 'log n', n: 'n', nlog: 'n · log n', n2: 'n²', '2n': '2ⁿ' };
export const NAME: Record<Growth, Txt> = {
  eins: txt('konstant', 'constant'),
  log: txt('logarithmisch', 'logarithmic'),
  n: txt('linear', 'linear'),
  nlog: txt('fast linear', 'nearly linear'),
  n2: txt('quadratisch', 'quadratic'),
  '2n': txt('exponentiell', 'exponential'),
};
/** Wert der Klasse bei n ≥ 1; log ist der Logarithmus zur Basis 2. */
export function grow(c: Growth, n: number): number {
  switch (c) {
    case 'eins':
      return 1;
    case 'log':
      return Math.log2(n);
    case 'n':
      return n;
    case 'nlog':
      return n * Math.log2(n);
    case 'n2':
      return n * n;
    case '2n':
      return 2 ** n;
  }
}

/**
 * Größtes ganzes n ≥ 1 mit `grow(c, n) ≤ steps`. `Infinity`: Jedes n geht
 * (konstant) oder die Zahl ist unvorstellbar groß (logarithmisch). 0: nicht einmal n = 1.
 */
export function largestN(c: Growth, steps: number): number {
  if (!(steps >= 1)) return 0;
  if (c === 'eins') return Infinity;
  if (c === 'log') return steps < 1024 ? Math.floor(2 ** steps) : Infinity;
  if (c === 'n') return Math.floor(steps);
  let lo = 1;
  let hi = Math.floor(steps) + 1;
  while (lo < hi) {
    const m = Math.floor((lo + hi + 1) / 2);
    const fits = grow(c, m) <= steps;
    // Über 2⁵³ liegen Kommazahlen weiter als 1 auseinander: Dann ist hier Schluss
    if (fits ? m === lo : m - 1 === hi) break;
    if (fits) lo = m;
    else hi = m - 1;
  }
  return lo;
}

/** Zeitspannen in Sekunden. */
export const SPANS = { s: 1, min: 60, h: 3600, tag: 86400, jahr: 31557600 } as const;
export type Span = keyof typeof SPANS;
/** Alter des Weltalls: 13,8 Milliarden Jahre. */
export const UNIVERSE = 13.8e9 * SPANS.jahr;

export type Unit = 'ns' | 'µs' | 'ms' | Span | 'ewig';
/** Dauer in passender Einheit; ab dem Alter des Weltalls „ewig“ mit dem Vielfachen davon. */
export function duration(seconds: number): { value: number; unit: Unit } {
  if (seconds >= UNIVERSE) return { value: seconds / UNIVERSE, unit: 'ewig' };
  const units: [number, Unit][] = [
    [SPANS.jahr, 'jahr'],
    [SPANS.tag, 'tag'],
    [3600, 'h'],
    [60, 'min'],
    [1, 's'],
    [1e-3, 'ms'],
    [1e-6, 'µs'],
  ];
  for (const [size, unit] of units) if (seconds >= size * 0.9999999) return { value: seconds / size, unit };
  return { value: seconds * 1e9, unit: 'ns' };
}

type Fn = (n: number) => number;
/**
 * Kleinstes ganzes n₀ ≥ 1, ab dem f(n) ≤ g(n) für alle n gilt; `null`, wenn es
 * keins gibt. `holds` sagt, ob die Ungleichung für sehr große n gilt (Klassen
 * vergleichen). Voraussetzung: Nach n = 3000 kreuzen sich die Kurven höchstens
 * noch einmal (gilt für alle Funktionen dieser Simulation).
 */
export function holdsFrom(f: Fn, g: Fn, holds: boolean): number | null {
  if (!holds) return null;
  const good = (n: number) => f(n) <= g(n) * (1 + 1e-12);
  const LIMIT = 3000;
  if (good(LIMIT)) {
    let n = LIMIT;
    while (n > 1 && good(n - 1)) n--;
    return n;
  }
  let hi = LIMIT;
  while (!good(hi) && hi < 1e300) hi *= 2;
  let lo = hi / 2;
  while (hi - lo > 1) {
    const m = Math.floor((lo + hi) / 2);
    if (m === lo || m === hi) break;
    if (good(m)) hi = m;
    else lo = m;
  }
  return hi;
}

export interface Racer {
  c: Growth;
  /** Faktor davor. */
  k: number;
}
export const racerValue = (r: Racer, n: number): number => r.k * grow(r.c, n);
/** Wer braucht auf Dauer weniger Schritte, und ab welchem n? `null` bei gleichen Funktionen. */
export function duel(a: Racer, b: Racer): { winner: 'a' | 'b'; from: number } | null {
  const [i, j] = [CLASSES.indexOf(a.c), CLASSES.indexOf(b.c)];
  if (i === j && a.k === b.k) return null;
  const winner = i < j || (i === j && a.k < b.k) ? 'a' : 'b';
  const [w, l] = winner === 'a' ? [a, b] : [b, a];
  return {
    winner,
    from: holdsFrom(
      (n) => racerValue(w, n),
      (n) => racerValue(l, n),
      true,
    )!,
  };
}

/* ------------------------------------------------------------------ */
/* Obere Schranke                                                      */
/* ------------------------------------------------------------------ */

/** Schranken, die zur Wahl stehen. */
export const BOUNDS = ['n', 'nlog', 'n2', '2n'] as const;
export type Bound = (typeof BOUNDS)[number];
export interface Poly {
  a: number;
  b: number;
  c: number;
}
export const poly = (p: Poly, n: number): number => p.a * n * n + p.b * n + p.c;
/** Am schnellsten wachsendes Glied. */
export const order = (p: Poly): Growth => (p.a ? 'n2' : p.b ? 'n' : 'eins');
/** Gibt es zu dieser Schranke überhaupt C und n₀? */
export const isBig = (p: Poly, g: Bound): boolean => CLASSES.indexOf(order(p)) <= CLASSES.indexOf(g);
/** Kleinstes n₀ zu festem C; `null`, wenn dieses C nicht reicht. */
export function smallestN0(p: Poly, g: Bound, k: number): number | null {
  const o = order(p);
  let holds = isBig(p, g);
  if (holds && o === g) {
    const lead = o === 'n2' ? p.a : p.b;
    const rest = o === 'n2' ? p.b > 0 || p.c > 0 : p.c > 0;
    holds = k > lead || (k === lead && !rest);
  }
  return holdsFrom(
    (n) => poly(p, n),
    (n) => k * grow(g, n),
    holds,
  );
}
/** Erstes n ≥ m, bei dem f(n) > C · g(n) ist; `null`, wenn es keins gibt. */
export function firstBreak(p: Poly, g: Bound, k: number, m: number): number | null {
  const bad = (n: number) => poly(p, n) > k * grow(g, n) * (1 + 1e-12);
  const n0 = smallestN0(p, g, k);
  if (n0 !== null && m >= n0) return null;
  for (let n = m; n <= m + 3000; n++) if (bad(n)) return n;
  let hi = m + 3000;
  while (!bad(hi) && hi < 1e300) hi *= 2;
  let lo = hi / 2;
  while (hi - lo > 1) {
    const x = Math.floor((lo + hi) / 2);
    if (bad(x)) hi = x;
    else lo = x;
  }
  return hi;
}
/** f(n) als Term, z. B. „3 · n² + 5 · n + 10“. */
export function polyText(p: Poly): string {
  const part = (k: number, t: string) => (k === 0 ? '' : k === 1 ? t : `${k} · ${t}`);
  return [part(p.a, 'n²'), part(p.b, 'n'), p.c ? String(p.c) : ''].filter(Boolean).join(' + ') || '0';
}
