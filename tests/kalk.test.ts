import { describe, expect, it } from 'vitest';
import {
  acidNeeded,
  carbMmol,
  co2After,
  co2Max,
  cycleState,
  DH_MMOL,
  fizzEquation,
  fizzRight,
  fizzState,
  fromDh,
  GAS,
  GAS_MAX,
  GAS_MAX_SIMPLE,
  GASES,
  gasMl,
  hardRange,
  hardRight,
  HEAT_STEPS,
  LIME_CLEAR_ML,
  LIME_FULL_ML,
  LIME_MMOL,
  limeRight,
  limeState,
  massChange,
  MOLAR,
  reacts,
  receiverTurbid,
  residueMg,
  SAMPLE,
  SAMPLES,
  scaleMg,
  SLAKE_HEAT,
  slakeTemp,
  soapDrops,
  soapState,
  toDh,
  TREAT,
  TREATS,
  VINEGAR,
  WATER,
  WATERS,
} from '../src/simulations/chemie/kalk/model';
import { checkTask, co2From, gasFromGram, makeTask, quicklimeFrom, scaleGram, TASK_COUNT } from '../src/simulations/chemie/kalk/tasks';

/** Prüfwerte aus docs/chemie/steckbriefe/kalk.md */
describe('Kalk: Prüfwerte aus dem Steckbrief', () => {
  it('molare Massen', () => {
    expect(MOLAR.CaCO3).toBeCloseTo(100.09, 2);
    expect(MOLAR.CaO).toBeCloseTo(56.08, 2);
    expect(MOLAR.CO2).toBeCloseTo(44.01, 2);
    expect(MOLAR.H2O).toBeCloseTo(18.016, 3);
    expect(MOLAR.CaOH2).toBeCloseTo(74.096, 3);
    expect(MOLAR.NaHCO3).toBeCloseTo(84.008, 3);
    expect(MOLAR.Na2CO3).toBeCloseTo(105.99, 2);
  });

  it('1. Brennen: 100 g Kalkstein → 56,03 g Branntkalk und 43,97 g CO₂', () => {
    const s = cycleState(1);
    expect(s.solid).toBeCloseTo(56.03, 2);
    expect(s.co2Out).toBeCloseTo(43.97, 2);
    expect(s.solid + s.co2Out).toBeCloseTo(100, 9);
  });

  it('2. Löschen: + 18,00 g Wasser → 74,03 g Löschkalk', () => {
    const s = cycleState(2);
    expect(s.waterIn).toBeCloseTo(18.0, 2);
    expect(s.solid).toBeCloseTo(74.03, 2);
    expect(cycleState(1).solid + s.waterIn).toBeCloseTo(s.solid, 9);
    // Energie: −65 kJ/mol, je 56 g Branntkalk etwa 65 kJ
    expect(s.energy).toBeCloseTo(-65 * (100 / MOLAR.CaCO3), 6);
    expect(-s.energy).toBeGreaterThan(64);
    expect(-s.energy).toBeLessThan(66);
  });

  it('3. Abbinden: 74,03 g + 43,97 g CO₂ → 100 g Kalkstein + 18,00 g Wasser', () => {
    const s = cycleState(3);
    expect(s.solid).toBeCloseTo(100, 9);
    expect(s.co2In).toBeCloseTo(43.97, 2);
    expect(s.waterOut).toBeCloseTo(18.0, 2);
    expect(cycleState(2).solid + s.co2In).toBeCloseTo(s.solid + s.waterOut, 9);
  });

  it('4. Gas aus 1 g: Marmor 240 mL, Natron 286 mL, Soda 226 mL, Natron erhitzt 143 mL', () => {
    expect(gasMl(co2Max('marmor', 'hcl'))).toBeCloseTo(239.8, 1);
    expect(gasMl(co2Max('natron', 'hcl'))).toBeCloseTo(285.7, 1);
    expect(gasMl(co2Max('soda', 'hcl'))).toBeCloseTo(226.4, 1);
    expect(gasMl(co2Max('natron', 'heat'))).toBeCloseTo(142.8, 1);
    expect(Math.round(gasFromGram('marmor'))).toBe(240);
    expect(Math.round(gasFromGram('natron'))).toBe(286);
    expect(Math.round(gasFromGram('soda'))).toBe(226);
  });

  it('5. Säure: 1 g Marmor braucht 20,0 mL Salzsäure (1 mol/L), Natron 11,9 mL, Essig für Marmor 24,0 mL', () => {
    expect(acidNeeded('marmor', 'hcl')).toBeCloseTo(19.98, 2);
    expect(acidNeeded('natron', 'hcl')).toBeCloseTo(11.9, 1);
    expect(VINEGAR).toBeCloseTo(0.833, 3);
    expect(acidNeeded('marmor', 'essig')).toBeCloseTo(24.0, 1);
    expect(acidNeeded('soda', 'hcl')).toBeCloseTo(18.87, 2);
  });

  it('6. Kalkwasser: 0,229 mmol in 10 mL, stärkste Trübung nach 5,5 mL CO₂, klar nach 11 mL; Ausatemluft 138 mL', () => {
    expect(LIME_MMOL).toBeCloseTo(0.2294, 4);
    expect(LIME_FULL_ML).toBeCloseTo(5.51, 2);
    expect(LIME_CLEAR_ML).toBeCloseTo(11.01, 2);
    expect(LIME_FULL_ML / GAS.atem.co2).toBeCloseTo(137.7, 1);
    expect(LIME_FULL_ML / GAS.luft.co2 / 1000).toBeCloseTo(13.8, 1);
  });

  it('7. Härte: 3,2 mmol/L = 17,9 °dH, hart; Kesselstein 320 mg/L, 117 g im Jahr', () => {
    expect(DH_MMOL).toBeCloseTo(0.1783, 4);
    expect(toDh(3.2)).toBeCloseTo(17.95, 2);
    expect(hardRange(3.2)).toBe('hart');
    expect(scaleMg('hart', 1)).toBeCloseTo(320.3, 1);
    expect(scaleMg('hart', 365) / 1000).toBeCloseTo(116.9, 1);
    expect(scaleGram(3.2, 365)).toBeCloseTo(116.9, 1);
  });
});

