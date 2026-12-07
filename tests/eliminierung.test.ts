/**
 * Tests der Eliminierung: Bilanz aller Teilschritte (E2, E1, Versuch),
 * Energieprofile, Geschwindigkeitsgesetze, Saytzeff (Anteile, Statistik,
 * Stabilität), Konkurrenz SN/E, Newman-Projektion (Diederwinkel, E/Z),
 * räumliche Schlüsselbilder (anti-periplanar aus Koordinaten), Versuch
 * (Gasbilanz, Luft zuerst, Rücksteigen) und Übungsaufgaben.
 */
import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation, validProfile } from '../src/sim-core/chem';
import { blendKeys, keyFrame, mechFrame } from '../src/simulations/chemie/eliminierung/frames';
import {
  alkeneCount,
  ANTI_TOL,
  antiPossible,
  antiTheta,
  backAngles,
  byStability,
  checkTask,
  COMP_PATHS,
  competition,
  competitionReasons,
  conformationKind,
  DEAD_VOL,
  decolorization,
  dihedral,
  e1SumConsistent,
  eliminationShare,
  ethanolMoles,
  etheneRate,
  EXP_EQUATIONS,
  hBrDihedral,
  hofmannAlkene,
  intermediateCount,
  mainAlkene,
  mainPath,
  makeTask,
  maxEtheneML,
  mechanismProfile,
  mechanismSteps,
  N_BR2,
  newExperiment,
  newmanGroups,
  orders,
  pathOf,
  productEZ,
  profileIndexForStep,
  rateFactor,
  rateLaw,
  REACTIONS,
  SAY_SHARES,
  SAY_SUBSTRATES,
  sayShare,
  saytzeffAlkene,
  sideCharge,
  statisticalShare,
  STEP_COUNT,
  stepBalanced,
  stepExperiment,
  TASK_COUNT,
  TEMP_BETA,
  torsionEnergy,
  TUBE_COUNT,
  TUBE_VOL,
  tubeEtheneFraction,
  tubeFill,
  VM,
  type ExpState,
  type Vec3,
} from '../src/simulations/chemie/eliminierung/model';
import { restPhase } from '../src/simulations/chemie/eliminierung/scene-mechanism';
import { SKELETONS, skeletonSize } from '../src/simulations/chemie/eliminierung/skeleton';
import { STRINGS } from '../src/simulations/chemie/eliminierung/strings';

const sub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = (a: Vec3) => Math.sqrt(dot(a, a));

/** Diederwinkel A–B–C–D in Grad (0…180) aus Koordinaten. */
function dihedral3(A: Vec3, B: Vec3, C: Vec3, D: Vec3): number {
  const b1 = sub(B, A);
  const b2 = sub(C, B);
  const b3 = sub(D, C);
  const n1 = cross(b1, b2);
  const n2 = cross(b2, b3);
  const c = dot(n1, n2) / (len(n1) * len(n2));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

/** Atome je Element aus einem Schlüsselbild (nur sichtbare Teilchen eines Teilsystems). */
function countAtoms(atoms: Record<string, { el: string }>, ids: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of ids) {
    const el = atoms[id]!.el;
    out[el] = (out[el] ?? 0) + 1;
  }
  return out;
}

