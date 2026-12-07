import { describe, expect, it } from 'vitest';
import { checkTask, combustion, condensedFormula, hydrogens, ISOMERS, isomerCount, layout, makeTask, molarMass, nameSkeleton, parseSkeleton, SERIES, stateAt, TASK_KINDS } from '../src/simulations/chemie/alkane/model';

describe('alkane: homologe Reihe', () => {
  it('Formeln und Massen', () => {
    expect(hydrogens(1)).toBe(4);
    expect(hydrogens(8)).toBe(18);
    expect(molarMass(1)).toBeCloseTo(16.04, 2);
    expect(molarMass(8)).toBeCloseTo(114.23, 2);
    expect(condensedFormula(4)).toBe('CH_3–CH_2–CH_2–CH_3');
  });
  it('Siedetemperaturen steigen, Zustand bei 20 °C', () => {
    for (let i = 1; i < SERIES.length; i++) expect(SERIES[i]!.bp).toBeGreaterThan(SERIES[i - 1]!.bp);
    expect(SERIES.filter((a) => stateAt(20, a) === 'g').map((a) => a.n)).toEqual([1, 2, 3, 4]);
    expect(SERIES.filter((a) => stateAt(20, a) === 'l').length).toBe(6);
  });
  it('Verbrennung ausgeglichen', () => {
    for (let n = 1; n <= 10; n++) {
      const q = combustion(n);
      expect(q.alkane * n).toBe(q.co2);
      expect(q.alkane * hydrogens(n)).toBe(2 * q.h2o);
      expect(2 * q.o2).toBe(2 * q.co2 + q.h2o);
    }
    expect(combustion(3)).toEqual({ alkane: 1, o2: 5, co2: 3, h2o: 4 });
    expect(combustion(2)).toEqual({ alkane: 2, o2: 7, co2: 4, h2o: 6 });
  });
});

describe('alkane: Isomere und Namen', () => {
  it('Anzahl der Isomere', () => {
    expect([4, 5, 6, 7].map(isomerCount)).toEqual([2, 3, 5, 9]);
    for (const n of [4, 5, 6, 7]) for (const i of ISOMERS[n]!) expect(parseSkeleton(i.code).length).toBe(n);
  });
  it('Namen nach IUPAC', () => {
    const names = (n: number) => ISOMERS[n]!.map((i) => nameSkeleton(parseSkeleton(i.code)).name.de);
    expect(names(4)).toEqual(['Butan', '2-Methylpropan']);
    expect(names(5)).toEqual(['Pentan', '2-Methylbutan', '2,2-Dimethylpropan']);
    expect(names(6)).toEqual(['Hexan', '2-Methylpentan', '3-Methylpentan', '2,3-Dimethylbutan', '2,2-Dimethylbutan']);
    expect(names(7)).toEqual(['Heptan', '2-Methylhexan', '3-Methylhexan', '3-Ethylpentan', '2,3-Dimethylpentan', '2,4-Dimethylpentan', '2,2-Dimethylpentan', '3,3-Dimethylpentan', '2,2,3-Trimethylbutan']);
    expect(nameSkeleton(parseSkeleton('CC(C)(C)CC(C)C')).name).toEqual({ de: '2,2,4-Trimethylpentan', en: '2,2,4-trimethylpentane' });
    expect(nameSkeleton(parseSkeleton('CCC(CC)C(C)CC')).name.de).toBe('3-Ethyl-4-methylhexan');
    // Kette als Abzweig geschrieben: längste Kette wird trotzdem gefunden
    expect(nameSkeleton(parseSkeleton('C(CC)(CCC)C')).name.de).toBe('3-Methylhexan');
  });
  it('Verzweigung senkt die Siedetemperatur', () => {
    for (const n of [4, 5, 6, 7]) {
      const [straight, ...rest] = ISOMERS[n]!;
      for (const i of rest) expect(i.bp).toBeLessThan(straight!.bp);
    }
  });
  it('Koordinaten: Bindungen haben Länge 1, keine Atome übereinander', () => {
    for (const n of [4, 5, 6, 7])
      for (const i of ISOMERS[n]!) {
        const adj = parseSkeleton(i.code);
        const { chain } = nameSkeleton(adj);
        for (const zig of [false, true]) {
          const P = layout(adj, chain, zig);
          adj.forEach((nb, a) => nb.forEach((b) => expect(Math.hypot(P[a]!.x - P[b]!.x, P[a]!.y - P[b]!.y)).toBeCloseTo(1, 5)));
          for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) expect(Math.hypot(P[a]!.x - P[b]!.x, P[a]!.y - P[b]!.y), `${i.code} ${zig}`).toBeGreaterThan(0.7);
        }
      }
  });
});

describe('alkane: Aufgaben', () => {
  it('alle Arten lösbar', () => {
    for (let n = 1; n <= TASK_KINDS.length * 3; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % TASK_KINDS.length]);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      }
    }
  });
});
