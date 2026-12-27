import { describe, expect, it } from 'vitest';
import {
  advance,
  CHIASMA,
  chromatids,
  chromosomePoses,
  cellsAt,
  code,
  combinations,
  counts,
  crossed,
  fault,
  gameteIndex,
  gametes,
  innerSister,
  LOCUS_A,
  LOCUS_B,
  mitosisCounts,
  mitosisPoses,
  originAt,
  PAIRS,
  recombine,
  SEGMENTS,
  share,
  sideOf,
  split,
  T_SPLIT1,
  T_SPLIT2,
  zygoteCount,
  type Sides,
  type Unit,
} from '../src/simulations/biologie/meiose/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/biologie/meiose/tasks';

const ALL_SIDES: Sides[] = [
  { lang: -1, kurz: -1 },
  { lang: -1, kurz: 1 },
  { lang: 1, kurz: -1 },
  { lang: 1, kurz: 1 },
];

describe('Meiose: Zählwerte', () => {
  it('Modellzelle 4/8, nach Meiose I 2/4, nach Meiose II 2/2', () => {
    expect(counts(0)).toEqual({ chromosomes: 4, chromatids: 8, cells: 1 });
    expect(counts(58)).toEqual({ chromosomes: 2, chromatids: 4, cells: 2 });
    expect(counts(100)).toEqual({ chromosomes: 2, chromatids: 2, cells: 4 });
  });

  it('Mensch 46/92, 23/46, 23/23', () => {
    expect(counts(0, 46)).toMatchObject({ chromosomes: 46, chromatids: 92 });
    expect(counts(60, 46)).toMatchObject({ chromosomes: 23, chromatids: 46 });
    expect(counts(100, 46)).toMatchObject({ chromosomes: 23, chromatids: 23 });
  });

  it('Mitose im Vergleich: 2 erbgleiche Zellen mit 4 Chromosomen', () => {
    expect(mitosisCounts(100)).toEqual({ chromosomes: 4, chromatids: 4, cells: 2 });
    const end = mitosisPoses(100);
    const set = (s: number) => end.filter((p) => Math.sign(p.x) === s).map((p) => `${p.pair}-${p.origin}`).sort();
    expect(set(-1)).toEqual(set(1));
    expect(set(-1)).toHaveLength(4);
  });
});

describe('Meiose: Trennung', () => {
  it('Meiose I trennt Homologe, Schwesterchromatiden bleiben zusammen', () => {
    for (const kind of ['sp', 'ei'] as const) {
      const poses = chromosomePoses(55, true, kind);
      expect(poses).toHaveLength(4);
      for (const p of poses) {
        expect(p.chromatids).toHaveLength(2);
        expect(new Set(p.chromatids.map((c) => `${c.pair}-${c.origin}`)).size).toBe(1);
      }
      for (const pair of PAIRS) {
        const [a, b] = poses.filter((p) => p.pair === pair);
        expect(a!.origin).not.toBe(b!.origin);
        expect(Math.abs(a!.x - b!.x)).toBeGreaterThan(0.8);
      }
    }
  });

  it('erst Meiose II trennt die Chromatiden', () => {
    expect(chromosomePoses(T_SPLIT2 - 0.5, true)).toHaveLength(4);
    const after = chromosomePoses(84, true);
    expect(after).toHaveLength(8);
    for (const x of [-1, 1]) {
      for (const pair of PAIRS) {
        const two = after.filter((p) => p.pair === pair && Math.sign(p.x) === x);
        expect(two.map((p) => p.chromatids[0]!.sister).sort()).toEqual([0, 1]);
        expect(two[0]!.origin).toBe(two[1]!.origin);
        expect(Math.abs(two[0]!.y - two[1]!.y)).toBeGreaterThan(1);
      }
    }
  });

  it('vor der Trennung liegen die Homologen auf beiden Seiten der Platte', () => {
    const poses = chromosomePoses(T_SPLIT1 - 1, true);
    for (const pair of PAIRS) {
      const xs = poses.filter((p) => p.pair === pair).map((p) => p.x);
      expect(xs[0]! * xs[1]!).toBeLessThan(0);
    }
  });
});

