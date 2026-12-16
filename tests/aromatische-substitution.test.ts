import { describe, expect, it } from 'vitest';
import { MEAN_BOND_ENTHALPY, molarMass } from '../src/sim-core/chem';
import {
  activating,
  activationEnergy,
  ADD_ALKENE,
  addBromine,
  additionEnthalpy,
  additionProfile,
  attackedHybrid,
  BOND,
  bondAtoms,
  bondBetween,
  bromineAtoms,
  BR_PORTION,
  checkTask,
  CONJUGATION,
  directing,
  equationBalanced,
  halogenationEnthalpy,
  indicatorRed,
  makeTask,
  MAX_BR,
  mod6,
  newBench,
  observation,
  partialRateFactor,
  POSITIONS,
  POS_VERTEX,
  preferredFromData,
  productMass,
  PROFILE,
  rateStructures,
  reaction,
  REACTIONS,
  REACTION_IDS,
  RESONANCE,
  ringPiElectrons,
  secondProfile,
  sigmaChargeSites,
  sigmaStructures,
  stageCharge,
  stageEquation,
  STATISTICAL,
  stepArrows,
  stepBench,
  STEP_COUNT,
  STEP_IDS,
  structurePiElectrons,
  SUBSTITUENTS,
  SUB_IDS,
  substituent,
  substitutionProfile,
  TASK_COUNT,
  tubeEquation,
  tubeMechanism,
  TUBE_KINDS,
  vertexPosition,
  wrongArrow,
} from '../src/simulations/chemie/aromatische-substitution/model';
import { STRINGS } from '../src/simulations/chemie/aromatische-substitution/strings';

const run = (bench: ReturnType<typeof newBench>, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.05) stepBench(bench, 0.05);
};

describe('Ring: Ecken und Bindungen', () => {
  it('Bindung i verbindet die Ecken i und i + 1', () => {
    expect(bondAtoms(0)).toEqual([0, 1]);
    expect(bondAtoms(5)).toEqual([5, 0]);
    expect(bondAtoms(-1)).toEqual([5, 0]);
  });
  it('bondBetween ist die Umkehrung von bondAtoms', () => {
    for (let b = 0; b < 6; b++) {
      const [x, y] = bondAtoms(b);
      expect(bondBetween(x, y)).toBe(b);
      expect(bondBetween(y, x)).toBe(b);
    }
    expect(bondBetween(0, 2)).toBe(-1);
  });
  it('mod6 und Stellungen relativ zu Ecke 0', () => {
    expect(mod6(-1)).toBe(5);
    expect(mod6(7)).toBe(1);
    expect([1, 2, 3, 4, 5].map(vertexPosition)).toEqual(['o', 'm', 'p', 'm', 'o']);
    expect(vertexPosition(0)).toBeNull();
  });
});

