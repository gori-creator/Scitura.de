import { describe, expect, it } from 'vitest';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import type { ParamDef } from '../src/sim-core/types';
import { fromBase, toBase, valueOfBits, bitsOf } from '../src/sim-core/info';
import binaerzahlen from '../src/simulations/informatik/binaerzahlen';
import {
  BASES,
  MAX_NUMBER,
  TASK_TYPES,
  allowedDigits,
  applyOp,
  baseRows,
  bitAt,
  buildConversion,
  bumpNibble,
  checkAnswer,
  clampToWidth,
  codeFor,
  codeLinesFor,
  codeSnippet,
  digitsSpoken,
  dn,
  hexTable,
  isTenTrap,
  litPlaces,
  makeTask,
  maxValue,
  nibbleInfos,
  opNote,
  parseInput,
  placeTable,
  placeValues,
  problemText,
  remaindersSoFar,
  runningValue,
  setNibble,
  shownDigits,
  shownWithBase,
  sumTerms,
  taskTypeCount,
  toWidth,
  toggleBit,
  toggleSentence,
  type ConvBase,
  type Method,
  type Task,
} from '../src/simulations/informatik/binaerzahlen/model';

const nospace = (s: string) => s.replace(/\s/g, '');

/* ------------------------------------------------------------------ */
describe('Bit-Lampen: Prüfwerte von Hand', () => {
  it('45 = 0010 1101₂ = 2D₁₆ (32 + 8 + 4 + 1)', () => {
    expect(shownDigits(45, 2)).toBe('0010 1101');
    expect(toBase(45, 16)).toBe('2D');
    expect(shownWithBase(45, 2)).toBe('0010 1101₂');
    expect(litPlaces(45, 8)).toEqual([32, 8, 4, 1]);
    expect(sumTerms(45, 8, 'de')).toEqual({ terms: '32 + 8 + 4 + 1', total: '45' });
  });

  it('Grenzen der Bitbreite', () => {
    expect(maxValue(4)).toBe(15);
    expect(maxValue(8)).toBe(255);
    expect(maxValue(16)).toBe(65535);
    expect(MAX_NUMBER).toBe(65535);
    expect(clampToWidth(300, 8)).toBe(255);
    expect(clampToWidth(-5, 8)).toBe(0);
    expect(clampToWidth(15.9, 4)).toBe(15);
    expect(clampToWidth(Number.NaN, 8)).toBe(0);
    expect(toWidth('16')).toBe(16);
    expect(toWidth('4')).toBe(4);
    expect(toWidth('7')).toBe(8);
  });

  it('0, 1 und 255', () => {
    expect(litPlaces(0, 8)).toEqual([]);
    expect(sumTerms(0, 8, 'de').terms).toBe('0');
    expect(litPlaces(1, 8)).toEqual([1]);
    expect(litPlaces(255, 8)).toEqual([128, 64, 32, 16, 8, 4, 2, 1]);
    expect(shownDigits(255, 2)).toBe('1111 1111');
    expect(toBase(255, 16)).toBe('FF');
  });

  it('Stellenwerte von links nach rechts', () => {
    expect(placeValues(8)).toEqual([128, 64, 32, 16, 8, 4, 2, 1]);
    expect(placeValues(4)).toEqual([8, 4, 2, 1]);
    expect(placeValues(16)[0]).toBe(32768);
    expect(placeValues(16)).toHaveLength(16);
  });

  it('das linke Bit ist das größte: 128 = 1000 0000₂', () => {
    expect(bitAt(128, 8, 0)).toBe(1);
    expect(bitAt(128, 8, 7)).toBe(0);
    expect(bitAt(1, 8, 7)).toBe(1);
    expect(bitAt(1, 8, 0)).toBe(0);
  });

  it('Bits antippen: Umschalten zweimal ist die Identität, alle Zahlen und Breiten', () => {
    for (const w of [4, 8]) {
      for (let n = 0; n <= maxValue(w); n++) {
        for (let i = 0; i < w; i++) {
          const once = toggleBit(n, w, i);
          expect(once).not.toBe(n);
          expect(once).toBeGreaterThanOrEqual(0);
          expect(once).toBeLessThanOrEqual(maxValue(w));
          expect(toggleBit(once, w, i)).toBe(n);
        }
      }
    }
    expect(toggleBit(0, 16, 0)).toBe(32768);
    expect(toggleBit(65535, 16, 15)).toBe(65534);
  });

  it('bitAt stimmt mit bitsOf und valueOfBits überein', () => {
    for (let n = 0; n <= 255; n++) {
      const bits = bitsOf(n, 8);
      for (let i = 0; i < 8; i++) expect(bitAt(n, 8, i)).toBe(bits[i]);
      expect(valueOfBits(bits)).toBe(n);
    }
  });

  it('führende Nullen ändern den Wert nicht, und mehr Stellen heißen nicht immer größere Zahl', () => {
    expect(fromBase('111', 2)).toBe(fromBase('0000 0111', 2));
    expect(fromBase('1000', 2)).toBeGreaterThan(fromBase('111', 2)!);
    // 6 Stellen können kleiner sein als 3 Stellen in einem anderen System
    expect(fromBase('100000', 2)).toBe(32);
    expect(fromBase('FF', 16)).toBeGreaterThan(fromBase('100000', 2)!);
  });
});

