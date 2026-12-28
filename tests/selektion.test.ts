import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { birdPick, CELLS, course, darkShare, dish, distribution, draw, drift, firstMoths, HUNT_EAT, HUNT_N, isDark, nextP, offspring, stats } from '../src/simulations/biologie/selektion/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/selektion/tasks';

describe('Selektion auf die Falterfarbe', () => {
  it('p = q = 0,5, hell 0,5, dunkel 1: helles Allel danach 0,429', () => expect(1 - nextP(0.5, 0.5, 1)).toBeCloseTo(0.4286, 4));
  it('Start 5 %, hell 0,6, dunkel 1: Anteil dunkler Falter über die Generationen', () => {
    const c = course({ p0: 0.05, wL: 0.6, wD: 1, change: 0, N: 0 }, () => 0.5);
    expect(darkShare(c[0]!) * 100).toBeCloseTo(9.75, 2);
    for (const [g, x] of [[2, 22.3], [4, 41.8], [6, 61.8], [10, 85.0], [20, 97.1]] as const) expect(darkShare(c[g]!) * 100).toBeCloseTo(x, 1);
    expect(c[40]!).toBeLessThan(1);
  });
  it('gleiches Überleben ändert nichts, ohne dunkles Allel bleibt alles hell', () => {
    expect(nextP(0.3, 0.7, 0.7)).toBeCloseTo(0.3, 12);
    expect(course({ p0: 0, wL: 0.1, wD: 1, change: 0, N: 50 }, seededRandom(1)).every((x) => x === 0)).toBe(true);
  });
  it('nach dem Wechsel der Umwelt sinkt der Anteil wieder', () => {
    const c = course({ p0: 0.05, wL: 0.6, wD: 1, change: 20, N: 0 }, () => 0.5);
    expect(c[20]!).toBeGreaterThan(c[19]!);
    expect(c[21]!).toBeLessThan(c[20]!);
  });
});

describe('Gendrift', () => {
  it.each([[10, 0.112], [500, 0.016]])('Streuung je Generation bei %i Tieren', (N, sd) => {
    const r = seededRandom(3);
    const x = Array.from({ length: 1500 }, () => draw(0.5, N, r) - 0.5);
    const s = Math.sqrt(x.reduce((a, b) => a + b * b, 0) / x.length);
    expect(Math.abs(s - sd)).toBeLessThan(sd * 0.08);
  });
  it('sechs Inseln, gleiche Zahl gibt gleichen Verlauf', () => {
    expect(drift(10, seededRandom(4))).toEqual(drift(10, seededRandom(4)));
    expect(drift(10, seededRandom(4))).toHaveLength(6);
  });
});

describe('Räuber spielen', () => {
  it('beginnt mit 15 hellen und 15 dunklen Faltern', () => expect(firstMoths(seededRandom(1)).filter(isDark)).toHaveLength(15));
  it('nur helle Überlebende haben nur helle Nachkommen', () => {
    const m = firstMoths(seededRandom(2)).map((x) => ({ ...x, eaten: isDark(x) }));
    const o = offspring(m, seededRandom(5));
    expect(o).toHaveLength(HUNT_N);
    expect(o.some(isDark)).toBe(false);
  });
  it('am dunklen Stamm werden dunkle Falter im Mittel häufiger', () => {
    let sum = 0;
    for (let k = 1; k <= 40; k++) {
      const r = seededRandom(k);
      let m = firstMoths(r);
      for (let g = 0; g < 4; g++) {
        for (let i = 0; i < HUNT_EAT; i++) m[birdPick(m, true, r)]!.eaten = true;
        expect(m.filter((x) => x.eaten)).toHaveLength(HUNT_EAT);
        m = offspring(m, r);
      }
      sum += m.filter(isDark).length;
    }
    expect(sum / 40).toBeGreaterThan(22);
  });
});

describe('Antibiotikum', () => {
  it('wählt aus und erzeugt keine Resistenz', () => {
    expect(dish(4, true, 2)).toEqual({ res: 4, sens: 0 });
    expect(dish(4, true, 3)).toEqual({ res: CELLS, sens: 0 });
    expect(dish(0, true, 3)).toEqual({ res: 0, sens: 0 });
    expect(dish(4, false, 3)).toEqual(dish(4, false, 1));
  });
});

describe('Formen der Selektion', () => {
  it('Start: Mittel 10 mm, Streuung 1 mm', () => {
    const s = stats(distribution('stab', 2, 0));
    expect(s.mean).toBeCloseTo(10, 6);
    expect(s.sd).toBeCloseTo(1, 3);
    expect(s.small).toBeCloseTo(s.big, 6);
  });
  it('gerichtet verschiebt den Mittelwert je Generation um 0,1 · Stärke, die Streuung bleibt', () => {
    const s = stats(distribution('richt', 2, 5));
    expect(s.mean).toBeCloseTo(11, 2);
    expect(s.sd).toBeCloseTo(1, 2);
  });
  it('stabilisierend: schmaler, Mittelwert bleibt (1/s² wächst je Generation um Stärke/12)', () => {
    const s = stats(distribution('stab', 3, 4));
    expect(s.mean).toBeCloseTo(10, 6);
    expect(1 / s.sd ** 2).toBeCloseTo(2, 2);
  });
  it('aufspaltend: zwei Gipfel, die Mitte wird seltener', () => {
    const d = distribution('auf', 3, 10);
    expect(d[100]!).toBeLessThan(d[70]!);
    expect(stats(d).mid).toBeLessThan(0.2);
  });
});

describe('Aufgaben', () => {
  it.each(['grund', 'erhoeht'] as Level[])('%s: Antworten stimmen und sind eindeutig', (level) => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n, level);
      expect(t.kind).toBe(KINDS[level][(n - 1) % 6]);
      expect(checkTask(t, 'x')).toBeNull();
      if (t.choices) {
        for (const l of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[l])).size).toBe(t.choices.length);
        t.choices.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i + 1 === t.answer));
      } else {
        const digits = t.kind === 'naechste' ? 2 : 4;
        expect(checkTask(t, t.answer.toFixed(digits).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer * 1.1 + 0.01))).toBe(false);
      }
      const d = t.data;
      if (t.kind === 'zaehlen') expect(t.answer).toBeCloseTo((100 * Number(d.d)) / (Number(d.h) + Number(d.d)), 9);
      if (t.kind === 'hw') expect(t.answer).toBeCloseTo(100 * (1 - (1 - Number(d.p)) ** 2), 9);
      if (t.kind === 'naechste') expect(t.answer).toBeCloseTo((0.25 + 0.25 * Number(d.w)) / (0.75 + 0.25 * Number(d.w)), 9);
      if (t.kind === 'baum') expect(t.choices![t.answer - 1]!.de).toBe(d.dark === d.more ? 'helle Falter' : 'dunkle Falter');
    }
  });
});
