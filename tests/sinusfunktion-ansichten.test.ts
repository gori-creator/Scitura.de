import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  clockText, dateOfDay, dayDeviation, dayFit, dayLength, declination, evaluate, readCurve, readParams, solveSine, sunAltitude,
  tideParams, tideWindows, wheelParams, TIDE_PERIOD,
} from '../src/simulations/mathematik/sinusfunktion/model';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask, parseAnswer, termText, typeOf } from '../src/simulations/mathematik/sinusfunktion/tasks';
import { piUnits, twoPiOver } from '../src/simulations/mathematik/sinusfunktion/notation';

const PI = Math.PI;

describe('sinusfunktion: Riesenrad', () => {
  // r = 20 m, Nabe 22 m, eine Umdrehung in 120 s
  it('unten eingestiegen: unten 2 m, nach 30 s Nabenhöhe, nach 60 s 42 m', () => {
    const sp = wheelParams(20, 22, 120, 'b');
    expect(sp.c).toBe(30);
    expect(evaluate(sp, 0)).toBeCloseTo(2, 10);
    expect(evaluate(sp, 30)).toBeCloseTo(22, 10);
    expect(evaluate(sp, 60)).toBeCloseTo(42, 10);
    // nach 20 s: 22 − 20 · cos(60°) = 12
    expect(evaluate(sp, 20)).toBeCloseTo(12, 10);
  });
  it('andere Einstiegsstellen', () => {
    expect(evaluate(wheelParams(20, 22, 120, 'r'), 0)).toBeCloseTo(22, 10);
    expect(evaluate(wheelParams(20, 22, 120, 'r'), 30)).toBeCloseTo(42, 10);
    expect(evaluate(wheelParams(20, 22, 120, 't'), 0)).toBeCloseTo(42, 10);
    expect(evaluate(wheelParams(20, 22, 120, 'l'), 0)).toBeCloseTo(22, 10);
    expect(evaluate(wheelParams(20, 22, 120, 'l'), 30)).toBeCloseTo(2, 10);
  });
  it('Radius ist nie größer als die Nabenhöhe', () => expect(wheelParams(30, 22, 60, 'b').a).toBe(22));
  it('2π/p als Bruch', () => {
    expect([twoPiOver(120), twoPiOver(90), twoPiOver(1), twoPiOver(2)]).toEqual(['π/60', 'π/45', '2π', 'π']);
    expect([piUnits(0), piUnits(9), piUnits(-6)]).toEqual(['0', '3π/4', '−π/2']);
  });
});

describe('sinusfunktion: Tageslänge', () => {
  it('am Äquator immer 12 h', () => {
    for (const n of [1, 80, 172, 355]) expect(dayLength(0, n)).toBeCloseTo(12, 10);
    expect(dayFit(0).a).toBeCloseTo(0, 10);
  });
  it('48°: längster Tag etwa 15,84 h, kürzester 8,16 h', () => {
    // cos H = −tan 48° · tan 23,44° = −1,1106 · 0,4336 = −0,4815 → H = 118,8°
    expect(dayLength(48, 172)).toBeCloseTo(15.84, 1);
    expect(dayLength(48, 355)).toBeCloseTo(8.16, 1);
    const fit = dayFit(48);
    expect(fit.d).toBeCloseTo(12, 10);
    expect(fit.a).toBeCloseTo(3.84, 1);
    expect(declination(172)).toBeCloseTo(23.44, 1);
    // Sonne mittags: 90° − 48° + 23,44°
    expect(sunAltitude(48, 172, 12)).toBeCloseTo(65.4, 1);
  });
  it('die Sinuskurve passt bei hohen Breiten schlechter', () => {
    const list = [35, 48, 54, 65].map(dayDeviation);
    expect([...list].sort((a, b) => a - b)).toEqual(list);
    expect(list[1]!).toBeLessThan(0.25);
    expect(list[3]!).toBeGreaterThan(0.8);
  });
  it('Datum', () => {
    expect(dateOfDay(1)).toEqual({ month: 0, day: 1 });
    expect(dateOfDay(172)).toEqual({ month: 5, day: 21 });
    expect(dateOfDay(365)).toEqual({ month: 11, day: 31 });
  });
});

describe('sinusfunktion: Gezeiten', () => {
  // d = 4,5 m, a = 2 m, Hochwasser um 4 Uhr
  const sp = tideParams(4.5, 2, 4);
  it('Hoch- und Niedrigwasser', () => {
    expect(evaluate(sp, 4)).toBeCloseTo(6.5, 10);
    expect(evaluate(sp, 4 + TIDE_PERIOD / 2)).toBeCloseTo(2.5, 10);
  });
  it('Zeitfenster für mindestens 5 m', () => {
    // arccos 0,25 = 1,318 → halbe Breite 1,318 · 12,4 / (2π) = 2,60 h
    const win = tideWindows(4.5, 2, 4, 5);
    expect(win.map(([a, b]) => `${clockText(a)}-${clockText(b)}`)).toEqual(['1:24-6:36', '13:48-19:00']);
    for (const [a, b] of win) expect(evaluate(sp, a)).toBeCloseTo(5, 6), expect(evaluate(sp, b)).toBeCloseTo(5, 6);
  });
  it('immer bzw. nie', () => {
    expect(tideWindows(4.5, 2, 4, 2)).toEqual([[0, 24]]);
    expect(tideWindows(4.5, 2, 4, 7)).toEqual([]);
  });
});

