import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation, validProfile } from '../src/sim-core/chem';
import {
  ADDENDS,
  ADDEND_EQUATION,
  ACTIVATION_GAP,
  addDrop,
  additionProfile,
  ADDITION_CAPACITY,
  advanceTube,
  ALKENES,
  bondEnergetics,
  bromineNumber,
  checkTask,
  competitionShares,
  COMPETITION_EQUATION,
  emptyTube,
  FATTY_ACIDS,
  freeBromine,
  hbrFormed,
  hessEnthalpy,
  makeTask,
  markovnikovEquation,
  markovnikovProducts,
  markovnikovProfiles,
  markovnikovRatio,
  markovnikovShare,
  mechanismSteps,
  profileIndexForStep,
  REACTIONS,
  REAGENTS,
  SAMPLES,
  sideCharge,
  STEP_COUNT,
  stepBalanced,
  stereoOutcome,
  STEREO_SUBSTRATES,
  TASK_COUNT,
  type Sample,
} from '../src/simulations/chemie/elektrophile-addition/model';
import { CompetitionReactor } from '../src/simulations/chemie/elektrophile-addition/particles';
import { equationText, formulaSub, formulaUnicode } from '../src/simulations/chemie/elektrophile-addition/common';
import { STRINGS } from '../src/simulations/chemie/elektrophile-addition/strings';

/** Atome und Ladung einer Seite als Zähler (für das Addieren von Teilschritten). */
function tally(eq: string): Map<string, number> {
  const e = parseEquation(eq);
  const m = new Map<string, number>();
  const add = (key: string, n: number) => m.set(key, (m.get(key) ?? 0) + n);
  for (const t of e.reactants) add(t.formula.source, t.coefficient);
  for (const t of e.products) add(t.formula.source, -t.coefficient);
  return m;
}

describe('Elektrophile Addition: Teilschritte und Bilanz', () => {
  it('jede Reaktion hat vier Schritte, der letzte ist die Summe', () => {
    for (const r of REACTIONS) {
      const st = mechanismSteps(r);
      expect(st).toHaveLength(STEP_COUNT);
      expect(st[3]!.kind).toBe('sum');
    }
  });

  it('alle Teilgleichungen sind in Atomen und Ladung ausgeglichen', () => {
    for (const r of REACTIONS) {
      for (const st of mechanismSteps(r)) {
        expect(stepBalanced(st), `${r}: ${st.equation}`).toBe(true);
        if (st.equation) expect(checkBalance(parseEquation(st.equation)).chargeDifference).toBe(0);
      }
    }
  });

  it('die Summe der Teilschritte ergibt die Summengleichung (Zwischenstufen kürzen sich)', () => {
    for (const r of REACTIONS) {
      const steps = mechanismSteps(r);
      const sum = new Map<string, number>();
      for (const st of steps.slice(0, 3)) {
        if (!st.equation) continue;
        for (const [k, n] of tally(st.equation)) sum.set(k, (sum.get(k) ?? 0) + n);
      }
      const total = tally(steps[3]!.equation!);
      // Zwischenstufen (Ionen, Katalysator) fallen heraus
      for (const [k, n] of sum) {
        if (n === 0) continue;
        expect(total.get(k), `${r}: ${k}`).toBe(n);
      }
      for (const [k, n] of total) expect(sum.get(k) ?? 0, `${r}: ${k}`).toBe(n);
    }
  });

  it('Bromonium-Ion und Bromid-Ion: Ladung links 0, rechts +1 − 1', () => {
    const st = mechanismSteps('br2')[1]!;
    expect(sideCharge(st.equation!, 'left')).toBe(0);
    expect(sideCharge(st.equation!, 'right')).toBe(0);
    expect(st.equation).toContain('C2H4Br+');
  });

  it('Hydratisierung: H₃O⁺ ist Katalysator (links im ersten, rechts im letzten Schritt)', () => {
    const st = mechanismSteps('h2o');
    expect(st[0]!.equation).toMatch(/^C2H4 \+ H3O\+/);
    expect(st[2]!.equation).toMatch(/H3O\+$/);
    expect(st[3]!.equation).not.toContain('H3O');
    expect(sideCharge(st[0]!.equation!, 'left')).toBe(1);
  });

  it('Additionen aus der Energie-Ansicht und Konkurrenzprodukte sind ausgeglichen', () => {
    for (const a of ADDENDS) expect(checkBalance(parseEquation(ADDEND_EQUATION[a])).balanced, a).toBe(true);
    for (const eq of Object.values(COMPETITION_EQUATION)) expect(checkBalance(parseEquation(eq)).balanced, eq).toBe(true);
    for (const a of ALKENES) for (const r of REAGENTS) expect(checkBalance(parseEquation(markovnikovEquation(a, r))).balanced).toBe(true);
  });

  it('Profilmarke passt zum Schritt', () => {
    expect(profileIndexForStep('br2', 0)).toBe(0);
    expect(profileIndexForStep('br2', 1)).toBe(2);
    expect(profileIndexForStep('br2', 3)).toBe(4);
    expect(profileIndexForStep('h2o', 1)).toBe(4);
  });
});

