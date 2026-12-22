import { describe, expect, it } from 'vitest';
import {
  addBits,
  bitLampLayout,
  bitsOf,
  codeLiteral,
  digitsFromDivision,
  divisionSteps,
  formatBits,
  formatHex,
  fromBase,
  fromTwos,
  groupDigits,
  hornerSteps,
  nibbles,
  placeTerms,
  scaleBytes,
  signedText,
  subscriptNumber,
  toBase,
  toTwos,
  twosRange,
  unsignedRange,
  valueOfBits,
  withBase,
} from '../src/sim-core/info';

describe('toBase / fromBase', () => {
  it('feste Prüfwerte (von Hand gerechnet)', () => {
    expect(toBase(45, 2)).toBe('101101');
    expect(toBase(45, 16)).toBe('2D');
    expect(toBase(255, 16)).toBe('FF');
    expect(toBase(255, 2)).toBe('11111111');
    expect(toBase(0, 2)).toBe('0');
    expect(toBase(100, 8)).toBe('144');
    expect(toBase(47, 16)).toBe('2F');
    expect(fromBase('1011', 2)).toBe(11);
    expect(fromBase('2F', 16)).toBe(47);
    expect(fromBase('2f', 16)).toBe(47);
    expect(fromBase('0x2F', 16)).toBe(47);
    expect(fromBase('0b0010 1101', 2)).toBe(45);
    expect(fromBase('144', 8)).toBe(100);
  });

  it('lehnt ungültige Ziffern und leere Eingaben ab', () => {
    expect(fromBase('102', 2)).toBeNull();
    expect(fromBase('G', 16)).toBeNull();
    expect(fromBase('', 10)).toBeNull();
    expect(fromBase('  ', 10)).toBeNull();
    expect(fromBase('-5', 10)).toBeNull();
  });

  it('wirft bei unzulässiger Basis oder Zahl', () => {
    expect(() => toBase(5, 1)).toThrow();
    expect(() => toBase(5, 17)).toThrow();
    expect(() => toBase(-1, 2)).toThrow();
    expect(() => toBase(1.5, 2)).toThrow();
  });

  it('hin und zurück für alle Basen 2–16 und viele Zahlen', () => {
    for (let base = 2; base <= 16; base++) {
      for (const n of [0, 1, 2, 7, 15, 16, 99, 255, 256, 1000, 65535, 123456789]) {
        expect(fromBase(toBase(n, base), base)).toBe(n);
        expect(Number.parseInt(toBase(n, base), base)).toBe(n);
      }
    }
  });

  it('bleibt im sicheren Zahlenbereich', () => {
    expect(fromBase('1'.repeat(53), 2)).toBe(2 ** 53 - 1);
    expect(fromBase('1'.repeat(54), 2)).toBeNull();
  });
});

describe('Restverfahren und Horner', () => {
  it('45 → 101101₂ mit sechs Divisionen', () => {
    const steps = divisionSteps(45, 2);
    expect(steps.map((s) => [s.dividend, s.quotient, s.remainder])).toEqual([
      [45, 22, 1],
      [22, 11, 0],
      [11, 5, 1],
      [5, 2, 1],
      [2, 1, 0],
      [1, 0, 1],
    ]);
    expect(digitsFromDivision(steps)).toBe('101101');
  });

  it('47 → 2F₁₆, 0 → ein Schritt', () => {
    const steps = divisionSteps(47, 16);
    expect(steps.map((s) => s.digit)).toEqual(['F', '2']);
    expect(digitsFromDivision(steps)).toBe('2F');
    const zero = divisionSteps(0, 2);
    expect(zero).toHaveLength(1);
    expect(digitsFromDivision(zero)).toBe('0');
  });

  it('Restverfahren stimmt mit toBase überein', () => {
    for (let base = 2; base <= 16; base++) for (let n = 0; n < 300; n += 7) expect(digitsFromDivision(divisionSteps(n, base))).toBe(toBase(n, base));
  });

  it('Horner 101101₂ = 45 mit Zwischenwerten 1, 2, 5, 11, 22, 45', () => {
    const steps = hornerSteps('101101', 2)!;
    expect(steps.map((s) => s.after)).toEqual([1, 2, 5, 11, 22, 45]);
    expect(steps[0]!.before).toBe(0);
    expect(hornerSteps('2F', 16)!.map((s) => s.after)).toEqual([2, 47]);
    expect(hornerSteps('12', 2)).toBeNull();
    expect(hornerSteps('', 2)).toBeNull();
  });

  it('Stellenwerte 2D₁₆ = 2·16 + 13·1', () => {
    const t = placeTerms('2D', 16)!;
    expect(t.map((x) => [x.digitValue, x.power, x.placeValue, x.value])).toEqual([
      [2, 1, 16, 32],
      [13, 0, 1, 13],
    ]);
    expect(placeTerms('101101', 2)!.reduce((s, x) => s + x.value, 0)).toBe(45);
    expect(placeTerms('9', 8)).toBeNull();
  });
});

