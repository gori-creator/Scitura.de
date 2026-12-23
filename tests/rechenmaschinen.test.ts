/** Tests zur Simulation „Rechenmaschinen der Geschichte“: Jede Maschine muss richtig rechnen. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { EVENTS } from '../src/simulations/informatik/rechenmaschinen/history';
import {
  ABACUS_MAX,
  addSteps,
  beadsUsed,
  binary,
  BITS,
  COUNT_MAX,
  digitAt,
  digitsOf,
  meets,
  NAPIER_MAX,
  napierOf,
  napierRow,
  pathOf,
  readNumber,
  relayAdd,
  relaysOn,
  RESULT_MAX,
  RODS,
  rodsOf,
  SUMMAND_MAX,
  tapBead,
  teethMet,
  turn,
  turnsFor,
  type Drum,
} from '../src/simulations/informatik/rechenmaschinen/model';
import { PRESETS } from '../src/simulations/informatik/rechenmaschinen/presets';
import { abacusMessage, abacusState } from '../src/simulations/informatik/rechenmaschinen/scene-abacus';
import { drumMessage } from '../src/simulations/informatik/rechenmaschinen/scene-drum';
import { napierMessage } from '../src/simulations/informatik/rechenmaschinen/scene-napier';
import { relayMessage, relayState } from '../src/simulations/informatik/rechenmaschinen/scene-relay';
import { timeMessage, yearsBefore } from '../src/simulations/informatik/rechenmaschinen/scene-time';
import { STRINGS } from '../src/simulations/informatik/rechenmaschinen/strings';
import { BASIC, checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/rechenmaschinen/tasks';
import { IMAGES } from '../src/simulations/informatik/rechenmaschinen/tiles';

const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (k: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[k]!, vars) });
const v = tv('de');
/** Kleiner Zufall mit festem Start für viele Stichproben. */
const samples = (n: number, max: number): number[] => Array.from({ length: n }, (_, i) => (i * 7919 + 13 * i * i) % (max + 1));

describe('Ziffern', () => {
  it('liest Stellen und Textfelder', () => {
    expect([0, 1, 2, 3].map((p) => digitAt(2706, p))).toEqual([6, 0, 7, 2]);
    expect(digitsOf(42, 4)).toEqual([0, 0, 4, 2]);
    expect(readNumber(' 123 ', 999)).toBe(123);
    expect(readNumber('99999', 999)).toBe(999);
    for (const bad of ['', 'x', '-3', '1.5', '1e3', null, undefined]) expect(readNumber(bad, 999)).toBe(0);
  });
});

describe('Abakus', () => {
  it('stellt jede Ziffer mit einer Fünfer- und höchstens vier Einerperlen dar', () => {
    for (const n of [...samples(200, ABACUS_MAX), 0, ABACUS_MAX]) {
      const rods = rodsOf(n);
      expect(rods).toHaveLength(RODS);
      expect(rods.reduce((a, r) => a * 10 + (r.five ? 5 : 0) + r.ones, 0)).toBe(n);
      for (const r of rods) expect(r.ones).toBeLessThanOrEqual(4);
    }
    expect(beadsUsed(ABACUS_MAX)).toBe(30);
    expect(beadsUsed(2706)).toBe(2 + 3 + 0 + 2);
  });
  it('bewegt beim Antippen genau die richtigen Perlen', () => {
    expect(tapBead(0, 5, 0)).toBe(5);
    expect(tapBead(5, 5, 0)).toBe(0);
    expect(tapBead(0, 5, 3)).toBe(3);
    // Perle 2 von drei anliegenden: Sie und die darunter gehen weg
    expect(tapBead(3, 5, 2)).toBe(1);
    expect(tapBead(8, 5, 4)).toBe(9);
    expect(tapBead(0, 0, 1)).toBe(100000);
    expect(tapBead(7, 9, 1)).toBe(7);
    for (const n of samples(60, ABACUS_MAX))
      for (let rod = 0; rod < RODS; rod++)
        for (let bead = 0; bead <= 4; bead++) {
          const m = tapBead(n, rod, bead);
          expect(m).not.toBe(n);
          expect(m >= 0 && m <= ABACUS_MAX).toBe(true);
          rodsOf(m).forEach((r, i) => i !== rod && expect(r).toEqual(rodsOf(n)[i]));
        }
  });
  it('addiert Stelle für Stelle mit Übertrag', () => {
    expect(addSteps(358, 467).map((s) => [s.before, s.add, s.sum, s.carry, s.value])).toEqual([
      [8, 7, 15, true, 365],
      [6, 6, 12, true, 425],
      [4, 4, 8, false, 825],
    ]);
    expect(addSteps(999, 1)).toEqual([{ place: 0, before: 9, add: 1, sum: 10, carry: true, value: 1000 }]);
    for (const a of samples(80, ABACUS_MAX - SUMMAND_MAX)) for (const b of [1, 9, 90, 507, SUMMAND_MAX]) expect(addSteps(a, b).at(-1)!.value).toBe(a + b);
  });
  it('erklärt jeden Schritt und verrät verdeckt nichts', () => {
    const msg = (step: number, hidden = false) => abacusMessage(v, { ...abacusState(358, 467, step), hidden });
    expect(msg(0).text).toBe('Der Abakus zeigt 358. Dafür liegen 8 Perlen am Steg an.');
    expect(msg(1).text).toBe('Einer: 8 + 7 = 15. Die 5 bleibt, 1 geht an die nächste Stelle.');
    expect(msg(3).text).toBe('Fertig: 358 + 467 = 825.');
    expect(msg(99)).toEqual(msg(3));
    expect(msg(3, true).text).not.toContain('825');
    expect(abacusMessage(v, { ...abacusState(0, 0, 2), hidden: false }).text).toBe(STRINGS.de.aEmpty);
  });
});