describe('Elektrophile Addition: Energetik (Prüfwerte von Hand)', () => {
  it('Prüfwert 1: Br₂ an Ethen 612 + 193 − 348 − 2 · 276 = −95 kJ/mol', () => {
    const e = bondEnergetics('br2');
    expect(e.broken).toBe(805);
    expect(e.formed).toBe(900);
    expect(e.dH).toBe(-95);
  });

  it('Prüfwert 2: HBr an Ethen −58 kJ/mol', () => {
    expect(bondEnergetics('hbr').dH).toBe(-58);
  });

  it('Prüfwert 3: Wasser an Ethen −45 kJ/mol, über Bildungsenthalpien −45,4 kJ/mol', () => {
    expect(bondEnergetics('h2o').dH).toBe(-45);
    expect(hessEnthalpy('h2o')).toBeCloseTo(-45.4, 1);
  });

  it('Prüfwert 4: HCl an Ethen −55 kJ/mol, über Bildungsenthalpien −72,2 kJ/mol', () => {
    expect(bondEnergetics('hcl').dH).toBe(-55);
    expect(hessEnthalpy('hcl')).toBeCloseTo(-72.2, 1);
  });

  it('Prüfwert 5: Hydrierung −124 kJ/mol, über Bildungsenthalpien −136,4 kJ/mol', () => {
    expect(bondEnergetics('h2').dH).toBe(-124);
    expect(hessEnthalpy('h2')).toBeCloseTo(-136.4, 1);
  });

  it('Prüfwert 6 und 7: Ethin + HCl −94, Cl₂ an Ethen −170 kJ/mol', () => {
    expect(bondEnergetics('c2h2-hcl').dH).toBe(-94);
    expect(bondEnergetics('cl2').dH).toBe(-170);
  });

  it('alle Additionen sind exotherm; Chlor stärker als Brom', () => {
    for (const a of ADDENDS) expect(bondEnergetics(a).dH, a).toBeLessThan(0);
    expect(bondEnergetics('cl2').dH).toBeLessThan(bondEnergetics('br2').dH);
  });

  it('Hess nur dort, wo die Tabelle die Stoffe hat', () => {
    expect(hessEnthalpy('br2')).toBeNull();
    expect(hessEnthalpy('h2')).not.toBeNull();
  });

  it('schematische Profile sind gültig und enden bei Δ_rH', () => {
    for (const r of [...REACTIONS, ...ADDENDS]) {
      const st = additionProfile(r);
      expect(validProfile(st), String(r)).toBe(true);
      expect(st[0]!.energy).toBe(0);
      const dH = r === 'hcl' ? bondEnergetics('c2h2-hcl').dH : bondEnergetics(r as (typeof ADDENDS)[number]).dH;
      expect(st[st.length - 1]!.energy).toBe(dH);
    }
    // Zwischenstufe: Bromonium-Ion tiefer als Carbokation tiefer als Vinyl-Kation
    expect(additionProfile('br2')[2]!.energy).toBeLessThan(additionProfile('hbr')[2]!.energy);
    expect(additionProfile('hbr')[2]!.energy).toBeLessThan(additionProfile('hcl')[2]!.energy);
  });
});

describe('Elektrophile Addition: Markownikow', () => {
  it('Prüfwert 10: Propen, ΔE_A = 20 kJ/mol → etwa 3,2 · 10³ : 1, 99,97 %', () => {
    expect(ACTIVATION_GAP.propen).toBe(20);
    expect(markovnikovRatio('propen')).toBeCloseTo(3194, -1);
    expect(markovnikovShare('propen') * 100).toBeCloseTo(99.97, 2);
  });

  it('2-Methylpropen (tertiäres Kation) ist noch selektiver', () => {
    expect(markovnikovShare('methylpropen')).toBeGreaterThan(markovnikovShare('propen'));
  });

  it('höhere Temperatur → weniger selektiv', () => {
    expect(markovnikovShare('propen', 400)).toBeLessThan(markovnikovShare('propen', 298.15));
  });

  it('Produktnamen', () => {
    expect(markovnikovProducts('propen', 'HBr').M.de).toBe('2-Brompropan');
    expect(markovnikovProducts('propen', 'H2O').M.de).toBe('Propan-2-ol');
    expect(markovnikovProducts('methylpropen', 'HCl').M.de).toBe('2-Chlor-2-methylpropan');
    expect(markovnikovProducts('methylpropen', 'H2O').anti.en).toBe('2-methylpropan-1-ol');
  });

  it('Profile: Markownikow-Weg mit tieferem Übergangszustand und Kation', () => {
    for (const a of ALKENES) {
      const p = markovnikovProfiles(a);
      expect(validProfile(p.M)).toBe(true);
      expect(validProfile(p.anti)).toBe(true);
      expect(p.M[1]!.energy).toBeLessThan(p.anti[1]!.energy);
      expect(p.M[2]!.energy).toBeLessThan(p.anti[2]!.energy);
      expect(p.anti[1]!.energy - p.M[1]!.energy).toBe(ACTIVATION_GAP[a]);
    }
  });
});

