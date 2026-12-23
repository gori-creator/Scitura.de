/**
 * Modell zum Schlüsseltausch nach Diffie-Hellman: Potenzieren modulo p mit
 * jedem Rechenschritt, Ordnung und Erzeuger, Angriff durch Ausprobieren,
 * Mann in der Mitte und das Farbmischbild.
 *
 * Lernmodell mit kleinen Zahlen, nicht sicher. Alle Zahlen sind so klein, dass
 * Zwischenwerte mit gewöhnlichen Zahlen exakt bleiben (p ≤ 1 000 003, also
 * Produkte < 2^53).
 */

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** Primzahlen, die sich für p wählen lassen. */
export const PRIMES = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97] as const;
export const DEFAULT_P = 23;

/** Rest von base^exp durch m (m ≥ 1, exp ≥ 0): Quadrieren und Multiplizieren. */
export function modPow(base: number, exp: number, m: number): number {
  return squareMultiply(base, exp, m).result;
}

export interface SquareStep {
  /** Bit des Exponenten (höchstes zuerst). */
  bit: 0 | 1;
  /** Ergebnis vor diesem Bit. */
  before: number;
  /** Nach dem Quadrieren (beim ersten Bit: 1). */
  squared: number;
  /** Nach dem eventuellen Multiplizieren mit der Basis. */
  after: number;
}

export interface SquareRun {
  bits: string;
  steps: SquareStep[];
  result: number;
  /** Quadrierungen nach dem ersten Bit. */
  squarings: number;
  /** Multiplikationen mit der Basis nach dem ersten Bit. */
  multiplications: number;
}

/**
 * Potenzieren von links nach rechts über die Binärziffern. Beim höchsten Bit
 * ist das Ergebnis die Basis selbst; dort wird nichts gezählt.
 */
export function squareMultiply(base: number, exp: number, m: number): SquareRun {
  const bits = exp > 0 ? exp.toString(2) : '';
  const b = ((base % m) + m) % m;
  let result = 1 % m;
  let squarings = 0;
  let multiplications = 0;
  const steps: SquareStep[] = [];
  for (let i = 0; i < bits.length; i++) {
    const bit = bits[i] === '1' ? 1 : 0;
    const before = result;
    const squared = i === 0 ? result : (result * result) % m;
    if (i > 0) squarings++;
    result = bit ? (squared * b) % m : squared;
    if (bit && i > 0) multiplications++;
    steps.push({ bit, before, squared, after: result });
  }
  return { bits, steps, result, squarings, multiplications };
}

/** g^1, g^2, … modulo p bis zur ersten 1 (Länge = Ordnung von g). */
export function powersOf(g: number, p: number): number[] {
  const out: number[] = [];
  let x = 1;
  for (let i = 0; i < p; i++) {
    x = (x * g) % p;
    out.push(x);
    if (x === 1) break;
  }
  return out;
}

/** Ordnung von g modulo p (g nicht durch p teilbar). */
export const order = (g: number, p: number): number => powersOf(g, p).length;

/** Verschiedene Primteiler von n. */
export function primeFactors(n: number): number[] {
  const out: number[] = [];
  let m = n;
  for (let d = 2; d * d <= m; d++) {
    if (m % d !== 0) continue;
    out.push(d);
    while (m % d === 0) m /= d;
  }
  if (m > 1) out.push(m);
  return out;
}

/** g ist Erzeuger modulo p (p prim), wenn g^((p−1)/q) für keinen Primteiler q von p − 1 gleich 1 ist. */
export const isGenerator = (g: number, p: number): boolean => g % p !== 0 && primeFactors(p - 1).every((q) => modPow(g, (p - 1) / q, p) !== 1);

export const generators = (p: number): number[] => Array.from({ length: p - 2 }, (_, i) => i + 2).filter((g) => isGenerator(g, p));

export function smallestGenerator(p: number): number {
  for (let g = 2; g < p; g++) if (isGenerator(g, p)) return g;
  return p - 1;
}

/* ------------------------------------------------------------------ */
/* Werte aus Reglern und Links                                         */
/* ------------------------------------------------------------------ */

export interface Setup {
  p: number;
  g: number;
  a: number;
  b: number;
}

const whole = (x: unknown, lo: number, hi: number, otherwise: number): number => {
  const v = Number(x);
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : otherwise;
};

