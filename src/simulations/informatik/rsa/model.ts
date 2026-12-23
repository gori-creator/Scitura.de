/**
 * Rechenlogik zu „RSA am kleinen Beispiel“ (ohne Zeichnen).
 *
 * Alles ist ein Lernmodell mit winzigen Zahlen und ohne Auffüllen: nicht sicher.
 * Potenzen rechnet der Krypto-Kern mit `bigint`; die Zwischenwerte beim
 * schnellen Potenzieren bleiben kleiner als 10^10 und damit exakt.
 */
import { applyKey, gcdBig, isSmallPrime, smallestFactor, type SmallKeyPair } from '../../../sim-core/info';

export interface Txt {
  de: string;
  en: string;
}

export const txt = (de: string, en: string): Txt => ({ de, en });

/** Grenzen der Eingaben. */
export const P_MAX = 97;
export const E_MAX = 9999;
export const M_MAX = 9999;
export const TEXT_MAX = 14;

/** Ganze Zahl im Bereich; unsinnige Werte fallen auf `other` zurück. */
export function clampInt(x: unknown, lo: number, hi: number, other: number): number {
  const v = typeof x === 'number' ? x : /^-?\d+$/.test(String(x)) ? Number(x) : NaN;
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : other;
}

/** Hochzahl als Unicode-Zeichen für Sätze (dort gibt es kein Hochstellen). */
export const superscript = (n: number | string): string => String(n).replace(/[0-9]/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]!);

/* ------------------------------------------------------------------ */
/* Schlüssel                                                           */
/* ------------------------------------------------------------------ */

export type KeyProblem = 'p-not-prime' | 'q-not-prime' | 'equal' | 'too-small' | 'e-range' | 'e-not-coprime';

export interface KeyCheck {
  p: number;
  q: number;
  e: number;
  /** n und φ(n) sind auch bei Fehlern berechnet (bei p = q falsch, darum der Abbruch). */
  n: number;
  phi: number;
  problem: KeyProblem | null;
  /** Bei `…-not-prime`: kleinster Teiler; bei `e-not-coprime`: ggT(e, φ). */
  detail: number;
  /** Nur bei gültiger Wahl. */
  key: SmallKeyPair | null;
}

export const gcd = (a: number, b: number): number => Number(gcdBig(BigInt(a), BigInt(b)));

/** Alle erlaubten Primzahlen 2 … 97. */
export const PRIMES: readonly number[] = Array.from({ length: P_MAX - 1 }, (_, i) => i + 2).filter(isSmallPrime);

/** Alle e mit 1 < e < φ und ggT(e, φ) = 1 (höchstens `limit`). */
export function allowedE(phi: number, limit = Infinity): number[] {
  const out: number[] = [];
  for (let e = 2; e < phi && out.length < limit; e++) if (gcd(e, phi) === 1) out.push(e);
  return out;
}

export function checkKey(p: number, q: number, e: number): KeyCheck {
  const base = { p, q, e, n: p * q, phi: (p - 1) * (q - 1), key: null as SmallKeyPair | null, detail: 0 };
  if (!isSmallPrime(p)) return { ...base, problem: 'p-not-prime', detail: p >= 2 ? smallestFactor(p).factor : 0 };
  if (!isSmallPrime(q)) return { ...base, problem: 'q-not-prime', detail: q >= 2 ? smallestFactor(q).factor : 0 };
  if (p === q) return { ...base, problem: 'equal' };
  if (allowedE(base.phi, 1).length === 0) return { ...base, problem: 'too-small' };
  if (!(e > 1 && e < base.phi)) return { ...base, problem: 'e-range' };
  const g = gcd(e, base.phi);
  if (g !== 1) return { ...base, problem: 'e-not-coprime', detail: g };
  const { d } = euclidTable(e, base.phi);
  return { ...base, problem: null, key: { p, q, n: base.n, phi: base.phi, e, d: d! } };
}

/** Eine Zeile der Tabelle: Rest r = t · e (mod φ). */
export interface EuclidRow {
  r: number;
  /** Quotient, mit dem die nächste Zeile entsteht; `null` in der ersten und letzten Zeile. */
  q: number | null;
  t: number;
}

export interface EuclidRun {
  rows: EuclidRow[];
  /** ggT(e, φ). */
  gcd: number;
  /** Inverses von e (zwischen 1 und φ − 1) oder `null`, wenn nicht teilerfremd. */
  d: number | null;
  /** Ist t in der entscheidenden Zeile negativ, wird φ addiert. */
  added: boolean;
}