describe('Elektrophile Addition: Stereochemie', () => {
  it('nur der Angriff von unten (gegenüber vom Bromonium-Brom) ist möglich', () => {
    for (const s of STEREO_SUBSTRATES) {
      expect(stereoOutcome(s, 'unten').possible).toBe(true);
      expect(stereoOutcome(s, 'oben').possible).toBe(false);
      expect(stereoOutcome(s, 'unten').relation).toBe('anti');
    }
  });

  it('Cyclohexen → trans; (E) → meso; (Z) → Racemat', () => {
    expect(stereoOutcome('cyclohexen', 'unten').product.de).toContain('trans');
    expect(stereoOutcome('ebuten', 'unten').kind).toBe('meso');
    expect(stereoOutcome('zbuten', 'unten').kind).toBe('racemat');
    // syn wäre umgekehrt
    expect(stereoOutcome('ebuten', 'oben').kind).toBe('racemat');
  });
});

describe('Elektrophile Addition: Bromwasser-Probe', () => {
  const drops = (s: Sample, n: number) => {
    let t = emptyTube();
    for (let i = 0; i < n; i++) t = addDrop(t, s);
    return t;
  };

  it('Hexen entfärbt bis zur Kapazität, danach bleibt Brom übrig', () => {
    const cap = ADDITION_CAPACITY.hexen;
    expect(freeBromine(drops('hexen', cap))).toBe(0);
    expect(freeBromine(drops('hexen', cap + 1))).toBe(1);
  });

  it('Hexan entfärbt im Dunkeln nicht, im Licht langsam mit HBr', () => {
    let t = drops('hexan', 2);
    expect(freeBromine(t)).toBe(2);
    expect(hbrFormed(t)).toBe(false);
    const dark = advanceTube(t, 0, 100);
    expect(freeBromine(dark)).toBe(2);
    for (let i = 0; i < 100; i++) t = advanceTube(t, 1, 0.5);
    expect(freeBromine(t)).toBeLessThan(0.1);
    expect(hbrFormed(t)).toBe(true);
  });

  it('Addition erzeugt kein HBr', () => {
    expect(hbrFormed(drops('hexen', 5))).toBe(false);
  });

  it('Pflanzenöl braucht mehr Tropfen als Kokosfett, Hexan keine', () => {
    expect(ADDITION_CAPACITY.oel).toBeGreaterThan(ADDITION_CAPACITY.kokos);
    expect(ADDITION_CAPACITY.hexan).toBe(0);
    for (const s of SAMPLES) {
      const t = drops(s, 20);
      expect(t.addition + t.substitution + freeBromine(t)).toBeCloseTo(t.added, 9);
    }
  });

  it('Prüfwert 8: Bromzahl Ölsäure 56,6 g, Linolsäure 114,0 g', () => {
    const oel = FATTY_ACIDS.find((f) => f.id === 'oel')!;
    const linol = FATTY_ACIDS.find((f) => f.id === 'linol')!;
    expect(bromineNumber(oel.M, oel.db)).toBeCloseTo(56.6, 1);
    expect(bromineNumber(linol.M, linol.db)).toBeCloseTo(114.0, 1);
    expect(bromineNumber(284.48, 0)).toBe(0);
  });
});

