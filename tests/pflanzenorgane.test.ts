import { describe, expect, it } from 'vitest';
import { checkAnswer, sortRight } from '../src/sim-core/bio';
import { CUTS, rise, ROOT, STALK, suction, supply, surface, tinted, wilt } from '../src/simulations/biologie/pflanzenorgane/model';
import { DISGUISED, GROUPS, PARTS } from '../src/simulations/biologie/pflanzenorgane/names';
import { KINDS, makeTask } from '../src/simulations/biologie/pflanzenorgane/tasks';

describe('Wurzel, Spross, Blatt', () => {
  it('Wurzelhaare: 1000 Haare verdreifachen die Oberfläche', () => {
    expect(ROOT).toBeCloseTo(15.7, 1);
    expect(surface(0)).toBe(ROOT);
    expect(surface(1000)).toBeCloseTo(47.1, 1);
    expect(surface(1000) / ROOT).toBeCloseTo(3, 9);
  });
  it('Sog wie im Steckbrief', () => {
    expect(suction(6, 1, 50, 0)).toBe(12);
    expect(suction(6, 1, 50, 1)).toBe(18);
    expect(suction(6, 1, 100, 2)).toBe(0);
    expect(suction(0, 1, 20, 2)).toBe(0);
    expect(suction(6, 0.05, 50, 0)).toBeLessThan(1);
  });
  it('Farbe steigt nur mit Blättern bis nach oben', () => {
    expect(rise(24, true)).toBeGreaterThan(STALK);
    expect(rise(24, false)).toBeLessThan(11);
    expect(tinted(24, true)).toBe(1);
    expect(tinted(24, false)).toBe(0);
    expect(tinted(10, true)).toBe(0);
  });
  it('fehlende Organe: Wasser, Zucker, Welke', () => {
    expect(supply('keins', 6)).toEqual({ water: 1, minerals: 1, sugar: 1 });
    expect(supply('wurzel', 2).water).toBe(0);
    expect(supply('blatt', 2).sugar).toBeLessThan(0.1);
    expect(wilt('wurzel', 0)).toBe(0);
    expect(wilt('spross', 3)).toBeGreaterThan(wilt('wurzel', 3));
    expect(wilt('blatt', 6)).toBe(0);
  });
  it('Zuordnung: jede Gruppe kommt vor, alles lösbar', () => {
    expect(new Set(DISGUISED.map((x) => x.group))).toEqual(new Set(GROUPS.map((x) => x.key)));
    expect(sortRight(DISGUISED, DISGUISED.map((x) => x.group).join(''))).toBe(DISGUISED.length);
    for (const c of CUTS) expect(PARTS[c].length).toBeGreaterThanOrEqual(4);
  });
  it('Aufgaben: lösbar, Antworten verschieden, Zahlen nachgerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 72; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        }
        const d = t.data;
        if (t.kind === 'ringe') expect(t.answer).toBe(d.years);
        if (t.kind === 'haare') expect(t.answer).toBeCloseTo(Number(d.bare) + Number(d.n) * 0.03, 6);
        if (t.kind === 'blase') {
          // aus dem Aufgabentext nachrechnen: Weg : Minuten : Blätter
          const [blaetter, minuten, weg] = t.question.de.match(/\d+/g)!.map(Number) as [number, number, number];
          expect(t.answer).toBeCloseTo(weg / minuten / blaetter, 9);
          expect(t.answer).toBeGreaterThan(0.5);
        }
        if (t.kind === 'spalt') expect(t.answer).toBe(Number(d.area) * Number(d.pct));
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});