describe('Teilschritte und Bilanz', () => {
  it('jede Reaktion hat vier Schritte, der letzte ist die Summe', () => {
    for (const r of REACTIONS) {
      const st = mechanismSteps(r);
      expect(st).toHaveLength(STEP_COUNT);
      expect(st[3]!.kind).toBe('sum');
    }
  });

  it('alle Teilgleichungen sind in Atomen und Ladung ausgeglichen', () => {
    for (const r of REACTIONS) for (const st of mechanismSteps(r)) expect(stepBalanced(st)).toBe(true);
    for (const eq of Object.values(EXP_EQUATIONS)) expect(checkBalance(parseEquation(eq)).balanced).toBe(true);
  });

  it('Prüfwert: C₃H₇Br + OH⁻ → C₃H₆ + H₂O + Br⁻ (Ladung −1 = −1)', () => {
    const eq = mechanismSteps('e2')[2]!.equation!;
    expect(eq).toBe('C3H7Br + OH- -> C3H6 + H2O + Br-');
    expect(sideCharge(eq, 'left')).toBe(-1);
    expect(sideCharge(eq, 'right')).toBe(-1);
    const r = parseEquation(eq);
    const c = (side: typeof r.reactants, el: string) => side.reduce((s, t) => s + t.coefficient * (t.formula.atoms[el] ?? 0), 0);
    expect(c(r.reactants, 'C')).toBe(3);
    expect(c(r.products, 'C')).toBe(3);
    expect(c(r.reactants, 'H')).toBe(8);
    expect(c(r.products, 'H')).toBe(8);
  });

  it('E2 hat für Annäherung und Übergangszustand keine eigene Gleichung', () => {
    for (const r of ['e2', 'e2b'] as const) {
      const st = mechanismSteps(r);
      expect(st[0]!.equation).toBeNull();
      expect(st[1]!.equation).toBeNull();
      expect(st[1]!.slow).toBe(true);
    }
  });

  it('E1: Summe der Teilschritte gleich der Summengleichung, H₃O⁺ ist Katalysator', () => {
    expect(e1SumConsistent()).toBe(true);
    const sum = mechanismSteps('e1')[3]!.equation!;
    expect(sum).toBe('C4H9OH -> C4H8 + H2O');
    expect(sum.includes('H3O+')).toBe(false);
    const steps = mechanismSteps('e1');
    expect(steps[0]!.equation).toContain('H3O+');
    expect(steps[2]!.equation).toContain('H3O+');
  });

  it('E1: der langsame Schritt ist die Bildung des Carbokations', () => {
    const st = mechanismSteps('e1');
    expect(st.filter((s) => s.slow)).toHaveLength(1);
    expect(st[1]!.kind).toBe('ionize');
    expect(st[1]!.slow).toBe(true);
    expect(st[1]!.equation).toBe('C4H9OH2+ -> C4H9+ + H2O');
  });

  it('Texte sind zweisprachig und nicht leer', () => {
    for (const r of REACTIONS) {
      for (const st of mechanismSteps(r)) {
        expect(st.title.de.length).toBeGreaterThan(3);
        expect(st.title.en.length).toBeGreaterThan(3);
        expect(st.text.de).not.toBe(st.text.en);
      }
    }
  });
});

describe('Energieprofile und Geschwindigkeit', () => {
  it('Profile sind gültig; E2 ohne, E1 mit zwei Zwischenstufen', () => {
    for (const r of REACTIONS) expect(validProfile(mechanismProfile(r))).toBe(true);
    expect(intermediateCount('e2')).toBe(0);
    expect(intermediateCount('e2b')).toBe(0);
    expect(intermediateCount('e1')).toBe(2);
  });

  it('E1: höchstes Maximum vor dem Carbokation (geschwindigkeitsbestimmend)', () => {
    const p = mechanismProfile('e1');
    const tsIdx = p.map((s, i) => (s.kind === 'ts' ? i : -1)).filter((i) => i >= 0);
    const highest = tsIdx.reduce((a, b) => (p[b]!.energy > p[a]!.energy ? b : a));
    expect(p[highest + 1]!.label?.de).toBe('Carbokation');
  });

  it('Bromethan hat das höhere Maximum (primär, langsamer)', () => {
    const top = (r: 'e2' | 'e2b') => Math.max(...mechanismProfile(r).map((s) => s.energy));
    expect(top('e2b')).toBeGreaterThan(top('e2'));
  });

  it('Markierung im Profil passt zum Schritt', () => {
    expect([0, 1, 2, 3].map((s) => profileIndexForStep('e2', s))).toEqual([0, 1, 2, 2]);
    expect([0, 1, 2, 3].map((s) => profileIndexForStep('e1', s))).toEqual([2, 4, 6, 6]);
    expect(mechanismProfile('e1')[profileIndexForStep('e1', 1)]!.label?.de).toBe('Carbokation');
  });

  it('Prüfwert: Verdopplung der Base – E2 × 2, E1 × 1', () => {
    expect(rateFactor('E2', 1, 2)).toBe(2);
    expect(rateFactor('E1', 1, 2)).toBe(1);
    expect(rateFactor('E2', 2, 2)).toBe(4);
    expect(orders('E2').total).toBe(2);
    expect(orders('E1').total).toBe(1);
  });

  it('Geschwindigkeitsgesetze und Wege', () => {
    expect(pathOf('e1')).toBe('E1');
    expect(pathOf('e2b')).toBe('E2');
    expect(rateLaw('e2')).toContain('c(OH⁻)');
    expect(rateLaw('e1')).not.toContain('OH⁻');
  });
});