describe('Kalk: Kalkkreislauf', () => {
  it('Masse: Brennen leichter, Löschen schwerer, Abbinden schwerer', () => {
    expect(massChange(1)).toBe('leichter');
    expect(massChange(2)).toBe('schwerer');
    expect(massChange(3)).toBe('schwerer');
  });

  it('Löschen ist exotherm (wird heiß), Brennen endotherm', () => {
    expect(SLAKE_HEAT).toBe('heiss');
    expect(cycleState(1).energy).toBeGreaterThan(0);
    expect(cycleState(2).energy).toBeLessThan(0);
  });

  it('Calcium bleibt im Kreis erhalten, die Masse skaliert mit m0', () => {
    for (const m of [10, 100, 1000]) {
      const a = cycleState(0, m);
      const d = cycleState(3, m);
      expect(d.solid).toBeCloseTo(a.solid, 9);
      expect(cycleState(1, m).solid / m).toBeCloseTo(cycleState(1).solid / 100, 9);
    }
  });

  it('Temperatur beim Löschen steigt von 20 °C auf 100 °C, monoton', () => {
    expect(slakeTemp(0)).toBe(20);
    expect(slakeTemp(1)).toBeCloseTo(100, 9);
    let last = 0;
    for (let f = 0; f <= 1; f += 0.1) {
      const t = slakeTemp(f);
      expect(t).toBeGreaterThanOrEqual(last);
      last = t;
    }
  });
});

describe('Kalk: Kalkwasser', () => {
  it('erst Niederschlag, dann Hydrogencarbonat', () => {
    const half = limeState(LIME_FULL_ML / 2);
    expect(half.turbid).toBeCloseTo(0.5, 9);
    expect(half.hydrogen).toBe(0);
    const full = limeState(LIME_FULL_ML);
    expect(full.turbid).toBeCloseTo(1, 9);
    const back = limeState((LIME_FULL_ML + LIME_CLEAR_ML) / 2);
    expect(back.turbid).toBeCloseTo(0.5, 9);
    expect(back.maxTurbid).toBeCloseTo(1, 9);
    expect(back.hydrogen).toBeCloseTo(LIME_MMOL / 2, 9);
    expect(limeState(LIME_CLEAR_ML * 2).turbid).toBe(0);
  });

  it('Calcium bleibt erhalten (Niederschlag + gelöst als Hydrogencarbonat ≤ Calcium)', () => {
    for (let ml = 0; ml <= 20; ml += 0.7) {
      const s = limeState(ml);
      expect(s.solid + s.hydrogen).toBeLessThanOrEqual(LIME_MMOL + 1e-12);
      expect(s.turbid).toBeGreaterThanOrEqual(0);
      expect(s.turbid).toBeLessThanOrEqual(1);
    }
  });

  it('Ausatemluft trübt deutlich, Luft kaum, Sauerstoff gar nicht', () => {
    expect(limeRight(limeState(co2After('atem', 1)))).toBe('trueb');
    expect(limeRight(limeState(co2After('co2', 1)))).toBe('trueb');
    expect(limeRight(limeState(co2After('luft', GAS_MAX_SIMPLE)))).toBe('klar');
    expect(limeRight(limeState(co2After('o2', GAS_MAX)))).toBe('klar');
    expect(limeState(co2After('luft', 1)).turbid).toBeLessThan(0.05);
  });

  it('im Einstieg (höchstens 3 Portionen) wird nichts wieder klar', () => {
    for (const g of GASES) expect(limeState(co2After(g, GAS_MAX_SIMPLE)).turbid).toBeGreaterThanOrEqual(limeState(co2After(g, GAS_MAX_SIMPLE)).maxTurbid * 0.85);
  });

  it('vertieft: CO₂ wird nach 6 Portionen wieder klar', () => {
    expect(limeState(co2After('co2', 6)).turbid).toBe(0);
    expect(limeState(co2After('co2', 3)).turbid).toBeGreaterThan(0.85);
  });

  it('Gas je Portion', () => {
    expect(co2After('atem', 1)).toBeCloseTo(2, 9);
    expect(co2After('co2', 1)).toBeCloseTo(2, 9);
    expect(co2After('luft', 1)).toBeCloseTo(0.2, 9);
    expect(co2After('o2', 5)).toBe(0);
  });
});

