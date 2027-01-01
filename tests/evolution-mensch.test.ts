import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { aliveAt, ARRIVAL, BRAIN, byGenes, byLearning, CULTURE, FINDS, halfGenes, halfLearning, progress, reached, ROUTES, SPECIES, TRAITS, type Species } from '../src/simulations/biologie/evolution-mensch/model';
import { KINDS, makeTask } from '../src/simulations/biologie/evolution-mensch/tasks';

describe('evolution-mensch: Funde und Ausbreitung', () => {
  it('heute lebt nur Homo sapiens, früher mehrere Arten zugleich', () => {
    expect(aliveAt(0)).toEqual(['sapiens']);
    expect(aliveAt(1.8)).toEqual(['boisei', 'habilis', 'erectus']);
    expect(aliveAt(0.3)).toEqual(['erectus', 'heidelbergensis', 'naledi', 'neandertaler', 'sapiens']);
    for (const s of SPECIES) expect(FINDS[s].from).toBeGreaterThan(FINDS[s].to);
  });
  it('nur Homo sapiens hat ein Kinn, nur der Schimpanse lange Eckzähne', () => {
    for (const [s, t] of Object.entries(TRAITS)) {
      expect(t.chin).toBe(s === 'sapiens');
      expect(t.canine).toBe(s === 'schimpanse');
    }
    expect(BRAIN.neandertaler).toBeGreaterThan(BRAIN.sapiens);
  });
  it('Wege beginnen in Afrika und enden heute alle; Erdteile kommen nacheinander dazu', () => {
    for (const r of ROUTES) {
      expect(r.from).toBeGreaterThan(r.to);
      expect(progress(r, 300)).toBe(0);
      expect(progress(r, 0)).toBe(1);
    }
    expect(reached(300)).toEqual(['afrika']);
    expect(reached(0).length).toBe(Object.keys(ARRIVAL).length);
    let n = 0;
    for (let ka = 300; ka >= 0; ka -= 0.25) {
      expect(reached(ka).length).toBeGreaterThanOrEqual(n);
      n = reached(ka).length;
    }
  });
  it('Erfindungen sind nach Alter sortiert; Lernen geht schneller als Vererbung', () => {
    for (let i = 1; i < CULTURE.length; i++) expect(CULTURE[i]!.ago).toBeLessThan(CULTURE[i - 1]!.ago);
    for (const s of [3, 5, 20]) expect(byGenes(halfGenes(s), s)).toBeCloseTo(0.5, 9);
    for (const k of [0.1, 0.5, 3]) expect(byLearning(halfLearning(k), k)).toBeCloseTo(0.5, 9);
    expect(halfGenes(5)).toBeCloseTo(2298, 0);
    expect(halfLearning(0.5)).toBeCloseTo(91.9, 1);
    expect(byGenes(0, 5)).toBeCloseTo(0.01, 9);
  });
});

describe('evolution-mensch: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        const d = t.data as Record<string, number>;
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(nums(t.solution.de)).toEqual(nums(t.solution.en));
        if (t.choices) {
          expect(t.choices.length).toBeGreaterThanOrEqual(3);
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        }
        if (t.kind === 'zeitgleich') {
          expect(t.choices!.length).toBe(4);
          const now = aliveAt(d.t!);
          expect(now).toContain(t.data.s);
          for (const w of String(t.data.wrong).split(' ')) expect(now).not.toContain(w as Species);
        }
        if (t.kind === 'gehirn') {
          expect(checkAnswer(t, (d.b! / d.a!).toFixed(1))).toBe(true);
          expect(checkAnswer(t, (d.b! / d.a! + 0.2).toFixed(1))).toBe(false);
        }
        if (t.kind === 'dauer') expect(t.answer).toBeCloseTo(d.from! - d.to!, 9);
        if (t.kind === 'dna') expect(t.answer).toBe((d.len! / 1000) * d.n!);
        if (t.kind === 'tempo') expect(t.answer).toBe(d.g! * d.s!);
      }
  });
});