describe('Bindungsenthalpien und Energieprofil (Prüfwerte von Hand)', () => {
  it('Bromierung: 412 + 193 − 276 − 366 = −37 kJ/mol', () => {
    expect(halogenationEnthalpy('Br')).toBe(-37);
    expect(BOND.CH + BOND.BrBr).toBe(605);
    expect(BOND.CBr + BOND.HBr).toBe(642);
  });
  it('Chlorierung: 412 + 242 − 338 − 431 = −115 kJ/mol', () => {
    expect(halogenationEnthalpy('Cl')).toBe(-115);
  });
  it('Bindungsenthalpien kommen aus der gemeinsamen Tabelle des Kerns', () => {
    expect(BOND.CH).toBe(MEAN_BOND_ENTHALPY['C-H']);
    expect(BOND.CBr).toBe(MEAN_BOND_ENTHALPY['C-Br']);
    expect(BOND.HCl).toBe(MEAN_BOND_ENTHALPY['H-Cl']);
  });
  it('eigene Bindungsenthalpien überschreiben die Tabelle', () => {
    expect(halogenationEnthalpy('Br', { CH: 415 })).toBe(-34);
  });
  it('gedachte Addition: −121 + 152 − 8 = +23 kJ/mol (endotherm)', () => {
    expect(additionEnthalpy()).toBe(23);
    expect(ADD_ALKENE + RESONANCE - CONJUGATION).toBe(23);
    expect(additionEnthalpy()).toBeGreaterThan(0);
    expect(halogenationEnthalpy('Br')).toBeLessThan(0);
  });
  it('Profile beginnen und enden mit Zuständen, dazwischen abwechselnd', () => {
    for (const st of [substitutionProfile(true), substitutionProfile(false), additionProfile()]) {
      expect(st.length).toBe(5);
      st.forEach((s, i) => expect(s.kind).toBe(i % 2 === 0 ? 'state' : 'ts'));
      for (let i = 1; i < st.length; i += 2) {
        expect(st[i]!.energy).toBeGreaterThan(st[i - 1]!.energy);
        expect(st[i]!.energy).toBeGreaterThan(st[i + 1]!.energy);
      }
    }
  });
  it('der erste Übergangszustand ist der höchste (geschwindigkeitsbestimmend)', () => {
    const st = substitutionProfile(true);
    expect(st[1]!.energy).toBeGreaterThan(st[3]!.energy);
    expect(activationEnergy(st)).toBe(PROFILE.ts1);
  });
  it('der Katalysator senkt E_A, Δ_rH bleibt gleich', () => {
    const cat = substitutionProfile(true);
    const un = substitutionProfile(false);
    expect(activationEnergy(un)).toBeGreaterThan(activationEnergy(cat) + 40);
    expect(un[4]!.energy).toBe(cat[4]!.energy);
  });
  it('Additionsweg teilt den Anfang mit der Substitution und endet über den Edukten', () => {
    const sub = substitutionProfile(true);
    const add = additionProfile();
    for (let i = 0; i < 3; i++) expect(add[i]!.energy).toBe(sub[i]!.energy);
    expect(add[4]!.energy).toBeGreaterThan(add[0]!.energy);
    expect(sub[4]!.energy).toBeLessThan(sub[0]!.energy);
  });
  it('Vergleichswege', () => {
    expect(secondProfile('sub')).toBeNull();
    expect(secondProfile('add')![4]!.energy).toBe(23);
    expect(activationEnergy(secondProfile('kat')!)).toBe(PROFILE.ts1Uncat);
  });
});

describe('Reaktionen: Stoff- und Ladungsbilanz je Schritt', () => {
  it('fünf Reaktionen mit je fünf Stufen', () => {
    expect(REACTION_IDS.length).toBe(5);
    for (const id of REACTION_IDS) expect(REACTIONS[id].stages.length).toBe(STEP_COUNT);
    expect(STEP_IDS.length).toBe(STEP_COUNT);
  });
  it('Bildung des Elektrophils ist ausgeglichen (Atome und Ladung)', () => {
    for (const id of REACTION_IDS) expect(equationBalanced(reaction(id).formation), id).toBe(true);
  });
  it('Gesamtgleichungen sind ausgeglichen', () => {
    for (const id of REACTION_IDS) expect(equationBalanced(reaction(id).overall), id).toBe(true);
  });
  it('jeder Schritt erhält Atome und Ladung', () => {
    for (const id of REACTION_IDS) {
      const r = reaction(id);
      for (let i = 0; i < STEP_COUNT - 1; i++) expect(equationBalanced(stageEquation(r, i)), `${id} ${i}`).toBe(true);
    }
  });
  it('Gesamtladung jeder Stufe ist null', () => {
    for (const id of REACTION_IDS) for (const s of reaction(id).stages) expect(stageCharge(s)).toBe(0);
  });
  it('der Katalysator steht in den Edukten und in den Produkten (wird zurückgebildet)', () => {
    for (const id of ['brom', 'chlor', 'alkyl', 'acyl'] as const) {
      const r = reaction(id);
      expect(r.stages[0].species).toContain(r.catalyst);
      expect(r.stages[4].species).toContain(r.catalyst);
    }
    // Nitrierung: H₂SO₄ zurückgebildet, H₃O⁺ + HSO₄⁻ entsprechen H₂O + H₂SO₄
    expect(reaction('nitro').stages[4].species).toContain('H2SO4');
  });
  it('Elektrophil ist ein Kation, Base ein Anion', () => {
    for (const id of REACTION_IDS) {
      const r = reaction(id);
      expect(r.electrophile.endsWith('+')).toBe(true);
      expect(r.base.endsWith('-')).toBe(true);
    }
  });
  it('Nitronium-Ion: HNO₃ + 2 H₂SO₄ → NO₂⁺ + H₃O⁺ + 2 HSO₄⁻ (H 5/5, O 11/11)', () => {
    expect(reaction('nitro').formation).toBe('HNO3 + 2 H2SO4 -> NO2+ + H3O+ + 2 HSO4-');
    expect(equationBalanced('HNO3 + 2 H2SO4 -> NO2+ + H3O+ + HSO4-')).toBe(false);
  });
  it('falsche Bilanz wird erkannt', () => {
    expect(equationBalanced('C6H6 + Br2 -> C6H5Br')).toBe(false);
    expect(equationBalanced('C6H6 + Br2 -> C6H5Br + HBr')).toBe(true);
  });
  it('unbekannte Reaktion → Bromierung', () => {
    expect(reaction('xyz').id).toBe('brom');
  });
  it('Produkt hat eine H-Atom weniger und die Gruppe E mehr', () => {
    for (const id of REACTION_IDS) {
      const r = reaction(id);
      const mBenzene = molarMass('C6H6');
      const mH = molarMass('H');
      expect(molarMass(r.productFormula)).toBeGreaterThan(mBenzene - mH);
    }
  });
});