describe('Schreibweise', () => {
  it('Vierergruppen von rechts, führende Nullen bei fester Breite', () => {
    expect(formatBits(45, 8)).toBe('0010 1101');
    expect(formatBits(45)).toBe('10 1101');
    expect(formatBits(5)).toBe('101');
    expect(formatBits(0, 8)).toBe('0000 0000');
    expect(formatBits(65535, 16)).toBe('1111 1111 1111 1111');
    expect(groupDigits('1234567', 3)).toBe('1 234 567');
    expect(groupDigits('1011', 4)).toBe('1011');
  });

  it('Hex groß, Basis tiefgestellt, Präfixe nur im Code', () => {
    expect(formatHex(47)).toBe('2F');
    expect(formatHex(10, 2)).toBe('0A');
    expect(subscriptNumber(16)).toBe('₁₆');
    expect(withBase('1011', 2)).toBe('1011₂');
    expect(withBase('2F', 16)).toBe('2F₁₆');
    expect(withBase('45', 10)).toBe('45₁₀');
    expect(codeLiteral(11, 2)).toBe('0b1011');
    expect(codeLiteral(47, 16)).toBe('0x2F');
    expect(codeLiteral(15, 8)).toBe('0o17');
    expect(codeLiteral(45, 10)).toBe('45');
  });

  it('keine Tausendertrennzeichen in Bit- und Hex-Folgen', () => {
    expect(formatHex(1234567)).not.toMatch(/[.,]/);
    expect(formatBits(1234567)).not.toMatch(/[.,]/);
  });

  it('Bits und Nibbles', () => {
    expect(bitsOf(45, 8)).toEqual([0, 0, 1, 0, 1, 1, 0, 1]);
    expect(bitsOf(256 + 3, 8)).toEqual([0, 0, 0, 0, 0, 0, 1, 1]);
    expect(valueOfBits([1, 0, 1, 1])).toBe(11);
    expect(valueOfBits([])).toBe(0);
    expect(nibbles(0x2d, 8)).toEqual([
      { bits: '0010', value: 2, hex: '2' },
      { bits: '1101', value: 13, hex: 'D' },
    ]);
    expect(nibbles(5, 6).map((n) => n.bits)).toEqual(['0000', '0101']);
  });
});

describe('Zweierkomplement', () => {
  it('Bereiche', () => {
    expect(twosRange(8)).toEqual({ min: -128, max: 127 });
    expect(twosRange(4)).toEqual({ min: -8, max: 7 });
    expect(unsignedRange(8)).toEqual({ min: 0, max: 255 });
  });

  it('Bitmuster und Rückweg', () => {
    expect(toTwos(-1, 8)).toEqual({ pattern: 255, overflow: false });
    expect(toTwos(-128, 8)).toEqual({ pattern: 128, overflow: false });
    expect(toTwos(127, 8)).toEqual({ pattern: 127, overflow: false });
    expect(toTwos(128, 8)).toEqual({ pattern: 128, overflow: true });
    expect(toTwos(-129, 8)).toEqual({ pattern: 127, overflow: true });
    expect(formatBits(toTwos(-5, 8).pattern, 8)).toBe('1111 1011');
    for (let v = -128; v <= 127; v++) expect(fromTwos(toTwos(v, 8).pattern, 8)).toBe(v);
  });

  it('Addition mit Übertrag und Überlauf', () => {
    const a = addBits(100, 50, 8); // 150 > 127
    expect(a.pattern).toBe(150);
    expect(a.overflow).toBe(true);
    expect(a.carry).toBe(false);
    const b = addBits(200, 100, 8); // ohne Vorzeichen 300 > 255
    expect(b.pattern).toBe(44);
    expect(b.carry).toBe(true);
    const c = addBits(-1, 1, 8); // 1111 1111 + 1 = 0, Übertrag, kein Überlauf
    expect(c.pattern).toBe(0);
    expect(c.carry).toBe(true);
    expect(c.overflow).toBe(false);
    const d = addBits(0b0101, 0b0011, 4);
    expect(d.pattern).toBe(0b1000);
    expect(d.carries).toEqual([1, 1, 1, 0]);
    expect(d.overflow).toBe(true); // 5 + 3 = 8 > 7
  });

  it('Minuszeichen', () => {
    expect(signedText(-5)).toBe('−5');
    expect(signedText(7)).toBe('7');
  });
});

describe('Datenmengen', () => {
  it('kB = 1000 B, KiB = 1024 B', () => {
    expect(scaleBytes(1000, 'decimal')).toEqual({ value: 1, unit: 'kB' });
    expect(scaleBytes(1024, 'binary')).toEqual({ value: 1, unit: 'KiB' });
    expect(scaleBytes(1024, 'decimal').unit).toBe('kB');
    expect(scaleBytes(500, 'binary')).toEqual({ value: 500, unit: 'B' });
    expect(scaleBytes(3 * 1024 ** 3, 'binary')).toEqual({ value: 3, unit: 'GiB' });
  });
});

describe('Bit-Lampen-Lage', () => {
  it('acht Lampen in zwei Nibbles, von links nach rechts, nicht überlappend', () => {
    const r = bitLampLayout(0, 0, 800, 100, 8);
    expect(r).toHaveLength(8);
    for (let i = 1; i < 8; i++) expect(r[i]!.x).toBeGreaterThan(r[i - 1]!.x + r[i - 1]!.w);
    const gap = (i: number) => r[i]!.x - (r[i - 1]!.x + r[i - 1]!.w);
    expect(gap(4)).toBeGreaterThan(gap(3));
    expect(r[7]!.x + r[7]!.w).toBeLessThanOrEqual(800.001);
    expect(bitLampLayout(0, 0, 100, 50, 0)).toEqual([]);
  });

  it('Nibble-Grenze von rechts gezählt (6 Bits: 2 + 4)', () => {
    const r = bitLampLayout(0, 0, 600, 80, 6);
    const gap = (i: number) => r[i]!.x - (r[i - 1]!.x + r[i - 1]!.w);
    expect(gap(2)).toBeGreaterThan(gap(1));
    expect(gap(3)).toBeCloseTo(gap(1));
  });
});
