import { describe, expect, it } from 'vitest';
import { acidById, triglyceride } from '../src/simulations/chemie/fette/model';
import { chainPath, fatModel } from '../src/simulations/chemie/fette/shape';

const count = (atoms: { el: string }[], el: string) => atoms.filter((a) => a.el === el).length;
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const plain = (s: string) => s.replace(/[₀-₉]/g, (c) => String(SUB.indexOf(c)));

describe('Fettmolekül als Modell', () => {
  for (const ids of [['pal', 'ole', 'lin'], ['ste', 'ste', 'ste'], ['aln', 'lau', 'ole']]) {
    it(`hat die Atome der Summenformel (${ids.join(', ')})`, () => {
      const m = fatModel(ids.map(acidById)).model;
      expect(`C${count(m.atoms, 'C')}H${count(m.atoms, 'H')}O${count(m.atoms, 'O')}`).toBe(plain(triglyceride(ids).formula));
    });
  }
  it('zeigt Doppelbindungen als cis: beide H-Atome auf derselben Seite', () => {
    const { model } = fatModel(['pal', 'ole', 'lin'].map(acidById));
    const cc = model.bonds.filter((b) => b.order === 2 && model.atoms[b.a]!.el === 'C' && model.atoms[b.b]!.el === 'C');
    expect(cc).toHaveLength(3);
    for (const b of cc) {
      const A = model.atoms[b.a]!.pos;
      const B = model.atoms[b.b]!.pos;
      const side = (i: number) => {
        const h = model.bonds.find((q) => (q.a === i && model.atoms[q.b]!.el === 'H') || (q.b === i && model.atoms[q.a]!.el === 'H'))!;
        const H = model.atoms[h.a === i ? h.b : h.a]!.pos;
        return Math.sign((B[0] - A[0]) * (H[1] - A[1]) - (B[1] - A[1]) * (H[0] - A[0]));
      };
      expect(side(b.a)).toBe(side(b.b));
    }
  });
  it('spaltet bei der Verseifung in Glycerin und drei Seifen-Ionen mit Natrium-Ionen', () => {
    const m = fatModel(['pal', 'ole', 'lin'].map(acidById), 1).model;
    expect(count(m.atoms, 'Na')).toBe(3);
    expect(count(m.atoms, 'O')).toBe(9);
    expect(m.atoms.reduce((s, a) => s + a.charge, 0)).toBe(0);
  });
  it('lässt gesättigte Ketten gerade', () => {
    const p = chainPath({ c: 18, db: [] }, 1);
    expect(Math.abs(p[16]!.y - p[0]!.y)).toBeLessThan(1e-9);
  });
});
