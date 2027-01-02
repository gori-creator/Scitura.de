import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { adapted, ANIMALS, D_MAX, distance, felt, feeling, felt2, MID, perceive, PROBE, PROBES, SAME, SENSES, SITES, SKIN, SMELL_CELLS, SWITCH, TASTES, THRESHOLD } from '../src/simulations/biologie/sinne/model';
import { ANIMAL, SENSE } from '../src/simulations/biologie/sinne/names';
import { KINDS, makeTask } from '../src/simulations/biologie/sinne/tasks';

describe('sinne: Warm-kalt-Versuch', () => {
  it('passt sich mit Zeitkonstante 60 s an', () => {
    expect(adapted(10, 0)).toBe(SKIN);
    expect(adapted(10, 60)).toBeCloseTo(10 + (SKIN - 10) / Math.E, 9);
    expect(adapted(10, 600)).toBeCloseTo(10, 2);
  });
  it('empfindet dasselbe lauwarme Wasser an beiden Händen verschieden', () => {
    const t = SWITCH + 1;
    expect(felt(10, t)).toBeGreaterThan(2);
    expect(felt(40, t)).toBeLessThan(-2);
    expect(['warm', 'lau']).toContain(feeling(felt(10, t)));
    expect(['kalt', 'kuehl']).toContain(feeling(felt(40, t)));
  });
  it('die Empfindung wird schwächer, je länger die Hand liegt', () => {
    expect(Math.abs(felt(10, 100))).toBeLessThan(Math.abs(felt(10, 0)));
    expect(Math.abs(felt(10, SWITCH + 60))).toBeLessThan(Math.abs(felt(10, SWITCH)));
    expect(MID).toBe(25);
  });
});

describe('sinne: Tastpunkte', () => {
  it('Richtwerte: Fingerkuppe 2, Handfläche 10, Unterarm 35, Rücken 45 mm', () => {
    expect(SITES.map((s) => THRESHOLD[s])).toEqual([2, 10, 35, 45]);
  });
  it('ab der Schwelle zwei, darunter eine Spitze', () => {
    for (const s of SITES) {
      expect(felt2(s, THRESHOLD[s])).toBe(2);
      expect(felt2(s, THRESHOLD[s] - 1)).toBe(1);
      expect(D_MAX[s]).toBeGreaterThanOrEqual(THRESHOLD[s]);
    }
    expect(distance('finger', 60)).toBe(15);
  });
});

describe('sinne: Schmecken, Riechen, Täuschungen, Tiere', () => {
  it('bei zugehaltener Nase fehlt nur der Duft', () => {
    for (const p of PROBES) {
      const a = perceive(p, false);
      const b = perceive(p, true);
      expect(b.taste).toEqual(a.taste);
      expect(b.skin).toBe(a.skin);
      expect(b.aroma).toBe(false);
    }
    expect(PROBE.chili.taste).toEqual([]);
    expect(new Set(PROBES.flatMap((p) => PROBE[p].taste))).toEqual(new Set(TASTES));
  });
  it('Vergleichsgrößen sind feste, gleiche Werte', () => {
    expect(SAME.grau).toBe('#808080');
  });
  it('Namen für alle Sinne und Tiere', () => {
    for (const s of SENSES) expect(SENSE[s].pic).toBeTruthy();
    for (const a of ANIMALS) expect(ANIMAL[a].pic).toBeTruthy();
    expect(SMELL_CELLS.hund / SMELL_CELLS.mensch).toBe(20);
  });
});

describe('sinne: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('mindestens zwölf Arten, eindeutig, beide Sprachen gleich', () => {
    expect(KINDS.grund.length + KINDS.erhoeht.length).toBeGreaterThanOrEqual(12);
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 240; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size, `${level} ${n}`).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size, `${level} ${n}`).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer + 1))).toBe(false);
        }
        const d = t.data as Record<string, number>;
        if (t.kind === 'faktor') expect(t.answer).toBeCloseTo(d.big! / d.small!, 9);
        if (t.kind === 'riech') expect(t.answer * d.human!).toBe(d.dog);
        if (t.kind === 'laufzeit') expect(t.answer).toBeCloseTo((1000 * d.m!) / d.speed!, 9);
      }
  });
});

describe('sinne: Sprache der Aufgaben', () => {
  it('Nase zu: Käse steht im Dativ', () => {
    const all = Array.from({ length: 200 }, (_, i) => makeTask(i + 1, 'erhoeht').question.de);
    expect(all.some((q) => q.includes('bei reifem Käse'))).toBe(true);
    expect(all.some((q) => q.includes('bei Reifer'))).toBe(false);
  });
});