describe('Rechenstäbchen', () => {
  it('rechnet das Beispiel 425 · 6', () => {
    const r = napierRow(425, 6);
    expect(r.cells).toEqual([
      { tens: 2, ones: 4 },
      { tens: 1, ones: 2 },
      { tens: 3, ones: 0 },
    ]);
    expect(r.diagonals.map((d) => d.digit)).toEqual([0, 5, 5, 2]);
  });
  it('ergibt über die Diagonalen immer das Produkt', () => {
    for (const n of [...samples(120, NAPIER_MAX), 1, NAPIER_MAX])
      for (let f = 1; f <= 9; f++) {
        const r = napierRow(n, f);
        expect(r.diagonals.reduce((a, d, k) => a + d.digit * 10 ** k, 0)).toBe(n * f);
        expect(r.diagonals.at(-1)!.sum).toBeLessThan(10);
      }
  });
  it('zerlegt den Faktor in Zeilen', () => {
    const s = napierOf(425, 36);
    expect(s.rows.map((r) => [r.row.factor, r.shift, r.value])).toEqual([
      [6, 0, 2550],
      [3, 1, 12750],
    ]);
    expect(napierOf(7, 20).rows.map((r) => [r.row.factor, r.value])).toEqual([[2, 140]]);
    for (let f = 1; f <= 99; f++) expect(napierOf(987, f).rows.reduce((a, r) => a + r.value, 0)).toBe(987 * f);
  });
  it('meldet je nach Faktor passend', () => {
    const msg = (n: number, f: number, hidden = false) => napierMessage(v, { ...napierOf(n, f), hidden }).text;
    expect(msg(425, 6)).toContain('425 · 6 = 2550');
    expect(msg(425, 36)).toContain('2550 + 12');
    expect(msg(7, 20)).toBe('7 · 20 = 140. Zeile 2 ablesen und eine 0 anhängen.');
    expect(msg(425, 6, true)).not.toContain('2550');
  });
});

describe('Staffelwalze', () => {
  const zero = (setting: number, shift = 0): Drum => ({ setting, shift, result: 0, counter: 0 });
  it('trifft so viele Zähne, wie die Ziffer sagt', () => {
    for (let d = 0; d <= 9; d++) expect(teethMet(d)).toBe(d);
    expect(meets(0, 1)).toBe(false);
  });
  it('multipliziert 34 · 12 mit drei Umdrehungen', () => {
    let d = zero(34);
    d = turn(d, 1)!;
    d = turn(d, 1)!;
    d = turn({ ...d, shift: 1 }, 1)!;
    expect(d).toMatchObject({ result: 408, counter: 12 });
    expect(turnsFor(12)).toBe(3);
    // Rückwärts zieht ab
    expect(turn(d, -1)).toMatchObject({ result: 68, counter: 2 });
  });
  it('ergibt immer Einstellung mal Zählwerk', () => {
    for (const a of samples(30, 999))
      for (const f of [7, 19, 206, 940]) {
        let d = zero(a);
        digitsOf(f)
          .reverse()
          .forEach((k, shift) => {
            for (let i = 0; i < k; i++) d = turn({ ...d, shift }, 1)!;
          });
        expect([d.result, d.counter]).toEqual([a * f, f]);
      }
  });
  it('verweigert Umdrehungen, für die keine Stelle da ist', () => {
    expect(turn(zero(5), -1)).toBeNull();
    expect(turn({ ...zero(1), counter: COUNT_MAX }, 1)).toBeNull();
    expect(turn({ ...zero(999, 2), result: RESULT_MAX }, 1)).toBeNull();
  });
  it('meldet Produkt, Mischung und Sperre', () => {
    const base = { ...zero(34), hidden: false, blocked: false, spin: null };
    expect(drumMessage(v, base).text).toContain('34');
    expect(drumMessage(v, { ...base, result: 408, counter: 12 }).text).toContain('34 · 12 = 408');
    expect(drumMessage(v, { ...base, setting: 5, result: 408, counter: 12 }).text).toContain('geändert');
    expect(drumMessage(v, { ...base, blocked: true }).tone).toBe('no');
    expect(drumMessage(v, { ...base, result: 408, counter: 12, hidden: true }).text).not.toContain('408');
  });
});