describe('Mechanismus: Pfeile, Hybridisierung, π-Elektronen', () => {
  it('Pfeile nur in den Schritten, die zur nächsten Stufe führen', () => {
    expect(stepArrows(0).length).toBe(1);
    expect(stepArrows(1).length).toBe(0);
    expect(stepArrows(2).length).toBe(1);
    expect(stepArrows(3).length).toBe(2);
    expect(stepArrows(4).length).toBe(0);
  });
  it('Pfeile starten an Elektronenpaaren (Bindung, π-System, freies Paar)', () => {
    const pairs = ['XX', 'pi', 'baseLp', 'CH'];
    for (let i = 0; i < STEP_COUNT; i++) for (const a of stepArrows(i)) expect(pairs).toContain(a.from);
  });
  it('der falsche Pfeil der Pfeilprüfung startet am Elektronenmangel', () => {
    expect(wrongArrow(2)!.from).toBe('E');
    expect(wrongArrow(2)!.to).toBe('pi');
    expect(wrongArrow(1)).toBeNull();
  });
  it('nur im σ-Komplex ist C1 sp³ und der Ring hat 4 π-Elektronen', () => {
    for (let i = 0; i < STEP_COUNT; i++) {
      expect(attackedHybrid(i)).toBe(i === 3 ? 'sp3' : 'sp2');
      expect(ringPiElectrons(i)).toBe(i === 3 ? 4 : 6);
    }
  });
});

describe('Grenzformeln des σ-Komplexes', () => {
  it('Angriff an C1 (Ecke 0): Ladung an C2, C4, C6 (Ecken 1, 3, 5)', () => {
    expect(sigmaChargeSites(0)).toEqual([1, 3, 5]);
  });
  it('jede Grenzformel: zwei Doppelbindungen, nie am sp³-C und nie an der Ladung', () => {
    for (let a = 0; a < 6; a++) {
      for (const s of sigmaStructures(a)) {
        expect(s.doubles.length).toBe(2);
        expect(structurePiElectrons(s)).toBe(4);
        const atoms = s.doubles.flatMap((b) => bondAtoms(b));
        expect(atoms).not.toContain(a);
        expect(atoms).not.toContain(s.plus);
        // vier verschiedene C-Atome: die Doppelbindungen sind getrennt
        expect(new Set(atoms).size).toBe(4);
        // zusammen mit der Ladung sind alle fünf sp²-C-Atome erfasst
        expect(new Set([...atoms, s.plus]).size).toBe(5);
      }
    }
  });
  it('drei verschiedene Grenzformeln je Angriffsort', () => {
    for (let a = 0; a < 6; a++) expect(new Set(sigmaStructures(a).map((s) => s.plus)).size).toBe(3);
  });
  it('Erstsubstituent an Ecke 0: Ladung erreicht C1 nur bei ortho- und para-Angriff (Prüfwert 3)', () => {
    expect(sigmaChargeSites(POS_VERTEX.o)).toContain(0);
    expect(sigmaChargeSites(POS_VERTEX.p)).toContain(0);
    expect(sigmaChargeSites(POS_VERTEX.m)).not.toContain(0);
    expect(sigmaChargeSites(4)).not.toContain(0);
    expect(sigmaChargeSites(5)).toContain(0);
  });
});