/** p nur aus der Primzahlliste, sonst der Standardwert. */
export const readPrime = (x: unknown): number => (PRIMES as readonly number[]).find((p) => p === Number(x)) ?? DEFAULT_P;

/** Kaputte Links abfangen: 1 < g < p und 1 ≤ a, b ≤ p − 2. */
export function normalize(raw: { p: unknown; g: unknown; a: unknown; b: unknown }): Setup {
  const p = readPrime(raw.p);
  return { p, g: whole(raw.g, 2, p - 1, 2), a: whole(raw.a, 1, p - 2, 1), b: whole(raw.b, 1, p - 2, 1) };
}

/** Geheimzahl auf 1 … p − 2 begrenzen. */
export const secret = (x: unknown, p: number): number => whole(x, 1, p - 2, 1);

/* ------------------------------------------------------------------ */
/* Tausch, Angriff, Mann in der Mitte                                  */
/* ------------------------------------------------------------------ */

export interface Exchange extends Setup {
  A: number;
  B: number;
  /** Alices Schlüssel B^a mod p. */
  KA: number;
  /** Bobs Schlüssel A^b mod p. */
  KB: number;
}

export function exchange(s: Setup): Exchange {
  const A = modPow(s.g, s.a, s.p);
  const B = modPow(s.g, s.b, s.p);
  return { ...s, A, B, KA: modPow(B, s.a, s.p), KB: modPow(A, s.b, s.p) };
}

/** Kleinster Exponent x ≥ 1 mit g^x mod p = y; `null`, wenn y nie erreicht wird. */
export function discreteLog(g: number, y: number, p: number): number | null {
  let v = 1;
  for (let x = 1; x < p; x++) {
    v = (v * g) % p;
    if (v === y) return x;
    if (v === 1) break;
  }
  return null;
}

/** Größen der Angriffsansicht; `eigen` nimmt die eingestellten Zahlen. */
export const ATTACK_SIZES = ['101', '1009', '10007', '100003', '1000003'] as const;
export type AttackSize = 'eigen' | (typeof ATTACK_SIZES)[number];

export interface Attack {
  p: number;
  g: number;
  A: number;
  B: number;
  /** Gefundener Exponent = Zahl der Versuche. */
  x: number;
  /** Damit berechneter Schlüssel. */
  K: number;
}

/** Feste, erfundene Geheimzahlen für die größeren Primzahlen. */
export function attackSetup(size: AttackSize, own: Setup): Setup {
  if (size === 'eigen') return own;
  const p = Number(size);
  return { p, g: smallestGenerator(p), a: 1 + ((Math.floor(p * 0.62) + 7) % (p - 2)), b: 1 + ((Math.floor(p * 0.29) + 3) % (p - 2)) };
}

const cache = new Map<string, Attack>();

/** Eve kennt p, g, A, B und probiert x = 1, 2, 3, … (gemerkt, weil mehrfach gebraucht). */
export function attack(size: AttackSize, own: Setup): Attack {
  const s = attackSetup(size, own);
  const key = `${s.p},${s.g},${s.a},${s.b}`;
  const known = cache.get(key);
  if (known) return known;
  const A = modPow(s.g, s.a, s.p);
  const B = modPow(s.g, s.b, s.p);
  // A liegt in den Potenzen von g, also wird immer ein x gefunden
  const x = discreteLog(s.g, A, s.p)!;
  const result = { p: s.p, g: s.g, A, B, x, K: modPow(B, x, s.p) };
  if (cache.size > 200) cache.clear();
  cache.set(key, result);
  return result;
}

export interface Middle extends Exchange {
  /** Mallorys Geheimzahlen gegenüber Alice (c) und Bob (d). */
  c: number;
  d: number;
  /** Mallorys Zahl an Alice bzw. an Bob. */
  toAlice: number;
  toBob: number;
  /** Alices Schlüssel (den sie mit Mallory teilt) und Bobs Schlüssel. */
  alice: number;
  bob: number;
  /** Dieselben Schlüssel, von Mallory berechnet. */
  malloryAlice: number;
  malloryBob: number;
}

