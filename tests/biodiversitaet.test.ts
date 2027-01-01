import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { ANIMALS, best, BUDGET, CELLS, cost, counted, evenness, expectedSpecies, HABITATS, items, LINKS, MEASURES, NEEDS, ponds, residents, shannon, shares, speciesLeft, STOCK, survival, YEARS } from '../src/simulations/biologie/biodiversitaet/model';
import { NAMES } from '../src/simulations/biologie/biodiversitaet/species';
import { KINDS, makeTask } from '../src/simulations/biologie/biodiversitaet/tasks';

describe('biodiversitaet: Probeflächen', () => {
  it('alle 16 Felder zusammen ergeben genau den Bestand', () => {
    const all = new Set(Array.from({ length: CELLS }, (_, i) => i));
    for (const h of HABITATS) {
      const m = counted(h, all);
      for (const [sp, n] of STOCK[h]) expect(m.get(sp)).toBe(n);
      expect(m.size).toBe(STOCK[h].length);
      expect(items(h).every((i) => i.cell >= 0 && i.cell < CELLS)).toBe(true);
    }
  });
  it('mehr Felder finden im Mittel mehr Arten, am Ende alle', () => {
    for (const h of HABITATS) {
      for (let k = 1; k <= CELLS; k++) expect(expectedSpecies(h, k)).toBeGreaterThanOrEqual(expectedSpecies(h, k - 1));
      expect(expectedSpecies(h, 0)).toBe(0);
      expect(expectedSpecies(h, CELLS)).toBeCloseTo(STOCK[h].length, 9);
    }
  });
});

describe('biodiversitaet: Vielfalt und Fläche', () => {
  it('verteilt immer 40 Tiere; gleich häufig gibt den größten Index ln S', () => {
    for (let s = 1; s <= 8; s++)
      for (let d = 0; d <= 100; d += 5) {
        const n = shares(s, d);
        expect(n.reduce((a, b) => a + b, 0)).toBe(ANIMALS);
        expect(Math.min(...n)).toBeGreaterThanOrEqual(1);
        expect(shannon(n)).toBeLessThanOrEqual(Math.log(s) + 1e-9);
      }
    expect(shannon(shares(4, 0))).toBeCloseTo(Math.log(4), 9);
    expect(evenness(shares(8, 0))).toBeCloseTo(1, 9);
    expect(evenness([40])).toBeNull();
    expect(shannon(shares(6, 90))).toBeLessThan(shannon(shares(6, 0)) / 2);
  });
  it('halbe Fläche: 84 %, ein Zehntel: 56 % der Arten', () => {
    expect(speciesLeft(50)).toBeCloseTo(84.1, 1);
    expect(speciesLeft(10)).toBeCloseTo(56.2, 1);
    expect(speciesLeft(100)).toBe(100);
  });
});

describe('biodiversitaet: Teiche und Maßnahmen', () => {
  it('ein Lauf beginnt voll, hat 40 Jahre und ist wiederholbar', () => {
    const l = new Set([0, 2]);
    expect(ponds(l, 5)).toEqual(ponds(l, 5));
    expect(ponds(l, 5)).toHaveLength(YEARS + 1);
    expect(ponds(l, 5)[0]).toEqual([true, true, true, true, true]);
  });
  it('ohne Verbindung wird kein leerer Teich wieder besetzt', () => {
    for (let s = 1; s < 30; s++) {
      const h = ponds(new Set(), s);
      for (let y = 1; y <= YEARS; y++) h[y]!.forEach((on, i) => on && expect(h[y - 1]![i]).toBe(true));
    }
  });
  it('mehr Verbindungen erhöhen die Chance deutlich', () => {
    const none = survival(new Set());
    const chain = survival(new Set([0, 1, 2, 3]));
    const all = survival(new Set(LINKS.map((_, i) => i)));
    expect(none).toBeLessThan(0.05);
    expect(chain).toBeGreaterThan(0.2);
    expect(all).toBeGreaterThan(chain + 0.2);
  });
  it('mit 6 Punkten sind höchstens 10 von 15 Arten möglich (Text im Bild)', () => {
    expect(BUDGET).toBe(6);
    expect(best(BUDGET)).toEqual({ n: 10, sets: [['blueh', 'baum', 'steine', 'mahd']] });
    expect(residents(new Set())).toEqual(['feldmaus', 'reh']);
    expect(residents(new Set(MEASURES))).toHaveLength(15);
    expect(cost(new Set(MEASURES))).toBe(12);
    for (const sp of Object.keys(NEEDS)) expect(NAMES[sp]).toBeDefined();
  });
});

describe('biodiversitaet: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig und in beiden Sprachen gleich', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(nums(t.question.de)).toEqual(nums(t.question.en));
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        } else expect(Number.isFinite(t.answer)).toBe(true);
      }
  });
  it('rechnen richtig', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        const d = t.data as Record<string, number>;
        if (t.kind === 'arten') {
          expect(new Set(t.figure!.plots[0]).size).toBe(t.answer);
          expect(t.figure!.plots[0]).toHaveLength(d.n!);
        }
        if (t.kind === 'hoch') {
          expect(Number.isInteger(t.answer)).toBe(true);
          expect(t.answer).toBe((d.k! * d.total!) / d.plots!);
        }
        if (t.kind === 'dichte') expect(t.answer).toBeCloseTo((d.k! * 10000) / (d.plots! * d.side! ** 2), 6);
        if (t.kind === 'shannon') expect(t.answer).toBeCloseTo(shannon(Array.from({ length: d.s! }, () => 3)), 2);
        if (t.kind === 'areal') expect(Math.abs(t.answer - (d.S0! * speciesLeft(d.p!)) / 100)).toBeLessThan(0.51);
        if (t.kind === 'zehner') expect(t.answer).toBe(d.n! / (d.st ? 1000 : 100));
        if (t.kind === 'even') expect(t.answer).toBeCloseTo(d.H! / Math.log(d.s!), 2);
        if (t.kind === 'vergleich') {
          const H = t.figure!.plots.map((p) => shannon([...new Set(p)].map((s) => p.filter((x) => x === s).length)));
          const right = t.choices![t.answer - 1]!.de;
          expect(right).toBe(H[0]! > H[1]! ? 'Fläche A' : 'Fläche B');
        }
      }
  });
});