describe('Zweitsubstitution: Effekte und dirigierende Wirkung', () => {
  it('sechs Erstsubstituenten', () => {
    expect(SUB_IDS.length).toBe(6);
    expect(substituent('xyz').id).toBe('ch3');
  });
  it('dirigierende Wirkung aus den Effekten', () => {
    expect(directing(substituent('ch3'))).toBe('op');
    expect(directing(substituent('oh'))).toBe('op');
    expect(directing(substituent('nh2'))).toBe('op');
    expect(directing(substituent('cl'))).toBe('op');
    expect(directing(substituent('no2'))).toBe('m');
    expect(directing(substituent('cooh'))).toBe('m');
  });
  it('Aktivierung: Halogen ist desaktivierend trotz o/p', () => {
    expect(activating(substituent('ch3'))).toBe(true);
    expect(activating(substituent('oh'))).toBe(true);
    expect(activating(substituent('nh2'))).toBe(true);
    expect(activating(substituent('cl'))).toBe(false);
    expect(activating(substituent('no2'))).toBe(false);
    expect(activating(substituent('cooh'))).toBe(false);
  });
  it('Effekte und Daten passen zusammen: Lenkung', () => {
    for (const id of SUB_IDS) {
      const s = SUBSTITUENTS[id];
      const fromData = preferredFromData(s);
      if (fromData) expect(fromData, id).toBe(directing(s));
    }
  });
  it('Effekte und Daten passen zusammen: Aktivierung ↔ k_rel > 1', () => {
    for (const id of SUB_IDS) {
      const s = SUBSTITUENTS[id];
      if (s.relRate !== null) expect(s.relRate > 1, id).toBe(activating(s));
      expect(s.rateClass === 'faster', id).toBe(activating(s));
    }
  });
  it('Verteilungen ergeben 100 %', () => {
    for (const id of SUB_IDS) {
      const d = SUBSTITUENTS[id].nitration;
      if (d) expect(d.o + d.m + d.p, id).toBe(100);
    }
    expect(STATISTICAL.o + STATISTICAL.m + STATISTICAL.p).toBe(100);
  });
  it('+M-Substituent: vierte Grenzformel bei o und p, nicht bei m (Prüfwert 3)', () => {
    for (const id of ['oh', 'nh2', 'cl'] as const) {
      const s = substituent(id);
      expect(rateStructures(s, 'o').structures.length).toBe(4);
      expect(rateStructures(s, 'p').structures.length).toBe(4);
      expect(rateStructures(s, 'm').structures.length).toBe(3);
      expect(rateStructures(s, 'o').ratings[3]).toBe('extra');
      expect(rateStructures(s, 'o').structures[3]!.exo).toBe(true);
    }
  });
  it('−M-Substituent: ungünstige Grenzformel bei o und p, keine bei m', () => {
    for (const id of ['no2', 'cooh'] as const) {
      const s = substituent(id);
      for (const p of POSITIONS) {
        const r = rateStructures(s, p);
        expect(r.structures.length).toBe(3);
        expect(r.ratings.includes('bad')).toBe(p !== 'm');
      }
    }
  });
  it('Alkyl (+I): tertiäres Carbenium-Ion bei o und p', () => {
    const s = substituent('ch3');
    expect(rateStructures(s, 'o').ratings).toContain('good');
    expect(rateStructures(s, 'p').ratings).toContain('good');
    expect(rateStructures(s, 'm').ratings.every((r) => r === 'normal')).toBe(true);
  });
  it('Teilgeschwindigkeitsfaktoren Toluol: 43,5 / 3,75 / 55,5 (Prüfwert 4)', () => {
    const s = substituent('ch3');
    expect(partialRateFactor(s, 'o')).toBeCloseTo(43.5, 6);
    expect(partialRateFactor(s, 'm')).toBeCloseTo(3.75, 6);
    expect(partialRateFactor(s, 'p')).toBeCloseTo(55.5, 6);
    expect(partialRateFactor(substituent('nh2'), 'o')).toBeNull();
  });
  it('Summe der Teilfaktoren · Positionen / 6 = k_rel', () => {
    for (const id of SUB_IDS) {
      const s = SUBSTITUENTS[id];
      if (!s.nitration || s.relRate === null) continue;
      const sum = 2 * partialRateFactor(s, 'o')! + 2 * partialRateFactor(s, 'm')! + partialRateFactor(s, 'p')!;
      expect(sum / 6).toBeCloseTo(s.relRate, 9);
    }
  });
});