/**
 * Erweiterter euklidischer Algorithmus in der Schulform: Zeile 0 (φ, t = 0),
 * Zeile 1 (e, t = 1), dann jeweils Zeile i+1 = Zeile i−1 minus q · Zeile i.
 * Ende, wenn der Rest 0 ist; der letzte Rest davor ist der ggT.
 */
export function euclidTable(e: number, phi: number): EuclidRun {
  const rows: EuclidRow[] = [
    { r: phi, q: null, t: 0 },
    { r: e, q: null, t: 1 },
  ];
  while (rows[rows.length - 1]!.r !== 0) {
    const a = rows[rows.length - 2]!;
    const b = rows[rows.length - 1]!;
    const q = Math.floor(a.r / b.r);
    b.q = q;
    rows.push({ r: a.r - q * b.r, q: null, t: a.t - q * b.t });
  }
  const last = rows[rows.length - 2]!;
  const added = last.t < 0;
  return { rows, gcd: last.r, d: last.r === 1 ? (added ? last.t + phi : last.t) : null, added: last.r === 1 && added };
}

/* ------------------------------------------------------------------ */
/* Ver- und Entschlüsseln                                              */
/* ------------------------------------------------------------------ */

export interface CryptRun {
  m: number;
  /** m^e mod n */
  c: number;
  /** c^d mod n */
  back: number;
  /** Was herauskommt, wenn jemand den öffentlichen Schlüssel zum Entschlüsseln nimmt. */
  wrong: number;
  /** m < n: nur dann kommt die Zahl zurück. */
  fits: boolean;
}

export function cryptRun(key: SmallKeyPair, m: number): CryptRun {
  const c = applyKey(m, key.e, key.n);
  return { m, c, back: applyKey(c, key.d, key.n), wrong: applyKey(c, key.e, key.n), fits: m < key.n };
}

/** Nur Großbuchstaben A bis Z; Umlaute und ß werden ersetzt. */
export function cleanText(s: string): string {
  return String(s)
    .toUpperCase()
    .replace(/Ä/g, 'AE')
    .replace(/Ö/g, 'OE')
    .replace(/Ü/g, 'UE')
    .replace(/ẞ/g, 'SS')
    .replace(/[^A-Z]/g, '')
    .slice(0, TEXT_MAX);
}

/** A = 1 … Z = 26. */
export const letterNumber = (c: string): number => c.charCodeAt(0) - 64;

export interface LetterCode {
  letter: string;
  code: number;
  cipher: number;
  /** Wie oft kommt dieser Buchstabe vor? */
  count: number;
}

export function encryptText(key: SmallKeyPair, text: string): LetterCode[] {
  const letters = [...cleanText(text)];
  return letters.map((letter) => ({
    letter,
    code: letterNumber(letter),
    cipher: applyKey(letterNumber(letter), key.e, key.n),
    count: letters.filter((x) => x === letter).length,
  }));
}

/* ------------------------------------------------------------------ */
/* Schnelles Potenzieren                                               */
/* ------------------------------------------------------------------ */

export interface PowerOp {
  kind: 'sq' | 'mul';
  /** Nummer des Bits (0 = höchstes). */
  bit: number;
  before: number;
  /** Wert, mit dem multipliziert wird (beim Quadrieren `before`). */
  factor: number;
  product: number;
  after: number;
}

export interface FastPower {
  base: number;
  exp: number;
  n: number;
  /** Binärschreibweise des Exponenten. */
  bits: string;
  ops: PowerOp[];
  result: number;
  squares: number;
  multiplications: number;
  /** Multiplikationen beim einzelnen Malnehmen: exp − 1. */
  naive: number;
}

/** base^exp mod n von links nach rechts: erst quadrieren, bei Bit 1 noch multiplizieren. */
export function fastPower(base: number, exp: number, n: number): FastPower {
  const x = Math.max(1, Math.round(exp));
  const bits = x.toString(2);
  const b = base % n;
  const ops: PowerOp[] = [];
  let value = b;
  for (let i = 1; i < bits.length; i++) {
    let product = value * value;
    ops.push({ kind: 'sq', bit: i, before: value, factor: value, product, after: product % n });
    value = product % n;
    if (bits[i] === '1') {
      product = value * b;
      ops.push({ kind: 'mul', bit: i, before: value, factor: b, product, after: product % n });
      value = product % n;
    }
  }
  const squares = ops.filter((o) => o.kind === 'sq').length;
  return { base: b, exp: x, n, bits, ops, result: value, squares, multiplications: ops.length - squares, naive: x - 1 };
}

/* ------------------------------------------------------------------ */
/* Signieren                                                           */
/* ------------------------------------------------------------------ */

export type SignAttack = 'keiner' | 'text' | 'sig' | 'e';