describe('sinusfunktion: Term aus dem Graphen', () => {
  it('Hoch- und Tiefpunkt liegen auf der Kurve, mit d ± a', () => {
    for (let q = 1; q <= 100; q++) {
      const c = readCurve(q, seededRandom(q * 911 + 17));
      const sp = readParams(c);
      expect(evaluate(sp, (c.xH * PI) / 12)).toBeCloseTo(c.d + c.a, 10);
      expect(evaluate(sp, (c.xT * PI) / 12)).toBeCloseTo(c.d - c.a, 10);
      expect(c.xT - c.xH).toBe(c.p / 2);
      expect((c.b * c.p * PI) / 12).toBeCloseTo(2 * PI, 10);
    }
  });
});

describe('sinusfunktion: Gleichung lösen', () => {
  it('sin x = 0,5', () => {
    expect(solveSine(0.5, 0, 2 * PI)).toEqual([expect.closeTo(PI / 6, 10), expect.closeTo((5 * PI) / 6, 10)]);
    expect(solveSine(0.5, -2 * PI, 2 * PI)).toHaveLength(4);
    expect(solveSine(0.5, 0, 4 * PI)).toHaveLength(4);
  });
  it('Sonderfälle', () => {
    expect(solveSine(1, 0, 2 * PI)).toHaveLength(1);
    expect(solveSine(0, 0, 2 * PI)).toHaveLength(3);
    expect(solveSine(-1, 0, 4 * PI)).toHaveLength(2);
    expect(solveSine(1.2, -10, 10)).toEqual([]);
  });
  it('jede Lösung erfüllt die Gleichung', () => {
    for (let k = -1; k <= 1.001; k += 0.05) for (const x of solveSine(k, -2 * PI, 4 * PI)) expect(Math.sin(x)).toBeCloseTo(Math.min(1, k), 6);
  });
});

describe('sinusfunktion: Üben', () => {
  it('liest Zahlen mit π und Komma', () => {
    for (const [text, value] of [['2pi/3', (2 * PI) / 3], ['2π/3', (2 * PI) / 3], ['2,09', 2.09], ['−π/2', -PI / 2], ['x = 0,5π', PI / 2], ['π', PI], ['15 m', 15]] as const) expect(parseAnswer(text), text).toBeCloseTo(value, 10);
    for (const text of ['', 'abc', 'π/0', '/3']) expect(parseAnswer(text), text).toBeNull();
  });
  it('mindestens 14 Aufgabenarten in zwei Stufen', () => expect(new Set([...BASIC_TYPES, ...ADVANCED_TYPES]).size).toBeGreaterThanOrEqual(14));
  it('jede Aufgabe lässt sich mit ihrer Lösung bestätigen', () => {
    for (const level of [1, 2] as const) {
      for (let nr = 1; nr <= 220; nr++) {
        const t = makeTask(nr, level);
        expect(t.type).toBe(typeOf(nr, level));
        const text = t.choices ? String(t.answer) : String(Math.round(t.answer * 1000) / 1000).replace('.', ',');
        expect(checkTask(t, text).ok, `${level}/${nr} ${t.type}`).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size, `${level}/${nr} ${t.type}`).toBe(t.choices.length);
          expect(t.answer).toBeGreaterThanOrEqual(1);
        }
        for (const s of [t.question, t.solution, t.hint]) expect(s.de && s.en).toBeTruthy();
        expect(t.solution.de).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });
  it('Auswahl unter Graphen: die Kurven unterscheiden sich', () => {
    for (let nr = 1; nr <= 200; nr++) {
      for (const level of [1, 2] as const) {
        const t = makeTask(nr, level);
        if (t.sketch.kind !== 'graphs') continue;
        const values = t.sketch.list.map((sp) => [0, 0.7, 1.9, 3.1, 4.3].map((x) => evaluate(sp, x).toFixed(3)).join());
        expect(new Set(values).size, `${level}/${nr}`).toBe(4);
      }
    }
  });
  it('Richtig-falsch-Aussagen: beide Fälle kommen vor', () => {
    const answers = new Set<number>();
    for (let nr = 1; nr <= 300; nr++) {
      const t = makeTask(nr, 2);
      if (t.type === 'check') answers.add(t.answer);
    }
    expect([...answers].sort()).toEqual([1, 2]);
  });
  it('schreibt Terme in beiden Sprachen', () => {
    const sp = { base: 'sin' as const, a: 2, b: 2, c: PI / 4, d: 1 };
    expect(termText(sp, 'de')).toBe('f(x) = 2 · sin(2(x − π/4)) + 1');
    expect(termText(sp, 'en')).toBe('f(x) = 2 × sin(2(x − π/4)) + 1');
  });
});