/* ------------------------------------------------------------------ */
describe('Lampen-Aktionen: Überlauf wird angezeigt, nie still abgeschnitten', () => {
  it('+ 1 und − 1', () => {
    expect(applyOp('inc', 45, 8)).toEqual({ value: 46, problem: null });
    expect(applyOp('dec', 45, 8)).toEqual({ value: 44, problem: null });
    expect(applyOp('inc', 255, 8)).toEqual({ value: 0, problem: 'overflow' });
    expect(applyOp('dec', 0, 8)).toEqual({ value: 255, problem: 'underflow' });
    expect(applyOp('inc', 15, 4)).toEqual({ value: 0, problem: 'overflow' });
    expect(applyOp('inc', 65535, 16)).toEqual({ value: 0, problem: 'overflow' });
  });

  it('Schieben nach links verdoppelt, bis das linke Bit herausfällt', () => {
    expect(applyOp('shl', 45, 8)).toEqual({ value: 90, problem: null });
    expect(applyOp('shl', 127, 8)).toEqual({ value: 254, problem: null });
    expect(applyOp('shl', 128, 8)).toEqual({ value: 0, problem: 'overflow' });
    expect(applyOp('shl', 200, 8)).toEqual({ value: 144, problem: 'overflow' });
    for (let n = 0; n < 128; n++) expect(applyOp('shl', n, 8).value).toBe(n * 2);
  });

  it('Schieben nach rechts halbiert und meldet das herausfallende Bit', () => {
    expect(applyOp('shr', 44, 8)).toEqual({ value: 22, problem: null });
    expect(applyOp('shr', 45, 8)).toEqual({ value: 22, problem: 'lostBit' });
    expect(applyOp('shr', 0, 8)).toEqual({ value: 0, problem: null });
    expect(applyOp('clear', 99, 8)).toEqual({ value: 0, problem: null });
  });

  it('+ 1 und − 1 heben sich auf (mit Umlauf an den Rändern)', () => {
    for (const w of [4, 8]) {
      for (let n = 0; n <= maxValue(w); n++) {
        const up = applyOp('inc', n, w);
        expect(applyOp('dec', up.value, w).value).toBe(n);
        expect(up.value).toBeLessThanOrEqual(maxValue(w));
      }
    }
  });

  it('Erklärsätze nennen Überlauf, Unterlauf und die Zahlen, in beiden Sprachen', () => {
    const o = applyOp('inc', 255, 8);
    const note = opNote('inc', 255, o, 8)!;
    expect(note.de).toContain('Überlauf');
    expect(note.de).toContain('255');
    expect(note.en).toContain('Overflow');
    const u = applyOp('dec', 0, 8);
    expect(opNote('dec', 0, u, 8)!.de).toContain('Unterlauf');
    const s = applyOp('shl', 200, 8);
    expect(opNote('shl', 200, s, 8)!.de).toContain('144');
    const r = applyOp('shr', 45, 8);
    expect(opNote('shr', 45, r, 8)!.en).toContain('rounded down');
    expect(opNote('inc', 5, applyOp('inc', 5, 8), 8)).toBeNull();
  });

  it('Satz zum Umschalten', () => {
    expect(toggleSentence(45, 8, 2, 'de')).toBe('Lampe mit Stellenwert 32 ist an. Die Zahl ist 45.');
    expect(toggleSentence(13, 8, 2, 'en')).toBe('Lamp with place value 32 is off. The number is 13.');
  });
});

/* ------------------------------------------------------------------ */
describe('Hexadezimal: Vierergruppen', () => {
  it('45 = 0010 1101 = 2 D', () => {
    const [a, b] = nibbleInfos(45, 8);
    expect(a).toMatchObject({ bitString: '0010', value: 2, hex: '2', terms: [2] });
    expect(b).toMatchObject({ bitString: '1101', value: 13, hex: 'D', terms: [8, 4, 1] });
  });

  it('Zahl der Gruppen je Breite', () => {
    expect(nibbleInfos(0, 4)).toHaveLength(1);
    expect(nibbleInfos(0, 8)).toHaveLength(2);
    expect(nibbleInfos(0, 16)).toHaveLength(4);
  });

  it('CAFE und FF', () => {
    expect(nibbleInfos(51966, 16).map((n) => n.hex).join('')).toBe('CAFE');
    expect(nibbleInfos(255, 8).map((n) => n.hex).join('')).toBe('FF');
    expect(nibbleInfos(51966, 16).map((n) => n.value)).toEqual([12, 10, 15, 14]);
  });

  it('Gruppe setzen und weiterzählen ohne Übertrag', () => {
    expect(setNibble(45, 8, 0, 15)).toBe(0xfd);
    expect(setNibble(45, 8, 1, 0)).toBe(32);
    expect(bumpNibble(0x2f, 8, 1)).toBe(0x20);
    expect(bumpNibble(0x2f, 8, 0)).toBe(0x3f);
    expect(bumpNibble(0, 8, 1, -1)).toBe(0x0f);
    expect(bumpNibble(0xffff, 16, 0)).toBe(0x0fff);
  });

  it('Zusammensetzen ergibt wieder die Zahl (alle 8-Bit-Zahlen)', () => {
    for (let n = 0; n < 256; n++) {
      const hex = nibbleInfos(n, 8).map((g) => g.hex).join('');
      expect(fromBase(hex, 16)).toBe(n);
      const bits = nibbleInfos(n, 8).map((g) => g.bitString).join('');
      expect(fromBase(bits, 2)).toBe(n);
    }
  });

  it('Merktabelle 0 bis F', () => {
    const t = hexTable();
    expect(t).toHaveLength(16);
    expect(t[10]).toEqual({ hex: 'A', bits: '1010', value: 10 });
    expect(t[15]).toEqual({ hex: 'F', bits: '1111', value: 15 });
    expect(t[0]).toEqual({ hex: '0', bits: '0000', value: 0 });
    t.forEach((r, i) => expect(fromBase(r.bits, 2)).toBe(i));
  });

  it('Code-Ansicht: 0b und 0x nur hier, Hex groß, drei Schreibweisen derselben Zahl', () => {
    const lines = codeSnippet(45, 8, 'de');
    expect(lines[0]).toContain('0b0010_1101');
    expect(lines[1]).toContain('0x2D');
    expect(lines[2]).toContain('c = 45');
    expect(lines[3]).toBe('print(a == b and b == c)   # True');
    expect(codeSnippet(51966, 16, 'en')[1]).toContain('0xCAFE');
    expect(codeSnippet(9, 4, 'de')[0]).toContain('0b1001');
    // dieselbe Zahl in allen drei Zeilen
    const bin = /0b([01_]+)/.exec(lines[0]!)![1]!.replace(/_/g, '');
    expect(fromBase(bin, 2)).toBe(45);
  });

  it('keine Präfixe in der Anzeigeform', () => {
    expect(shownWithBase(45, 16)).toBe('2D₁₆');
    expect(shownWithBase(45, 16)).not.toMatch(/0x|0b/);
    expect(shownWithBase(10, 2)).not.toMatch(/0x|0b/);
  });
});

