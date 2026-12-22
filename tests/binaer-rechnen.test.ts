/**
 * Rechnen mit Binärzahlen: alle Wertepaare bei 4 und 5 Bit gegen eine
 * unabhängige Referenz (Zeichenketten und BigInt), Stichproben bei 8 und
 * 16 Bit, feste Prüfwerte von Hand, Aufgaben 1–999, Beispiele und
 * kaputte Eingaben.
 */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  addColumns,
  circleAngle,
  clampInt,
  clampValue,
  flagExample,
  flags,
  multiply,
  negate,
  parseBits,
  parseSigned,
  patternOf,
  readSigned,
  shiftLeft,
  shiftRight,
  subtract,
  towardZero,
} from '../src/simulations/informatik/binaer-rechnen/model';
import { PRESETS } from '../src/simulations/informatik/binaer-rechnen/presets';
import { judge, placeSum } from '../src/simulations/informatik/binaer-rechnen/scene-add';
import { placeTerms } from '../src/simulations/informatik/binaer-rechnen/scene-tc';
import { tileFor } from '../src/simulations/informatik/binaer-rechnen/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/binaer-rechnen/strings';
import { answerText, checkTask, makeTask, parseAnswer, TASK_COUNT } from '../src/simulations/informatik/binaer-rechnen/tasks';
import { IMAGES } from '../src/simulations/informatik/binaer-rechnen/tiles';
import sim from '../src/simulations/informatik/binaer-rechnen';

/* ----------------------------- Referenz -------------------------------- */

const bin = (v: number, n: number) => v.toString(2).padStart(n, '0');
/** Addition wie auf Papier mit Zeichenketten. */
function refAdd(x: string, y: string): { result: string; carry: number; carries: number[] } {
  let carry = 0;
  let out = '';
  const carries: number[] = [];
  for (let i = x.length - 1; i >= 0; i--) {
    const ones = [x[i], y[i], String(carry)].filter((c) => c === '1').length;
    out = (ones % 2 === 1 ? '1' : '0') + out;
    carry = ones >= 2 ? 1 : 0;
    carries.push(carry);
  }
  return { result: out, carry, carries };
}
const big = (v: number, n: number) => Number(BigInt.asIntN(n, BigInt(v)));
const bigU = (v: number, n: number) => Number(BigInt.asUintN(n, BigInt(v)));

function pairs(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let a = 0; a < 2 ** n; a++) for (let b = 0; b < 2 ** n; b++) out.push([a, b]);
  return out;
}
function samples(n: number, count: number): [number, number][] {
  const r = seededRandom(n * 101);
  const edge = [0, 1, 2 ** (n - 1) - 1, 2 ** (n - 1), 2 ** n - 2, 2 ** n - 1];
  const out: [number, number][] = edge.flatMap((a) => edge.map((b) => [a, b] as [number, number]));
  for (let i = 0; i < count; i++) out.push([Math.floor(r() * 2 ** n), Math.floor(r() * 2 ** n)]);
  return out;
}
const SETS: [number, [number, number][]][] = [
  [4, pairs(4)],
  [5, pairs(5)],
  [8, samples(8, 800)],
  [16, samples(16, 800)],
];

describe.each(SETS)('%i Bit', (n, list) => {
  it('Addition: Spalten, Überträge und Ergebnis', () => {
    for (const [a, b] of list) {
      const ref = refAdd(bin(a, n), bin(b, n));
      const got = addColumns(a, b, n);
      expect(bin(got.result, n)).toBe(ref.result);
      expect(got.carry).toBe(ref.carry);
      expect(got.columns.map((c) => c.cout)).toEqual(ref.carries);
      expect(got.total).toBe(a + b);
      expect(got.columns.every((c) => c.a + c.b + c.cin === c.sum + 2 * c.cout)).toBe(true);
    }
  });
  it('Carry und Overflow getrennt', () => {
    for (const [a, b] of list) {
      const f = flags(a, b, n);
      expect(f.carry).toBe(a + b >= 2 ** n);
      const exact = big(a, n) + big(b, n);
      expect(f.overflow).toBe(exact !== big(a + b, n));
      expect(f.unsigned.ok).toBe(!f.carry);
      expect(f.signed.ok).toBe(!f.overflow);
      expect(f.signed.stored).toBe(big(a + b, n));
    }
  });
  it('Subtraktion als Addition des Zweierkomplements', () => {
    for (const [a, b] of list) {
      const sa = big(a, n);
      const sb = big(b, n);
      const s = subtract(sa, sb, n);
      expect(s.exact).toBe(sa - sb);
      expect(s.stored).toBe(big(sa - sb, n));
      expect(s.result).toBe(bigU(sa - sb, n));
      expect(s.overflow).toBe(sa - sb !== big(sa - sb, n));
    }
  });
});

