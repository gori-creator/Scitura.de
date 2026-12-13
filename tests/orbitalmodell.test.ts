import { describe, expect, it } from 'vitest';
import {
  angleDeg,
  angularMesh,
  angularNodeCount,
  BOHR_PM,
  boxElectrons,
  boxOffset,
  carbonBond,
  checkBoxes,
  checkTask,
  configText,
  decodeBoxes,
  DIATOMIC_IDS,
  DIATOMICS,
  dot,
  electronCount,
  encodeBoxes,
  groundBoxes,
  hundBoxes,
  HYBRID_ANGLE,
  HYBRID_COUNT,
  hybridDirections,
  hybridFunction,
  hybridOverlap,
  hydrogenEnergy,
  ionCounts,
  LEVEL_IDS,
  LEVELS,
  levelCounts,
  makeTask,
  moElectrons,
  moFilling,
  MOLECULE_IDS,
  MOLECULES,
  moOrder,
  moProfile,
  moSummary,
  mostProbableRadius,
  neutralCounts,
  nextBoxState,
  norm,
  ORBITAL_IDS,
  ORBITALS,
  overlap1s,
  OVERLAP_IDS,
  parseAnswer,
  piEnergy,
  piOverlapFactor,
  plainLabel,
  probabilityWithin,
  psi,
  radial,
  radialNodeCount,
  radialNodes,
  radialProbability,
  radiusFor,
  rMax,
  rng,
  S_SHARE,
  sampleCloud,
  shortConfig,
  stepInfo,
  STEP_TITLES,
  stepText,
  TASK_COUNT,
  TOTAL_BOXES,
  unpairedCount,
  validCharge,
  valenceBoxes,
  Z_MAX,
  type DiatomicId,
  type HybridType,
  type V3,
} from '../src/simulations/chemie/orbitalmodell/model';
import sim from '../src/simulations/chemie/orbitalmodell/index';

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

/** numerisches Integral von r²R² über [0, R] (Trapezregel) */
function norm2(n: number, l: number, R = 120, steps = 24000): number {
  let s = 0;
  for (let i = 1; i <= steps; i++) {
    const r0 = ((i - 1) / steps) * R;
    const r1 = (i / steps) * R;
    s += ((radialProbability(n, l, r0) + radialProbability(n, l, r1)) / 2) * (r1 - r0);
  }
  return s;
}

