import { describe, expect, it } from 'vitest';
import { parseRich } from '../src/simulations/mathematik/potenzgesetze/rich';
import { traps } from '../src/simulations/mathematik/potenzgesetze/traps';

const base = { a: 2, b: 3, sym: false, A: '2', B: '3', S: String };

describe('Potenzgesetze: Darstellung', () => {
  it('nennt nur Ungleichungen als Fehler, die wirklich ungleich sind', () => {
    // 2² · 2² = 2^(2·2) und (2²)² = 2^(2+2): dafür keine Warnzeile
    expect(traps({ ...base, law: 'mul', m: 2, n: 2 })).toEqual(['22 + 22 ≠ 24']);
    expect(traps({ ...base, law: 'powpow', m: 2, n: 2 })).toEqual([]);
    // 2¹ + 2¹ = 2²
    expect(traps({ ...base, law: 'mul', m: 1, n: 1 })).toHaveLength(1);
    expect(traps({ ...base, law: 'prodpow', m: 0, n: 1 })).toEqual([]);
    expect(traps({ ...base, law: 'mul', m: 3, n: 4 })).toHaveLength(2);
  });

  it('setzt Hochzahlen aus Unicode und ^ hoch', () => {
    expect(parseRich('a^(m/n)').map((p) => [p.text, p.level])).toEqual([
      ['a', 0],
      ['m/n', 1],
    ]);
    expect(parseRich('2⁻¹ · a^(2³)').map((p) => [p.text, p.level])).toEqual([
      ['2', 0],
      ['−1', 1],
      [' · a', 0],
      ['2', 1],
      ['3', 2],
    ]);
  });
});