/* ------------------------------------------------------------------ */
describe('Stellenwertsysteme vergleichen', () => {
  it('45 in den Basen 2 bis 16', () => {
    const rows = baseRows(45);
    expect(rows).toHaveLength(15);
    expect(BASES).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    const byBase = Object.fromEntries(rows.map((r) => [r.base, r]));
    expect(byBase[2]!.shown).toBe('0010 1101');
    expect(byBase[2]!.count).toBe(6);
    expect(byBase[3]!.shown).toBe('1200');
    expect(byBase[8]!.shown).toBe('55');
    expect(byBase[10]!.shown).toBe('45');
    expect(byBase[16]!.shown).toBe('2D');
    expect(byBase[16]!.count).toBe(2);
  });

  it('jede Zeile ergibt wieder dieselbe Zahl; mehr Stellen heißt nicht größer', () => {
    for (const n of [0, 1, 2, 10, 45, 255, 1000, 65535]) {
      const rows = baseRows(n);
      for (const r of rows) expect(fromBase(r.shown, r.base)).toBe(n);
      // je größer die Basis, desto weniger (oder gleich viele) Stellen
      for (let i = 1; i < rows.length; i++) expect(rows[i]!.count).toBeLessThanOrEqual(rows[i - 1]!.count);
    }
  });

  it('Stellenwert-Tabelle: 45 zur Basis 2', () => {
    const t = placeTable(45, 2);
    expect(t.map((x) => x.placeValue)).toEqual([32, 16, 8, 4, 2, 1]);
    expect(t.map((x) => x.digit).join('')).toBe('101101');
    expect(t.reduce((a, x) => a + x.value, 0)).toBe(45);
    for (const base of BASES) for (const n of [7, 45, 1234]) expect(placeTable(n, base).reduce((a, x) => a + x.value, 0)).toBe(n);
  });

  it('„10“ ist nicht zehn: nur wenn die Zahl gleich der Basis ist', () => {
    expect(isTenTrap(2, 2)).toBe(true);
    expect(isTenTrap(16, 16)).toBe(true);
    expect(isTenTrap(10, 10)).toBe(true);
    expect(isTenTrap(10, 2)).toBe(false);
    expect(toBase(2, 2)).toBe('10');
    expect(toBase(16, 16)).toBe('10');
    expect(toBase(7, 7)).toBe('10');
  });

  it('Aussprache der Ziffern', () => {
    expect(digitsSpoken('10', 'de')).toBe('eins – null');
    expect(digitsSpoken('10', 'en')).toBe('one – zero');
    expect(digitsSpoken('1A', 'de')).toBe('eins – A');
  });
});

/* ------------------------------------------------------------------ */
describe('Eingabe prüfen', () => {
  it('gültige Eingaben', () => {
    expect(parseInput('45', 10)).toMatchObject({ ok: true, value: 45, digits: '45' });
    expect(parseInput(' 0010 1101 ', 2)).toMatchObject({ ok: true, value: 45 });
    expect(parseInput('2d', 16)).toMatchObject({ ok: true, value: 45, digits: '2D' });
    expect(parseInput('0x2D', 16)).toMatchObject({ ok: true, value: 45 });
    expect(parseInput('0b101101', 2)).toMatchObject({ ok: true, value: 45 });
    expect(parseInput('65535', 10)).toMatchObject({ ok: true, value: 65535 });
    expect(parseInput('FFFF', 16)).toMatchObject({ ok: true, value: 65535 });
  });

  it('ungültige Eingaben nennen den Grund', () => {
    expect(parseInput('', 10)).toEqual({ ok: false, problem: { code: 'empty' } });
    expect(parseInput('   ', 2)).toEqual({ ok: false, problem: { code: 'empty' } });
    expect(parseInput('102', 2)).toEqual({ ok: false, problem: { code: 'digit', ch: '2', base: 2 } });
    expect(parseInput('1G', 16)).toEqual({ ok: false, problem: { code: 'digit', ch: 'G', base: 16 } });
    expect(parseInput('4A', 10)).toEqual({ ok: false, problem: { code: 'digit', ch: 'A', base: 10 } });
    expect(parseInput('65536', 10)).toEqual({ ok: false, problem: { code: 'range' } });
    expect(parseInput('1 0000 0000 0000 0000', 2)).toEqual({ ok: false, problem: { code: 'range' } });
  });

  it('Meldungen in ganzen Sätzen, zweisprachig', () => {
    const bad = parseInput('102', 2);
    if (bad.ok) throw new Error('sollte ungültig sein');
    expect(problemText(bad.problem, 'de')).toContain('„2“');
    expect(problemText(bad.problem, 'de')).toContain('0 und 1');
    expect(problemText(bad.problem, 'en')).toContain('“2”');
    expect(problemText({ code: 'range' }, 'de')).toContain('65.535'.replace('.', '\u202f'));
    expect(problemText({ code: 'empty' }, 'en')).toContain('Enter');
    expect(allowedDigits(16, 'de')).toBe('0 bis 9 und A bis F');
    expect(allowedDigits(10, 'en')).toBe('0 to 9');
  });

  it('Dezimalzahlen mit Tausendertrennung', () => {
    expect(dn(1234, 'de')).toBe('1234');
    expect(dn(65535, 'de')).toBe('65\u202f535');
    expect(dn(65535, 'en')).toBe('65\u202f535');
  });
});

