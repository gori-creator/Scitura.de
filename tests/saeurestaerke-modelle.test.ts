import { describe, expect, it } from 'vitest';
import { formulaCounts } from '../src/sim-core/chem';
import { acidModel } from '../src/simulations/chemie/saeurestaerke/molecules';
import { PAIRS } from '../src/simulations/chemie/saeurestaerke/model';

const SUB = '₀₁₂₃₄₅₆₇₈₉';
/** „H₂PO₄⁻“ → { H: 2, P: 1, O: 4 } */
const counts = (label: string) => formulaCounts([...label.replace(/[²⁺⁻]/g, '')].map((c) => (SUB.includes(c) ? String(SUB.indexOf(c)) : c)).join(''));
const atoms = (m: { atoms: { el: string }[] }) => {
  const out: Record<string, number> = {};
  for (const a of m.atoms) out[a.el] = (out[a.el] ?? 0) + 1;
  return out;
};

describe('Modelle der Säure-Base-Paare', () => {
  it.each(PAIRS.map((p) => [p.id, p] as const))('%s: Atome passen zu Säure und Base', (id, p) => {
    const m = acidModel(id);
    expect(atoms(m.acid)).toEqual(counts(p.acid));
    expect(atoms(m.base)).toEqual(counts(p.base));
  });

  it.each(PAIRS.map((p) => [p.id]))('%s: Atome liegen nicht ineinander, Proton zeigt nach außen', (id) => {
    const m = acidModel(id);
    for (let i = 0; i < m.acid.atoms.length; i++)
      for (let j = i + 1; j < m.acid.atoms.length; j++) {
        const a = m.acid.atoms[i]!.pos;
        const b = m.acid.atoms[j]!.pos;
        expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])).toBeGreaterThan(0.55);
      }
    expect(m.protonAt).toBeGreaterThan(0);
    expect(acidModel(id, true).protonAt).toBe(-m.protonAt);
  });
});