describe.each([4, 5, 8, 16])('Gegenzahl und Shift bei %i Bit', (n) => {
  const values = n <= 8 ? Array.from({ length: 2 ** n }, (_, i) => i) : samples(n, 300).map(([a]) => a);
  it('Gegenzahl: umkehren und plus 1', () => {
    for (const p of values) {
      const s = big(p, n);
      const g = negate(s, n);
      expect(g.pattern).toBe(p);
      expect(g.inverted).toBe(2 ** n - 1 - p);
      expect(g.negated).toBe(bigU(-s, n));
      expect(g.isMin).toBe(s === -(2 ** (n - 1)));
      if (!g.isMin) expect(readSigned(g.negated, n)).toBe(-s + 0);
      else expect(readSigned(g.negated, n)).toBe(s);
    }
  });
  it('nur das erste Bit kippen ist nie die Gegenzahl (außer beim Muster 1100…)', () => {
    for (const p of values) {
      const s = big(p, n);
      const g = negate(s, n);
      expect(g.wrongPattern).toBe(p ^ (1 << (n - 1)));
    }
    expect(negate(5, 8).wrongValue).toBe(-123);
  });
  it('links schieben verdoppelt, rechts halbiert', () => {
    for (const p of values) {
      for (let k = 0; k <= n; k++) {
        const l = shiftLeft(p, k, n);
        expect(l.after).toBe(bigU(Number(BigInt(p) << BigInt(k)), n));
        expect(l.lost.length).toBe(k);
        expect(l.unsigned.exact).toBe(p * 2 ** k);
        const logical = shiftRight(p, k, n, false);
        expect(logical.after).toBe(Math.floor(p / 2 ** k));
        const arith = shiftRight(p, k, n, true);
        expect(arith.signed.after).toBe(Number(BigInt(big(p, n)) >> BigInt(k)));
        if (k > 0) expect(arith.carry).toBe((p >> (k - 1)) & 1);
      }
    }
  });
});

describe('Multiplikation', () => {
  it('alle Faktoren 0–63: Teilprodukte und Produkt', () => {
    for (let a = 0; a < 64; a++)
      for (let b = 0; b < 64; b++) {
        const m = multiply(a, b);
        expect(m.product).toBe(Number(BigInt(a) * BigInt(b)));
        expect(m.rows.reduce((s, r) => s + r.value, 0)).toBe(a * b);
        expect(m.rows[m.rows.length - 1]!.total).toBe(a * b);
        expect(m.width).toBeGreaterThanOrEqual(a * b === 0 ? 1 : (a * b).toString(2).length);
        m.rows.forEach((r) => expect(r.bit).toBe((b >> r.i) & 1));
      }
  });
});

describe('Prüfwerte von Hand', () => {
  it('1011 + 0110 = 1 0001', () => {
    const r = addColumns(0b1011, 0b0110, 4);
    expect(r.total).toBe(17);
    expect(r.columns.map((c) => c.cout)).toEqual([0, 1, 1, 1]);
  });
  it('die vier Fälle bei 4 Bit', () => {
    for (const c of [false, true])
      for (const o of [false, true]) {
        for (const n of [4, 8, 16]) {
          const ex = flagExample(c, o, n);
          const f = flags(ex.a, ex.b, n);
          expect([f.carry, f.overflow]).toEqual([c, o]);
        }
      }
  });
  it('Zweierkomplement', () => {
    expect(negate(5, 8).negated).toBe(0b11111011);
    expect(negate(-128, 8).negated).toBe(0b10000000);
    expect(subtract(13, 20, 8).result).toBe(0b11111001);
    expect(subtract(13, 20, 8).stored).toBe(-7);
    expect(placeTerms(133, 8, true)).toBe('−128 + 4 + 1');
    expect(placeTerms(133, 8, false)).toBe('128 + 4 + 1');
    expect(placeTerms(0, 8, true)).toBe('0');
  });
  it('−5 nach rechts: arithmetisch −3, logisch 125', () => {
    expect(shiftRight(251, 1, 8, true).signed.after).toBe(-3);
    expect(shiftRight(251, 1, 8, false).unsigned.after).toBe(125);
    expect(towardZero(-5, 1)).toBe(-2);
    expect(shiftLeft(100, 2, 8).after).toBe(144);
  });
  it('1011 · 0101 = 55', () => {
    expect(multiply(11, 5).product).toBe(0b110111);
  });
  it('Spaltenbewertung beim Selbstrechnen', () => {
    const col = addColumns(1, 1, 4).columns[0]!;
    expect(judge(col, '0', '1')).toBe('ok');
    expect(judge(col, '2', '')).toBe('two');
    expect(judge(col, '1', '1')).toBe('digit');
    expect(judge(col, '0', '0')).toBe('carry');
    expect(judge(col, '1', '0')).toBe('both');
    expect(judge(col, '0', '')).toBe('open');
  });
  it('Stellenwertsumme', () => {
    expect(placeSum(11)).toBe('8 + 2 + 1');
    expect(placeSum(0)).toBe('0');
  });
  it('Kreiswinkel', () => {
    expect(circleAngle(0, 4)).toBe(0);
    expect(circleAngle(4, 4)).toBeCloseTo(Math.PI / 2);
    expect(circleAngle(16, 4)).toBe(0);
  });
});

