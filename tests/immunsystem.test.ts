import { describe, expect, it } from 'vitest';
import {
  activePct,
  ANTIGENS,
  antigen,
  B_CELLS,
  binds,
  CARDS,
  cloneCells,
  divisions,
  FIRST_CASES,
  HALF_LIFE,
  levels,
  matchingCell,
  MEASURABLE,
  outbreak,
  passivePct,
  PEOPLE,
  PRIMARY,
  rEff,
  response,
  SECONDARY,
  shuffled,
  STEPS,
  threshold,
} from '../src/simulations/biologie/immunsystem/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/immunsystem/tasks';

describe('Antigen und Antikörper', () => {
  it('vier verschiedene Formen, nur die passende bindet', () => {
    expect(new Set(ANTIGENS).size).toBe(4);
    for (let ag = 1; ag <= 4; ag++) for (let ak = 0; ak <= 4; ak++) expect(binds(ak, ag)).toBe(ak === ag);
  });
  it('unter den B-Zellen passt zu jedem Erreger genau eine', () => {
    for (let ag = 1; ag <= 4; ag++) {
      expect(B_CELLS.filter((s) => s === antigen(ag))).toHaveLength(1);
      expect(B_CELLS[matchingCell(ag)]).toBe(antigen(ag));
    }
    expect(STEPS).toHaveLength(8);
  });
});

describe('Klon', () => {
  it('eine Teilung in 12 Stunden: nach 5 Tagen 1024 Zellen', () => {
    expect(cloneCells(0)).toBe(1);
    expect(cloneCells(0.5)).toBe(2);
    expect(cloneCells(1)).toBe(4);
    expect(divisions(5)).toBe(10);
    expect(cloneCells(5)).toBe(1024);
    expect(cloneCells(7)).toBe(1024);
  });
});

describe('Antikörpermenge', () => {
  it('Erstreaktion: messbar nach 5 bis 10 Tagen, Höchstwert nach 14 Tagen', () => {
    expect(response(4.9, PRIMARY)).toBe(0);
    expect(response(10, PRIMARY)).toBeGreaterThan(MEASURABLE);
    expect(PRIMARY.onset).toBeGreaterThanOrEqual(5);
    expect(PRIMARY.onset).toBeLessThanOrEqual(10);
    expect(response(14, PRIMARY)).toBeCloseTo(1, 9);
    for (let d = 0; d <= 60; d++) expect(response(d, PRIMARY)).toBeLessThanOrEqual(1 + 1e-9);
  });
  it('Zweitreaktion: nach 1 bis 3 Tagen, Höchstwert nach 7 Tagen und 100-mal so hoch', () => {
    expect(SECONDARY.onset).toBeGreaterThanOrEqual(1);
    expect(SECONDARY.onset).toBeLessThanOrEqual(3);
    expect(response(7, SECONDARY)).toBeCloseTo(100 * response(14, PRIMARY), 9);
  });
  it('anderer Erreger: wieder nur die Erstreaktion', () => {
    expect(levels(47, 40, false).a).toBeGreaterThan(100);
    expect(levels(47, 40, true).b).toBeCloseTo(response(7, PRIMARY), 9);
    expect(levels(54, 40, true).b).toBeCloseTo(1, 9);
    expect(levels(54, 40, true).a).toBeLessThan(1);
    expect(levels(30, 40, true).b).toBe(0);
  });
  it('passiv: sofort 100 %, nach 42 Tagen 25 %, nach 63 Tagen 12,5 %', () => {
    expect(HALF_LIFE).toBe(21);
    expect(passivePct(0)).toBe(100);
    expect(passivePct(42)).toBe(25);
    expect(passivePct(63)).toBe(12.5);
    expect(activePct(0)).toBe(0);
    expect(activePct(14)).toBeCloseTo(100, 9);
  });
});

