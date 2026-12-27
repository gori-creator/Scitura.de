import { describe, expect, it } from 'vitest';
import {
  binomial,
  bloodType,
  chiSquare,
  cross,
  diCross,
  diGametes,
  drawOffspring,
  flowerColor,
  GENOS,
  keyFamily,
  MENDEL,
  P_FOUR_3_TO_1,
  PEDIGREES,
  pedigreeAnswer,
  pedigreeGenotypes,
  probAllDominant,
  reduceRatio,
  square,
  testOffspring,
  unknownGeno,
} from '../src/simulations/biologie/mendel/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/biologie/mendel/tasks';

describe('Mendel: ein Merkmal', () => {
  it('rechnet die Prüfwerte des Steckbriefs', () => {
    expect(cross('AA', 'aa').geno).toEqual([0, 4, 0]);
    expect(reduceRatio(cross('Aa', 'Aa').geno)).toEqual([1, 2, 1]);
    expect(reduceRatio([cross('Aa', 'Aa').dom, cross('Aa', 'Aa').rez])).toEqual([3, 1]);
    expect(reduceRatio([cross('Aa', 'aa').dom, cross('Aa', 'aa').rez])).toEqual([1, 1]);
  });

  it('schreibt das dominante Allel immer zuerst', () => {
    for (const a of GENOS) for (const b of GENOS) for (const g of square(a, b).flat()) expect(GENOS).toContain(g);
  });
});

describe('Mendel: zwei Merkmale', () => {
  it('AaBb × AaBb ergibt 9 : 3 : 3 : 1', () => {
    expect(diCross('AaBb', 'AaBb', false).counts).toEqual([9, 3, 3, 1]);
  });

  it('AaBb × aabb ergibt 1 : 1 : 1 : 1', () => {
    expect(reduceRatio(diCross('AaBb', 'aabb', false).counts)).toEqual([1, 1, 1, 1]);
  });

  it('vollständige Kopplung (AB/ab) ergibt 3 : 1', () => {
    expect(diGametes('AaBb', true)).toEqual(['AB', 'ab']);
    expect(diCross('AaBb', 'AaBb', true).counts).toEqual([3, 0, 0, 1]);
    expect(reduceRatio(diCross('AaBb', 'aabb', true).counts)).toEqual([1, 0, 0, 1]);
  });

  it('nennt Genotypen mit dem dominanten Allel zuerst', () => {
    for (const g of diCross('aaBB', 'AAbb', false).cells.flat()) expect(g).toBe('AaBb');
  });
});

describe('Mendel: Zahlen und Zufall', () => {
  it('hat Mendels Zahlen und deren Verhältnisse', () => {
    expect(MENDEL.form).toEqual({ dom: 5474, rez: 1850 });
    expect(MENDEL.farbe).toEqual({ dom: 6022, rez: 2001 });
    expect(MENDEL.form.dom / MENDEL.form.rez).toBeCloseTo(2.96, 2);
    expect(MENDEL.farbe.dom / MENDEL.farbe.rez).toBeCloseTo(3.01, 2);
    expect([...MENDEL.di]).toEqual([315, 101, 108, 32]);
    expect(MENDEL.di.reduce((a, b) => a + b, 0)).toBe(556);
    expect(chiSquare(MENDEL.di, [9, 3, 3, 1])).toBeCloseTo(0.47, 2);
  });

  it('gibt 42,2 % für genau 3 : 1 bei vier Nachkommen', () => {
    expect(P_FOUR_3_TO_1).toBeCloseTo(4 * 0.75 ** 3 * 0.25, 12);
    expect(P_FOUR_3_TO_1 * 100).toBeCloseTo(42.2, 1);
    expect(binomial(4, 4, 0.75)).toBeCloseTo(0.3164, 4);
  });

  it('zieht reproduzierbar, und die ersten Ziehungen bleiben gleich', () => {
    expect(drawOffspring('Aa', 'Aa', 50, 3)).toEqual(drawOffspring('Aa', 'Aa', 50, 3));
    expect(drawOffspring('Aa', 'Aa', 50, 3)).toEqual(drawOffspring('Aa', 'Aa', 500, 3).slice(0, 50));
    expect(drawOffspring('AA', 'aa', 100, 1).every((g) => g === 'Aa')).toBe(true);
  });

  it('nähert sich bei großen Zahlen der Erwartung', () => {
    for (const seed of [1, 2, 3, 77]) {
      const kids = drawOffspring('Aa', 'Aa', 40000, seed);
      const share = (g: string) => kids.filter((k) => k === g).length / kids.length;
      expect(share('AA')).toBeCloseTo(0.25, 1);
      expect(share('Aa')).toBeCloseTo(0.5, 1);
      expect(Math.abs(1 - share('aa') - 0.75)).toBeLessThan(0.01);
    }
  });
});