describe('Kaputte Eingaben', () => {
  it('Werte werden begrenzt', () => {
    expect(clampInt(Number.NaN, 4, 16)).toBe(4);
    expect(clampInt('x', 0, 9)).toBe(0);
    expect(clampInt(7.6, 0, 9)).toBe(8);
    expect(clampValue(1e9, 8, true)).toBe(127);
    expect(clampValue(-1e9, 8, false)).toBe(0);
    expect(patternOf(-1, 8)).toBe(255);
    expect(multiply(999, -4).product).toBe(0);
    expect(shiftLeft(13, 99, 8).after).toBe(0);
    expect(shiftRight(13, -5, 8, true).after).toBe(13);
  });
  it('Antworten lesen', () => {
    expect(parseBits('1010 1111')).toBe(175);
    expect(parseBits('102')).toBeNull();
    expect(parseBits('')).toBeNull();
    expect(parseSigned('−5')).toBe(-5);
    expect(parseSigned('-5')).toBe(-5);
    expect(parseSigned('5,5')).toBeNull();
    expect(parseSigned('−')).toBeNull();
  });
});

describe('Aufgaben 1–999', () => {
  const tasks = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('12 Arten, sechs je Niveau, reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(tasks.slice(0, 12).map((t) => t.kind)).size).toBe(12);
    expect(tasks.slice(0, 12).filter((t) => t.level === 'basic')).toHaveLength(6);
    for (const t of tasks.slice(0, 60)) expect(makeTask(t.n)).toEqual(t);
  });
  it('die Lösung wird angenommen, falsche Antworten nicht', () => {
    for (const t of tasks) {
      expect(checkTask(t, answerText(t)), `Nr. ${t.n}`).toBe('ok');
      expect(checkTask(t, t.type === 'bits' ? (t.answer + 1).toString(2) : String(t.answer + 1))).not.toBe('ok');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });
  it('zweisprachig, mit Bild und ohne doppelte Antworten', () => {
    for (const t of tasks) {
      for (const x of [t.question, t.solution]) expect(x.de && x.en, `Nr. ${t.n}`).toBeTruthy();
      expect(IMAGES).toHaveProperty(tileFor(t).key);
      expect(STRINGS.de).toHaveProperty(tileFor(t).caption);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
      }
      expect(`${t.question.de} ${t.solution.de}`).not.toMatch(/undefined|NaN|\b1 (Stellen|Spalten)\b/);
    }
  });
  it('die Lösung passt zur Rechnung (unabhängig nachgerechnet)', () => {
    for (const t of tasks) {
      const m = t.material;
      if (t.kind === 0 && m.type === 'add') expect(t.answer).toBe(m.a + m.b);
      if (t.kind === 1 && m.type === 'col') {
        const s = m.a + m.b + m.c;
        expect(t.options![t.answer]!.de).toBe(`Ziffer ${s % 2}, Übertrag ${s >= 2 ? 1 : 0}`);
      }
      if (t.kind === 2 && m.type === 'add') expect(t.answer).toBe(refAdd(bin(m.a, 4), bin(m.b, 4)).carries.filter(Boolean).length);
      if (t.kind === 3 && m.type === 'add') expect(t.answer).toBe((m.a + m.b) % 16);
      if (t.kind === 4 && m.type === 'row') expect(t.solution.de).toContain(String(t.answer));
      if (t.kind === 5 && m.type === 'row') expect(t.answer).toBe(255 - m.pattern);
      if (t.kind === 6 && m.type === 'row') expect(t.answer).toBe(bigU(-m.pattern, 8));
      if (t.kind === 7 && m.type === 'row') expect(t.answer).toBe(big(m.pattern, 8));
      if (t.kind === 8 && m.type === 'row') {
        const found = t.question.de.match(/(\d+) − (\d+)/)!;
        expect(m.pattern).toBe(Number(found[2]));
        expect(t.answer).toBe(bigU(Number(found[1]) - Number(found[2]), 8));
      }
      if (t.kind === 9 && m.type === 'add') {
        const c = m.a + m.b >= 16 ? 1 : 0;
        const o = big(m.a, 4) + big(m.b, 4) !== big(m.a + m.b, 4) ? 1 : 0;
        expect(t.options![t.answer]!.de).toBe(`Carry ${c}, Overflow ${o}`);
      }
      if (t.kind === 10 && m.type === 'mul') expect(t.answer).toBe(m.a * m.b);
      if (t.kind === 11 && m.type === 'row') {
        const match = t.question.de.match(/um (\d) Stelle/);
        expect(t.answer).toBe(Math.floor(big(m.pattern, 8) / 2 ** Number(match![1])));
        expect(t.solution.de).toContain('rundet');
      }
    }
  });
  it('in der Vierfeld-Aufgabe kommen alle vier Fälle vor', () => {
    const seen = new Set(tasks.filter((t) => t.kind === 9).map((t) => t.options![t.answer]!.de));
    expect(seen.size).toBe(4);
  });
  it('Nummern außerhalb werden begrenzt, falsche Auswahl ist ungültig', () => {
    expect(makeTask(-3).n).toBe(1);
    expect(makeTask(1e9).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
    const t = makeTask(2);
    expect(parseAnswer(t, '9')).toBeNull();
    expect(parseAnswer(t, '-1')).toBeNull();
  });
});