/* ------------------------------------------------------------------ */
describe('Umrechnen Schritt für Schritt: Prüfwerte', () => {
  it('45 dezimal → binär: Restverfahren', () => {
    const c = buildConversion('45', 10, 2, 'stellen')!;
    expect(c.value).toBe(45);
    expect(c.result).toBe('101101');
    expect(c.resultShown).toBe('0010 1101');
    expect(c.plan.kind).toBe('divide');
    if (c.plan.kind !== 'divide') return;
    expect(c.plan.rows.map((r) => [r.dividend, r.quotient, r.remainder])).toEqual([
      [45, 22, 1],
      [22, 11, 0],
      [11, 5, 1],
      [5, 2, 1],
      [2, 1, 0],
      [1, 0, 1],
    ]);
    // Aufgabe, 6 Divisionen, Ergebnis
    expect(c.steps).toHaveLength(8);
    expect(c.steps.map((s) => s.state.shown)).toEqual([0, 1, 2, 3, 4, 5, 6, 6]);
    expect(c.steps.map((s) => s.state.done)).toEqual([false, false, false, false, false, false, false, true]);
    expect(c.steps[1]!.text.de).toBe('45 : 2 = 22 Rest 1.');
    expect(c.steps[6]!.text.de).toContain('1 : 2 = 0 Rest 1.');
    expect(c.steps[6]!.text.de).toContain('letzte Division');
    expect(c.steps[7]!.text.de).toContain('0010 1101₂');
    expect(c.steps[7]!.text.en).toContain('0010 1101₂');
    expect(c.steps[7]!.counters.steps).toBe(6);
    expect(remaindersSoFar(c.plan, 3)).toEqual(['1', '0', '1']);
  });

  it('255 dezimal → hexadezimal', () => {
    const c = buildConversion('255', 10, 16, 'stellen')!;
    expect(c.result).toBe('FF');
    if (c.plan.kind !== 'divide') throw new Error('Restverfahren erwartet');
    expect(c.plan.rows.map((r) => [r.dividend, r.quotient, r.remainder, r.digit])).toEqual([
      [255, 15, 15, 'F'],
      [15, 0, 15, 'F'],
    ]);
    expect(c.steps[1]!.text.de).toBe('255 : 16 = 15 Rest 15 (Ziffer F).');
    expect(c.steps[1]!.text.en).toContain('remainder 15 (digit F)');
  });

  it('0 und 1 sind Randfälle des Restverfahrens', () => {
    const zero = buildConversion('0', 10, 2, 'stellen')!;
    expect(zero.result).toBe('0');
    expect(zero.resultShown).toBe('0000');
    expect(zero.steps).toHaveLength(3);
    expect(zero.steps[1]!.line).toBe(3);
    const one = buildConversion('1', 10, 16, 'stellen')!;
    expect(one.result).toBe('1');
    expect(one.steps[1]!.text.de).toBe('1 : 16 = 0 Rest 1. Der Quotient ist 0: Das war die letzte Division.');
    const max = buildConversion('65535', 10, 2, 'stellen')!;
    expect(max.result).toBe('1'.repeat(16));
    expect(max.resultShown).toBe('1111 1111 1111 1111');
    expect(max.steps).toHaveLength(18);
  });

  it('101101₂ → dezimal mit Horner-Schema: 0, 1, 2, 5, 11, 22, 45', () => {
    const c = buildConversion('101101', 2, 10, 'horner')!;
    if (c.plan.kind !== 'horner') throw new Error('Horner erwartet');
    expect(c.plan.rows.map((r) => r.after)).toEqual([1, 2, 5, 11, 22, 45]);
    expect(c.plan.rows.map((r) => r.before)).toEqual([0, 1, 2, 5, 11, 22]);
    expect(c.steps[3]!.text.de).toBe('2 · 2 + 1 = 5.');
    expect(c.value).toBe(45);
    expect(runningValue(c.plan, 0)).toBe(0);
    expect(runningValue(c.plan, 4)).toBe(11);
    expect(c.steps.at(-1)!.text.de).toContain('45₁₀');
  });

  it('101101₂ → dezimal mit Stellenwertsumme: 32 + 8 + 4 + 1', () => {
    const c = buildConversion('101101', 2, 10, 'stellen')!;
    if (c.plan.kind !== 'sum') throw new Error('Stellenwertsumme erwartet');
    expect(c.plan.rows.map((r) => r.placeValue)).toEqual([32, 16, 8, 4, 2, 1]);
    expect(c.plan.rows.map((r) => r.value)).toEqual([32, 0, 8, 4, 0, 1]);
    expect(c.plan.running).toEqual([32, 32, 40, 44, 44, 45]);
    expect(c.steps[1]!.text.de).toBe('1 · 2⁵ = 1 · 32 = 32. Summe bisher: 32.');
    expect(c.steps.at(-1)!.text.de).toContain('32 + 0 + 8 + 4 + 0 + 1 = 45');
  });

  it('2D₁₆ → dezimal: 2 · 16 + 13 = 45 (Hex-Ziffer D ist eine Zahl)', () => {
    const horner = buildConversion('2D', 16, 10, 'horner')!;
    if (horner.plan.kind !== 'horner') throw new Error();
    expect(horner.plan.rows.map((r) => r.after)).toEqual([2, 45]);
    expect(horner.steps[2]!.text.de).toBe('2 · 16 + 13 (Ziffer D) = 45.');
    const sum = buildConversion('2d', 16, 10, 'stellen')!;
    if (sum.plan.kind !== 'sum') throw new Error();
    expect(sum.plan.rows.map((r) => r.value)).toEqual([32, 13]);
    expect(sum.value).toBe(45);
  });

  it('binär ↔ hexadezimal direkt über Vierergruppen', () => {
    const toHex = buildConversion('10101111', 2, 16, 'stellen')!;
    if (toHex.plan.kind !== 'nibbles') throw new Error();
    expect(toHex.plan.dir).toBe('toHex');
    expect(toHex.plan.rows).toEqual([
      { from: '1010', to: 'A', value: 10, terms: [8, 2] },
      { from: '1111', to: 'F', value: 15, terms: [8, 4, 2, 1] },
    ]);
    expect(toHex.result).toBe('AF');
    expect(toHex.value).toBe(175);
    const padded = buildConversion('101101', 2, 16, 'stellen')!;
    if (padded.plan.kind !== 'nibbles') throw new Error();
    expect(padded.plan.rows.map((r) => r.from)).toEqual(['0010', '1101']);
    expect(padded.result).toBe('2D');
    const toBin = buildConversion('2D', 16, 2, 'stellen')!;
    if (toBin.plan.kind !== 'nibbles') throw new Error();
    expect(toBin.plan.dir).toBe('toBin');
    expect(toBin.plan.rows.map((r) => r.to)).toEqual(['0010', '1101']);
    expect(toBin.resultShown).toBe('0010 1101');
    expect(toBin.steps[2]!.text.de).toContain('Ziffer D hat den Wert 13');
  });

  it('gleiche Systeme: nichts umzurechnen', () => {
    const c = buildConversion('45', 10, 10, 'stellen')!;
    expect(c.plan.kind).toBe('same');
    expect(c.steps).toHaveLength(1);
    expect(c.steps[0]!.text.de).toContain('gleich');
    expect(codeFor(c.plan, 'de')).toEqual([]);
  });

  it('ungültige Eingabe liefert null', () => {
    expect(buildConversion('', 10, 2, 'stellen')).toBeNull();
    expect(buildConversion('12', 2, 10, 'stellen')).toBeNull();
    expect(buildConversion('XY', 16, 10, 'stellen')).toBeNull();
    expect(buildConversion('70000', 10, 2, 'stellen')).toBeNull();
  });
});