describe('Relais-Addierer', () => {
  it('addiert alle Paare von 0 bis 15 richtig', () => {
    for (let a = 0; a < 16; a++)
      for (let b = 0; b < 16; b++) {
        const s = relayAdd(a, b);
        expect(s).toHaveLength(BITS);
        expect(s.reduce((n, q, i) => n + (q.sum << i), 0) + (s[BITS - 1]!.carryOut << BITS)).toBe(a + b);
        for (const q of s) {
          expect(pathOf(q).at(-1)).toBe(q.level);
          expect(q.sum + 2 * q.carryOut).toBe(q.level);
        }
      }
  });
  it('lässt den Übertrag bei 15 + 1 durch alle Stellen wandern', () => {
    expect(relayAdd(15, 1).map((q) => q.carryIn)).toEqual([0, 1, 1, 1]);
    expect(relayAdd(15, 1).every((q) => q.carryOut === 1 && q.sum === 0)).toBe(true);
    expect(relaysOn(15, 1)).toBe(8);
    expect(relaysOn(0, 0)).toBe(0);
    expect(binary(6, BITS)).toBe('0110');
  });
  it('beschreibt die gewählte Stelle', () => {
    const msg = (place: number, hidden = false) => relayMessage(v, { ...relayState(6, 7, place), hidden }).text;
    expect(msg(1)).toBe('2er-Stelle: 1 + 1 + Übertrag 0 = 2. Summe 0, weiter geht Übertrag 1.');
    expect(msg(2)).toContain('1 + 1 + Übertrag 1 = 3');
    expect(msg(2, true)).toBe('Welche Summe hat 0110 + 0111? Rechne von rechts, dann decke auf.');
  });
});

describe('Zeitleiste', () => {
  it('ist nach Jahren geordnet und zweisprachig', () => {
    expect(EVENTS).toHaveLength(12);
    EVENTS.forEach((e, i) => {
      if (i) expect(e.year).toBeGreaterThan(EVENTS[i - 1]!.year);
      expect(IMAGES).toHaveProperty(e.image);
      expect(e.text.de.length).toBeGreaterThan(40);
      expect(e.text.en.length).toBeGreaterThan(40);
      if (e.year > 0) expect(e.when.de).toContain(String(e.year));
    });
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(12);
  });
  it('rechnet Abstände, auch über die Zeitenwende', () => {
    expect(yearsBefore(0)).toBeNull();
    // 300 v. Chr. bis 1617 n. Chr.: Ein Jahr 0 gab es nicht
    expect(yearsBefore(1)).toBe(1916);
    expect(yearsBefore(2)).toBe(6);
    expect(timeMessage(v, { index: 0, hidden: false }).text).toBe(fill(STRINGS.de.zFirst, { n: 'Rechentafel und Abakus' }));
    expect(timeMessage(v, { index: 8, hidden: true }).text).not.toContain('1941');
  });
});

describe('Texte und Beispiele', () => {
  it('hat alle Texte in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
  });
  it('benutzt in Beispielen nur gültige Werte', () => {
    for (const p of PRESETS) {
      const q = p.values as Record<string, string | number>;
      if (q.aa) expect(String(readNumber(q.aa, ABACUS_MAX))).toBe(q.aa);
      if (q.zt) expect(EVENTS.some((e) => e.id === q.zt)).toBe(true);
      if (q.wr) expect(Number(q.wr)).toBe(Number(q.wd) * Number(q.wz));
    }
  });
});

describe('Aufgaben', () => {
  it('nennen wirklich die kleinste Zahl an Umdrehungen', () => {
    // Alle Kombinationen aus Drehungen vor (+) und zurück (−) an drei Stellen
    const best = new Map<number, number>();
    for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) for (let c = 0; c <= 9; c++) best.set(100 * c + 10 * b + a, Math.min(best.get(100 * c + 10 * b + a) ?? 99, Math.abs(a) + Math.abs(b) + c));
    for (let k = 0; k < 60; k += 2) {
      const t = makeTask(k * TASK_COUNT + 9);
      const f = Number(/· (\d+) und/.exec(t.question.de)![1]);
      expect(t.answer, `Faktor ${f}`).toBe(best.get(f));
    }
  });
  it('sind lösbar, eindeutig und in beiden Sprachen vorhanden', () => {
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      for (const s of [t.question, t.solution]) {
        expect(s.de.length).toBeGreaterThan(5);
        expect(s.de + s.en).not.toMatch(/undefined|NaN/);
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer) && t.answer > 0, `Aufgabe ${n}: ${t.answer}`).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(makeTask(n)).toEqual(t);
    }
  });
  it('haben nachgerechnete Lösungen', () => {
    for (let k = 0; k < 40; k++) {
      const read = makeTask(k * TASK_COUNT + 1);
      expect(read.abacus).toBe(read.answer);
      const add = makeTask(k * TASK_COUNT + 7);
      const [a, b] = add.figure!.map((l) => parseInt((typeof l === 'string' ? l : l.de).slice(3), 2));
      if (k % 2 === 0) expect(add.answer).toBe(a! + b!);
      const rods = makeTask(k * TASK_COUNT + 3);
      const [, f, n] = /Zeile (\d) der Stäbchen für (\d+)/.exec(rods.question.de)!;
      expect(rods.answer).toBe(Number(f) * Number(n));
    }
  });
});
