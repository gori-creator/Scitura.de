/**
 * Tests zum Rechnen mit Resten (src/sim-core/info/crypto/modular.ts):
 * Potenzieren, Euklid, Inverse, kleine Schlüsselpaare, Probedivision.
 */
import { describe, expect, it } from 'vitest';
import { applyKey, egcd, gcdBig, isSmallPrime, modInverse, powerSteps, powMod, smallestFactor, smallKeyPair } from '../src/sim-core/info';

/** Unabhängig gerechnet: einfach n-mal multiplizieren. */
const slowPow = (b: number, e: number, n: number) => {
  let r = 1 % n;
  for (let i = 0; i < e; i++) r = (r * b) % n;
  return r;
};

describe('Potenzieren mit Rest', () => {
  it('stimmt mit wiederholtem Multiplizieren überein', () => {
    for (const n of [1, 2, 7, 22, 33, 55, 85]) for (let b = 0; b < 12; b++) for (let e = 0; e < 15; e++) expect(powMod(BigInt(b), BigInt(e), BigInt(n))).toBe(BigInt(slowPow(b, e, n)));
  });
  it('rechnet auch mit großen und negativen Zahlen exakt', () => {
    expect(powMod(2n, 100n, 1000000007n)).toBe(2n ** 100n % 1000000007n);
    expect(powMod(-3n, 3n, 10n)).toBe(3n);
    expect(() => powMod(2n, -1n, 5n)).toThrow(RangeError);
    expect(() => powMod(2n, 3n, 0n)).toThrow(RangeError);
  });
  it('liefert jeden Schritt mit Produkt, Runden und Rest', () => {
    const s = powerSteps(4, 3, 33);
    expect(s.map((x) => [x.before, x.product, x.turns, x.after])).toEqual([
      [1, 4, 0, 4],
      [4, 16, 0, 16],
      [16, 64, 1, 31],
    ]);
    for (let b = 0; b < 85; b += 7) {
      const list = powerSteps(b, 43, 85);
      expect(list).toHaveLength(43);
      list.forEach((x, i) => {
        expect(x.turns * 85 + x.after).toBe(x.before * b);
        expect(x.after).toBe(slowPow(b, i + 1, 85));
      });
    }
  });
});

describe('Euklid und Inverse', () => {
  it('g = a·x + b·y und g teilt beide', () => {
    for (let a = -20n; a <= 20n; a++)
      for (let b = -20n; b <= 20n; b++) {
        const { g, x, y } = egcd(a, b);
        expect(g).toBe(gcdBig(a, b));
        expect(a * x + b * y).toBe(g);
      }
    expect(gcdBig(48n, 36n)).toBe(12n);
  });
  it('findet das Inverse genau dann, wenn teilerfremd', () => {
    for (let n = 2n; n <= 30n; n++)
      for (let a = 0n; a < n; a++) {
        const inv = modInverse(a, n);
        if (gcdBig(a, n) === 1n) expect((a * inv!) % n).toBe(1n);
        else expect(inv).toBeNull();
      }
    expect(modInverse(3n, 0n)).toBeNull();
  });
});

describe('Kleine Schlüsselpaare', () => {
  it('feste Prüfwerte', () => {
    expect(smallKeyPair(3, 11, 3)).toEqual({ p: 3, q: 11, n: 33, phi: 20, e: 3, d: 7 });
    expect(smallKeyPair(61, 53, 17)!.d).toBe(2753);
  });
  it('lehnt ungeeignete Zahlen ab', () => {
    expect(smallKeyPair(3, 3, 3)).toBeNull();
    expect(smallKeyPair(4, 11, 3)).toBeNull();
    expect(smallKeyPair(3, 11, 4)).toBeNull();
    expect(smallKeyPair(3, 11, 1)).toBeNull();
    expect(smallKeyPair(3, 11, 21)).toBeNull();
  });
  it('hin und zurück ergibt für jede Zahl wieder die Nachricht, in beiden Richtungen', () => {
    for (const [p, q, e] of [
      [2, 11, 3],
      [3, 11, 3],
      [5, 11, 3],
      [5, 17, 3],
      [7, 13, 5],
    ] as const) {
      const k = smallKeyPair(p, q, e)!;
      for (let m = 0; m < k.n; m++) {
        expect(applyKey(applyKey(m, k.e, k.n), k.d, k.n)).toBe(m);
        expect(applyKey(applyKey(m, k.d, k.n), k.e, k.n)).toBe(m);
      }
    }
  });
});

describe('Zerlegen durch Probieren', () => {
  it('findet den kleinsten Teiler und zählt die Versuche', () => {
    expect(smallestFactor(33)).toEqual({ factor: 3, tries: 2 });
    expect(smallestFactor(10403)).toEqual({ factor: 101, tries: 51 });
    expect(smallestFactor(2)).toEqual({ factor: 2, tries: 0 });
  });
  it('erkennt Primzahlen wie das Sieb', () => {
    const sieve = new Array<boolean>(500).fill(true);
    for (let i = 2; i * i < 500; i++) if (sieve[i]) for (let k = i * i; k < 500; k += i) sieve[k] = false;
    for (let n = 2; n < 500; n++) expect(isSmallPrime(n)).toBe(sieve[n]);
    for (const x of [-3, 0, 1, 2.5]) expect(isSmallPrime(x)).toBe(false);
  });
});