describe('Meiose: Crossing-over und Erbmaterial', () => {
  it('tauscht nur zwischen Nicht-Schwesterchromatiden', () => {
    for (const sides of ALL_SIDES) {
      const list = chromatids(100, true, sides);
      for (const pair of PAIRS) {
        for (const origin of ['p', 'm'] as const) {
          const sisters = list.filter((c) => c.pair === pair && c.origin === origin);
          const changed = sisters.filter((c) => c.pieces.length > 1);
          expect(changed).toHaveLength(1);
          expect(changed[0]!.sister).toBe(innerSister(sideOf(pair, origin, sides)));
        }
      }
    }
    expect(chromatids(10, true).every((c) => c.pieces.length === 1)).toBe(true);
    expect(chromatids(100, false).every((c) => c.pieces.length === 1)).toBe(true);
  });

  it('die vier Keimzellen enthalten zusammen genau das verdoppelte Ausgangsmaterial', () => {
    for (const sides of ALL_SIDES) {
      for (const co of [false, true]) {
        const four = gametes(co, sides);
        expect(four.map((g) => g.length)).toEqual([2, 2, 2, 2]);
        for (const g of four) expect(new Set(g.map((c) => c.pair)).size).toBe(2);
        for (const pair of PAIRS) {
          const all = four.flat().filter((c) => c.pair === pair);
          expect(all).toHaveLength(4);
          for (let x = 0.01; x < 1; x += 0.02) {
            expect(all.filter((c) => originAt(c.pieces, x) === 'p')).toHaveLength(2);
          }
          expect(all.reduce((s, c) => s + share(c.pieces, 'p'), 0)).toBeCloseTo(2, 9);
        }
      }
    }
  });

  it('jede Seite und Schwester ergibt eine eigene Keimzelle', () => {
    expect(new Set([-1, 1].flatMap((s) => [0, 1].map((k) => gameteIndex(s as -1 | 1, k as 0 | 1)))).size).toBe(4);
  });

  it('neue Kombinationen nur bei Bruchstelle zwischen den Genorten', () => {
    expect(recombine(0.62).map((c) => c.alleles).sort()).toEqual(['AB', 'Ab', 'aB', 'ab']);
    expect(recombine(0.3).filter((c) => c.isNew)).toHaveLength(2);
    for (const at of [LOCUS_A - 0.05, LOCUS_B + 0.05]) expect(recombine(at).filter((c) => c.isNew)).toHaveLength(0);
  });

  it('getauscht wird das vom Centromer abgewandte Ende', () => {
    expect(crossed('p', CHIASMA.lang)).toEqual([{ to: CHIASMA.lang, origin: 'p' }, { to: 1, origin: 'm' }]);
    expect(crossed('p', 0.2)).toEqual([{ to: 0.2, origin: 'm' }, { to: 1, origin: 'p' }]);
  });
});

describe('Meiose: Verteilung und Fehlverteilung', () => {
  it('2 hoch n Möglichkeiten; Mensch 8 388 608; Elternpaar etwa 7 · 10^13', () => {
    expect(combinations(2)).toBe(4);
    expect(combinations(23)).toBe(8_388_608);
    expect(combinations(46)).toBeCloseTo(7.04e13, -11);
    for (const n of [1, 2, 3, 4]) {
      const seen = new Set<number>();
      for (let o = 0; o < combinations(n); o++) for (const c of split(n, o)) seen.add(code(c));
      expect(seen.size).toBe(combinations(n));
    }
  });

  const short = (g: readonly Unit[]) => g.filter((u) => u[0] === 'kurz').length;

  it('Fehler in Meiose I: alle vier betroffen, zweimal n + 1, zweimal n − 1', () => {
    expect(fault('m1').gametes.map((g) => g.length).sort()).toEqual([1, 1, 3, 3]);
    expect(fault('m1').gametes.map(short).sort()).toEqual([0, 0, 2, 2]);
  });

  it('Fehler in Meiose II: zweimal n, einmal n + 1, einmal n − 1', () => {
    const g = fault('m2').gametes;
    expect(g.map((x) => x.length).sort()).toEqual([1, 2, 2, 3]);
    expect(g.map((x) => zygoteCount(x)).sort()).toEqual([3, 4, 4, 5]);
  });

  it('auch mit Fehler bleibt das Material erhalten (8 Chromatiden)', () => {
    for (const where of ['m1', 'm2'] as const) expect(fault(where).gametes.flat()).toHaveLength(8);
  });
});

describe('Meiose: Zeitablauf und Zellen', () => {
  it('Phasen decken 0 bis 100 lückenlos ab, Abspielen endet bei 100', () => {
    SEGMENTS.forEach((s, i) => expect(s.from).toBe(i ? SEGMENTS[i - 1]!.to : 0));
    expect(SEGMENTS.at(-1)!.to).toBe(100);
    let t = 0;
    for (let i = 0; i < 2000 && t < 100; i++) t = advance(t, 0.05);
    expect(t).toBe(100);
  });

  it('1, 2 und 4 Zellen; bei der Eizelle eine große und drei Polkörperchen', () => {
    expect(cellsAt(10, 'sp')).toHaveLength(1);
    expect(cellsAt(60, 'sp')).toHaveLength(2);
    expect(cellsAt(100, 'sp')).toHaveLength(4);
    const egg = cellsAt(100, 'ei');
    expect(egg.filter((c) => c.role === 'ei')).toHaveLength(1);
    expect(egg.filter((c) => c.role === 'pk')).toHaveLength(3);
  });
});

describe('Meiose: Aufgaben', () => {
  it('alle Arten sind lösbar, auf zwei Niveaus', () => {
    const levels = new Set<string>();
    expect(TASK_COUNT).toBeGreaterThanOrEqual(10);
    for (let n = 1; n <= TASK_COUNT * 6; n++) {
      const task = makeTask(n);
      levels.add(task.level);
      const right = task.order ?? String(task.options ? task.answer + 1 : task.answer);
      expect(checkTask(task, right), `Aufgabe ${n}`).toBe('ok');
      expect(checkTask(task, ''), `Aufgabe ${n}`).toBe('invalid');
      if (task.options) expect(new Set(task.options.map((o) => o.de)).size).toBe(task.options.length);
    }
    expect(levels.size).toBe(2);
  });
});