describe('Saytzeff', () => {
  it('Anteile je Substrat und Base ergeben 100 %', () => {
    for (const s of ['bb', 'bmb'] as const) {
      for (const b of ['small', 'bulky'] as const) {
        const sum = Object.values(SAY_SHARES[s][b]).reduce((a, x) => a + x, 0);
        expect(sum).toBe(100);
        for (const a of SAY_SUBSTRATES[s].alkenes) expect(sayShare(s, b, a.id)).toBeGreaterThan(0);
      }
    }
  });

  it('Prüfwert 2-Brombutan mit Ethanolat: But-2-en 81 %, E : Z ≈ 3 : 1, Hauptprodukt (E)', () => {
    expect(sayShare('bb', 'small', 'b2e') + sayShare('bb', 'small', 'b2z')).toBe(81);
    expect(sayShare('bb', 'small', 'b2e') / sayShare('bb', 'small', 'b2z')).toBeCloseTo(3, 0);
    expect(mainAlkene('bb', 'small').id).toBe('b2e');
  });

  it('Sperrige Base: Hofmann-Produkt wird Hauptprodukt', () => {
    expect(mainAlkene('bb', 'bulky').id).toBe('b1');
    expect(mainAlkene('bmb', 'bulky').id).toBe('m1');
    expect(mainAlkene('bmb', 'small').id).toBe('m2');
    expect(sayShare('bmb', 'small', 'm2')).toBe(70);
    expect(sayShare('bmb', 'bulky', 'm1')).toBe(72);
  });

  it('Saytzeff-Produkt ist das höher substituierte, Hofmann das weniger substituierte', () => {
    expect(saytzeffAlkene('bb').id).toBe('b2e');
    expect(saytzeffAlkene('bmb').id).toBe('m2');
    expect(hofmannAlkene('bb').id).toBe('b1');
    expect(hofmannAlkene('bmb').id).toBe('m1');
    expect(saytzeffAlkene('bmb').alkyl).toBe(3);
  });

  it('Statistik: 2-Brombutan 3 : 2, 2-Brom-2-methylbutan 6 : 2', () => {
    expect(statisticalShare('bb', 1)).toBeCloseTo(60, 6);
    expect(statisticalShare('bb', 3)).toBeCloseTo(40, 6);
    expect(statisticalShare('bmb', 1)).toBeCloseTo(75, 6);
    // Saytzeff schlägt die Statistik
    expect(sayShare('bb', 'small', 'b1')).toBeLessThan(statisticalShare('bb', 1));
  });

  it('Prüfwert Hydrierenthalpien: E > Z > But-1-en (stabil zuerst)', () => {
    expect(byStability('bb').map((a) => a.id)).toEqual(['b2e', 'b2z', 'b1']);
    expect(byStability('bb').map((a) => a.dHhyd)).toEqual([-115, -119, -126]);
    expect(byStability('bmb')[0]!.id).toBe('m2');
  });

  it('Prüfwert: drei Alkene aus 2-Brombutan, zwei aus 2-Brom-2-methylbutan', () => {
    expect(alkeneCount('bb')).toBe(3);
    expect(alkeneCount('bmb')).toBe(2);
    expect(SAY_SUBSTRATES.bmb.alkenes.every((a) => a.ez === null)).toBe(true);
  });
});