export interface SignRun {
  /** Unterschriebene Zahl. */
  m: number;
  /** Echte Unterschrift m^d mod n. */
  s: number;
  /** Was bei Bob ankommt. */
  gotM: number;
  gotS: number;
  /** s^e mod n */
  check: number;
  valid: boolean;
}

export function signRun(key: SmallKeyPair, m: number, attack: SignAttack): SignRun {
  const value = m % key.n;
  const s = applyKey(value, key.d, key.n);
  let gotM = value;
  let gotS = s;
  if (attack === 'text') gotM = (value + 1) % key.n;
  if (attack === 'sig') gotS = (s + 1) % key.n;
  if (attack === 'e') {
    // Eve kennt nur e: Sie „unterschreibt“ eine neue Zahl mit dem öffentlichen Schlüssel.
    gotM = (value + 1) % key.n;
    gotS = applyKey(gotM, key.e, key.n);
  }
  const check = applyKey(gotS, key.e, key.n);
  return { m: value, s, gotM, gotS, check, valid: check === gotM };
}

/* ------------------------------------------------------------------ */
/* Angriff                                                             */
/* ------------------------------------------------------------------ */

export interface Trial {
  d: number;
  rest: number;
}

/** Größtes n, das hier durch Probedivision zerlegt wird (Lernmodell). */
export const FACTOR_MAX = 200_000_000;

/** Alle Versuche 2, 3, 5, 7, 9 … bis zum ersten Teiler. */
export function trialDivision(n: number): Trial[] {
  const out: Trial[] = [];
  const { tries, factor } = smallestFactor(n);
  if (factor === n) return out;
  for (let d = 2, i = 0; i < tries; d += d === 2 ? 1 : 2, i++) out.push({ d, rest: n % d });
  return out;
}

export interface Factors {
  p: number;
  q: number;
  tries: number;
}

export function factorize(n: number): Factors {
  const { factor, tries } = smallestFactor(n);
  return { p: factor, q: n / factor, tries };
}

/** Feste Ziele neben dem eigenen Schlüssel: n, Exponent e (der kleinste passende). */
export const TARGETS = {
  c: { p: 101, q: 103 },
  m: { p: 1009, q: 1013 },
  g: { p: 10007, q: 10009 },
} as const;

export type TargetId = 'eigen' | keyof typeof TARGETS;

export const TARGET_IDS = ['eigen', 'c', 'm', 'g'] as const satisfies readonly TargetId[];

export interface AttackData {
  n: number;
  e: number;
  p: number;
  q: number;
  phi: number;
  d: number;
  tries: number;
}

export function attackData(target: TargetId, key: SmallKeyPair): AttackData {
  const [p, q] = target === 'eigen' ? [key.p, key.q] : [TARGETS[target].p, TARGETS[target].q];
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  const e = target === 'eigen' ? key.e : allowedE(phi, 1000).find((x) => x >= 17)!;
  const f = factorize(n);
  return { n, e, p: f.p, q: f.q, phi, d: euclidTable(e, phi).d!, tries: f.tries };
}

/* ------------------------------------------------------------------ */
/* Lange Nachrichten                                                   */
/* ------------------------------------------------------------------ */

/** Annahme: 2048-Bit-Schlüssel mit dem üblichen Auffüllen OAEP, 190 Byte je Block. */
export const BLOCK_BYTES = 190;
export const FILE_BYTES = 1_000_000;

export const rsaBlocks = (bytes: number): number => Math.ceil(bytes / BLOCK_BYTES);

/* ------------------------------------------------------------------ */
/* Irrtümer                                                            */
/* ------------------------------------------------------------------ */

/** p = q: Die übliche Formel liefert ein falsches φ; gezählt werden die falsch entschlüsselten m. */
export function equalPrimes(p: number, e: number): { n: number; phiWrong: number; phiTrue: number; d: number; failures: number; example: number; got: number } {
  const n = p * p;
  const phiWrong = (p - 1) * (p - 1);
  const d = euclidTable(e, phiWrong).d!;
  let failures = 0;
  let example = -1;
  let got = 0;
  for (let m = 0; m < n; m++) {
    const back = applyKey(applyKey(m, e, n), d, n);
    if (back !== m) {
      failures++;
      if (example < 0) [example, got] = [m, back];
    }
  }
  return { n, phiWrong, phiTrue: p * (p - 1), d, failures, example, got };
}

/** Kleinstes e ≥ 7, das zu p = q passt. */
export function equalE(p: number): number {
  return allowedE((p - 1) * (p - 1), 500).find((x) => x >= 7) ?? 7;
}