/* ------------------------------------------------------------------ */
describe('Umrechnen: Eigenschaften für viele Zahlen', () => {
  const bases: ConvBase[] = [2, 10, 16];
  const methods: Method[] = ['stellen', 'horner'];
  const samples = [...Array.from({ length: 70 }, (_, i) => i), 127, 128, 255, 256, 1000, 4095, 4096, 32767, 32768, 65534, 65535];

  it('hin und zurück ergibt dieselbe Zahl, alle Kombinationen', () => {
    for (const n of samples) {
      for (const from of bases) {
        for (const to of bases) {
          for (const method of methods) {
            const input = toBase(n, from);
            const c = buildConversion(input, from, to, method)!;
            expect(c, `${n} ${from}→${to}`).not.toBeNull();
            expect(c.value).toBe(n);
            expect(c.result).toBe(toBase(n, to));
            const back = buildConversion(c.result, to, from, method)!;
            expect(back.value).toBe(n);
            expect(back.result).toBe(input);
          }
        }
      }
    }
  });

  it('jede Schrittfolge beginnt ohne Zeilen und endet mit dem Ergebnis', () => {
    for (const n of samples) {
      for (const from of bases) {
        for (const to of bases) {
          if (from === to) continue;
          for (const method of methods) {
            const c = buildConversion(toBase(n, from), from, to, method)!;
            const first = c.steps[0]!;
            const last = c.steps.at(-1)!;
            expect(first.state).toEqual({ shown: 0, done: false });
            expect(last.state.done).toBe(true);
            // Zeilen nehmen nie ab und wachsen um höchstens 1 je Schritt
            for (let i = 1; i < c.steps.length; i++) {
              const d = c.steps[i]!.state.shown - c.steps[i - 1]!.state.shown;
              expect(d === 0 || d === 1).toBe(true);
            }
            // jeder Satz ist zweisprachig und nicht leer
            for (const s of c.steps) {
              expect(s.text.de.length).toBeGreaterThan(5);
              expect(s.text.en.length).toBeGreaterThan(5);
            }
            // Ergebnissatz nennt das Ergebnis
            expect(nospace(last.text.de)).toContain(nospace(c.resultShown));
            // Code-Zeilen liegen im Code
            const lines = codeFor(c.plan, 'de');
            for (const s of c.steps) {
              expect(s.line).toBeGreaterThanOrEqual(1);
              expect(s.line).toBeLessThanOrEqual(lines.length);
            }
          }
        }
      }
    }
  });

  it('Zähler zählt genau die Tabellenzeilen', () => {
    for (const n of samples) {
      const c = buildConversion(toBase(n, 10), 10, 2, 'stellen')!;
      if (c.plan.kind !== 'divide') throw new Error();
      expect(c.steps.at(-1)!.counters.steps).toBe(c.plan.rows.length);
      expect(c.plan.rows.length).toBe(Math.max(1, toBase(n, 2).length));
    }
  });

  it('Horner und Stellenwertsumme liefern dasselbe', () => {
    for (const n of samples) {
      for (const b of [2, 16] as const) {
        const h = buildConversion(toBase(n, b), b, 10, 'horner')!;
        const s = buildConversion(toBase(n, b), b, 10, 'stellen')!;
        expect(h.value).toBe(s.value);
        if (h.plan.kind === 'horner' && s.plan.kind === 'sum') {
          expect(h.plan.rows.at(-1)!.after).toBe(s.plan.running.at(-1));
          expect(h.plan.rows.length).toBe(s.plan.rows.length);
        }
      }
    }
  });

  it('führende Nullen, Leerzeichen und Kleinbuchstaben ändern nichts', () => {
    expect(buildConversion('0010 1101', 2, 10, 'horner')!.value).toBe(45);
    expect(buildConversion('002D', 16, 10, 'stellen')!.value).toBe(45);
    expect(buildConversion('0x2d', 16, 10, 'stellen')!.value).toBe(45);
  });

  it('Code der Lehrsprache ist Python-nah und enthält keine 0b/0x-Präfixe außer in Kommentaren', () => {
    for (const kind of ['divide', 'horner', 'sum'] as const) {
      const input = kind === 'divide' ? ['45', 10, 2] : ['101101', 2, 10];
      const c = buildConversion(input[0] as string, input[1] as ConvBase, input[2] as ConvBase, kind === 'horner' ? 'horner' : 'stellen')!;
      const code = codeFor(c.plan, 'de');
      expect(code[0]).toMatch(/^def /);
      const lines = codeLinesFor(c.plan);
      expect(lines.start).toBe(1);
      expect(code[lines.end - 1]).toContain('return');
      expect(code.join('\n')).not.toMatch(/0b|0x/);
    }
    const hexCode = codeFor(buildConversion('2D', 16, 2, 'stellen')!.plan, 'en');
    expect(hexCode[0]).toBe('def hex_to_nibble(v):');
  });
});