describe('Wasserstoff-Radialfunktionen', () => {
  const nl: [number, number][] = [
    [1, 0],
    [2, 0],
    [2, 1],
    [3, 0],
    [3, 1],
    [3, 2],
  ];

  it('sind normiert', () => {
    for (const [n, l] of nl) expect(norm2(n, l), `${n}${l}`).toBeCloseTo(1, 4);
  });

  it('1s: R(0) = 2 und exponentieller Abfall', () => {
    expect(radial(1, 0, 0)).toBeCloseTo(2, 9);
    expect(radial(1, 0, 1) / radial(1, 0, 0)).toBeCloseTo(Math.exp(-1), 9);
  });

  it('wahrscheinlichster Abstand: 1s 1 a₀, 2p 4 a₀, 3d 9 a₀ (n² bei l = n − 1)', () => {
    expect(mostProbableRadius(1, 0)).toBeCloseTo(1, 2);
    expect(mostProbableRadius(2, 1)).toBeCloseTo(4, 2);
    expect(mostProbableRadius(3, 2)).toBeCloseTo(9, 2);
  });

  it('2s und 3s: äußeres Maximum bei 3 + √5 bzw. ≈ 13,07 a₀', () => {
    expect(mostProbableRadius(2, 0)).toBeCloseTo(3 + Math.sqrt(5), 2);
    expect(mostProbableRadius(3, 0)).toBeCloseTo(13.07, 1);
  });

  it('Knotenzahl: radial n − l − 1, Winkel l', () => {
    expect(radialNodeCount(1, 0)).toBe(0);
    expect(radialNodeCount(2, 0)).toBe(1);
    expect(radialNodeCount(3, 0)).toBe(2);
    expect(radialNodeCount(3, 1)).toBe(1);
    expect(radialNodeCount(3, 2)).toBe(0);
    expect(angularNodeCount(0)).toBe(0);
    expect(angularNodeCount(1)).toBe(1);
    expect(angularNodeCount(2)).toBe(2);
  });

  it('Knotenkugeln an den bekannten Stellen', () => {
    expect(radialNodes(2, 0)).toHaveLength(1);
    expect(radialNodes(2, 0)[0]).toBeCloseTo(2, 3);
    const n3s = radialNodes(3, 0);
    expect(n3s).toHaveLength(2);
    expect(n3s[0]).toBeCloseTo((9 - 3 * Math.sqrt(3)) / 2, 3);
    expect(n3s[1]).toBeCloseTo((9 + 3 * Math.sqrt(3)) / 2, 3);
    expect(radialNodes(3, 1)[0]).toBeCloseTo(6, 3);
    expect(radialNodes(2, 1)).toEqual([]);
    for (const [n, l] of nl) for (const r of radialNodes(n, l)) expect(Math.abs(radial(n, l, r))).toBeLessThan(1e-6);
  });

  it('90-%-Radius: Wahrscheinlichkeit innerhalb passt', () => {
    for (const [n, l] of nl) {
      const r = radiusFor(n, l, 0.9);
      expect(probabilityWithin(n, l, r)).toBeCloseTo(0.9, 2);
      expect(r).toBeLessThan(rMax(n));
    }
    expect(radiusFor(1, 0, 0.9)).toBeCloseTo(2.66, 1);
  });

  it('Wahrscheinlichkeit steigt mit dem Radius', () => {
    let last = 0;
    for (let r = 0.5; r < 15; r += 0.5) {
      const p = probabilityWithin(2, 1, r);
      expect(p).toBeGreaterThanOrEqual(last);
      last = p;
    }
    expect(last).toBeLessThanOrEqual(1.0001);
  });

  it('Energie −13,6 eV / n²', () => {
    expect(hydrogenEnergy(1)).toBeCloseTo(-13.606, 3);
    expect(hydrogenEnergy(2)).toBeCloseTo(-3.4015, 3);
    expect(hydrogenEnergy(3)).toBeCloseTo(-1.5118, 3);
  });

  it('Bohrscher Radius 52,9 pm', () => {
    expect(BOHR_PM).toBeCloseTo(52.9, 1);
  });
});

