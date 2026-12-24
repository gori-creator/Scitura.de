import { describe, expect, it } from 'vitest';
import { buildMolecule, moleculeTo3D, ModelView } from '../src/sim-core/chem';

const water = () => buildMolecule({ id: 'h2o', name: { de: 'Wasser', en: 'water' }, formula: 'H₂O', atoms: [['O', 0, 0, { hAngles: [38, 142] }]], bonds: [] });

describe('Einzelne Atome mit Wasserstoff', () => {
  it('baut Wasser gewinkelt (rund 105 bis 110 Grad)', () => {
    const m = moleculeTo3D(water());
    const o = m.atoms.findIndex((a) => a.el === 'O');
    const [a, b] = m.atoms.filter((x) => x.el === 'H').map((h) => ({ x: h.pos[0] - m.atoms[o]!.pos[0], y: h.pos[1] - m.atoms[o]!.pos[1], z: h.pos[2] - m.atoms[o]!.pos[2] }));
    const len = (v: { x: number; y: number; z: number }) => Math.hypot(v.x, v.y, v.z);
    const angle = (Math.acos((a!.x * b!.x + a!.y * b!.y + a!.z * b!.z) / (len(a!) * len(b!))) * 180) / Math.PI;
    expect(angle).toBeGreaterThan(103);
    expect(angle).toBeLessThan(111);
  });
});

describe('ModelView', () => {
  it('baut jedes Modell nur einmal', () => {
    const view = new ModelView({ addTarget() {} } as never);
    let n = 0;
    const build = () => (n++, water());
    expect(view.model('w', build)).toBe(view.model('w', build));
    expect(n).toBe(1);
  });
});