/* ------------------------------------------------------------------ */
describe('Aufgaben-Generator', () => {
  const levels = [1, 2] as const;

  it('mindestens zehn Aufgabenarten auf zwei Niveaus', () => {
    expect(TASK_TYPES[1].length).toBeGreaterThanOrEqual(6);
    expect(TASK_TYPES[2].length).toBeGreaterThanOrEqual(6);
    expect(TASK_TYPES[1].length + TASK_TYPES[2].length).toBeGreaterThanOrEqual(10);
    expect(taskTypeCount(1)).toBe(TASK_TYPES[1].length);
    expect(taskTypeCount(2)).toBe(TASK_TYPES[2].length);
    expect(new Set([...TASK_TYPES[1], ...TASK_TYPES[2]]).size).toBe(TASK_TYPES[1].length + TASK_TYPES[2].length);
  });

  it('ist deterministisch: gleiche Nummer, gleiche Aufgabe', () => {
    for (const level of levels) {
      for (let n = 1; n <= 60; n++) {
        const a = makeTask(level, n);
        const b = makeTask(level, n);
        expect(b).toEqual(a);
      }
    }
  });

  it('die erste Runde durchläuft alle Aufgabenarten in fester Reihenfolge', () => {
    for (const level of levels) {
      const types = Array.from({ length: taskTypeCount(level) }, (_, i) => makeTask(level, i + 1).type);
      expect(types).toEqual(TASK_TYPES[level]);
      expect(makeTask(level, taskTypeCount(level) + 1).type).toBe(TASK_TYPES[level][0]);
    }
  });

  it('jede Aufgabe ist lösbar: die richtige Antwort wird akzeptiert', () => {
    for (const level of levels) {
      for (let n = 1; n <= 200; n++) {
        const t = makeTask(level, n);
        expect(t.level).toBe(level);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThanOrEqual(MAX_NUMBER);
        expect(t.base).toBeGreaterThanOrEqual(2);
        expect(t.base).toBeLessThanOrEqual(16);
        expect(t.text.de.length).toBeGreaterThan(10);
        expect(t.text.en.length).toBeGreaterThan(10);
        expect(t.format.de.length).toBeGreaterThan(5);
        const typed = toBase(t.answer, t.base);
        expect(checkAnswer(t, typed), `${t.type} ${n}`).toMatchObject({ status: 'correct', value: t.answer });
        // auch in der Anzeigeform mit Gruppen und tiefgestellter Basis
        expect(checkAnswer(t, t.shown).status, `${t.type} ${n}: ${t.shown}`).toBe('correct');
      }
    }
  });

  it('Rechenweg nennt die richtige Antwort (ohne Leerzeichen gelesen), zweisprachig', () => {
    for (const level of levels) {
      for (let n = 1; n <= 120; n++) {
        const t = makeTask(level, n);
        const expected = toBase(t.answer, t.base);
        for (const lang of ['de', 'en'] as const) {
          const sol = nospace(t.solution[lang]);
          const alt = t.base === 10 ? nospace(dn(t.answer, lang)) : expected;
          expect(sol.includes(expected) || sol.includes(alt), `${t.type} ${n} ${lang}: ${t.solution[lang]}`).toBe(true);
        }
      }
    }
  });

  it('Zahlen im Aufgabentext passen zur Antwort (von Hand gerechnete Zusammenhänge)', () => {
    const grab = (t: Task, suffix: string) => {
      const m = new RegExp(`([0-9A-F ]+)${suffix}`).exec(t.text.de.replace(/\u202f/g, ' '));
      return m ? m[1]!.trim() : null;
    };
    for (let n = 1; n <= 160; n++) {
      for (const level of levels) {
        const t = makeTask(level, n);
        if (t.type === 'bin2dec' || t.type === 'bin2dec8') expect(fromBase(grab(t, '₂')!, 2)).toBe(t.answer);
        if (t.type === 'hex2dec') expect(fromBase(grab(t, '₁₆')!, 16)).toBe(t.answer);
        if (t.type === 'bin2hex') expect(fromBase(grab(t, '₂')!, 2)).toBe(t.answer);
        if (t.type === 'hex2bin') expect(fromBase(grab(t, '₁₆')!, 16)).toBe(t.answer);
        if (t.type === 'nibble2hex') expect(fromBase(grab(t, '₂')!, 2)).toBe(t.answer);
        if (t.type === 'next') expect(fromBase(grab(t, '₂')!, 2)! + 1).toBe(t.answer);
        if (t.type === 'shift') expect(fromBase(grab(t, '₂')!, 2)! * 2).toBe(t.answer);
        if (t.type === 'lamps') expect(valueOfBits(t.lamps!)).toBe(t.answer);
        if (t.type === 'dec2bin' || t.type === 'dec2bin8') expect(t.text.de).toContain(String(t.answer));
        if (t.type === 'dec2baseb') expect(t.text.de).toContain(`Basis ${t.base}`);
        if (t.type === 'baseb2dec') {
          const m = /([0-9A-F]+)([₀-₉]+)/.exec(t.text.de)!;
          const b = Number([...m[2]!].map((c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join(''));
          expect(fromBase(m[1]!, b)).toBe(t.answer);
        }
      }
    }
  });

  it('feste Prüfwerte der Rechenaufgaben', () => {
    const find = (level: 1 | 2, type: string) => {
      for (let n = 1; n <= 400; n++) {
        const t = makeTask(level, n);
        if (t.type === type) return t;
      }
      throw new Error(type);
    };
    for (let n = 1; n <= 300; n++) {
      const count = makeTask(1, n);
      if (count.type === 'count') expect(count.answer).toBe(2 ** Number(/mit (\d+) Bit/.exec(count.text.de)![1]));
      if (count.type === 'maxval') expect(count.answer).toBe(2 ** Number(/mit (\d+) Bit/.exec(count.text.de)![1]) - 1);
      const hd = makeTask(1, n);
      if (hd.type === 'hexdigit') expect(hd.answer).toBe('0123456789ABCDEF'.indexOf(/Hexadezimalziffer ([A-F])/.exec(hd.text.de)![1]!));
      const bits = makeTask(2, n);
      if (bits.type === 'bitsneeded') {
        const value = Number(/Zahl (\d+)/.exec(bits.text.de.replace(/\u202f/g, ''))![1]);
        expect(2 ** (bits.answer - 1)).toBeLessThanOrEqual(value);
        expect(value).toBeLessThan(2 ** bits.answer);
      }
      if (bits.type === 'placevalue') expect(bits.answer).toBe(2 ** Number(/Stelle (\d+)/.exec(bits.text.de)![1]));
      if (bits.type === 'maxhex') expect(bits.answer).toBe(16 ** Number(/mit (\d+) Hexadezimalziffern/.exec(bits.text.de)![1]) - 1);
    }
    expect(find(1, 'count').shown).toMatch(/₁₀$/);
    expect(find(2, 'hex2bin').shown).toMatch(/₂$/);
    expect(find(2, 'dec2hex').shown).toMatch(/₁₆$/);
  });

  it('Aufgaben ändern sich mit der Nummer (Zahlen wiederholen sich nicht ständig)', () => {
    for (const level of levels) {
      const texts = new Set(Array.from({ length: 100 }, (_, i) => makeTask(level, i + 1).text.de));
      expect(texts.size).toBeGreaterThan(40);
    }
  });

  it('Niveau 2 ist schwerer: größere Zahlen im Mittel', () => {
    const avg = (level: 1 | 2) => Array.from({ length: 80 }, (_, i) => makeTask(level, i + 1).answer).reduce((a, b) => a + b, 0) / 80;
    expect(avg(2)).toBeGreaterThan(avg(1));
  });

  it('Lampenaufgabe zeigt acht Bits, höchstwertiges zuerst', () => {
    const t = makeTask(1, 3);
    expect(t.type).toBe('lamps');
    expect(t.lamps).toHaveLength(8);
    expect(t.lamps![0]).toBe(0);
    expect(valueOfBits(t.lamps!)).toBe(t.answer);
  });
});

/* ------------------------------------------------------------------ */
describe('Antwortprüfung', () => {
  const base = (over: Partial<Task>): Task => ({
    type: 'test',
    level: 1,
    text: { de: 'x', en: 'x' },
    base: 2,
    answer: 45,
    format: { de: 'f', en: 'f' },
    solution: { de: 's', en: 's' },
    shown: '0010 1101₂',
    ...over,
  });

  it('Leerzeichen, Unterstriche und führende Nullen sind egal', () => {
    const t = base({});
    for (const s of ['101101', '0010 1101', ' 10 1101 ', '0010_1101', '00101101', '1 0 1 1 0 1']) {
      expect(checkAnswer(t, s).status, s).toBe('correct');
    }
  });

  it('Präfix und tiefgestellte Basis werden toleriert', () => {
    const t = base({});
    expect(checkAnswer(t, '0b101101').status).toBe('correct');
    expect(checkAnswer(t, '0B101101').status).toBe('correct');
    expect(checkAnswer(t, '0010 1101₂').status).toBe('correct');
    const hex = base({ base: 16 });
    expect(checkAnswer(hex, '2D').status).toBe('correct');
    expect(checkAnswer(hex, '2d').status).toBe('correct');
    expect(checkAnswer(hex, '0x2D').status).toBe('correct');
    expect(checkAnswer(hex, '0X2d').status).toBe('correct');
    expect(checkAnswer(hex, '2D₁₆').status).toBe('correct');
    expect(checkAnswer(hex, ' 2 D ').status).toBe('correct');
  });

  it('falsche Basis als Index ist ungültig und erklärt', () => {
    const t = base({});
    const v = checkAnswer(t, '101101₁₀');
    expect(v.status).toBe('invalid');
    if (v.status === 'invalid') {
      expect(v.reason.de).toContain('Basis 10');
      expect(v.reason.en).toContain('base 10');
    }
  });

  it('falsche Ziffern sind ungültig, nicht nur falsch', () => {
    const t = base({});
    const two = checkAnswer(t, '10211');
    expect(two.status).toBe('invalid');
    if (two.status === 'invalid') expect(two.reason.de).toContain('„2“');
    const letter = checkAnswer(t, '2D');
    expect(letter.status).toBe('invalid');
    const hex = base({ base: 16 });
    const g = checkAnswer(hex, '2G');
    expect(g.status).toBe('invalid');
    if (g.status === 'invalid') expect(g.reason.en).toContain('A to F');
    expect(checkAnswer(hex, '0xZZ').status).toBe('invalid');
    expect(checkAnswer(base({ base: 10, answer: 45 }), '4A').status).toBe('invalid');
  });

  it('leere Eingabe ist ungültig', () => {
    expect(checkAnswer(base({}), '').status).toBe('invalid');
    expect(checkAnswer(base({}), '   ').status).toBe('invalid');
    expect(checkAnswer(base({}), ' _ ').status).toBe('invalid');
  });

  it('falsche Zahlen sind falsch, mit Wert', () => {
    const v = checkAnswer(base({}), '101100');
    expect(v).toMatchObject({ status: 'wrong', value: 44 });
    expect(checkAnswer(base({ base: 10, answer: 45 }), '46').status).toBe('wrong');
  });

  it('umgekehrte Ziffern bekommen den Hinweis zum Restverfahren', () => {
    const t = base({ answer: 45 }); // 101101 ist ein Palindrom, daher anderes Beispiel
    expect(checkAnswer(t, '101101').status).toBe('correct');
    const t2 = base({ answer: 22 }); // 10110
    const v = checkAnswer(t2, '01101');
    expect(v.status).toBe('wrong');
    if (v.status === 'wrong') expect(v.hint?.de).toContain('von unten nach oben');
    const t3 = base({ answer: 11 }); // 1011 → 1101
    const w = checkAnswer(t3, '1101');
    expect(w.status).toBe('wrong');
    if (w.status === 'wrong') expect(w.hint?.en).toContain('reverse order');
  });

  it('Dezimalantworten: Tausendertrenner und Abweichung um 1', () => {
    const t = base({ base: 10, answer: 1024, shown: '1024₁₀' });
    expect(checkAnswer(t, '1024').status).toBe('correct');
    expect(checkAnswer(t, '1.024').status).toBe('correct');
    expect(checkAnswer(t, '1,024').status).toBe('correct');
    expect(checkAnswer(t, '1 024').status).toBe('correct');
    expect(checkAnswer(t, '1024₁₀').status).toBe('correct');
    const hi = checkAnswer(t, '1025');
    expect(hi.status === 'wrong' && hi.hint?.de).toContain('zu groß');
    const lo = checkAnswer(t, '1023');
    expect(lo.status === 'wrong' && lo.hint?.de).toContain('zu klein');
    expect(checkAnswer(t, '99999').status).toBe('wrong');
  });

  it('zu große Zahlen führen nicht zum Absturz', () => {
    const t = base({ base: 10 });
    expect(['invalid', 'wrong']).toContain(checkAnswer(t, '9'.repeat(30)).status);
    expect(['invalid', 'wrong']).toContain(checkAnswer(base({}), '1'.repeat(80)).status);
  });
});

/* ------------------------------------------------------------------ */
describe('Beispiele und Parameter', () => {
  const def = binaerzahlen;
  const params = def.params as readonly ParamDef[];
  const byKey = new Map(params.map((p) => [p.key, p]));

  it('Schwerpunkt-Mindestmaße: ≥ 4 Ansichten, ≥ 8 Beispiele', () => {
    const mode = byKey.get('mode');
    expect(mode?.type).toBe('choice');
    if (mode?.type === 'choice') expect(mode.options.length).toBeGreaterThanOrEqual(4);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
  });

  it('Schlüssel kurz, eindeutig, nie mit Unterstrich; Texte zweisprachig', () => {
    const keys = params.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const p of params) {
      expect(p.key).not.toMatch(/^_/);
      expect(p.key.length).toBeLessThanOrEqual(4);
      expect(p.label.de.trim()).not.toBe('');
      expect(p.label.en.trim()).not.toBe('');
      expect(valuesEqual(sanitize(p, p.default), p.default as never)).toBe(true);
    }
    for (const a of def.actions ?? []) {
      expect(a.label.de).not.toBe('');
      expect(a.label.en).not.toBe('');
    }
    const ids = (def.actions ?? []).map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('alle Beispiele setzen nur gültige Werte', () => {
    for (const preset of def.presets!) {
      for (const [key, value] of Object.entries(preset.values)) {
        const p = byKey.get(key);
        expect(p, `${preset.id}: ${key}`).toBeDefined();
        expect(valuesEqual(sanitize(p!, value), value as never), `${preset.id}: ${key}`).toBe(true);
      }
      expect(preset.label.de).not.toBe('');
      expect(preset.label.en).not.toBe('');
    }
  });

  it('Beispiele passen zur Bitbreite und rechnen sauber', () => {
    for (const preset of def.presets!) {
      const v = preset.values as Record<string, string | number>;
      if ((v.mode === 'lampen' || v.mode === 'hex') && v.n !== undefined) {
        expect(Number(v.n)).toBeLessThanOrEqual(maxValue(toWidth(String(v.w ?? '8'))));
      }
      if (v.mode === 'umrechnen') {
        const c = buildConversion(String(v.v), Number(v.from) as ConvBase, Number(v.to) as ConvBase, (v.meth as Method) ?? 'stellen');
        expect(c, preset.id).not.toBeNull();
        expect(c!.steps.length).toBeGreaterThan(2);
        expect(Number(v.st ?? 0)).toBeLessThan(c!.steps.length);
      }
      if (v.mode === 'ueben') {
        const t = makeTask(Number(v.lv) === 2 ? 2 : 1, Number(v.qn));
        expect(checkAnswer(t, toBase(t.answer, t.base)).status).toBe('correct');
      }
      if (v.mode === 'basen') expect(baseRows(Number(v.n)).length).toBe(15);
    }
  });

  it('Beispiele decken alle Ansichten ab', () => {
    const modes = new Set(def.presets!.map((p) => (p.values as { mode?: string }).mode));
    for (const m of ['lampen', 'umrechnen', 'hex', 'basen', 'ueben']) expect(modes.has(m), m).toBe(true);
  });

  it('Beispiel 45: 0010 1101₂ = 2D₁₆ in allen drei Schreibweisen', () => {
    const p = def.presets!.find((x) => x.id === 'hex2d')!;
    const n = Number((p.values as { n: number }).n);
    expect(shownWithBase(n, 2)).toBe('0010 1101₂');
    expect(shownWithBase(n, 16)).toBe('2D₁₆');
    expect(shownWithBase(n, 10)).toBe('45₁₀');
  });
});