describe('Simulation und Beispiele', () => {
  const keys = new Set(sim.params.map((p) => p.key));
  it('fünf Ansichten, viele Beispiele', () => {
    const mode = sim.params.find((p) => p.key === 'mode')!;
    expect(mode.type === 'choice' && mode.options.map((o) => o.value)).toEqual(['add', 'over', 'tc', 'shift', 'ueben']);
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it('Beispiele nutzen nur vorhandene, gültige Werte', () => {
    for (const p of PRESETS) {
      const v = p.values as Record<string, unknown>;
      for (const [k, x] of Object.entries(v)) {
        expect(keys.has(k as never), `${p.id}: ${k}`).toBe(true);
        const def = sim.params.find((q) => q.key === k)!;
        if (def.type === 'choice') expect(def.options.map((o) => o.value), `${p.id}: ${k}`).toContain(x);
        if (def.type === 'number') {
          expect(x, `${p.id}: ${k}`).toBeGreaterThanOrEqual(def.min);
          expect(x, `${p.id}: ${k}`).toBeLessThanOrEqual(def.max);
        }
      }
      // Werte passen in die gewählte Breite (sonst würden sie beim Laden gekürzt)
      if (v.mode === 'over') for (const k of ['p', 'q']) expect(clampValue(v[k], v.n as number, v.sg as boolean)).toBe(v[k]);
      if (v.mode === 'add') for (const k of ['x', 'y']) expect(v[k] as number).toBeLessThan(2 ** Number(v.wd));
      if (v.mode === 'tc' && v.tv === 'neg') expect(clampValue(v.v, v.n as number, true)).toBe(v.v);
    }
  });
  it('die Beispiele zeigen, was ihr Name sagt', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, number | boolean | string>;
    const over = (id: string) => {
      const v = get(id);
      return flags(patternOf(v.p as number, v.n as number), patternOf(v.q as number, v.n as number), v.n as number);
    };
    expect([over('carry').carry, over('carry').overflow]).toEqual([true, false]);
    expect([over('ovf').carry, over('ovf').overflow]).toEqual([false, true]);
    expect([over('beides').carry, over('beides').overflow]).toEqual([true, true]);
    expect(over('kilometer').unsigned.stored).toBe(44);
    expect(over('kreis').unsigned.stored).toBe(3);
    expect(negate(get('kleinste').v as number, 8).isMin).toBe(true);
    expect(shiftLeft(get('rausgefallen').z as number, 2, 8).after).toBe(144);
    expect(shiftRight(get('halb').z as number, 1, 8, true).signed.after).toBe(-3);
    expect(multiply(get('mal').mx as number, get('mal').my as number).product).toBe(55);
  });
  it('Schlüssel nie mit _, Texte deutsch und englisch vollständig', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const [k, v] of Object.entries(STRINGS.de)) {
      const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
      expect(holes((STRINGS.en as Record<string, string>)[k]!), k).toBe(holes(v));
    }
  });
  it('jedes Bild hat einen eigenen Dateinamen', () => {
    expect(new Set(Object.values(IMAGES)).size).toBe(Object.keys(IMAGES).length);
  });
});