describe('Konkurrenz SN/E', () => {
  it('Anteile summieren sich zu 1 und sind nicht negativ', () => {
    for (const s of ['prim', 'sek', 'tert'] as const) {
      for (const rg of ['aq', 'eth', 'tbu'] as const) {
        for (const T of [20, 25, 50, 80]) {
          const c = competition(s, rg, T);
          const sum = COMP_PATHS.reduce((a, p) => a + c[p], 0);
          expect(sum).toBeCloseTo(1, 9);
          for (const p of COMP_PATHS) expect(c[p]).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('Lehrbuchfälle: primär + OH⁻/Wasser → SN2; tertiär + KOH/Ethanol → E2; tertiär in Wasser → SN1', () => {
    expect(mainPath('prim', 'aq', 25)).toBe('SN2');
    expect(mainPath('tert', 'eth', 25)).toBe('E2');
    expect(mainPath('tert', 'aq', 25)).toBe('SN1');
    expect(mainPath('prim', 'tbu', 25)).toBe('E2');
    expect(mainPath('sek', 'eth', 55)).toBe('E2');
  });

  it('Primäre Substrate bilden kein Carbokation, tertiäre reagieren nicht nach SN2', () => {
    for (const rg of ['aq', 'eth', 'tbu'] as const) {
      expect(competition('prim', rg, 50).SN1).toBe(0);
      expect(competition('prim', rg, 50).E1).toBe(0);
      expect(competition('tert', rg, 50).SN2).toBe(0);
    }
  });

  it('Wärme begünstigt die Eliminierung (monoton steigend)', () => {
    for (const s of ['prim', 'sek', 'tert'] as const) {
      for (const rg of ['aq', 'eth'] as const) {
        let last = -1;
        for (let T = 20; T <= 80; T += 5) {
          const e = eliminationShare(s, rg, T);
          expect(e).toBeGreaterThanOrEqual(last - 1e-12);
          last = e;
        }
      }
    }
  });

  it('Temperaturmodell: Verhältnis E : S steigt von 25 °C auf 80 °C auf das Dreifache', () => {
    const ratio = (T: number) => {
      const c = competition('sek', 'aq', T);
      return (c.E1 + c.E2) / (c.SN1 + c.SN2);
    };
    expect(ratio(80) / ratio(25)).toBeCloseTo(3, 6);
    expect(Math.exp(TEMP_BETA * 55)).toBeCloseTo(3, 9);
  });

  it('Begründungen passen zur Auswahl und existieren in beiden Sprachen', () => {
    const keys = competitionReasons('tert', 'tbu', 70);
    expect(keys).toEqual(['whyTert', 'whyTbu', 'whyHot']);
    expect(competitionReasons('prim', 'aq', 20)).toContain('whyCold');
    for (const k of [...keys, 'whyPrim', 'whySek', 'whyAq', 'whyEth', 'whyCold']) {
      expect((STRINGS.de as Record<string, string>)[k]).toBeTruthy();
      expect((STRINGS.en as Record<string, string>)[k]).toBeTruthy();
    }
  });
});

describe('Newman-Projektion und anti-periplanar', () => {
  it('Diederwinkel und hintere Winkel', () => {
    expect(dihedral(0, 180)).toBe(180);
    expect(dihedral(350, 10)).toBe(20);
    expect(backAngles(180)).toEqual({ Ha: 180, Me: 300, Hb: 60 });
    expect(hBrDihedral(180, 'a')).toBe(180);
    expect(hBrDihedral(300, 'b')).toBe(180);
    expect(hBrDihedral(0, 'a')).toBe(0);
  });

  it('Prüfwert: E2 nur bei 180° ± 15°', () => {
    expect(antiPossible(180, 'a')).toBe(true);
    expect(antiPossible(180 + ANTI_TOL, 'a')).toBe(true);
    expect(antiPossible(180 + ANTI_TOL + 5, 'a')).toBe(false);
    expect(antiPossible(0, 'a')).toBe(false);
    expect(antiPossible(60, 'a')).toBe(false);
    for (const h of ['a', 'b'] as const) expect(antiPossible(antiTheta(h), h)).toBe(true);
  });

  it('Prüfwert: Hₐ anti → (E)-But-2-en, H_b anti → (Z)-But-2-en', () => {
    expect(productEZ(180, 'a')).toBe('E');
    expect(productEZ(300, 'b')).toBe('Z');
    expect(productEZ(60, 'a')).toBeNull();
  });

  it('E/Z aus den Lagen: bei E stehen die Methylgruppen anti, bei Z gauche', () => {
    const g = (theta: number) => newmanGroups(theta);
    const meFront = g(180).front.find((x) => x.id === 'C1')!.angle;
    expect(dihedral(meFront, g(180).back.find((x) => x.id === 'C4')!.angle)).toBe(180);
    expect(dihedral(meFront, g(300).back.find((x) => x.id === 'C4')!.angle)).toBe(60);
  });

  it('Torsionsenergie: ekliptisch höher als gestaffelt, E-Konformer günstiger als Z-Konformer', () => {
    expect(torsionEnergy(0)).toBeGreaterThan(torsionEnergy(60));
    expect(torsionEnergy(120)).toBeGreaterThan(torsionEnergy(180));
    expect(torsionEnergy(180)).toBeLessThan(torsionEnergy(300));
    expect(conformationKind(180)).toBe('staggered');
    expect(conformationKind(0)).toBe('eclipsed');
    expect(conformationKind(30)).toBe('between');
  });
});

describe('Räumliche Schlüsselbilder', () => {
  it('Alle Schlüsselbilder einer Reaktion enthalten dieselben Atome', () => {
    for (const r of REACTIONS) {
      const ids = Object.keys(keyFrame(r, 0).atoms).sort();
      for (const k of [1, 2, 3]) expect(Object.keys(keyFrame(r, k).atoms).sort()).toEqual(ids);
    }
  });

  it('Atomzahlen stimmen mit den Formeln überein', () => {
    // E2 (2-Brompropan): C₃H₇Br + OH⁻
    const a = keyFrame('e2', 0).atoms;
    expect(countAtoms(a, Object.keys(a))).toEqual({ C: 3, H: 8, Br: 1, O: 1 });
    const b = keyFrame('e2b', 0).atoms;
    expect(countAtoms(b, Object.keys(b))).toEqual({ C: 2, H: 6, Br: 1, O: 1 });
    // E1: C₄H₁₀O + H₃O⁺ + H₂O (zweites Wasser als Base)
    const c = keyFrame('e1', 0).atoms;
    expect(countAtoms(c, Object.keys(c))).toEqual({ C: 4, H: 15, O: 3 });
  });

  it('Prüfwert: β-H und Abgangsgruppe stehen anti-periplanar (Diederwinkel aus Koordinaten ≈ 180°)', () => {
    for (const r of ['e2', 'e2b'] as const) {
      const a = keyFrame(r, 0).atoms;
      expect(dihedral3(a.H!.p, a.Cb!.p, a.Ca!.p, a.Br!.p)).toBeGreaterThan(175);
    }
    const e1 = keyFrame('e1', 0).atoms;
    expect(dihedral3(e1.H!.p, e1.Cb!.p, e1.Ca!.p, e1.O!.p)).toBeGreaterThan(175);
  });

  it('Bindungen wechseln: Einfach → teilweise (Übergangszustand) → Doppelbindung', () => {
    const kind = (k: number) => keyFrame('e2', k).bonds.find(([x, y]) => (x === 'Ca' && y === 'Cb') || (x === 'Cb' && y === 'Ca'))![2];
    expect(kind(0)).toBe('single');
    expect(kind(2)).toBe('forming');
    expect(kind(3)).toBe('double');
    expect(keyFrame('e2', 3).bonds.some(([x, y]) => x === 'Ca' && y === 'Br')).toBe(false);
    expect(keyFrame('e1', 3).bonds.some(([x, y, k]) => x === 'Ca' && y === 'Cb' && k === 'double')).toBe(true);
  });

  it('Ladungen im Ablauf: OH⁻ → H₂O, Br → Br⁻; E1 mit Carbokation', () => {
    const e2 = (k: number) => keyFrame('e2', k).atoms;
    expect(e2(0).O!.charge).toBe(-1);
    expect(e2(3).O!.charge).toBe(0);
    expect(e2(3).Br!.charge).toBe(-1);
    expect(keyFrame('e1', 2).atoms.Ca!.charge).toBe(1);
    expect(keyFrame('e1', 1).atoms.O!.charge).toBe(1);
    expect(keyFrame('e1', 3).atoms.O2!.charge).toBe(1);
  });

  it('Gesamtladung bleibt erhalten (E2-Übergangszustand: Ladung an der Klammer)', () => {
    for (const r of REACTIONS) {
      const q = (k: number) => Object.values(keyFrame(r, k).atoms).reduce((s, a) => s + (a.charge ?? 0), 0);
      const ks = r === 'e1' ? [0, 1, 2, 3] : [0, 1, 3];
      expect(new Set(ks.map(q)).size).toBe(1);
      if (r !== 'e1') {
        expect(q(0)).toBe(-1);
        expect(mechFrame(r, 2).brackets).toBe('−');
      } else expect(q(0)).toBe(1);
    }
  });

  it('Überblendung und Ruhebilder', () => {
    const m = blendKeys(keyFrame('e2', 0), keyFrame('e2', 1), 0.5);
    expect(m.atoms).toHaveLength(Object.keys(keyFrame('e2', 0).atoms).length);
    expect(mechFrame('e2', 0).arrows).toHaveLength(3);
    expect(mechFrame('e2', 2).brackets).toBe('−');
    expect(mechFrame('e1', 2).plane).toBe(true);
    expect([0, 1, 2, 3].map((s) => restPhase('e2', s))).toEqual([1, 2, 3, 3]);
    expect([0, 1, 2, 3].map((s) => restPhase('e1', s))).toEqual([0, 1, 2, 3]);
  });
});

describe('Skelettformeln', () => {
  it('Zahl der C-Atome und Doppelbindungen', () => {
    const carbons = (id: string) => SKELETONS[id]!.atoms.filter((a) => !a.text).length;
    const doubles = (id: string) => SKELETONS[id]!.bonds.filter((b) => b[2] === 2).length;
    expect(carbons('bb')).toBe(4);
    expect(carbons('bmb')).toBe(5);
    for (const id of ['b1', 'b2e', 'b2z']) {
      expect(carbons(id)).toBe(4);
      expect(doubles(id)).toBe(1);
    }
    for (const id of ['m1', 'm2']) expect(carbons(id)).toBe(5);
    expect(doubles('bb')).toBe(0);
  });

  it('E und Z unterscheiden sich in der Lage der Endgruppen', () => {
    const e = SKELETONS.b2e!.atoms;
    const z = SKELETONS.b2z!.atoms;
    expect(Math.sign(e[0]!.y)).not.toBe(Math.sign(e[3]!.y));
    expect(Math.sign(z[0]!.y)).toBe(Math.sign(z[3]!.y));
    expect(skeletonSize(SKELETONS.bb!).w).toBeGreaterThan(2);
  });
});

describe('Versuch: Ethen aus Ethanol', () => {
  const run = (vol: number, seconds: number, setup?: (s: ExpState) => void): ExpState => {
    const s = newExperiment(vol);
    s.burner = true;
    setup?.(s);
    for (let t = 0; t < seconds; t += 0.05) stepExperiment(s, 0.05);
    return s;
  };

  it('Prüfwert: 0,010 mol Ethanol → 240 mL Ethen; 1 mL Ethanol → 411 mL', () => {
    expect(0.01 * VM * 1000).toBeCloseTo(240, 9);
    expect(ethanolMoles(1)).toBeCloseTo(0.789 / 46.07, 9);
    expect(maxEtheneML(1)).toBeCloseTo(411, 0);
  });

  it('Ethen bildet sich erst bei hoher Temperatur', () => {
    expect(etheneRate(20)).toBeLessThan(1e-5);
    expect(etheneRate(310)).toBeCloseTo(0.6, 6);
    expect(etheneRate(420)).toBeGreaterThan(1.1);
  });

  it('Das erste Glas enthält fast nur Luft, die späteren vor allem Ethen', () => {
    const s = run(2, 150);
    expect(s.current).toBe(TUBE_COUNT);
    expect(tubeEtheneFraction(s.tubes[0]!)).toBeLessThan(0.05);
    expect(tubeEtheneFraction(s.tubes[TUBE_COUNT - 1]!)).toBeGreaterThan(0.85);
    for (let i = 1; i < TUBE_COUNT; i++) expect(tubeEtheneFraction(s.tubes[i]!)).toBeGreaterThan(tubeEtheneFraction(s.tubes[i - 1]!));
    for (const t of s.tubes) expect(tubeFill(t)).toBeCloseTo(1, 9);
  });

  it('Gasbilanz: Luft und Ethen bleiben erhalten', () => {
    const s = run(2, 150);
    const air = s.tubes.reduce((a, t) => a + t.air, 0);
    const eth = s.tubes.reduce((a, t) => a + t.ethene, 0);
    const total = air + eth + s.escaped;
    // was die Apparatur verlassen hat = Ausdehnung + Ethen
    expect(eth + s.etheneIn).toBeLessThanOrEqual(s.etheneMade + 1e-6);
    expect(air + s.air).toBeLessThanOrEqual(DEAD_VOL + 1e-6);
    expect(total).toBeCloseTo(TUBE_COUNT * TUBE_VOL + s.escaped, 6);
    expect(s.etheneMade + s.etheneLeft).toBeCloseTo(maxEtheneML(2), 6);
  });

  it('Bromwasser: erstes Glas kaum, spätere vollständig entfärbt', () => {
    const s = run(2, 150);
    expect(decolorization(s.tubes[0]!)).toBeLessThan(0.3);
    expect(decolorization(s.tubes[2]!)).toBe(1);
    expect(decolorization({ air: 20, ethene: 0 })).toBe(0);
    // 1,92 mL Ethen reichen für 8 · 10⁻⁵ mol Br₂
    expect(decolorization({ air: 0, ethene: N_BR2 * VM * 1000 })).toBeCloseTo(1, 9);
  });

  it('Rücksteigen: Brenner aus mit Rohr im Wasser – Wasser steigt zurück; mit gehobenem Rohr nicht', () => {
    const a = run(2, 90);
    a.burner = false;
    for (let t = 0; t < 120; t += 0.05) stepExperiment(a, 0.05);
    expect(a.suckBack).toBe(true);
    const b = run(2, 90);
    b.lifted = true;
    b.burner = false;
    for (let t = 0; t < 120; t += 0.05) stepExperiment(b, 0.05);
    expect(b.suckBack).toBe(false);
    expect(b.T).toBeLessThan(200);
  });

  it('Ohne Brenner passiert nichts', () => {
    const s = newExperiment(2);
    for (let t = 0; t < 60; t += 0.05) stepExperiment(s, 0.05);
    expect(s.etheneMade).toBeLessThan(0.01);
    expect(tubeFill(s.tubes[0]!)).toBeLessThan(0.001);
    expect(s.T).toBeCloseTo(20, 9);
  });
});

describe('Übungsaufgaben', () => {
  it('14 Aufgaben, sechs im Grundniveau, acht erhöht', () => {
    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 'basic')).toHaveLength(6);
    expect(tasks.filter((t) => t.level === 'advanced')).toHaveLength(8);
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
  });

  it('jede Aufgabe ist mit der eigenen Lösung richtig und mit Unsinn ungültig', () => {
    for (let n = 1; n <= 3 * TASK_COUNT; n++) {
      const t = makeTask(n);
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right)).toBe('ok');
      expect(checkTask(t, 'abc')).toBe('invalid');
      expect(checkTask(t, '')).toBe('invalid');
      if (t.options) {
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else expect(checkTask(t, String(t.answer * 3 + 50))).toBe('wrong');
      expect(t.solution.de.length).toBeGreaterThan(20);
      expect(t.solution.en.length).toBeGreaterThan(20);
    }
  });

  it('Rechenaufgaben: Prüfwerte', () => {
    expect(makeTask(9).answer).toBe(180);
    expect(makeTask(14).answer).toBe(3);
    const t7 = makeTask(7);
    expect(t7.options).toBeNull();
    expect([2, 3, 4]).toContain(t7.answer);
    expect(makeTask(8).answer).toBe(1);
    const t12 = makeTask(12);
    expect(t12.answer).toBeGreaterThan(150);
  });

  it('Auswahlaufgaben haben vier verschiedene Antworten', () => {
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      if (!t.options) continue;
      expect(t.options).toHaveLength(4);
      expect(new Set(t.options.map((o) => o.de)).size).toBe(4);
    }
  });
});

describe('Texte', () => {
  it('EN hat alle Schlüssel von DE', () => {
    const de = Object.keys(STRINGS.de).sort();
    const en = Object.keys(STRINGS.en).sort();
    expect(en).toEqual(de);
  });

  it('Platzhalter stimmen in beiden Sprachen überein', () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(ph(STRINGS.en[k])).toBe(ph(STRINGS.de[k]));
  });

  it('Erklärungen für jeden Weg der Konkurrenz', () => {
    for (const p of COMP_PATHS) expect((STRINGS.de as Record<string, string>)[`cpExplain${p}`]).toBeTruthy();
  });
});
