/**
 * Tests der Simulation „Katalyse“: Zersetzung von Wasserstoffperoxid (Sauerstoff-
 * volumen, Halbwertszeiten, Katalysatormenge, zweite Portion), Energiediagramme
 * mit und ohne Katalysator, Abgaskatalysator (Umsatz, Anspringtemperatur, Gift),
 * Enzym (Michaelis-Menten, Optimum, pH, Hemmstoff), Gleichgewicht der Veresterung,
 * Aufgaben, Texte und Lernmaterial. Prüfwerte von Hand gerechnet (Steckbrief
 * docs/chemie/steckbriefe/katalyse.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, parseEquation, profileEnergy, validProfile } from '../src/sim-core/chem';
import {
  aboveEa,
  boundFraction,
  CAT_FACTOR,
  CATALYST,
  CATALYSTS,
  coConversion,
  cycleStage,
  eaDrop,
  ENZYME,
  enzymeRate,
  esterEquilibrium,
  esterRun,
  H2O2_EQUATION,
  K0,
  K_ESTER,
  lightOff,
  molarVolume,
  nativeFraction,
  optimumTemperature,
  oxygenAt,
  oxygenCurve,
  oxygenFinal,
  oxygenRate,
  PATH,
  pathEa,
  PATHS,
  peroxideHalfLife,
  peroxideK,
  peroxideMoles,
  phFactor,
  poisonedSites,
  reverseEa,
  rng,
  runAt,
  speedUp,
  tableEnthalpy,
  timeTo95,
  timeWindow,
  T_REF,
  vmaxRel,
  type PeroxideSetup,
} from '../src/simulations/chemie/katalyse/model';
import { enzymeStates } from '../src/simulations/chemie/katalyse/scene-enzyme';
import { esterRates } from '../src/simulations/chemie/katalyse/scene-equilibrium';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/katalyse/tasks';
import { STRINGS } from '../src/simulations/chemie/katalyse/strings';

const R = 8.314462618;
const setup = (cat: PeroxideSetup['cat'], amount = 1, T = 20, vol = 5): PeroxideSetup => ({ cat, amount, T, vol });

describe('Prüfwerte von Hand', () => {
  it('Sauerstoff aus 5 mL H₂O₂ (3 %): 4,41 mmol H₂O₂, 53,0 mL O₂', () => {
    expect(peroxideMoles(5) * 1000).toBeCloseTo(4.41, 2);
    expect(molarVolume()).toBeCloseTo(24.06, 1);
    expect(oxygenFinal(5)).toBeCloseTo(53.0, 0);
    // von Hand: 0,15 g / 34,01 g/mol / 2 · 24,06 L/mol
    expect(oxygenFinal(5)).toBeCloseTo((0.15 / 34.0147 / 2) * 24055, 0);
  });

  it('Δ_rH aus Bildungsenthalpien: −196,0 · −566,0 · −748,6 kJ/mol', () => {
    expect(tableEnthalpy(H2O2_EQUATION)).toBeCloseTo(-196.0, 1);
    expect(tableEnthalpy('2 CO(g) + O2(g) -> 2 CO2(g)')).toBeCloseTo(-566.0, 1);
    expect(tableEnthalpy('2 NO(g) + 2 CO(g) -> N2(g) + 2 CO2(g)')).toBeCloseTo(-748.6, 1);
  });

  it('Beschleunigungsfaktor bei 20 °C: Iodid 2,4 · 10³, Katalase 1,8 · 10⁹', () => {
    const fI = speedUp(75, 56, T_REF);
    const fK = speedUp(75, 23, T_REF);
    expect(fI).toBeGreaterThan(2.35e3);
    expect(fI).toBeLessThan(2.45e3);
    expect(fK).toBeGreaterThan(1.8e9);
    expect(fK).toBeLessThan(1.9e9);
    expect(Math.log(fI)).toBeCloseTo(19000 / (R * T_REF), 3);
  });

  it('Ester-Gleichgewicht bei K = 4: 2/3 mol, auch mit Überschuss richtig', () => {
    expect(esterEquilibrium(1)).toBeCloseTo(2 / 3, 10);
    for (const a of [1, 1.5, 2, 2.5, 3]) {
      const x = esterEquilibrium(a);
      expect((x * x) / ((1 - x) * (a - x))).toBeCloseTo(K_ESTER, 8);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(1);
    }
    expect(esterEquilibrium(2)).toBeCloseTo(0.845, 3);
    expect(esterEquilibrium(3)).toBeCloseTo(0.903, 3);
  });

  it('Michaelis-Menten: bei K_M die Hälfte, bei 3 K_M drei Viertel von v_max', () => {
    const vmax = vmaxRel(T_REF, 7);
    expect(vmax).toBeCloseTo(1, 10);
    expect(enzymeRate(ENZYME.km, T_REF, 7, false)).toBeCloseTo(0.5, 10);
    expect(enzymeRate(3 * ENZYME.km, T_REF, 7, false)).toBeCloseTo(0.75, 10);
  });
});

describe('Versuch: Wasserstoffperoxid zersetzen', () => {
  it('Endvolumen ist mit jedem Katalysator gleich (nur die Zeit ändert sich)', () => {
    for (const cat of CATALYSTS) {
      if (cat === 'none') continue;
      const s = setup(cat);
      expect(oxygenAt(s, 1e6)).toBeCloseTo(oxygenFinal(5), 6);
      expect(oxygenAt(s, 0)).toBe(0);
    }
    // ohne Katalysator: in 10 Minuten kaum etwas
    expect(oxygenAt(setup('none'), 600)).toBeLessThan(0.01);
  });

  it('Halbwertszeiten bei 20 °C: MnO₂ 23 s, Iodid 87 s, Katalase 14 s', () => {
    expect(peroxideHalfLife(setup('mno2'))).toBeCloseTo(23.1, 0);
    expect(peroxideHalfLife(setup('ki'))).toBeCloseTo(86.6, 0);
    expect(peroxideHalfLife(setup('katalase'))).toBeCloseTo(13.9, 0);
    // nach einer Halbwertszeit die Hälfte
    const s = setup('mno2');
    expect(oxygenAt(s, peroxideHalfLife(s))).toBeCloseTo(oxygenFinal(5) / 2, 6);
  });

  it('doppelte Katalysatormenge halbiert die Halbwertszeit, ändert aber nicht das Endvolumen', () => {
    for (const cat of ['mno2', 'ki', 'katalase'] as const) {
      expect(peroxideHalfLife(setup(cat, 2))).toBeCloseTo(peroxideHalfLife(setup(cat, 1)) / 2, 8);
      expect(oxygenAt(setup(cat, 3), 1e6)).toBeCloseTo(oxygenFinal(5), 6);
    }
  });

  it('wärmer geht es schneller – außer bei Katalase oberhalb des Optimums', () => {
    expect(peroxideK('mno2', 1, 30 + K0)).toBeGreaterThan(peroxideK('mno2', 1, 20 + K0));
    expect(peroxideK('ki', 1, 60 + K0)).toBeGreaterThan(peroxideK('ki', 1, 40 + K0));
    expect(peroxideK('katalase', 1, 60 + K0)).toBeLessThan(peroxideK('katalase', 1, 40 + K0));
  });

  it('Geschwindigkeit ist die Ableitung des Volumens; Kurve steigt monoton', () => {
    const s = setup('ki', 2, 30, 6);
    const h = 1e-3;
    for (const t of [0, 10, 50, 200]) {
      expect(oxygenRate(s, t)).toBeCloseTo((oxygenAt(s, t + h) - oxygenAt(s, t - h > 0 ? t - h : 0)) / (t > 0 ? 2 * h : h), 3);
    }
    const c = oxygenCurve(s, 300);
    for (let i = 1; i < c.length; i++) expect(c[i]![1]).toBeGreaterThanOrEqual(c[i - 1]![1]);
  });

  it('Zeitachse passt zum schnellsten Ansatz', () => {
    expect(timeWindow(setup('mno2'))).toBe(120);
    expect(timeWindow(setup('katalase'))).toBe(120);
    expect(timeWindow(setup('katalase', 3))).toBe(30);
    expect(timeWindow(setup('none'))).toBe(600);
    expect(timeWindow(setup('ki'))).toBe(600);
    expect(timeWindow(setup('ki'), setup('katalase'))).toBe(120);
  });

  it('Braunstein wird gewogen, die anderen nicht', () => {
    expect(CATALYST.mno2.mass).toBe(0.2);
    expect(CATALYST.ki.mass).toBeUndefined();
  });
});

describe('Energiediagramme', () => {
  it('alle Wege sind gültige Profile, Anfang und Ende stimmen mit und ohne Katalysator überein', () => {
    for (const id of PATHS) {
      const p = PATH[id];
      expect(validProfile(p.stages), id).toBe(true);
      expect(validProfile(p.catalyzed), id).toBe(true);
      expect(profileEnergy(p.stages, 1)).toBeCloseTo(p.dH, 8);
      expect(profileEnergy(p.catalyzed, 1)).toBeCloseTo(p.dH, 8);
      expect(profileEnergy(p.catalyzed, 0)).toBe(0);
      expect(p.catalyzed[0]!.energy).toBe(p.stages[0]!.energy);
      const { ea, eaCat } = pathEa(p);
      expect(eaCat, id).toBeLessThan(ea);
      expect(eaCat).toBeGreaterThan(0);
    }
  });

  it('E_A-Werte: Iodid 75 → 56, Katalase 75 → 23 kJ/mol', () => {
    expect(pathEa(PATH.iodid)).toEqual({ ea: 75, eaCat: 56 });
    expect(pathEa(PATH.katalase)).toEqual({ ea: 75, eaCat: 23 });
    // Platin: höchster Übergangszustand 60 kJ/mol über den Edukten (Oberflächenschritt 100 kJ/mol über den adsorbierten Teilchen)
    expect(pathEa(PATH.platin)).toEqual({ ea: 200, eaCat: 60 });
  });

  it('Gleichungen und Teilschritte sind ausgeglichen (Atome und Ladung)', () => {
    for (const id of PATHS) {
      const p = PATH[id];
      expect(checkBalance(parseEquation(p.equation)).balanced, p.equation).toBe(true);
      // Katalase (Enzym „E“) und Platin (adsorbierte Teilchen) sind Symbolschreibweisen, keine Formeln
      if (id === 'iodid' || id === 'ester') for (const st of p.steps) expect(checkBalance(parseEquation(st)).balanced, st).toBe(true);
    }
  });

  it('Rückreaktion: E_A − Δ_rH; Hin und Rück werden um denselben Faktor schneller', () => {
    expect(reverseEa(75, -196)).toBe(271);
    expect(reverseEa(56, -196)).toBe(252);
    const { ea, eaCat } = pathEa(PATH.iodid);
    const dH = PATH.iodid.dH;
    expect(speedUp(reverseEa(ea, dH), reverseEa(eaCat, dH), T_REF)).toBeCloseTo(speedUp(ea, eaCat, T_REF), 6);
  });

  it('Faktor und Senkung von E_A sind Umkehrungen; Anteil über E_A wächst mit Katalysator', () => {
    for (const d of [5, 19, 52]) expect(eaDrop(speedUp(75, 75 - d, 300), 300)).toBeCloseTo(d, 8);
    expect(aboveEa(56, T_REF)).toBeGreaterThan(aboveEa(75, T_REF) * 1000);
  });
});

describe('Abgaskatalysator', () => {
  const std = { catalyst: true, poison: 0, sites: 'mittel' as const };

  it('Umsatz steigt mit der Temperatur, mit Platin viel früher', () => {
    let last = 0;
    for (let tc = 100; tc <= 800; tc += 25) {
      const x = coConversion(tc + K0, std);
      expect(x).toBeGreaterThanOrEqual(last);
      expect(x).toBeLessThanOrEqual(1);
      last = x;
      expect(x).toBeGreaterThanOrEqual(coConversion(tc + K0, { ...std, catalyst: false }));
    }
  });

  it('Anspringtemperatur: etwa 252 °C mit Platin, 625 °C ohne', () => {
    expect(lightOff(std)! - K0).toBeCloseTo(252, -1);
    expect(lightOff({ ...std, catalyst: false })! - K0).toBeCloseTo(625, -1);
    expect(coConversion(lightOff(std)!, std)).toBeCloseTo(0.5, 4);
  });

  it('Gift hebt die Anspringtemperatur, große Oberfläche senkt sie', () => {
    const lo = lightOff(std)!;
    expect(lightOff({ ...std, poison: 0.5 })!).toBeGreaterThan(lo);
    expect(lightOff({ ...std, poison: 0.9 })!).toBeGreaterThan(lightOff({ ...std, poison: 0.5 })!);
    expect(lightOff({ ...std, sites: 'gross' })!).toBeLessThan(lo);
    expect(lightOff({ ...std, sites: 'klein' })!).toBeGreaterThan(lo);
  });

  it('vergiftete Plätze: Anzahl passt, Zyklus hat vier Stufen', () => {
    for (const n of [4, 8, 14]) {
      for (const p of [0, 0.5, 0.9]) expect(poisonedSites(n, p).filter(Boolean).length).toBe(Math.round(n * p));
    }
    const seen = new Set<number>();
    for (let ph = 0; ph < 1; ph += 0.01) seen.add(cycleStage(ph));
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe('Enzym', () => {
  it('Denaturierung: halb bei 50 °C, Optimum bei etwa 44 °C', () => {
    expect(nativeFraction(50 + K0)).toBeCloseTo(0.5, 10);
    expect(nativeFraction(20 + K0)).toBeGreaterThan(0.999);
    const opt = optimumTemperature() - K0;
    expect(opt).toBeGreaterThan(40);
    expect(opt).toBeLessThan(48);
    expect(vmaxRel(opt + K0, 7)).toBeGreaterThan(vmaxRel(30 + K0, 7));
    expect(vmaxRel(60 + K0, 7)).toBeLessThan(vmaxRel(30 + K0, 7));
  });

  it('pH: Maximum 1 bei pH 7, symmetrisch, klein bei pH 2 und 12', () => {
    expect(phFactor(7)).toBeCloseTo(1, 10);
    expect(phFactor(5.5)).toBeCloseTo(phFactor(8.5), 10);
    expect(phFactor(2)).toBeLessThan(0.01);
    expect(phFactor(12)).toBeLessThan(0.01);
  });

  it('kompetitiver Hemmstoff: langsamer, aber bei sehr viel Substrat gleiches v_max', () => {
    expect(enzymeRate(50, T_REF, 7, true)).toBeLessThan(enzymeRate(50, T_REF, 7, false));
    expect(enzymeRate(1e7, T_REF, 7, true)).toBeCloseTo(enzymeRate(1e7, T_REF, 7, false), 3);
    expect(boundFraction(ENZYME.km, false)).toBeCloseTo(0.5, 10);
    expect(boundFraction(ENZYME.km * (1 + ENZYME.inhib), true)).toBeCloseTo(0.5, 10);
  });

  it('Teilchenbild: Anteile ergeben 1, bei 80 °C fast alle zerstört', () => {
    for (const s of [{ S: 50, T: T_REF, pH: 7, inhibitor: false }, { S: 0, T: 60 + K0, pH: 4, inhibitor: true }, { S: 200, T: 80 + K0, pH: 7, inhibitor: true }]) {
      const st = enzymeStates(s);
      expect(st.bound + st.inhibited + st.free + st.dead).toBeCloseTo(1, 10);
    }
    expect(enzymeStates({ S: 50, T: 80 + K0, pH: 7, inhibitor: false }).dead).toBeGreaterThan(0.99);
    expect(enzymeStates({ S: 0, T: T_REF, pH: 7, inhibitor: false }).bound).toBe(0);
  });
});

describe('Gleichgewicht: Veresterung', () => {
  it('mit und ohne Säure dieselbe Gleichgewichtslage, Q → K', () => {
    for (const a of [1, 2, 3]) {
      const xEq = esterEquilibrium(a);
      const cat = esterRun(true, a);
      const un = esterRun(false, a);
      expect(cat[cat.length - 1]!.c[2]).toBeCloseTo(xEq, 3);
      expect(Math.abs(un[un.length - 1]!.c[2]! - xEq)).toBeLessThan(0.02);
      const r = esterRates(cat[cat.length - 1]!.c, true);
      expect(r.q).toBeCloseTo(K_ESTER, 1);
      expect(r.forward).toBeCloseTo(r.back, 5);
    }
  });

  it('Stoffbilanz: Säure + Ester = 1 mol, Ester = Wasser', () => {
    for (const p of esterRun(true, 2)) {
      expect(p.c[0]! + p.c[2]!).toBeCloseTo(1, 8);
      expect(p.c[1]! + p.c[2]!).toBeCloseTo(2, 8);
      expect(p.c[2]).toBeCloseTo(p.c[3]!, 8);
    }
  });

  it('95 % des Gleichgewichts: mit Säure etwa sechsmal schneller (111 min statt 654 min)', () => {
    const xEq = esterEquilibrium(1);
    const tc = timeTo95(esterRun(true, 1), xEq)!;
    const tu = timeTo95(esterRun(false, 1), xEq)!;
    expect(tc).toBeCloseTo(111, -1);
    expect(tu).toBeCloseTo(654, -1);
    expect(tu / tc).toBeGreaterThan(CAT_FACTOR * 0.9);
    expect(tu / tc).toBeLessThan(CAT_FACTOR * 1.1);
  });

  it('Interpolation: Anfang, Ende und Mitte', () => {
    const run = esterRun(true, 1);
    expect(runAt(run, -5)).toEqual(run[0]!.c);
    expect(runAt(run, 1e6)).toEqual(run[run.length - 1]!.c);
    const m = runAt(run, 100);
    expect(m[2]).toBeGreaterThan(0);
    expect(m[2]).toBeLessThan(esterEquilibrium(1));
    expect(esterRates([1, 1, 0, 0], false)).toEqual({ forward: 0.004, back: 0, q: 0 });
  });

  it('Zufallszahlen sind reproduzierbar', () => {
    const a = rng(5);
    const b = rng(5);
    for (let i = 0; i < 5; i++) expect(a()).toBe(b());
  });
});

describe('Aufgaben', () => {
  it('12 Arten, zwei Niveaus, Lösungen werden erkannt', () => {
    const kinds = new Set<number>();
    for (let n = 1; n <= 3 * TASK_COUNT; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(t.question.de.length).toBeGreaterThan(20);
      expect(t.question.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(t.solution.en.length).toBeGreaterThan(5);
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(new Set(t.options.map((o) => o.de)).size, t.question.de).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
      } else {
        const de = t.answer.toFixed(4).replace('.', ',');
        expect(checkTask(t, de), t.question.de).toBe('ok');
        expect(checkTask(t, `${t.answer.toFixed(4)} ${t.unit ?? ''}`)).toBe('ok');
        expect(checkTask(t, String(t.answer * 3 + 7))).toBe('wrong');
        expect(checkTask(t, 'abc')).toBe('invalid');
      }
    }
    expect(kinds.size).toBe(TASK_COUNT);
  });

  it('Aufgaben verwenden Dezimalkomma im Deutschen und kein „-“ als Minus', () => {
    for (let n = 1; n <= 2 * TASK_COUNT; n++) {
      const t = makeTask(n);
      for (const s of [t.question.de, t.solution.de]) {
        expect(s, s).not.toMatch(/\d\.\d/);
        expect(s, s).not.toMatch(/(^|[ (=])-\d/);
      }
      expect(t.question.en, t.question.en).not.toMatch(/\d,\d/);
    }
  });

  it('Prüfwerte in den Aufgaben: O₂-Volumen, Δ_rH, Estermenge', () => {
    for (let n = 3; n <= 3 + 4 * TASK_COUNT; n += TASK_COUNT) {
      const t = makeTask(n);
      expect(t.kind).toBe(3);
      expect([2, 4, 5, 6, 8].map(oxygenFinal).some((v) => Math.abs(v - t.answer) < 1e-9)).toBe(true);
    }
    const t5 = makeTask(5);
    expect(t5.answer).toBeCloseTo(-196.0, 1);
    expect(checkTask(t5, '−196')).toBe('ok');
    const t10 = makeTask(10);
    expect([1, 2, 3].map((a) => esterEquilibrium(a)).some((x) => Math.abs(x - t10.answer) < 1e-9)).toBe(true);
  });
});

describe('Texte und Lernmaterial', () => {
  it('EN hat dieselben Schlüssel und Platzhalter wie DE', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const k of Object.keys(de)) expect(ph(en[k]!), k).toEqual(ph(de[k]!));
  });

  it('jeder verwendete Textschlüssel existiert', () => {
    const de = STRINGS.de as Record<string, string>;
    const files = ['index', 'scene-experiment', 'scene-energy', 'scene-surface', 'scene-enzyme', 'scene-equilibrium', 'scene-quiz'];
    for (const f of files) {
      const src = readFileSync(`src/simulations/chemie/katalyse/${f}.ts`, 'utf8');
      for (const m of src.matchAll(/\btr\('(\w+)'/g)) expect(de[m[1]!], `${f}: ${m[1]}`).toBeDefined();
    }
    for (const kind of ['none', 'hetero', 'homo', 'enzyme']) {
      expect(de[`zoom_${kind}`]).toBeDefined();
      expect(de[`catRole_${kind}`]).toBeDefined();
    }
  });

  it('Lernmaterial DE und EN vorhanden, mit Links in alle Ansichten', () => {
    for (const lang of ['de', 'en'] as const) {
      const md = readFileSync(`src/content/simulations/${lang}/katalyse.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThan(lang === 'de' ? 125 : 100);
      for (const mode of ['versuch', 'energie', 'oberflaeche', 'enzym', 'gleichgewicht', 'ueben']) expect(md, mode).toMatch(new RegExp(`mode=${mode}`));
      expect(md).not.toMatch(/(sec|inh|nums)=(true|false)/);
    }
  });
});
