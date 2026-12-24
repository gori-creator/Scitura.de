import { describe, expect, it } from 'vitest';
import { buildMolecule, fitMolecule3D, moleculeTo3D, type AtomSpec, type BondSpec, type Molecule3D } from '../src/sim-core/chem';

const build = (atoms: AtomSpec[], bonds: BondSpec[]): Molecule3D => moleculeTo3D(buildMolecule({ id: 't', name: { de: 't', en: 't' }, formula: '', atoms, bonds }));
const chain = (n: number): Molecule3D =>
  build(
    Array.from({ length: n }, (_, i): AtomSpec => ['C', i * 0.87, i % 2 ? 0.5 : 0]),
    Array.from({ length: n - 1 }, (_, i): BondSpec => [i, i + 1]),
  );
const angle = (m: Molecule3D, a: number, b: number, c: number): number => {
  const v = [a, c].map((k) => m.atoms[k]!.pos.map((x, i) => x - m.atoms[b]!.pos[i]!));
  const dot = v[0]!.reduce((s, x, i) => s + x * v[1]![i]!, 0);
  return (Math.acos(dot / (Math.hypot(...v[0]!) * Math.hypot(...v[1]!))) * 180) / Math.PI;
};
const dist = (m: Molecule3D, a: number, b: number): number => Math.hypot(...m.atoms[a]!.pos.map((x, i) => x - m.atoms[b]!.pos[i]!));

/** Alle Winkel an Atom b */
const anglesAt = (m: Molecule3D, b: number): number[] => {
  const nb = m.bonds.flatMap((x) => (x.a === b ? [x.b] : x.b === b ? [x.a] : []));
  return nb.flatMap((a, i) => nb.slice(i + 1).map((c) => angle(m, a, b, c)));
};

describe('moleculeTo3D', () => {
  it('Methan und Decan: alle Winkel am Kohlenstoff 109,5°', () => {
    for (const n of [1, 2, 10]) {
      const m = chain(n);
      expect(m.atoms).toHaveLength(3 * n + 2);
      for (let i = 0; i < n; i++) for (const w of anglesAt(m, i)) expect(w).toBeCloseTo(109.47, 1);
    }
  });

  it('kein Atom liegt auf einem anderen, auch bei verzweigten Ketten', () => {
    // 2,2,3-Trimethylbutan
    const m = build([['C', 0, 0], ['C', 1, 0], ['C', 2, 0], ['C', 3, 0], ['C', 1, 1], ['C', 1, -1], ['C', 2, 1]], [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [2, 6]]);
    for (let i = 0; i < m.atoms.length; i++) for (let j = 0; j < i; j++) expect(dist(m, i, j)).toBeGreaterThan(0.6);
  });

  it('die Kette liegt gestreckt und waagerecht, Atom 1 links', () => {
    const m = chain(6);
    expect(dist(m, 0, 5)).toBeCloseTo(Math.hypot(5 * Math.sin((109.47 / 2) * (Math.PI / 180)), Math.cos((109.47 / 2) * (Math.PI / 180))), 1);
    expect(m.atoms[0]!.pos[0]).toBeLessThan(m.atoms[5]!.pos[0] - 3);
  });

  it('Doppelbindung: 120°, eben, cis und trans wie in der 2D-Zeichnung', () => {
    const but = (y: number): Molecule3D => build([['C', 0, 0], ['C', 1, 0.5], ['C', 2, 0.5], ['C', 3, y]], [[0, 1], [1, 2, 2], [2, 3]]);
    const cis = but(0);
    const trans = but(1);
    for (const m of [cis, trans]) for (const w of [...anglesAt(m, 1), ...anglesAt(m, 2)]) expect(w).toBeCloseTo(120, 1);
    expect(dist(cis, 0, 3)).toBeLessThan(dist(trans, 0, 3) - 0.5);
    // eben: C1 … C4 und die H-Atome der Doppelbindung haben dasselbe z (nach dem Ausrichten)
    for (const m of [cis, trans]) for (let i = 0; i < 4; i++) expect(m.atoms[i]!.pos[2]).toBeCloseTo(m.atoms[0]!.pos[2], 2);
  });

  it('Dreifachbindung ist gerade', () => {
    const m = build([['C', 0, 0], ['C', 1, 0], ['C', 2, 0], ['C', 3, 0]], [[0, 1], [1, 2, 3], [2, 3]]);
    expect(angle(m, 0, 1, 2)).toBeCloseTo(180, 1);
    expect(angle(m, 1, 2, 3)).toBeCloseTo(180, 1);
  });

  it('Carboxygruppe ist eben mit 120°', () => {
    const m = build([['C', 0, 0], ['C', 1, 0], ['O', 1.5, -0.8], ['O', 1.5, 0.8]], [[0, 1], [1, 2, 2], [1, 3]]);
    for (const w of anglesAt(m, 1)) expect(w).toBeCloseTo(120, 1);
  });

  it('Ringe behalten ihre 2D-Lage', () => {
    const m = build([['C', 0, 0], ['C', 1, 0], ['C', 0.5, 0.9]], [[0, 1], [1, 2], [2, 0]]);
    expect(m.atoms[1]!.pos).toEqual([1, -0, 0]);
  });

  it('fitMolecule3D passt das Modell ein', () => {
    const m = chain(10);
    const b = fitMolecule3D(m, 'ballstick', 400, 200);
    const half = Math.max(...m.atoms.map((a) => Math.hypot(a.pos[0], a.pos[2])));
    expect(half * b).toBeLessThan(200);
    expect(b).toBeGreaterThan(20);
  });
});