describe('Mendel: intermediär, Blutgruppen, Testkreuzung', () => {
  it('Wunderblume 1 : 2 : 1', () => {
    expect(square('RR', 'WW').flat().map(flowerColor)).toEqual(['rosa', 'rosa', 'rosa', 'rosa']);
    const f2 = square('RW', 'RW').flat().map(flowerColor);
    expect([f2.filter((c) => c === 'rot').length, f2.filter((c) => c === 'rosa').length, f2.filter((c) => c === 'weiss').length]).toEqual([1, 2, 1]);
  });

  it('A0 × B0 gibt alle vier Blutgruppen', () => {
    expect(square('A0', 'B0').flat().map(bloodType).sort()).toEqual(['0', 'A', 'AB', 'B']);
    expect(square('B0', 'A0').flat()).toContain('AB');
  });

  it('eine AA-Pflanze liefert nie ein rezessives Kind; Aa-Pflanzen kommen vor', () => {
    const genos = Array.from({ length: 30 }, (_, i) => unknownGeno(i + 1));
    expect(genos).toContain('AA');
    expect(genos).toContain('Aa');
    genos.forEach((g, i) => {
      const kids = testOffspring(i + 1, 40);
      if (g === 'AA') expect(kids.every((k) => k === 'Aa')).toBe(true);
      else expect(kids.some((k) => k === 'aa')).toBe(true);
    });
    expect(probAllDominant(3)).toBe(0.125);
  });
});

describe('Mendel: Stammbäume', () => {
  it('die angegebene Lösung folgt eindeutig aus jedem Stammbaum', () => {
    const expected = ['rez', 'dom', 'beide', 'rez', 'dom', 'rez', 'beide', 'dom'];
    expect(PEDIGREES.map(pedigreeAnswer)).toEqual(expected);
    PEDIGREES.forEach((ped, i) => {
      expect(pedigreeGenotypes(ped, 'dom') !== null, `Familie ${i + 1} dominant`).toBe(expected[i] !== 'rez');
      expect(pedigreeGenotypes(ped, 'rez') !== null, `Familie ${i + 1} rezessiv`).toBe(expected[i] !== 'dom');
      // eindeutige Lösungen haben eine entscheidende Familie zum Begründen
      expect(keyFamily(ped) !== null, `Familie ${i + 1} Begründung`).toBe(expected[i] !== 'beide');
    });
  });

  it('gegen eine Rechnung ohne Abkürzungen geprüft', () => {
    for (const ped of PEDIGREES) {
      for (const mode of ['dom', 'rez'] as const) {
        let found = false;
        const n = ped.length;
        for (let code = 0; code < 3 ** n && !found; code++) {
          const g = ped.map((_, i) => GENOS[Math.floor(code / 3 ** i) % 3]!);
          found = ped.every((p, i) => {
            const shows = mode === 'dom' ? g[i] !== 'aa' : g[i] === 'aa';
            if (shows !== p.affected) return false;
            if (!p.parents) return true;
            const [a, b] = p.parents.map((id) => g[ped.findIndex((q) => q.id === id)]!) as [string, string];
            return square(a, b).flat().includes(g[i]!);
          });
        }
        expect(found).toBe(pedigreeGenotypes(ped, mode) !== null);
      }
    }
  });

  it('Eltern stehen vor ihren Kindern', () => {
    for (const ped of PEDIGREES) for (const p of ped) for (const id of p.parents ?? []) expect(id).toBeLessThan(p.id);
  });
});

describe('Mendel: Aufgaben', () => {
  it('hat 16 Arten mit zwei Niveaus, jede lösbar', () => {
    expect(TASK_COUNT).toBeGreaterThanOrEqual(12);
    for (let n = 1; n <= 80; n++) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= 8 ? 'basic' : 'advanced');
      for (const text of [t.question, t.solution]) {
        expect(text.de.trim()).not.toBe('');
        expect(text.en.trim()).not.toBe('');
      }
      const right = t.options ? String(t.answer + 1) : String(Math.round(t.answer * 100) / 100).replace('.', ',');
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });

  it('rechnet Stichproben richtig', () => {
    expect(makeTask(12).answer).toBeCloseTo(42.1875, 4);
    const m = makeTask(15);
    expect([5474 / 1850, 6022 / 2001].some((v) => Math.abs(v - m.answer) < 1e-9)).toBe(true);
  });
});