describe('Orbitale', () => {
  it('14 Orbitale von 1s bis 3d mit passender Nebenquantenzahl', () => {
    expect(ORBITAL_IDS).toHaveLength(14);
    const count = (n: number, l: number) => ORBITAL_IDS.filter((id) => ORBITALS[id].n === n && ORBITALS[id].l === l).length;
    expect(count(1, 0)).toBe(1);
    expect(count(2, 1)).toBe(3);
    expect(count(3, 1)).toBe(3);
    expect(count(3, 2)).toBe(5);
  });

  it('Anzeigenamen ohne Formatzeichen', () => {
    expect(plainLabel(ORBITALS['2pz'])).toBe('2pz');
    expect(plainLabel(ORBITALS['3dxy'])).toBe('3dxy');
  });

  it('p-Orbitale: Vorzeichenwechsel an der Knotenebene', () => {
    const o = ORBITALS['2pz'];
    expect(psi(o, [0, 0, 3])).toBeGreaterThan(0);
    expect(psi(o, [0, 0, -3])).toBeLessThan(0);
    expect(Math.abs(psi(o, [2, 1, 0]))).toBeLessThan(1e-12);
  });

  it('3dxy: null auf den Achsen, Maximum zwischen den Achsen', () => {
    const o = ORBITALS['3dxy'];
    expect(Math.abs(psi(o, [5, 0, 0]))).toBeLessThan(1e-12);
    expect(Math.abs(psi(o, [0, 5, 0]))).toBeLessThan(1e-12);
    expect(psi(o, [4, 4, 0])).toBeGreaterThan(0);
    expect(psi(o, [4, -4, 0])).toBeLessThan(0);
  });

  it('Winkelanteile sind orthogonal (2px, 2py, 2pz)', () => {
    // Monte-Carlo-freie Probe: Summe über ein gleichmäßiges Gitter
    const ids = ['2px', '2py', '2pz'] as const;
    for (let a = 0; a < 3; a++)
      for (let b = a + 1; b < 3; b++) {
        let s = 0;
        for (let i = 0; i < 40; i++)
          for (let j = 0; j < 80; j++) {
            const th = ((i + 0.5) / 40) * Math.PI;
            const ph = ((j + 0.5) / 80) * 2 * Math.PI;
            const u: V3 = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
            s += ORBITALS[ids[a]!].Y(u) * ORBITALS[ids[b]!].Y(u) * Math.sin(th);
          }
        expect(Math.abs(s / (40 * 80))).toBeLessThan(1e-6);
      }
  });

  it('Punktwolke: reproduzierbar, richtige Anzahl, mittlerer Abstand passt', () => {
    const a = sampleCloud(ORBITALS['1s'], 2000);
    const b = sampleCloud(ORBITALS['1s'], 2000);
    expect(a).toHaveLength(2000);
    expect(a[17]!.p).toEqual(b[17]!.p);
    // Erwartungswert <r> = 1,5 a₀ für 1s
    const mean = a.reduce((s, q) => s + norm(q.p), 0) / a.length;
    expect(mean).toBeGreaterThan(1.35);
    expect(mean).toBeLessThan(1.65);
  });

  it('Punktwolke 2pz: Vorzeichen folgt der z-Koordinate', () => {
    const pts = sampleCloud(ORBITALS['2pz'], 800);
    for (const q of pts) if (Math.abs(q.p[2]) > 1e-6) expect(q.sign).toBe(Math.sign(q.p[2]));
  });

  it('Zufallszahlen im Intervall [0, 1)', () => {
    const r = rng(3);
    for (let i = 0; i < 500; i++) {
      const x = r();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('Flächennetz: Anzahl der Vierecke und Normale nach außen', () => {
    const m = angularMesh(() => 1, 2, 10, 16);
    expect(m).toHaveLength(160);
    for (const q of m) {
      const c: V3 = [0, 1, 2].map((k) => (q.v[0][k]! + q.v[2][k]!) / 2) as V3;
      expect(dot(q.nrm, c)).toBeGreaterThan(0);
    }
  });
});

describe('Besetzung', () => {
  it('acht Unterschalen mit 18 Kästchen bis 4p', () => {
    expect(LEVEL_IDS).toEqual(['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p']);
    expect(TOTAL_BOXES).toBe(18);
    expect(boxOffset('1s')).toBe(0);
    expect(boxOffset('2p')).toBe(2);
    expect(boxOffset('3d')).toBe(10);
    expect(Z_MAX).toBe(36);
  });

  it('Energie steigt in Besetzungsreihenfolge', () => {
    for (let i = 1; i < LEVELS.length; i++) expect(LEVELS[i]!.e).toBeGreaterThan(LEVELS[i - 1]!.e);
  });

  it('Elektronenzahl stimmt für alle Elemente', () => {
    for (let z = 1; z <= Z_MAX; z++) expect(electronCount(neutralCounts(z))).toBe(z);
  });

  it('Konfigurationen der Prüfwerte', () => {
    expect(shortConfig(neutralCounts(26))).toBe('[Ar] 3d⁶ 4s²');
    expect(shortConfig(neutralCounts(24))).toBe('[Ar] 3d⁵ 4s¹');
    expect(shortConfig(neutralCounts(29))).toBe('[Ar] 3d¹⁰ 4s¹');
    expect(shortConfig(ionCounts(26, 2))).toBe('[Ar] 3d⁶');
    expect(shortConfig(ionCounts(26, 3))).toBe('[Ar] 3d⁵');
    expect(shortConfig(ionCounts(30, 2))).toBe('[Ar] 3d¹⁰');
    expect(configText(neutralCounts(8))).toBe('1s² 2s² 2p⁴');
  });

  it('Anionen bekommen zusätzliche Elektronen', () => {
    expect(configText(ionCounts(8, -2))).toBe('1s² 2s² 2p⁶');
    expect(configText(ionCounts(17, -1))).toBe(configText(neutralCounts(18)));
    expect(electronCount(ionCounts(7, -3))).toBe(10);
  });

  it('Kationen: Na⁺ wie Ne, Ca²⁺ wie Ar', () => {
    expect(configText(ionCounts(11, 1))).toBe(configText(neutralCounts(10)));
    expect(configText(ionCounts(20, 2))).toBe(configText(neutralCounts(18)));
  });

  it('ungepaarte Elektronen', () => {
    const want: [number, number, number][] = [
      [1, 0, 1],
      [2, 0, 0],
      [6, 0, 2],
      [7, 0, 3],
      [8, 0, 2],
      [10, 0, 0],
      [24, 0, 6],
      [25, 0, 5],
      [26, 0, 4],
      [29, 0, 1],
      [30, 0, 0],
      [26, 2, 4],
      [26, 3, 5],
      [25, 2, 5],
    ];
    for (const [z, q, n] of want) expect(unpairedCount(z, q), `${z} ${q}`).toBe(n);
  });

  it('Hundsche Regel in einer Unterschale', () => {
    expect(hundBoxes(0, 3)).toEqual([0, 0, 0]);
    expect(hundBoxes(2, 3)).toEqual([1, 1, 0]);
    expect(hundBoxes(3, 3)).toEqual([1, 1, 1]);
    expect(hundBoxes(4, 3)).toEqual([2, 1, 1]);
    expect(hundBoxes(6, 5)).toEqual([2, 1, 1, 1, 1]);
    expect(hundBoxes(10, 5)).toEqual([2, 2, 2, 2, 2]);
  });

  it('Grundzustand als Kästchen', () => {
    const o = groundBoxes(8);
    expect(o).toHaveLength(TOTAL_BOXES);
    expect(o.slice(0, 5)).toEqual([2, 2, 2, 1, 1]);
    expect(o.slice(5).every((b) => b === 0)).toBe(true);
    expect(o.reduce((s, b) => s + boxElectrons(b), 0)).toBe(8);
  });

  it('Kästchen-Zustände durchschalten und speichern', () => {
    expect([0, 1, 2, 3].map(nextBoxState)).toEqual([1, 2, 3, 0]);
    const b = groundBoxes(26);
    expect(decodeBoxes(encodeBoxes(b))).toEqual(b);
    expect(decodeBoxes('')).toHaveLength(TOTAL_BOXES);
    expect(decodeBoxes('9x')).toHaveLength(TOTAL_BOXES);
  });

  it('Zählung je Unterschale', () => {
    const c = levelCounts(groundBoxes(26));
    expect(c['3d']).toBe(6);
    expect(c['4s']).toBe(2);
    expect(c['4p']).toBe(0);
  });

  it('zulässige Ladungen', () => {
    expect(validCharge(1, 1)).toBe(false);
    expect(validCharge(11, 1)).toBe(true);
    expect(validCharge(8, -2)).toBe(true);
    expect(validCharge(36, -1)).toBe(false);
  });
});

describe('Schritt für Schritt', () => {
  it('Regeln an typischen Stellen', () => {
    expect(stepInfo(1).rule).toBe('aufbau');
    expect(stepInfo(2).rule).toBe('pauli');
    expect(stepInfo(5).rule).toBe('aufbau');
    expect(stepInfo(6).rule).toBe('hund');
    expect(stepInfo(7).rule).toBe('hund');
    expect(stepInfo(8).rule).toBe('pauli');
    expect(stepInfo(19).rule).toBe('aufbau');
    expect(stepInfo(19).level).toBe('4s');
    expect(stepInfo(21).level).toBe('3d');
    expect(stepInfo(21).rule).toBe('aufbau');
  });

  it('Ausnahmen bei Cr und Cu', () => {
    expect(stepInfo(24).rule).toBe('ausnahme');
    expect(stepInfo(29).rule).toBe('ausnahme');
    expect(stepInfo(24).text.de).toContain('Cr');
    expect(stepInfo(25).rule).toBe('pauli');
    expect(stepInfo(25).level).toBe('4s');
    expect(stepInfo(30).rule).toBe('pauli');
  });

  it('markiertes Kästchen liegt in der genannten Unterschale', () => {
    for (let z = 1; z <= Z_MAX; z++) {
      const s = stepInfo(z);
      const lv = LEVELS.find((l) => l.id === s.level)!;
      expect(s.box, `${z}`).toBeGreaterThanOrEqual(boxOffset(lv.id));
      expect(s.box, `${z}`).toBeLessThan(boxOffset(lv.id) + lv.boxes);
    }
  });
});

describe('Selbst besetzen prüfen', () => {
  it('Grundzustand ist fehlerfrei, auch mit allen Spins nach unten', () => {
    for (const z of [1, 6, 8, 15, 26]) expect(checkBoxes(groundBoxes(z), z)).toEqual([]);
    const down = groundBoxes(7).map((b) => (b === 1 ? 3 : b));
    expect(checkBoxes(down, 7)).toEqual([]);
  });

  it('erkennt falsche Elektronenzahl', () => {
    const s = groundBoxes(8);
    s[4] = 0;
    expect(checkBoxes(s, 8).map((i) => i.id)).toContain('zahl');
  });

  it('erkennt Paare vor Einzelbesetzung (Hund)', () => {
    const s = decodeBoxes('22210');
    expect(checkBoxes(s, 8).map((i) => i.id)).toEqual(expect.arrayContaining(['zahl', 'hund-paar']));
    const t = groundBoxes(6);
    t[2] = 2;
    t[3] = 0;
    expect(checkBoxes(t, 6).map((i) => i.id)).toContain('hund-paar');
  });

  it('erkennt entgegengesetzte Einzelspins (Hund)', () => {
    expect(checkBoxes(decodeBoxes('2221300'), 8).map((i) => i.id)).toContain('hund-spin');
  });

  it('erkennt übersprungene Unterschalen (Aufbau)', () => {
    const s = groundBoxes(11);
    s[5] = 0; // 3s leer
    s[10] = 1; // stattdessen 3d
    expect(checkBoxes(s, 11).map((i) => i.id)).toContain('aufbau');
  });

  it('Ionen werden gegen ihre eigene Konfiguration geprüft', () => {
    expect(checkBoxes(groundBoxes(26, 2), 26, 2)).toEqual([]);
    expect(checkBoxes(groundBoxes(26), 26, 2).map((i) => i.id)).toContain('zahl');
  });
});

describe('Hybridisierung', () => {
  const types: HybridType[] = ['sp3', 'sp2', 'sp'];

  it('Winkel 109,47°, 120°, 180°', () => {
    expect(HYBRID_ANGLE.sp3).toBeCloseTo(109.4712, 3);
    for (const ty of types) {
      const d = hybridDirections(ty);
      expect(d).toHaveLength(HYBRID_COUNT[ty]);
      for (let i = 0; i < d.length; i++)
        for (let j = i + 1; j < d.length; j++) expect(angleDeg(d[i]!, d[j]!)).toBeCloseTo(HYBRID_ANGLE[ty], 2);
    }
  });

  it('Hybridorbitale eines Atoms sind orthogonal', () => {
    for (const ty of types) {
      const d = hybridDirections(ty);
      for (let i = 0; i < d.length; i++) {
        expect(hybridOverlap(ty, d[i]!, d[i]!)).toBeCloseTo(1, 9);
        for (let j = i + 1; j < d.length; j++) expect(Math.abs(hybridOverlap(ty, d[i]!, d[j]!))).toBeLessThan(1e-9);
      }
    }
  });

  it('s-Anteil 25 %, 33 %, 50 %', () => {
    expect(S_SHARE.sp3).toBeCloseTo(0.25, 9);
    expect(S_SHARE.sp2).toBeCloseTo(1 / 3, 9);
    expect(S_SHARE.sp).toBeCloseTo(0.5, 9);
  });

  it('Hybridfunktion zeigt in ihre Richtung (große Keule vorne)', () => {
    for (const ty of types) {
      const d = hybridDirections(ty)[0]!;
      const f = hybridFunction(ty, d);
      expect(f(d)).toBeGreaterThan(Math.abs(f([-d[0], -d[1], -d[2]])));
    }
  });

  it('Moleküle: Elektronenbilanz und Bindungszahlen', () => {
    for (const id of MOLECULE_IDS) {
      const m = MOLECULES[id];
      expect(m.partners).toHaveLength(HYBRID_COUNT[m.type]);
      expect(m.partners.filter((p) => p === null)).toHaveLength(m.lonePairs);
      const vb = valenceBoxes(m);
      const e = (xs: number[]) => xs.reduce((s, b) => s + boxElectrons(b), 0);
      expect(e(vb.ground), id).toBe(m.valence);
      expect(e(vb.excited), id).toBe(m.valence);
      expect(e(vb.hybrid) + e(vb.rest), id).toBe(m.valence);
      expect(vb.hybrid).toHaveLength(HYBRID_COUNT[m.type]);
    }
  });

  it('Bindungswinkel und Typen der Beispiele', () => {
    expect(MOLECULES.ch4.type).toBe('sp3');
    expect(MOLECULES.ch4.angle).toBeCloseTo(109.5, 1);
    expect(MOLECULES.nh3.angle).toBe(107);
    expect(MOLECULES.h2o.angle).toBe(104.5);
    expect(MOLECULES.c2h4.type).toBe('sp2');
    expect(MOLECULES.c2h4.piBonds).toBe(1);
    expect(MOLECULES.c2h2.type).toBe('sp');
    expect(MOLECULES.c2h2.piBonds).toBe(2);
    expect(MOLECULES.bf3.promote).toBe(true);
    expect(MOLECULES.nh3.promote).toBe(false);
    // freie Elektronenpaare stauchen den Winkel
    expect(MOLECULES.h2o.angle).toBeLessThan(MOLECULES.nh3.angle);
    expect(MOLECULES.nh3.angle).toBeLessThan(MOLECULES.ch4.angle);
  });

  it('vier Schritte mit Text für jedes Molekül', () => {
    expect(STEP_TITLES).toHaveLength(4);
    for (const id of MOLECULE_IDS)
      for (let st = 1; st <= 4; st++) {
        const t = stepText(MOLECULES[id], st);
        expect(t.de.length).toBeGreaterThan(20);
        expect(t.en.length).toBeGreaterThan(20);
      }
  });
});

describe('σ- und π-Bindungen', () => {
  it('Überlappungsintegral 1s–1s', () => {
    expect(overlap1s(0)).toBeCloseTo(1, 9);
    expect(overlap1s(1.4)).toBeCloseTo(0.753, 3);
    expect(overlap1s(5)).toBeLessThan(0.1);
  });

  it('π-Überlappung fällt mit dem Verdrillungswinkel', () => {
    expect(piOverlapFactor(0)).toBeCloseTo(1, 9);
    expect(piOverlapFactor(60)).toBeCloseTo(0.5, 9);
    expect(Math.abs(piOverlapFactor(90))).toBeLessThan(1e-9);
  });

  it('Kohlenstoff-Bindungen aus dem Kern', () => {
    expect(carbonBond(1).length).toBe(154);
    expect(carbonBond(2).length).toBe(134);
    expect(carbonBond(3).length).toBe(120);
    expect(carbonBond(1).enthalpy).toBe(348);
    expect(carbonBond(2).enthalpy).toBe(612);
    expect(carbonBond(3).enthalpy).toBe(837);
  });

  it('π-Anteil kleiner als die σ-Bindung', () => {
    expect(piEnergy(2)).toBe(264);
    // zweite π-Bindung: C≡C − C=C
    expect(piEnergy(3)).toBe(225);
    expect(piEnergy(2)).toBeLessThan(carbonBond(1).enthalpy);
  });

  it('sechs Überlappungsfälle', () => {
    expect(OVERLAP_IDS).toEqual(['ss', 'sp', 'ppsigma', 'pppi', 'ethen', 'ethin']);
  });
});

describe('Molekülorbitale', () => {
  const order = (id: DiatomicId) => moSummary(DIATOMICS[id]).bondOrder;

  it('Bindungsordnungen der Prüfwerte', () => {
    const want: [DiatomicId, number][] = [
      ['h2p', 0.5],
      ['h2', 1],
      ['he2p', 0.5],
      ['he2', 0],
      ['li2', 1],
      ['be2', 0],
      ['b2', 1],
      ['c2', 2],
      ['n2', 3],
      ['o2p', 2.5],
      ['o2', 2],
      ['o2m', 1.5],
      ['o22m', 1],
      ['f2', 1],
      ['ne2', 0],
    ];
    expect(DIATOMIC_IDS).toHaveLength(want.length);
    for (const [id, bo] of want) expect(order(id), id).toBe(bo);
  });

  it('Magnetismus: O₂ und B₂ paramagnetisch, N₂ und F₂ nicht', () => {
    expect(moSummary(DIATOMICS.o2).unpaired).toBe(2);
    expect(moSummary(DIATOMICS.b2).unpaired).toBe(2);
    expect(moSummary(DIATOMICS.n2).paramagnetic).toBe(false);
    expect(moSummary(DIATOMICS.f2).paramagnetic).toBe(false);
    expect(moSummary(DIATOMICS.c2).paramagnetic).toBe(false);
    expect(moSummary(DIATOMICS.o2m).unpaired).toBe(1);
  });

  it('Reihenfolge: π vor σ bis N₂, danach σ vor π', () => {
    const n2 = moOrder(DIATOMICS.n2);
    const o2 = moOrder(DIATOMICS.o2);
    expect(n2.indexOf('pi2p')).toBeLessThan(n2.indexOf('sigma2p'));
    expect(o2.indexOf('sigma2p')).toBeLessThan(o2.indexOf('pi2p'));
  });

  it('HOMO und LUMO', () => {
    expect(moSummary(DIATOMICS.n2).homo).toBe('sigma2p');
    expect(moSummary(DIATOMICS.n2).lumo).toBe('pi2p*');
    expect(moSummary(DIATOMICS.o2).homo).toBe('pi2p*');
    expect(moSummary(DIATOMICS.f2).homo).toBe('pi2p*');
    expect(moSummary(DIATOMICS.f2).lumo).toBe('sigma2p*');
  });

  it('Elektronenzahl und Besetzung', () => {
    for (const id of DIATOMIC_IDS) {
      const d = DIATOMICS[id];
      const total = moFilling(d).reduce((s, f) => s + f.boxes.reduce((a, b) => a + b, 0), 0);
      expect(total, id).toBe(moElectrons(d));
    }
    // Schema ohne 1s-Kernelektronen (ab Li₂): O₂²⁻ hat 2 · 6 + 2 = 14 Valenzelektronen
    expect(moElectrons(DIATOMICS.o22m)).toBe(14);
    expect(moElectrons(DIATOMICS.n2)).toBe(10);
    expect(moElectrons(DIATOMICS.he2)).toBe(4);
    expect(moElectrons(DIATOMICS.h2p)).toBe(1);
  });

  it('Bindungslänge sinkt mit steigender Bindungsordnung (O₂-Reihe)', () => {
    const ids: DiatomicId[] = ['o22m', 'o2m', 'o2', 'o2p'];
    for (let i = 1; i < ids.length; i++) {
      expect(order(ids[i]!)).toBeGreaterThan(order(ids[i - 1]!));
      expect(DIATOMICS[ids[i]!].length!).toBeLessThan(DIATOMICS[ids[i - 1]!].length!);
    }
  });

  it('antibindendes MO hat eine Knotenebene zwischen den Kernen', () => {
    expect(Math.abs(moProfile(0, 1.4, -1))).toBeLessThan(1e-12);
    expect(moProfile(0, 1.4, 1)).toBeGreaterThan(0);
    expect(moProfile(-0.7, 1.4, -1)).toBeGreaterThan(0);
    expect(moProfile(0.7, 1.4, -1)).toBeLessThan(0);
  });
});

describe('Üben', () => {
  it('mindestens 10 Aufgaben auf zwei Niveaus', () => {
    expect(TASK_COUNT).toBeGreaterThanOrEqual(10);
    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 1).length).toBeGreaterThanOrEqual(4);
    expect(tasks.filter((t) => t.level === 2).length).toBeGreaterThanOrEqual(4);
    expect(tasks.some((t) => t.predict)).toBe(true);
  });

  it('Antworten passen zum Modell', () => {
    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    const find = (s: string) => tasks.find((t) => t.text.de.includes(s))!;
    expect(find('Stickstoffatom').answer).toBe(unpairedCount(7));
    expect(find('Eisenatom').answer).toBe(unpairedCount(26));
    expect(find('Chromatom').answer).toBe(unpairedCount(24));
    expect(find('3s-Orbital').answer).toBe(radialNodeCount(3, 0));
    expect(find('Bindungsordnung von O₂').answer).toBe(order('o2'));
    expect(find('sp²-Hybridorbitale').answer).toBe(HYBRID_ANGLE.sp2);
  });

  it('Auswahlaufgaben verweisen auf vorhandene Antworten', () => {
    for (let i = 1; i <= TASK_COUNT; i++) {
      const t = makeTask(i);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
    }
  });

  it('Eingaben mit Komma, Einheit und Gradzeichen', () => {
    expect(parseAnswer('2,5')).toBe(2.5);
    expect(parseAnswer('120°')).toBe(120);
    expect(parseAnswer('264 kJ/mol')).toBe(264);
    expect(parseAnswer('−3')).toBe(-3);
    expect(parseAnswer('abc')).toBeNull();
    const t = makeTask(1);
    expect(checkTask(t, String(t.answer))).toBe(true);
    expect(checkTask(t, 'x')).toBeNull();
  });

  it('Aufgabennummern laufen im Kreis', () => {
    expect(makeTask(TASK_COUNT + 1)).toBe(makeTask(1));
    expect(makeTask(0)).toBe(makeTask(TASK_COUNT));
  });
});

const order = (id: DiatomicId) => moSummary(DIATOMICS[id]).bondOrder;

describe('Simulation', () => {
  it('mindestens 8 Beispiele mit gültigen Schlüsseln', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    const keys = new Set(sim.params.map((p) => p.key));
    for (const pr of sim.presets!) for (const k of Object.keys(pr.values)) expect(keys.has(k as never), `${pr.id}: ${k}`).toBe(true);
  });

  it('Beispiele nennen nur vorhandene Orbitale, Moleküle und Fälle', () => {
    for (const pr of sim.presets!) {
      const v = pr.values as Record<string, unknown>;
      if ('orb' in v) expect(ORBITAL_IDS).toContain(v.orb);
      if ('mol' in v) expect(MOLECULE_IDS).toContain(v.mol);
      if ('ov' in v) expect(OVERLAP_IDS).toContain(v.ov);
      if ('dm' in v) expect(DIATOMIC_IDS).toContain(v.dm);
      if ('z' in v) {
        expect(v.z).toBeGreaterThanOrEqual(1);
        expect(v.z).toBeLessThanOrEqual(Z_MAX);
      }
    }
  });

  it('mindestens vier Ansichten', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(4);
  });

  it('Parameter-Schlüssel beginnen nicht mit _', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });

  it('Hilfsfunktionen für Vektoren', () => {
    expect(angleDeg([1, 0, 0], [0, 1, 0])).toBeCloseTo(90, 9);
    expect(norm([3, 4, 0])).toBe(5);
    expect(close(dot([1, 2, 3], [4, 5, 6]), 32)).toBe(true);
  });
});