describe('Kalk: Carbonate und Säure', () => {
  it('reagiert nur, wo Carbonat bzw. Hydrogencarbonat ist', () => {
    expect(reacts('marmor', 'hcl')).toBe(true);
    expect(reacts('eierschale', 'essig')).toBe(true);
    expect(reacts('sand', 'hcl')).toBe(false);
    expect(reacts('salz', 'essig')).toBe(false);
    // Erhitzen: nur Natron zerfällt im Brenner
    expect(reacts('natron', 'heat')).toBe(true);
    expect(reacts('soda', 'heat')).toBe(false);
    expect(reacts('marmor', 'heat')).toBe(false);
  });

  it('Vermutung „schäumt“ passt zu reacts', () => {
    for (const id of SAMPLES) for (const t of TREATS) expect(fizzRight(id, t)).toBe(reacts(id, t) ? 'ja' : 'nein');
  });

  it('Eierschale: 95 % Calciumcarbonat', () => {
    expect(carbMmol('eierschale')).toBeCloseTo(0.95 * carbMmol('marmor'), 9);
  });

  it('Gas steigt mit der Säure bis zum Höchstwert, danach Überschuss', () => {
    const per = (TREAT.hcl.conc * 5) / 2; // mmol CO₂ je Portion Marmor
    expect(fizzState('marmor', 'hcl', 1).co2).toBeCloseTo(per, 9);
    expect(fizzState('marmor', 'hcl', 1).fizz).toBe(true);
    expect(fizzState('marmor', 'hcl', 4).used).toBeCloseTo(1, 9);
    expect(fizzState('marmor', 'hcl', 5).fizz).toBe(false);
    expect(fizzState('marmor', 'hcl', 5).excess).toBe(true);
    expect(fizzState('sand', 'hcl', 3).ml).toBe(0);
    expect(fizzState('sand', 'hcl', 3).fizz).toBe(false);
  });

  it('Natron erhitzen: nach 4 Schritten ganz zerfallen', () => {
    expect(fizzState('natron', 'heat', HEAT_STEPS).used).toBeCloseTo(1, 9);
    expect(fizzState('natron', 'heat', 2).ml).toBeCloseTo(gasMl(co2Max('natron', 'heat')) / 2, 9);
  });

  it('Kalkwasser in der Vorlage trübt sich mit dem Gas', () => {
    expect(receiverTurbid(0)).toBe(0);
    expect(receiverTurbid(LIME_FULL_ML)).toBeCloseTo(1, 9);
    expect(receiverTurbid(500)).toBe(1);
  });

  it('Formelgleichungen sind ausgeglichen (Atome zählen)', () => {
    expect(fizzEquation('marmor', 'hcl')).toBe('CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂');
    expect(fizzEquation('natron', 'hcl')).toBe('NaHCO₃ + HCl → NaCl + H₂O + CO₂');
    expect(fizzEquation('soda', 'essig')).toBe('Na₂CO₃ + 2 CH₃COOH → 2 NaCH₃COO + H₂O + CO₂');
    expect(fizzEquation('natron', 'heat')).toBe('2 NaHCO₃ → Na₂CO₃ + H₂O + CO₂');
    expect(fizzEquation('sand', 'hcl')).toBe('');
  });

  it('alle Proben haben Namen in beiden Sprachen', () => {
    for (const id of SAMPLES) {
      expect(SAMPLE[id].name.de.length).toBeGreaterThan(2);
      expect(SAMPLE[id].name.en.length).toBeGreaterThan(2);
    }
  });
});