describe('Versuch: Kern oder Seitenkette', () => {
  it('vier Gläser, leer zu Beginn', () => {
    const b = newBench();
    expect(b.tubes.map((t) => t.kind)).toEqual([...TUBE_KINDS]);
    for (const t of b.tubes) expect(observation(b, t)).toBe('empty');
  });
  it('Mechanismus hängt von Eisen und Licht ab', () => {
    const b = newBench(true, true);
    expect(b.tubes.map((t) => tubeMechanism(b, t))).toEqual(['none', 'kern', 'kette', 'phenol']);
    const off = newBench(false, false);
    expect(off.tubes.map((t) => tubeMechanism(off, t))).toEqual(['none', 'none', 'none', 'phenol']);
  });
  it('im Dunkeln ohne Eisen bleibt das Brom (orange)', () => {
    const b = newBench();
    addBromine(b, 0);
    run(b, 30);
    expect(b.tubes[0]!.br).toBe(BR_PORTION);
    expect(observation(b, b.tubes[0]!)).toBe('orange');
    expect(indicatorRed(b.tubes[0]!)).toBe(0);
    expect(tubeEquation(b, b.tubes[0]!)).toBeNull();
  });
  it('mit Eisen bzw. Licht: Entfärbung und HBr', () => {
    const b = newBench();
    addBromine(b, 1);
    addBromine(b, 2);
    run(b, 40);
    for (const i of [1, 2]) {
      expect(b.tubes[i]!.br).toBeLessThan(0.01);
      expect(observation(b, b.tubes[i]!)).toBe('decolorized');
      expect(indicatorRed(b.tubes[i]!)).toBe(1);
    }
  });
  it('Eisen abschalten stoppt die Reaktion im Glas 2', () => {
    const b = newBench(false, true);
    addBromine(b, 1);
    run(b, 20);
    expect(b.tubes[1]!.br).toBe(BR_PORTION);
  });
  it('Phenol: 3 Br₂ je Phenol, danach bleibt Brom übrig', () => {
    const b = newBench();
    for (let k = 0; k < 3; k++) {
      addBromine(b, 3);
      run(b, 3);
    }
    const t = b.tubes[3]!;
    expect(t.phenol).toBeLessThan(1e-3);
    expect(t.product).toBeCloseTo(1, 3);
    expect(observation(b, t)).toBe('precipitate');
    addBromine(b, 3);
    run(b, 5);
    expect(t.br).toBeCloseTo(BR_PORTION, 2);
    expect(observation(b, t)).toBe('excess');
  });
  it('Brombilanz in jedem Glas (zugegeben = vorhanden + Produkt + HBr)', () => {
    const b = newBench();
    TUBE_KINDS.forEach((_, i) => {
      addBromine(b, i);
      addBromine(b, i);
    });
    run(b, 7);
    for (const t of b.tubes) {
      const bal = bromineAtoms(t);
      expect(bal.found).toBeCloseTo(bal.added, 9);
    }
  });
  it('höchstens MAX_BR Portionen Brom', () => {
    const b = newBench();
    let n = 0;
    while (addBromine(b, 0)) n++;
    expect(n).toBe(MAX_BR);
  });
  it('Gleichungen im Versuch sind ausgeglichen (Prüfwert 7)', () => {
    const b = newBench();
    for (const t of b.tubes) {
      const eq = tubeEquation(b, t);
      if (eq) expect(equationBalanced(eq), eq).toBe(true);
    }
    expect(equationBalanced('C6H5OH + 3 Br2 -> C6H2Br3OH + 3 HBr')).toBe(true);
  });
});