export function middle(s: Setup, c: number, d: number): Middle {
  const e = exchange(s);
  const toAlice = modPow(s.g, c, s.p);
  const toBob = modPow(s.g, d, s.p);
  return {
    ...e,
    c,
    d,
    toAlice,
    toBob,
    alice: modPow(toAlice, s.a, s.p),
    bob: modPow(toBob, s.b, s.p),
    malloryAlice: modPow(e.A, c, s.p),
    malloryBob: modPow(e.B, d, s.p),
  };
}

/* ------------------------------------------------------------------ */
/* Farbmischbild                                                       */
/* ------------------------------------------------------------------ */

/** Anteile: gemeinsame Farbe, Alices und Bobs Geheimfarbe. */
export interface Recipe {
  g: number;
  a: number;
  b: number;
}

export const addRecipes = (x: Recipe, y: Recipe): Recipe => ({ g: x.g + y.g, a: x.a + y.a, b: x.b + y.b });
export const recipeEquals = (x: Recipe, y: Recipe): boolean => x.g * (y.g + y.a + y.b) === y.g * (x.g + x.a + x.b) && x.a * (y.g + y.a + y.b) === y.a * (x.g + x.a + x.b) && x.b * (y.g + y.a + y.b) === y.b * (x.g + x.a + x.b);

export const PURE_G: Recipe = { g: 1, a: 0, b: 0 };
export const PURE_A: Recipe = { g: 0, a: 1, b: 0 };
export const PURE_B: Recipe = { g: 0, a: 0, b: 1 };
/** Mischungen, die über die Leitung gehen. */
export const MIX_A = addRecipes(PURE_G, PURE_A);
export const MIX_B = addRecipes(PURE_G, PURE_B);
/** Alice: Bobs Mischung plus eigene Farbe; Bob entsprechend. */
export const KEY_ALICE = addRecipes(MIX_B, PURE_A);
export const KEY_BOB = addRecipes(MIX_A, PURE_B);
/** Eves bester Versuch: beide Mischungen zusammenschütten (zwei Teile gemeinsame Farbe). */
export const EVE_TRY = addRecipes(MIX_A, MIX_B);

export type Rgb = [number, number, number];

/**
 * Mischt wie Farben aus Dosen (subtraktiv): gewichtetes geometrisches Mittel
 * je Kanal. Das ist ein vereinfachtes Modell, keine Farbmetrik.
 */
export function mixPaint(colors: readonly Rgb[], weights: readonly number[]): Rgb {
  const total = weights.reduce((s, w) => s + w, 0);
  return [0, 1, 2].map((ch) => {
    const log = colors.reduce((s, c, i) => s + weights[i]! * Math.log(Math.max(0.07, Math.min(1, c[ch]! / 255))), 0);
    return Math.round(255 * Math.exp(total ? log / total : 0));
  }) as Rgb;
}

/** Namen der wählbaren Farben (Nummer der Reihenfarbe im Farbschema). */
export const PAINTS = [
  { id: 'blau', series: 0, name: txt('Blau', 'blue') },
  { id: 'pink', series: 1, name: txt('Pink', 'pink') },
  { id: 'gruen', series: 2, name: txt('Grün', 'green') },
  { id: 'orange', series: 3, name: txt('Orange', 'orange') },
  { id: 'lila', series: 4, name: txt('Lila', 'purple') },
  { id: 'tuerkis', series: 5, name: txt('Türkis', 'turquoise') },
] as const;
export type PaintId = (typeof PAINTS)[number]['id'];
export const paintOf = (id: unknown, fallback: PaintId) => PAINTS.find((x) => x.id === id) ?? PAINTS.find((x) => x.id === fallback)!;

/* ------------------------------------------------------------------ */
/* Schreibweisen                                                       */
/* ------------------------------------------------------------------ */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (n: number): string =>
  String(n)
    .split('')
    .map((c) => SUP[Number(c)] ?? c)
    .join('');

/** „5⁶ mod 23“ */
export const power = (base: number, exp: number, p: number): string => `${base}${sup(exp)} mod ${p}`;

/** Rechenweg des schnellen Potenzierens in einer Zeile. */
export function chainOf(base: number, exp: number, p: number): string {
  return squareMultiply(base, exp, p)
    .steps.slice(1)
    .map((s) => {
      const sq = `${s.before}² mod ${p} = ${s.squared}`;
      return s.bit ? `${sq}, · ${base} mod ${p} = ${s.after}` : sq;
    })
    .join('; ');
}
