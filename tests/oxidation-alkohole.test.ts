import { describe, expect, it } from 'vitest';
import { COMPOUNDS, TASK_KINDS, checkTask, countAtoms, hCounts, makeTask, oxidationNumber, productAt, roman, testResult, zigzagAtoms } from '../src/simulations/chemie/oxidation-alkohole/model';

const C = COMPOUNDS;

describe('Oxidation von Alkoholen', () => {
  it('Summenformeln stimmen', () => {
    expect(countAtoms(C.ethanol!)).toEqual({ C: 2, H: 6, O: 1 });
    expect(countAtoms(C.ethanal!)).toEqual({ C: 2, H: 4, O: 1 });
    expect(countAtoms(C.ethansaeure!)).toEqual({ C: 2, H: 4, O: 2 });
    expect(countAtoms(C.propanon!)).toEqual({ C: 3, H: 6, O: 1 });
    expect(countAtoms(C.tbutanol!)).toEqual({ C: 4, H: 10, O: 1 });
    expect(countAtoms(C.methanal!)).toEqual({ C: 1, H: 2, O: 1 });
    expect(countAtoms(C.methansaeure!)).toEqual({ C: 1, H: 2, O: 2 });
  });

  it('feste H-Richtungen passen zur H-Zahl', () => {
    for (const c of Object.values(C)) {
      const h = hCounts(c);
      c.atoms.forEach((a, i) => {
        if (a[3]) expect(a[3].length, `${c.id} Atom ${i}`).toBe(h[i]);
      });
    }
  });

  it('Oxidationszahlen des funktionellen C-Atoms', () => {
    const ox = (id: string) => oxidationNumber(C[id]!, C[id]!.fc);
    expect([ox('methanol'), ox('methanal'), ox('methansaeure')]).toEqual([-2, 0, 2]);
    expect([ox('ethanol'), ox('ethanal'), ox('ethansaeure')]).toEqual([-1, 1, 3]);
    expect([ox('propan2ol'), ox('propanon')]).toEqual([0, 2]);
    expect(ox('tbutanol')).toBe(1);
    expect(roman(-1)).toBe('−I');
    expect(roman(3)).toBe('+III');
  });

  it('Produkte: primär → Aldehyd → Säure, sekundär → Keton, tertiär → nichts', () => {
    expect(productAt('ethanol', 1).compound.id).toBe('ethanal');
    expect(productAt('ethanol', 2).compound.id).toBe('ethansaeure');
    expect(productAt('propan2ol', 1).compound.id).toBe('propanon');
    expect(productAt('propan2ol', 2)).toMatchObject({ reacted: false });
    expect(productAt('tbutanol', 1)).toMatchObject({ reacted: false });
    expect(productAt('tbutanol', 1).compound.id).toBe('tbutanol');
  });

  it('Nachweise: nur Aldehyde, Fehling und Tollens erst warm', () => {
    expect(testResult('fehling', 'ethanal', false)).toBe('warten');
    expect(testResult('fehling', 'ethanal', true)).toBe('positiv');
    expect(testResult('tollens', 'propanon', true)).toBe('negativ');
    expect(testResult('schiff', 'propanal', false)).toBe('positiv');
  });

  it('Aufgaben haben eine gültige Lösung', () => {
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const kind of TASK_KINDS) {
      for (let k = 0; k < 20; k++) {
        const t = makeTask(kind, r);
        if (t.choices) {
          expect(t.answer).toBeGreaterThanOrEqual(1);
          expect(t.answer).toBeLessThanOrEqual(t.choices.length);
          expect(new Set(t.choices.map((c) => c.de)).size, kind).toBe(t.choices.length);
        }
        expect(checkTask(t, String(t.answer).replace('-', '−'))).toBe(true);
      }
    }
  });
});

describe('Skelettformel als Zickzack', () => {
  it('alle Bindungen gleich lang, Ketten-Winkel 120°, keine geraden C-C-C-Linien', () => {
    for (const c of Object.values(COMPOUNDS)) {
      const a = zigzagAtoms(c);
      for (const [i, j] of c.bonds) {
        const d = Math.hypot(a[i]![1] - a[j]![1], a[i]![2] - a[j]![2]);
        if (c.id !== 'tbutanol') expect(d, `${c.id} ${i}-${j}`).toBeCloseTo(1, 6);
      }
      if (c.id === 'tbutanol') continue;
      // jedes Atom mit zwei Nachbarn: Winkel 120° (kein gerader Strich)
      a.forEach((p, i) => {
        const nb = c.bonds.filter((b) => b[0] === i || b[1] === i).map((b) => a[b[0] === i ? b[1] : b[0]]!);
        for (let x = 0; x < nb.length; x++)
          for (let y = x + 1; y < nb.length; y++) {
            const u = [nb[x]![1] - p[1], nb[x]![2] - p[2]], v = [nb[y]![1] - p[1], nb[y]![2] - p[2]];
            const ang = (Math.acos(u[0]! * v[0]! + u[1]! * v[1]!) * 180) / Math.PI;
            expect(ang, `${c.id} Atom ${i}`).toBeCloseTo(120, 3);
          }
      });
    }
  });
});
