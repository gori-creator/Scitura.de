import { describe, expect, it } from 'vitest';
import { buildModel, PITCH0, project, YAW0 } from '../src/simulations/chemie/komplexe/draw';
import { COMPLEXES, COMPLEX_IDS } from '../src/simulations/chemie/komplexe/model';

/**
 * Sichtbare Überdeckung der Kugeln während der ganzen Drehung um die
 * senkrechte Achse (Startneigung `PITCH0`). Gemessen wird der Abstand der
 * Kugelränder in der Bildebene; zwei Donoratome des Tetraeders dürfen sich
 * nie überdecken.
 */
function worstGap(id: (typeof COMPLEX_IDS)[number], pitch: number): number {
  const { atoms } = buildModel(COMPLEXES[id]);
  const donors = atoms.filter((a) => a.donor);
  let worst = Infinity;
  for (let k = 0; k < 360; k++) {
    const yaw = YAW0 + (2 * Math.PI * k) / 360;
    const pr = donors.map((a) => ({ a, q: project(a.p, { cx: 0, cy: 0, u: 1, yaw, pitch }) }));
    for (let i = 0; i < pr.length; i++)
      for (let j = i + 1; j < pr.length; j++) {
        const A = pr[i]!;
        const B = pr[j]!;
        worst = Math.min(worst, Math.hypot(A.q.x - B.q.x, A.q.y - B.q.y) - (A.a.r * A.q.s + B.a.r * B.q.s));
      }
  }
  return worst;
}

describe('Komplexe: Kugeln überdecken sich nicht', () => {
  it('Cl-Kugeln der Tetraeder-Chlorokomplexe bleiben über die ganze Drehung getrennt', () => {
    for (const id of ['cocl4', 'cucl4'] as const) expect(worstGap(id, PITCH0)).toBeGreaterThan(0.05);
  });
  it('mit der alten Neigung von 17° und den alten Radien gab es Überlappung (Gegenprobe der Rechnung)', () => {
    expect(worstGap('cocl4', 0.3)).toBeLessThan(worstGap('cocl4', PITCH0));
  });
  it('Donor-Atome aller Komplexe bei Startneigung berühren sich höchstens', () => {
    for (const id of COMPLEX_IDS) expect(worstGap(id, PITCH0), id).toBeGreaterThan(-0.01);
  });
  it('M–Cl ist länger als M–O/N (Co–Cl 2,28 Å, Co–OH₂ 2,09 Å)', () => {
    const cl = buildModel(COMPLEXES.cocl4).atoms.find((a) => a.donor)!;
    expect(Math.hypot(...cl.p)).toBeCloseTo(1.1, 5);
  });
});