describe('Herdenschutz', () => {
  it('Schwelle 1 − 1/R₀', () => {
    expect(threshold(2)).toBeCloseTo(0.5, 12);
    expect(threshold(4)).toBeCloseTo(0.75, 12);
    expect(threshold(5)).toBeCloseTo(0.8, 12);
    expect(threshold(15) * 100).toBeCloseTo(93.3, 1);
    expect(threshold(1)).toBe(0);
    expect(rEff(4, 0.6)).toBeCloseTo(1.6, 12);
  });
  it('gleiche Werte ergeben dasselbe Bild', () => {
    expect(outbreak(60, 4, 7)).toEqual(outbreak(60, 4, 7));
  });
  it('die Quote bestimmt die Zahl der Immunen, wer immun ist steckt sich nie an', () => {
    for (const quote of [0, 1, 30, 85, 99, 100]) {
      const o = outbreak(quote, 4, 3);
      expect(o.immune.filter(Boolean)).toHaveLength(Math.round((quote / 100) * PEOPLE));
      o.immune.forEach((immune, i) => immune && expect(o.round[i]).toBe(-1));
      expect(o.total).toBe(o.round.filter((k) => k >= 0).length);
      expect(o.fresh[0]).toBe(Math.min(FIRST_CASES, PEOPLE - Math.round((quote / 100) * PEOPLE)));
    }
  });
  it('weit unter der Schwelle erkranken fast alle, weit darüber nur wenige', () => {
    for (let w = 1; w <= 20; w++) {
      expect(outbreak(0, 4, w).total).toBeGreaterThan(180);
      expect(outbreak(92, 4, w).total).toBeLessThan(20);
    }
  });
});

describe('Reihenfolge legen', () => {
  it('mischt alle sieben Karten und liegt nie schon richtig', () => {
    for (let o = 1; o <= 99; o++) {
      const c = shuffled(o);
      expect([...c].sort()).toEqual([...CARDS].sort());
      expect(c).not.toEqual(CARDS);
    }
  });
});

describe('Aufgaben', () => {
  it('mindestens zwölf Arten', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it.each(['grund', 'erhoeht'] as Level[])('%s: Antworten stimmen und sind eindeutig', (level) => {
    for (let n = 1; n <= 140; n++) {
      const t = makeTask(n, level);
      expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
      expect(checkTask(t, 'x')).toBeNull();
      if (t.choices) {
        for (const l of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[l])).size).toBe(t.choices.length);
        t.choices.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i + 1 === t.answer));
      } else {
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe(false);
      }
      if (t.kind === 'klon') expect(t.answer).toBe(2 ** (2 * Number(t.data.days)));
      if (t.kind === 'halbwert') expect(t.answer).toBeCloseTo(100 * 0.5 ** (Number(t.data.days) / 21), 9);
      if (t.kind === 'schwelle') expect(t.answer).toBeCloseTo(100 * (1 - 1 / Number(t.data.r0)), 9);
      if (t.kind === 'reff') expect(t.answer).toBeCloseTo(Number(t.data.r0) * (1 - Number(t.data.q) / 100), 9);
      if (t.figure?.kind === 'fit') expect(t.figure.order[t.answer - 1]).toBe(t.figure.ag);
    }
  });
  it('1024 darf mit Tausenderpunkt getippt werden, Prozentzeichen ist erlaubt', () => {
    const klon = [...Array(60).keys()].map((n) => makeTask(n + 1, 'erhoeht')).find((t) => t.answer === 1024)!;
    expect(checkTask(klon, '1.024')).toBe(true);
    const schwelle = [...Array(60).keys()].map((n) => makeTask(n + 1, 'erhoeht')).find((t) => t.kind === 'schwelle' && t.data.r0 === 15)!;
    expect(checkTask(schwelle, '93,3 %')).toBe(true);
    expect(checkTask(schwelle, '93')).toBe(true);
    expect(checkTask(schwelle, '92')).toBe(false);
  });
});