describe('Elektrophile Addition: Konkurrenzversuch', () => {
  it('Prüfwert 9: c(Cl⁻) = 1, c(Br⁻) = 0,01 → 46,9 % / 0,9 % / 52,1 %', () => {
    const s = competitionShares(1, 0.01);
    expect(s.Cl * 100).toBeCloseTo(46.9, 1);
    expect(s.Br * 100).toBeCloseTo(0.9, 1);
    expect(s.H2O * 100).toBeCloseTo(52.1, 1);
    expect(s.Br + s.Cl + s.H2O).toBeCloseTo(1, 12);
  });

  it('ohne Natriumchlorid kein Chlorprodukt; ohne Wasser kein Bromethanol', () => {
    expect(competitionShares(0, 0.1).Cl).toBe(0);
    expect(competitionShares(1, 0.1, false).H2O).toBe(0);
    expect(competitionShares(0, 0, false)).toEqual({ Br: 0, Cl: 0, H2O: 0 });
  });

  it('Teilchenmodell: Erhaltung von C₂-Gerüsten, Brom, Chlor und Ladung', () => {
    const re = new CompetitionReactor({ nacl: 1, seed: 3 });
    const c0 = re.carbonSkeletons();
    const br0 = re.bromineAtoms();
    const cl0 = re.chlorineAtoms();
    expect(re.charge()).toBe(0);
    for (let i = 0; i < 60; i++) re.step(0.5);
    expect(re.carbonSkeletons()).toBe(c0);
    expect(re.bromineAtoms()).toBe(br0);
    expect(re.chlorineAtoms()).toBe(cl0);
    expect(re.charge()).toBe(0);
    expect(re.counts.add).toBeGreaterThan(0);
  });

  it('Teilchenmodell: nie ein Produkt ohne Brom; ohne NaCl kein Chlorprodukt', () => {
    const re = new CompetitionReactor({ nacl: 0, seed: 9 });
    for (let i = 0; i < 80; i++) re.step(0.5);
    expect(re.counts.PCl).toBe(0);
    expect(re.products()).toBeGreaterThan(0);
    // jedes Produkt geht auf einen Additionsschritt mit Br₂ zurück
    expect(re.products()).toBeLessThanOrEqual(re.counts.add);
  });

  it('Teilchenmodell: mit viel NaCl entsteht 1-Brom-2-chlorethan', () => {
    const re = new CompetitionReactor({ nacl: 2, seed: 4 });
    for (let i = 0; i < 120; i++) re.step(0.5);
    expect(re.counts.PCl).toBeGreaterThan(0);
  });

  it('Teilchenmodell: ohne Wasser kein Bromethanol', () => {
    const re = new CompetitionReactor({ nacl: 1, seed: 2, water: false });
    for (let i = 0; i < 80; i++) re.step(0.5);
    expect(re.counts.POH).toBe(0);
  });
});

describe('Elektrophile Addition: Aufgaben', () => {
  it('14 Arten, zwei Niveaus, jede Art eindeutig lösbar', () => {
    const levels = new Set<string>();
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(n);
      levels.add(t.level);
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(10);
      if (t.options) {
        expect(t.options.length).toBe(4);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % 4) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else {
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(t, String(t.answer + 50))).toBe('wrong');
      }
    }
    expect(levels).toEqual(new Set(['basic', 'advanced']));
  });

  it('gleiche Nummer → gleiche Aufgabe; nach 14 wiederholt sich die Art', () => {
    expect(makeTask(5)).toEqual(makeTask(5));
    expect(makeTask(15).kind).toBe(1);
    expect(makeTask(28).kind).toBe(14);
  });

  it('Rechenaufgaben: Werte und Einheiten', () => {
    expect(makeTask(7).answer).toBe(-95);
    expect(checkTask(makeTask(7), '−95 kJ/mol')).toBe('ok');
    expect(makeTask(14).answer).toBeCloseTo(12.4, 1);
    const t11 = makeTask(11);
    expect([56.6, 114.0].some((x) => Math.abs(t11.answer - x) < 0.1)).toBe(true);
    const t12 = makeTask(12);
    expect(t12.answer).toBeGreaterThan(0);
    expect(t12.answer).toBeLessThan(100);
  });

  it('leere oder unsinnige Antworten sind ungültig', () => {
    expect(checkTask(makeTask(1), '')).toBe('invalid');
    expect(checkTask(makeTask(7), 'abc')).toBe('invalid');
  });
});

describe('Elektrophile Addition: Texte und Formeln', () => {
  it('EN hat alle Schlüssel von DE', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });

  it('Formeltext: Indizes in Klammern, Ladungen hochgestellt', () => {
    expect(formulaSub('C2H4Br2')).toBe('C_{2}H_{4}Br_{2}');
    expect(equationText('C2H4 + Br2 -> C2H4Br+ + Br-')).toBe('C_{2}H_{4} + Br_{2} → C_{2}H_{4}Br⁺ + Br⁻');
    expect(formulaUnicode('C2H4 + H3O+ -> C2H5+ + H2O')).toBe('C₂H₄ + H₃O⁺ → C₂H₅⁺ + H₂O');
  });

  it('Erklärtexte zweisprachig und ohne leere Stellen', () => {
    for (const r of REACTIONS) {
      for (const st of mechanismSteps(r)) {
        expect(st.title.de && st.title.en && st.text.de && st.text.en).toBeTruthy();
      }
    }
  });
});
