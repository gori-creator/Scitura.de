/**
 * Rechnen mit Resten für asymmetrische Verfahren: schnelles Potenzieren,
 * erweiterter euklidischer Algorithmus, kleine Schlüsselpaare (RSA mit
 * Übungszahlen) und Faktorisieren durch Probedivision.
 *
 * Alles rechnet mit `bigint` oder prüft, dass Zwischenwerte exakt bleiben.
 * Die kleinen Zahlen sind zum Verstehen da, nicht zum Schützen.
 */

/** Größter gemeinsamer Teiler (nicht negativ). */
export function gcdBig(a: bigint, b: bigint): bigint {
  let [x, y] = [a < 0n ? -a : a, b < 0n ? -b : b];
  while (y) [x, y] = [y, x % y];
  return x;
}

/** Erweiterter euklidischer Algorithmus: g = a · x + b · y. */
export function egcd(a: bigint, b: bigint): { g: bigint; x: bigint; y: bigint } {
  let [r0, r1] = [a, b];
  let [x0, x1] = [1n, 0n];
  let [y0, y1] = [0n, 1n];
  while (r1 !== 0n) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [x0, x1] = [x1, x0 - q * x1];
    [y0, y1] = [y1, y0 - q * y1];
  }
  return r0 < 0n ? { g: -r0, x: -x0, y: -y0 } : { g: r0, x: x0, y: y0 };
}

/** Inverses von a modulo n oder `null`, wenn a und n nicht teilerfremd sind. */
export function modInverse(a: bigint, n: bigint): bigint | null {
  if (n <= 0n) return null;
  const { g, x } = egcd(((a % n) + n) % n, n);
  return g === 1n ? ((x % n) + n) % n : null;
}

/** base^exp mod n (Quadrieren und Multiplizieren); exp ≥ 0, n ≥ 1. */
export function powMod(base: bigint, exp: bigint, n: bigint): bigint {
  if (n <= 0n || exp < 0n) throw new RangeError('powMod: n ≥ 1 und exp ≥ 0 erwartet');
  let result = 1n % n;
  let b = ((base % n) + n) % n;
  for (let e = exp; e > 0n; e >>= 1n) {
    if (e & 1n) result = (result * b) % n;
    b = (b * b) % n;
  }
  return result;
}

/** Ein Schritt beim wiederholten Multiplizieren: `before · base = product`, Rest `after`. */
export interface PowerStep {
  /** Exponent nach diesem Schritt. */
  exp: number;
  before: number;
  product: number;
  after: number;
  /** So oft passt der Modul in das Produkt (volle Runden auf der Uhr). */
  turns: number;
}

/** base^exp mod n durch wiederholtes Multiplizieren, jeder Schritt einzeln (exp ≥ 1, n < 9·10⁷). */
export function powerSteps(base: number, exp: number, n: number): PowerStep[] {
  const steps: PowerStep[] = [];
  let value = 1 % n;
  for (let e = 1; e <= exp; e++) {
    const product = value * base;
    const after = product % n;
    steps.push({ exp: e, before: value, product, after, turns: Math.floor(product / n) });
    value = after;
  }
  return steps;
}

/** Kleinster Teiler ≥ 2 durch Probieren mit 2, 3, 5, 7, 9 …; `tries` zählt die Versuche. */
export function smallestFactor(n: number): { factor: number; tries: number } {
  let tries = 0;
  for (let d = 2; d * d <= n; d += d === 2 ? 1 : 2) {
    tries++;
    if (n % d === 0) return { factor: d, tries };
  }
  return { factor: n, tries };
}

export const isSmallPrime = (n: number): boolean => Number.isInteger(n) && n >= 2 && smallestFactor(n).factor === n;

/** Kleines Schlüsselpaar: öffentlich (n, e), privat d. */
export interface SmallKeyPair {
  p: number;
  q: number;
  n: number;
  phi: number;
  e: number;
  d: number;
}

/** Schlüsselpaar aus zwei verschiedenen Primzahlen und e; `null`, wenn e nicht passt. */
export function smallKeyPair(p: number, q: number, e: number): SmallKeyPair | null {
  if (p === q || !isSmallPrime(p) || !isSmallPrime(q)) return null;
  const phi = (p - 1) * (q - 1);
  if (e <= 1 || e >= phi) return null;
  const d = modInverse(BigInt(e), BigInt(phi));
  return d === null ? null : { p, q, n: p * q, phi, e, d: Number(d) };
}

/** value^key mod n mit gewöhnlichen Zahlen als Ein- und Ausgabe. */
export const applyKey = (value: number, key: number, n: number): number => Number(powMod(BigInt(value), BigInt(key), BigInt(n)));
