import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { balance, chainOf, chromosomeAfter, chromosomes, damage, GENE, geneResult, genotypes, nextQ, passes, series, SEGMENTS, splitsEvenly, balancedShare } from '../src/simulations/biologie/mutation/model';
import { KINDS, makeTask } from '../src/simulations/biologie/mutation/tasks';

describe('mutation: Gen', () => {
  it('Codon 6 GAG → GTG macht aus Glu Val (Sichelzelle)', () => {
    expect(GENE.slice(18, 21)).toBe('GAG');
    const r = geneResult('tausch', 20, 'T');
    expect(r.dna.slice(18, 21)).toBe('GTG');
    expect(r.effect).toBe('missense');
    expect([r.before.aa[6], r.after.aa[6]]).toEqual(['E', 'V']);
  });
  it('still, Nonsense, Raster, keine Änderung, Start zerstört', () => {
    expect(geneResult('tausch', 21, 'A').effect).toBe('stumm');
    const stop = geneResult('tausch', 25, 'T');
    expect(stop.effect).toBe('nonsense');
    expect(stop.after.aa.length).toBe(8);
    expect(geneResult('verlust', 7, 'A').effect).toBe('raster');
    expect(geneResult('einschub', 7, 'A').effect).toBe('raster');
    expect(geneResult('tausch', 1, 'A').effect).toBe('keine');
    expect(geneResult('tausch', 1, 'C').after.start).toBe(false);
    for (const pos of [1, 2, 3]) expect(geneResult('tausch', pos, 'C').effect).toBe('start');
    expect(chainOf(GENE).aa.join('')).toBe('MVHLTPEEK');
  });
});

describe('mutation: Chromosom und Genom', () => {
  it('vier Arten der Chromosomenmutation', () => {
    expect(chromosomeAfter('verlust')[0].join('')).toBe('ABEFGH');
    expect(chromosomeAfter('verdopplung')[0].join('')).toBe('ABCDCDEFGH');
    expect(chromosomeAfter('umkehr')[0].join('')).toBe('ABEDCFGH');
    const [a, b] = chromosomeAfter('verlagerung');
    expect(a.length + b.length).toBe(SEGMENTS.length + 5);
    expect(b.join('')).toBe('MNOPQGH');
  });
  it('Lehrbuchzahlen der Chromosomensätze', () => {
    expect([chromosomes('banane', false), chromosomes('banane', true)]).toEqual([22, 33]);
    expect([chromosomes('erdbeere', false), chromosomes('erdbeere', true)]).toEqual([14, 56]);
    expect(splitsEvenly(3)).toBe(false);
    expect(splitsEvenly(8)).toBe(true);
    expect(Math.round(1 / balancedShare(11))).toBe(1024);
  });
});

describe('mutation: UV und Sichelzellen', () => {
  it('Lichtschutz teilt die Schäden, Reparatur baut sie ab', () => {
    expect(damage(1, 6, 30, false)).toBeCloseTo(damage(1, 6, 1, false) / 30, 10);
    expect(passes(50)).toBe(0.02);
    expect(damage(6, 6, 1, true)).toBeLessThan(damage(1, 6, 1, true) / 4);
    expect(damage(6, 6, 1, false)).toBe(damage(1, 6, 1, false));
    expect(damage(0, 6, 1, true)).toBe(0);
  });
  it('Gleichgewicht mit Malaria q = 0,143 und Mischerbige 24,5 %', () => {
    expect(balance()).toBeCloseTo(0.1429, 4);
    expect(genotypes(balance())[1]).toBeCloseTo(0.245, 3);
    expect(nextQ(balance(), 'mit')).toBeCloseTo(balance(), 10);
    const mit = series('mit');
    const ohne = series('ohne');
    expect(mit[100]!).toBeCloseTo(balance(), 2);
    expect(mit.every((q, i) => !i || q > mit[i - 1]!)).toBe(true);
    expect(ohne.every((q, i) => !i || q < ohne[i - 1]!)).toBe(true);
    expect(ohne[100]!).toBeLessThan(0.02);
  });
});

describe('mutation: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[., ]\d+)*/g) ?? []).map((x) => x.replace(/,/g, '.').replace(/ /g, '')).sort();
  it('acht Arten je Niveau, eindeutig, beide Sprachen gleich', () => {
    for (const level of ['grund', 'erhoeht'] as Level[]) {
      expect(new Set(KINDS[level]).size).toBe(8);
      for (let n = 1; n <= 160; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 8]);
        expect(nums(t.question.en), t.question.de).toEqual(nums(t.question.de));
        expect(nums(t.solution.en), t.solution.de).toEqual(nums(t.solution.de));
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        } else expect(checkAnswer(t, String(t.answer * 1.5))).toBe(false);
        expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100))).toBe(true);
      }
    }
  });
});