describe('Kalk: Wasserhärte', () => {
  it('Umrechnung mmol/L ↔ °dH', () => {
    expect(fromDh(toDh(2.7))).toBeCloseTo(2.7, 12);
    expect(toDh(DH_MMOL)).toBeCloseTo(1, 12);
  });

  it('Härtebereiche: weich < 1,5, mittel bis 2,5, darüber hart', () => {
    expect(hardRange(1.49)).toBe('weich');
    expect(hardRange(1.5)).toBe('mittel');
    expect(hardRange(2.5)).toBe('mittel');
    expect(hardRange(2.51)).toBe('hart');
    expect(hardRange(WATER.weich.c)).toBe('weich');
    expect(hardRange(WATER.mittel.c)).toBe('mittel');
    expect(hardRange(WATER.mineral.c)).toBe('hart');
  });

  it('Vermutung: viel, etwas, kein Kalk', () => {
    expect(hardRight('dest')).toBe('kein');
    expect(hardRight('regen')).toBe('kein');
    expect(hardRight('weich')).toBe('etwas');
    expect(hardRight('mittel')).toBe('etwas');
    expect(hardRight('hart')).toBe('viel');
    expect(hardRight('mineral')).toBe('viel');
  });

  it('Kalkrand und Kesselstein wachsen mit der Härte', () => {
    let last = -1;
    for (const id of WATERS) {
      expect(residueMg(id)).toBeGreaterThanOrEqual(last);
      last = residueMg(id);
    }
    expect(residueMg('dest')).toBe(0);
    expect(residueMg('hart')).toBeCloseTo(32.03, 2);
  });

  it('Seifentest: hartes Wasser braucht viel mehr Tropfen, vorher Flocken', () => {
    expect(soapDrops('dest')).toBe(1);
    expect(soapDrops('hart')).toBe(14);
    expect(soapState('hart', 4).foam).toBe(0);
    expect(soapState('hart', 4).flakes).toBeGreaterThan(0.3);
    expect(soapState('hart', 7).foam).toBeGreaterThan(0);
    expect(soapState('dest', 1).foam).toBeGreaterThan(0);
    expect(soapState('dest', 1).flakes).toBe(0);
  });
});

describe('Kalk: Aufgaben', () => {
  it('12 Arten, 6 grundlegend und 6 erhöht', () => {
    const levels = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 'basic')).toHaveLength(6);
    expect(levels.filter((l) => l === 'advanced')).toHaveLength(6);
  });

  it('Auswahlaufgaben: richtige Nummer wird erkannt', () => {
    for (let n = 1; n <= 36; n++) {
      const t = makeTask(n);
      if (!t.options) continue;
      expect(checkTask(t, String(t.answer + 1))).toBe('ok');
      expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      expect(checkTask(t, '9')).toBe('invalid');
    }
  });

  it('Rechenaufgaben: Lösung mit Einheit und Komma wird erkannt', () => {
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      if (t.options) continue;
      const de = t.answer.toFixed(2).replace('.', ',');
      expect(checkTask(t, de)).toBe('ok');
      expect(checkTask(t, `${t.answer.toFixed(1)} ${t.unit}`)).toBe('ok');
      expect(checkTask(t, String(t.answer * 2 + 10))).toBe('wrong');
    }
  });

  it('Rechenwerte stimmen mit dem Modell', () => {
    expect(quicklimeFrom(100)).toBeCloseTo(cycleState(1).solid, 9);
    expect(co2From(100)).toBeCloseTo(cycleState(1).co2Out, 9);
    expect(quicklimeFrom(1000)).toBeCloseTo(560.3, 1);
    expect(co2From(250)).toBeCloseTo(109.9, 1);
  });

  it('Aufgabe 9 (Gas aus 1 g) und 10 (°dH) haben passende Toleranzen', () => {
    for (let n = 9; n <= 9 + 12 * 5; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe(9);
      expect(t.unit).toBe('mL');
      expect([240, 286, 226]).toContain(Math.round(t.answer));
    }
    const t10 = makeTask(10);
    expect(t10.unit).toBe('°dH');
    expect(t10.tolerance).toBeLessThanOrEqual(0.5);
  });

  it('Texte in beiden Sprachen, deutsche Zahlen mit Komma', () => {
    for (let n = 1; n <= 24; n++) {
      const t = makeTask(n);
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de).not.toMatch(/\d\.\d/);
    }
  });

  it('gleiche Nummer – gleiche Aufgabe', () => {
    expect(makeTask(19)).toEqual(makeTask(19));
  });
});
