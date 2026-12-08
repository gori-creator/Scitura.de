import { describe, expect, it } from 'vitest';
import { checkTask, family, makeTask, relation, setById, SETS, sumFormula, TASK_KINDS } from '../src/simulations/chemie/isomerie/model';

describe('Isomerie', () => {
  it('alle Isomere einer Gruppe haben dieselbe Summenformel', () => {
    for (const s of SETS) for (const x of s.list) expect(sumFormula(x), x.id).toBe(s.formula);
  });

  it('Art der Isomerie', () => {
    const g = (set: string, id: string) => setById(set).list.find((x) => x.id === id)!;
    expect(relation(g('c4h10', 'butan'), g('c4h10', 'methylpropan'))).toBe('kette');
    expect(relation(g('c3h8o', 'p1ol'), g('c3h8o', 'p2ol'))).toBe('stellung');
    expect(relation(g('c3h8o', 'p1ol'), g('c3h8o', 'meoet'))).toBe('funktion');
    expect(relation(g('c3h6o', 'propanal'), g('c3h6o', 'propanon'))).toBe('funktion');
    expect(relation(g('c4h8', 'cis2'), g('c4h8', 'trans2'))).toBe('cistrans');
    expect(relation(g('c4h8', 'but1en'), g('c4h8', 'cis2'))).toBe('stellung');
    expect(relation(g('c4h8', 'but1en'), g('c4h8', 'methylpropen'))).toBe('kette');
    expect(relation(g('c2h2cl2', 'dce11'), g('c2h2cl2', 'dcecis'))).toBe('stellung');
    expect(family('cistrans')).toBe('stereo');
    expect(family('kette')).toBe('konstitution');
  });

  it('feste H-Richtungen passen', () => {
    const p = setById('c3h6o').list[0]!;
    expect(p.atoms[2]![3]).toEqual([0]);
  });

  it('Aufgaben haben eine gültige Lösung', () => {
    let seed = 5;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const kind of TASK_KINDS) {
      for (let k = 0; k < 20; k++) {
        const t = makeTask(kind, r);
        if (t.choices) {
          expect(t.answer).toBeGreaterThanOrEqual(1);
          expect(t.answer).toBeLessThanOrEqual(t.choices.length);
          expect(new Set(t.choices.map((c) => c.de)).size, kind).toBe(t.choices.length);
        }
        expect(checkTask(t, String(t.answer))).toBe(true);
      }
    }
  });
});