describe('Stoffmengen (Prüfwert 5)', () => {
  it('7,81 g Benzol → 15,70 g Brombenzol (100 %) bzw. 12,56 g (80 %)', () => {
    expect(molarMass('C6H6')).toBeCloseTo(78.11, 2);
    expect(molarMass('C6H5Br')).toBeCloseTo(157.01, 2);
    expect(productMass(7.81, 'C6H6', 'C6H5Br')).toBeCloseTo(15.7, 2);
    expect(productMass(7.81, 'C6H6', 'C6H5Br', 0.8)).toBeCloseTo(12.56, 2);
  });
});

describe('Aufgaben', () => {
  it('14 Aufgabenarten, 6 Grundniveau und 8 erhöht', () => {
    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 'basic').length).toBe(6);
    expect(tasks.filter((t) => t.level === 'advanced').length).toBe(8);
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(14);
  });
  it('jede Aufgabe ist mit ihrer eigenen Lösung richtig', () => {
    for (let n = 1; n <= 70; n++) {
      const t = makeTask(n);
      const ans = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, ans), `Aufgabe ${n}`).toBe('ok');
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
    }
  });
  it('falsche und ungültige Antworten', () => {
    const t = makeTask(1);
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '9')).toBe('invalid');
    expect(checkTask(t, String(((t.answer + 1) % 4) + 1))).toBe('wrong');
  });
  it('Aufgabe 7: Δ_rH der Halogenierung aus Bindungsenthalpien', () => {
    const t = makeTask(7);
    expect([-37, -115]).toContain(t.answer);
    expect(checkTask(t, `${t.answer} kJ/mol`)).toBe('ok');
    expect(checkTask(t, String(-t.answer))).toBe('wrong');
  });
  it('Aufgabe 8: Addition endotherm', () => {
    const t = makeTask(8);
    expect(t.answer).toBe(23);
    expect(makeTask(22).answer).toBe(additionEnthalpy(ADD_ALKENE + 2, RESONANCE - 2, CONJUGATION));
  });
  it('Aufgabe 11: Zahl der Grenzformeln passt zum Modell', () => {
    for (let k = 0; k < 6; k++) {
      const t = makeTask(11 + k * TASK_COUNT);
      expect([3, 4]).toContain(t.answer);
    }
  });
  it('Aufgabe 14: Masse Brombenzol mit Ausbeute', () => {
    const t = makeTask(14);
    expect(t.answer).toBeCloseTo(12.56, 2);
    expect(checkTask(t, '12,6')).toBe('ok');
    expect(checkTask(t, '15,7')).toBe('wrong');
  });
  it('Aufgaben wiederholen sich mit neuen Zahlen', () => {
    expect(makeTask(14 + TASK_COUNT).answer).not.toBe(makeTask(14).answer);
    expect(makeTask(0).n).toBe(1);
  });
});

describe('Texte', () => {
  it('EN hat alle Schlüssel von DE', () => {
    const de = Object.keys(STRINGS.de);
    const en = Object.keys(STRINGS.en);
    expect(en.sort()).toEqual(de.sort());
  });
  it('Platzhalter stimmen in beiden Sprachen überein', () => {
    const vars = (s: string) => (s.match(/\{(\w+)\}/g) ?? []).sort().join(',');
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(vars(STRINGS.en[k]), k).toBe(vars(STRINGS.de[k]));
  });
  it('alle Schritte, Beobachtungen und Bewertungen haben Texte', () => {
    const de = STRINGS.de as Record<string, string>;
    for (const id of STEP_IDS) {
      expect(de[`step_${id}`]).toBeTruthy();
      expect(de[`mx_${id}`]).toBeTruthy();
    }
    for (const o of ['empty', 'orange', 'fading', 'decolorized', 'precipitate', 'excess']) expect(de[`obs_${o}`]).toBeTruthy();
    for (const r of ['extra', 'good', 'bad', 'normal']) {
      expect(de[`dRateHit_${r}`]).toBeTruthy();
      expect(de[`dRateText_${r}`]).toBeTruthy();
    }
  });
  it('keine Platzhalter, die mit Indizes kollidieren (z. B. f_{o})', () => {
    for (const s of [...Object.values(STRINGS.de), ...Object.values(STRINGS.en)]) expect(s).not.toMatch(/_\{(o|m|p|e|n|k)\}/);
  });
});
