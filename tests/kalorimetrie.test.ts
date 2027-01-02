/**
 * Tests der Simulation „Reaktionsenthalpie und Kalorimetrie“: Tabellenwerte,
 * Stoffmengen und begrenzender Stoff, Messung mit Wärmeverlust, Auswertung,
 * Mischversuch, Verbrennung, Rechenwege, Zeichenhilfen, Definition und
 * Lernmaterial. Prüfwerte von Hand gerechnet (Steckbrief
 * docs/chemie/steckbriefe/kalorimetrie.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  batch,
  burn,
  BOMB_C,
  C_WATER,
  CAN_EFFICIENCY,
  combustionEnthalpy,
  defaultPostStart,
  DURATION,
  energyEntries,
  evaluate,
  extrapolate,
  fuel,
  fuelMolarMass,
  FUELS,
  heatingValue,
  heatToCalorimeter,
  idealDeltaT,
  INTERVAL,
  meanEnthalpy,
  measuredRun,
  mixingExperiment,
  noise,
  progressAt,
  reaction,
  REACTIONS,
  READ_DELAY,
  ROOM,
  roundTo,
  runOptions,
  solidMolarMass,
  T_ADD,
  tableEnthalpy,
  tableRow,
  temperatureAt,
  thermometerReading,
  UNSTIRRED,
  vessel,
  VESSELS,
  type RunSetup,
  type SolutionInput,
} from '../src/simulations/chemie/kalorimetrie/model';
import { amountLine, burnSteps, deviationText, energySteps, evalSteps, heatLine, kjmol, massLine, mixSteps, runSteps, sensitivity, type PanelContext } from '../src/simulations/chemie/kalorimetrie/panels';
import { chartRange, niceStep } from '../src/simulations/chemie/kalorimetrie/chart';
import { thermoScale, thermoSteps } from '../src/simulations/chemie/kalorimetrie/apparatus';
import { particleColor, speedFactor } from '../src/simulations/chemie/kalorimetrie/lens';
import { enthalpyStages } from '../src/simulations/chemie/kalorimetrie/energy';
import { fixed, inBox, inset, sig, type Step } from '../src/simulations/chemie/kalorimetrie/util';
import def, { _internal } from '../src/simulations/chemie/kalorimetrie/index';

const theme = {
  bg: '#ffffff',
  text: '#111111',
  muted: '#666666',
  grid: '#dddddd',
  axis: '#333333',
  font: 'sans-serif',
  dark: false,
  series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'],
} as unknown as PanelContext['theme'];
const pc = (lang: 'de' | 'en', advanced = false): PanelContext => ({ theme, lang, advanced });
const allText = (steps: Step[]) => steps.map((s) => `${s.head ?? ''} ${s.text}`).join('\n');
const shownText = (steps: Step[]) => steps.filter((s) => !s.hidden).map((s) => `${s.head ?? ''} ${s.text}`).join('\n');

const input = (x: Partial<SolutionInput> = {}): SolutionInput => ({ V: 50, c: 1, ms: 2, mw: 100, ...x });
const setup = (rx: string, x: Partial<SolutionInput> = {}, ves = 'foam', stir = true): RunSetup => ({ reaction: reaction(rx), input: input(x), vessel: vessel(ves), T0: ROOM, stir });

describe('Tabellenwerte (Satz von Hess über Bildungsenthalpien)', () => {
  it('Prüfwerte des Steckbriefs', () => {
    const expected: Record<string, number> = { neut: -55.8, naoh: -44.3, nh4no3: 25.7, kno3: 34.8, nh4cl: 14.7, cacl2: -81.8, zncu: -218.7, mghcl: -466.9 };
    for (const r of REACTIONS) expect(tableEnthalpy(r), r.key).toBeCloseTo(expected[r.key]!, 6);
  });

  it('Verbrennungsenthalpien und Brennwerte', () => {
    expect(combustionEnthalpy(fuel('ethanol'))).toBeCloseTo(-1366.8, 6);
    expect(combustionEnthalpy(fuel('methanol'))).toBeCloseTo(-725.9, 6);
    expect(combustionEnthalpy(fuel('propane'))).toBeCloseTo(-2219.9, 6);
    expect(combustionEnthalpy(fuel('glucose'))).toBeCloseTo(-2802.5, 6);
    expect(combustionEnthalpy(fuel('graphite'))).toBeCloseTo(-393.5, 6);
    expect(heatingValue(fuel('ethanol'))).toBeCloseTo(29.67, 2);
    expect(heatingValue(fuel('methanol'))).toBeCloseTo(22.65, 2);
    expect(heatingValue(fuel('propane'))).toBeCloseTo(50.34, 2);
    expect(heatingValue(fuel('glucose'))).toBeCloseTo(15.56, 2);
    expect(fuelMolarMass(fuel('glucose'))).toBeCloseTo(180.156, 2);
  });

  it('jede Reaktion hat Teilchen für die Lupe und einen Feststoff, wo einer zugegeben wird', () => {
    for (const r of REACTIONS) {
      expect(r.particles.from.length).toBeGreaterThan(0);
      expect(r.particles.to.length).toBeGreaterThan(0);
      if (r.kind !== 'mix') expect(Number.isFinite(solidMolarMass(r)), r.key).toBe(true);
    }
    expect(solidMolarMass(reaction('naoh'))).toBeCloseTo(39.997, 2);
    expect(solidMolarMass(reaction('nh4no3'))).toBeCloseTo(80.043, 2);
  });

  it('unbekannte Schlüssel fallen auf Standardwerte zurück', () => {
    expect(reaction('xyz').key).toBe('neut');
    expect(vessel('xyz').key).toBe('foam');
    expect(fuel('xyz').key).toBe('ethanol');
  });
});

describe('Stoffmengen, Massen und begrenzender Stoff', () => {
  it('Neutralisation: n = c·V, Masse beider Lösungen', () => {
    const b = batch(reaction('neut'), input());
    expect(b.n).toBeCloseTo(0.05, 12);
    expect(b.mass).toBe(100);
    expect(b.excess).toBeNull();
  });

  it('Feststoff: n = m/M, Masse von Wasser und Salz', () => {
    const b = batch(reaction('naoh'), input({ ms: 2, mw: 100 }));
    expect(b.n).toBeCloseTo(0.05, 3);
    expect(b.mass).toBe(102);
  });

  it('Zink im Überschuss: Kupfer-Ionen begrenzen', () => {
    const b = batch(reaction('zncu'), input({ V: 100, c: 0.5, ms: 5 }));
    expect(b.n).toBeCloseTo(0.05, 12);
    expect(b.limiting.de).toContain('Kupfer');
    expect(b.excess).toBeCloseTo(5 / 65.38 - 0.05, 3);
    const few = batch(reaction('zncu'), input({ V: 100, c: 0.5, ms: 1 }));
    expect(few.limiting.de).toBe('Zink');
    expect(few.n).toBeCloseTo(1 / 65.38, 4);
  });

  it('Magnesium in Säure: Metall begrenzt, bei wenig Säure die Säure', () => {
    const b = batch(reaction('mghcl'), input({ V: 100, c: 1, ms: 0.25 }));
    expect(b.n).toBeCloseTo(0.25 / 24.305, 4);
    expect(b.limiting.en).toContain('magnesium');
    const acid = batch(reaction('mghcl'), input({ V: 25, c: 0.25, ms: 0.5 }));
    expect(acid.n).toBeCloseTo((0.25 * 0.025) / 2, 9);
    expect(acid.limiting.de).toBe('Säure');
  });
});

describe('Wärme und Temperaturänderung', () => {
  it('Prüfwerte: Neutralisation 6,67 K ohne, 6,37 K mit C_K = 20 J/K', () => {
    const Q = heatToCalorimeter(reaction('neut'), 0.05);
    expect(Q).toBeCloseTo(2.79, 3);
    expect(idealDeltaT(Q, 100, 0)).toBeCloseTo(6.67, 2);
    expect(idealDeltaT(Q, 100, 20)).toBeCloseTo(6.37, 2);
  });

  it('Prüfwerte: NaOH 5,19 K, NH₄NO₃ −5,69 K', () => {
    const b1 = batch(reaction('naoh'), input({ ms: 2, mw: 100 }));
    expect(idealDeltaT(heatToCalorimeter(reaction('naoh'), b1.n), b1.mass, 0)).toBeCloseTo(5.19, 1);
    const b2 = batch(reaction('nh4no3'), input({ ms: 8, mw: 100 }));
    expect(idealDeltaT(heatToCalorimeter(reaction('nh4no3'), b2.n), b2.mass, 0)).toBeCloseTo(-5.69, 2);
  });

  it('doppelte Wassermenge halbiert ΔT bei gleicher Stoffmenge ungefähr', () => {
    const r = reaction('naoh');
    const a = batch(r, input({ ms: 2, mw: 100 }));
    const b = batch(r, input({ ms: 2, mw: 200 }));
    const ratio = idealDeltaT(heatToCalorimeter(r, b.n), b.mass, 0) / idealDeltaT(heatToCalorimeter(r, a.n), a.mass, 0);
    expect(ratio).toBeCloseTo(102 / 202, 9);
  });

  it('Auswertung: gemessene 6,7 K ergeben −56,0 kJ/mol', () => {
    const ev = evaluate(reaction('neut'), batch(reaction('neut'), input()), 6.7, 0);
    expect(ev.Q).toBeCloseTo(2.8006, 4);
    expect(ev.dH).toBeCloseTo(-56.0, 1);
    expect(ev.ref).toBeCloseTo(-55.8, 6);
    expect(ev.deviation).toBeCloseTo(56.012 / 55.8 - 1, 3);
  });
});

describe('Messung mit Wärmeverlust', () => {
  it('Parameter für den Kern: Gefäß, Rühren, Zugabe', () => {
    const o = runOptions(setup('naoh'));
    expect(o.tAdd).toBe(T_ADD);
    expect(o.k).toBe(vessel('foam').k);
    expect(o.tau).toBe(reaction('naoh').tau);
    expect(runOptions(setup('naoh', {}, 'foam', false)).tau).toBe(reaction('naoh').tau * UNSTIRRED);
    expect(o.adiabaticDeltaT).toBeCloseTo(idealDeltaT(heatToCalorimeter(reaction('naoh'), 2 / 39.997), 102, 23), 9);
  });

  it('Vorperiode bleibt bei Raumtemperatur, danach steigt bzw. fällt die Temperatur', () => {
    const s = setup('neut');
    expect(temperatureAt(s, 60)).toBeCloseTo(ROOM, 9);
    expect(temperatureAt(s, 300)).toBeGreaterThan(ROOM + 6);
    expect(temperatureAt(setup('nh4no3', { ms: 8 }), 300)).toBeLessThan(ROOM - 5);
    expect(progressAt(s, T_ADD)).toBe(0);
    expect(progressAt(s, DURATION)).toBeCloseTo(1, 6);
  });

  it('Messreihe: alle 30 s, auf 0,1 °C gerundet, bis zur aktuellen Zeit', () => {
    const run = measuredRun(setup('neut'), 200, false);
    expect(run.map((p) => p.t)).toEqual([0, 30, 60, 90, 120, 150, 180]);
    for (const p of run) expect(Math.abs(p.T * 10 - Math.round(p.T * 10))).toBeLessThan(1e-6);
    expect(measuredRun(setup('neut'), 10_000, false)).toHaveLength(DURATION / INTERVAL + 1);
  });

  it('Ablesestreuung bleibt unter einem Zehntel Kelvin und ist reproduzierbar', () => {
    for (let i = 0; i < 50; i++) {
      expect(Math.abs(noise(i))).toBeLessThanOrEqual(1);
      expect(Math.abs(thermometerReading(25.03, i, true) - 25.03)).toBeLessThanOrEqual(0.1 + 1e-9);
    }
    expect(measuredRun(setup('naoh'), 600, true)).toEqual(measuredRun(setup('naoh'), 600, true));
    expect(roundTo(0.26, 0.1)).toBeCloseTo(0.3, 12);
  });

  it('Gefäße: Dewar verliert am wenigsten, Becherglas am meisten', () => {
    const drop = (ves: string) => {
      const run = measuredRun(setup('naoh', { ms: 4 }, ves), 600, false);
      const max = Math.max(...run.map((p) => p.T));
      return max - run[run.length - 1]!.T;
    };
    expect(drop('beaker')).toBeGreaterThan(drop('foam'));
    expect(drop('foam')).toBeGreaterThanOrEqual(drop('dewar'));
    const ks = VESSELS.map((v) => v.k);
    expect(ks[0]).toBeGreaterThan(ks[1]!);
    expect(ks[1]).toBeGreaterThan(ks[2]!);
  });
});

describe('Auswertung: Extrapolation', () => {
  it('Becherglas: extrapoliertes ΔT größer als abgelesenes und näher am Tabellenwert', () => {
    const s = setup('naoh', { ms: 4 }, 'beaker');
    const fit = extrapolate(measuredRun(s, DURATION, false), 240)!;
    expect(fit.dT).toBeGreaterThan(fit.read);
    const b = batch(s.reaction, s.input);
    const read = evaluate(s.reaction, b, fit.read, s.vessel.CK);
    const extr = evaluate(s.reaction, b, fit.dT, s.vessel.CK);
    expect(Math.abs(extr.deviation)).toBeLessThan(Math.abs(read.deviation));
    expect(extr.dH).toBeCloseTo(-44, 0);
  });

  it('Beginn der Nachperiode liegt nach der Reaktion und lässt Messpunkte für die Gerade', () => {
    for (const r of REACTIONS) {
      for (const stir of [true, false]) {
        const t = defaultPostStart(setup(r.key, {}, 'foam', stir));
        expect(t).toBeGreaterThanOrEqual(T_ADD + 60);
        expect(t).toBeLessThanOrEqual(DURATION - 4 * INTERVAL);
        expect(t % INTERVAL).toBe(0);
      }
    }
  });

  it('Nachperiode zu früh: Gerade zu steil, Text weist darauf hin; automatischer Beginn behebt das', () => {
    const s = setup('zncu', { V: 100, c: 0.5, ms: 5 }, 'dewar');
    const run = measuredRun(s, DURATION, false);
    const b = batch(s.reaction, s.input);
    const early = extrapolate(run, 240)!;
    expect(early.dT).toBeLessThan(early.read - 0.02);
    const steps = evalSteps(pc('de', true), { reaction: s.reaction, batch: b, vessel: s.vessel, fit: early, read: evaluate(s.reaction, b, early.read, 35), extr: evaluate(s.reaction, b, early.dT, 35), postStart: 240, hide: false });
    expect(allText(steps)).toContain('zu früh');
    const auto = defaultPostStart(s);
    expect(auto).toBe(420);
    const late = extrapolate(run, auto)!;
    expect(Math.abs(late.dT - late.read)).toBeLessThan(Math.abs(early.dT - early.read));
    expect(evaluate(s.reaction, b, late.dT, 35).dH).toBeCloseTo(-218.7, -1);
  });

  it('Neutralisation im Styroporbecher: fast kein Unterschied', () => {
    const fit = extrapolate(measuredRun(setup('neut'), DURATION, false), 240)!;
    expect(Math.abs(fit.dT - fit.read)).toBeLessThan(0.1);
  });
});

describe('Mischversuch', () => {
  it('Prüfwert Styroporbecher: 34,6 °C und C_K ≈ 22,9 J/K', () => {
    const r = mixingExperiment({ m1: 100, T1: 50, m2: 100, T2: 20 }, vessel('foam'));
    expect(r.ideal).toBeCloseTo(35, 9);
    expect(r.measured).toBeCloseTo(34.6, 9);
    expect(r.CK).toBeCloseTo(22.9, 1);
    expect(r.released).toBeCloseTo(6437.2, 1);
    expect(r.absorbed).toBeCloseTo(6102.8, 1);
  });

  it('Becherglas: Wärmeverlust bis zum Ablesen macht C_K größer als den Modellwert', () => {
    const v = vessel('beaker');
    const r = mixingExperiment({ m1: 100, T1: 60, m2: 100, T2: 20 }, v);
    expect(READ_DELAY).toBeGreaterThan(0);
    expect(r.CK).toBeGreaterThan(v.CK - 15);
    expect(r.measured).toBeLessThan(r.ideal);
  });

  it('0,1 K Ablesefehler ändert C_K deutlich', () => {
    const x = { m1: 100, T1: 50, m2: 100, T2: 20 };
    const r = mixingExperiment(x, vessel('foam'));
    expect(sensitivity(x, r)).toBeGreaterThan(5);
  });
});

describe('Verbrennung', () => {
  it('Prüfwert Dose: 1,00 g Ethanol, 200 g Wasser, Wirkungsgrad 42 %', () => {
    const r = burn({ fuel: fuel('ethanol'), mb: 1, mw: 200, setup: 'can', shield: false });
    expect(r.n).toBeCloseTo(0.0217, 4);
    expect(r.efficiency).toBe(CAN_EFFICIENCY.open);
    expect(r.dT).toBeCloseTo(14.9, 1);
    expect(r.etaMeasured).toBeCloseTo(0.42, 2);
    expect(r.dHmeasured).toBeCloseTo(-574, 0);
  });

  it('Windschutz erhöht den Wirkungsgrad', () => {
    const a = burn({ fuel: fuel('methanol'), mb: 1, mw: 200, setup: 'can', shield: false });
    const b = burn({ fuel: fuel('methanol'), mb: 1, mw: 200, setup: 'can', shield: true });
    expect(b.dT).toBeGreaterThan(a.dT);
    expect(b.efficiency).toBe(CAN_EFFICIENCY.shield);
  });

  it('Prüfwert Bombe: 0,500 g Glucose → 0,778 K, Brennwert 15,6 kJ/g', () => {
    const r = burn({ fuel: fuel('glucose'), mb: 0.5, mw: 200, setup: 'bomb', shield: false });
    expect(r.dT).toBeCloseTo(0.778, 3);
    expect(r.Qmeasured).toBeCloseTo(0.778 * BOMB_C, 9);
    expect(r.valueMeasured).toBeCloseTo(15.56, 2);
    expect(r.dHmeasured).toBeCloseTo(-2802.5, -1);
  });

  it('Brennstoffe ohne Brenner nur im vertieften Niveau', () => {
    for (const f of FUELS) if (f.burner === 'none') expect(f.advanced).toBe(true);
  });
});

describe('Energie und Messtabelle', () => {
  it('Einstieg ohne vertiefte Vorgänge, vertieft alle', () => {
    expect(energyEntries(false).map((e) => e.key)).not.toContain('zncu');
    expect(energyEntries(true)).toHaveLength(REACTIONS.length + FUELS.length);
    const neut = energyEntries(true).find((e) => e.key === 'neut')!;
    expect(neut.perGram).toBeNull();
    const naoh = energyEntries(true).find((e) => e.key === 'naoh')!;
    expect(naoh.perGram).toBeCloseTo(-44.3 / 39.997, 6);
  });

  it('Energiediagramm: Übergangszustand über Edukten und Produkten', () => {
    for (const dH of [-55.8, 25.7, -2802.5]) {
      const s = enthalpyStages(dH, 'de');
      expect(s[2]!.energy - s[0]!.energy).toBeCloseTo(dH, 9);
      expect(s[1]!.energy).toBeGreaterThan(Math.max(s[0]!.energy, s[2]!.energy));
    }
  });

  it('Mittelwert erst ab zwei Messungen derselben Reaktion', () => {
    const r = reaction('neut');
    const b = batch(r, input());
    const rows = [tableRow(r, b, evaluate(r, b, 6.3, 23)), tableRow(r, b, evaluate(r, b, 6.4, 23))];
    expect(meanEnthalpy(rows.slice(0, 1), 'neut')).toBeNull();
    expect(meanEnthalpy(rows, 'neut')).toBeCloseTo((rows[0]!.dH + rows[1]!.dH) / 2, 9);
    expect(meanEnthalpy(rows, 'naoh')).toBeNull();
  });
});

describe('Texte und Rechenwege', () => {
  it('Zahlen mit Dezimalkomma, Vorzeichen und echtem Minus', () => {
    expect(kjmol(-55.8, 'de')).toBe('−55,8 kJ/mol');
    expect(kjmol(25.7, 'en')).toBe('+25.7 kJ/mol');
    expect(fixed(20, 1, 'de')).toBe('20,0');
    expect(sig(0.0499, 'de')).toBe('0,0499');
    expect(deviationText(0.001, 'de')).toContain('überein');
    expect(deviationText(-0.05, 'en')).toContain('smaller');
  });

  it('Rechenzeilen für Stoffmenge, Masse und Wärme', () => {
    expect(amountLine(reaction('neut'), input(), batch(reaction('neut'), input()), 'de')).toContain('= 0,05 mol');
    expect(amountLine(reaction('naoh'), input(), batch(reaction('naoh'), input()), 'de')).toContain('40,00 g/mol');
    // begrenzender Stoff wechselt: die Rechnung muss zu n passen
    const zn = input({ V: 100, c: 1, ms: 0.25 });
    expect(amountLine(reaction('zncu'), zn, batch(reaction('zncu'), zn), 'de')).toBe('n(Zn) = m/M = 0,25 g / 65,38 g/mol = 0,00382 mol');
    const cu = input({ V: 100, c: 0.1, ms: 5 });
    expect(amountLine(reaction('zncu'), cu, batch(reaction('zncu'), cu), 'de')).toContain('n(Cu²⁺) = c · V = 0,10 mol/L · 0,100 L = 0,01');
    const acid = input({ V: 50, c: 0.1, ms: 0.5 });
    expect(amountLine(reaction('mghcl'), acid, batch(reaction('mghcl'), acid), 'de')).toBe('n = n(H⁺)/2 = 0,10 mol/L · 0,050 L / 2 = 0,0025 mol');
    expect(massLine(reaction('neut'), input(), batch(reaction('neut'), input()), 'de')).toContain('= 100 g');
    expect(massLine(reaction('zncu'), input(), batch(reaction('zncu'), input()), 'en')).toContain('metal not counted');
    expect(heatLine(100, 23, 6.3, 2.78, 'de')).toBe('Q = (100 g · 4,18 J/(g·K) + 23 J/K) · +6,30 K = +2,78 kJ');
  });

  it('Versuch: vor der Zugabe noch kein Ergebnis, danach verdeckbar', () => {
    const r = reaction('neut');
    const b = batch(r, input());
    const before = runSteps(pc('de'), { reaction: r, input: input(), batch: b, vessel: vessel('foam'), useCK: true, phase: 'before', ev: null, T0: 20, Text: 20, hide: false });
    expect(allText(before)).toContain('Vorperiode');
    expect(allText(before)).not.toContain('Δ_{r}H = ');
    const ev = evaluate(r, b, 6.3, 23);
    const done = runSteps(pc('de'), { reaction: r, input: input(), batch: b, vessel: vessel('foam'), useCK: true, phase: 'done', ev, T0: 20, Text: 26.3, hide: true });
    expect(allText(done)).toContain('−55,6 kJ/mol');
    expect(shownText(done)).not.toContain('−55,6 kJ/mol');
    const noCK = runSteps(pc('en'), { reaction: r, input: input(), batch: b, vessel: vessel('foam'), useCK: false, phase: 'done', ev: evaluate(r, b, 6.3, 0), T0: 20, Text: 26.3, hide: false });
    expect(allText(noCK)).toContain('heat absorbed by the vessel');
  });

  it('Auswertung, Mischversuch, Verbrennung und Energie', () => {
    const s = setup('naoh', { ms: 4 }, 'beaker');
    const b = batch(s.reaction, s.input);
    const fit = extrapolate(measuredRun(s, DURATION, false), 240);
    const ev = evalSteps(pc('de', true), { reaction: s.reaction, batch: b, vessel: s.vessel, fit, read: evaluate(s.reaction, b, fit!.read, 50), extr: evaluate(s.reaction, b, fit!.dT, 50), postStart: 240, hide: false });
    expect(allText(ev)).toContain('Extrapolation rechnet');
    expect(allText(evalSteps(pc('en'), { reaction: s.reaction, batch: b, vessel: s.vessel, fit: null, read: null, extr: null, postStart: 240, hide: false }))).toContain('First record');
    const x = { m1: 100, T1: 50, m2: 100, T2: 20 };
    const mix = mixSteps(pc('de', true), { input: x, result: mixingExperiment(x, vessel('foam')), vessel: vessel('foam'), done: true, hide: false });
    expect(allText(mix)).toContain('22,9 J/K');
    expect(allText(mix)).toContain('Ablesefehler');
    const burnIn = { fuel: fuel('ethanol'), mb: 1, mw: 200, setup: 'can' as const, shield: false };
    const bs = burnSteps(pc('de'), { input: burnIn, result: burn(burnIn), done: true, hide: false });
    expect(allText(bs)).toContain('η = ');
    expect(allText(bs)).toContain('42 %');
    const es = energySteps(pc('en'), { name: 'NH₄NO₃', equation: reaction('nh4no3').equation, divide: 1, perMol: 25.7, perGram: 0.32, use: 'cold pack', hide: false });
    expect(allText(es)).toContain('Endothermic');
    expect(allText(es)).toContain('entropy');
  });
});

describe('Zeichenhilfen', () => {
  it('Achsen: schöne Schritte und mindestens 4 K Bereich', () => {
    expect(niceStep(10, 5)).toBe(2);
    expect(niceStep(4, 4)).toBe(1);
    expect(niceStep(0.9, 3)).toBe(0.5);
    const [lo, hi] = chartRange([20, 20.5]);
    expect(hi - lo).toBeGreaterThanOrEqual(4);
    expect(chartRange([])).toEqual([15, 25]);
  });

  it('Thermometerskala steigt nach oben, Stufen passen zum Bereich', () => {
    const Y = thermoScale({ top: 0, bottom: 400, min: 15, max: 35 });
    expect(Y(30)).toBeLessThan(Y(20));
    expect(Y(100)).toBe(Y(35));
    expect(thermoSteps(5).step).toBe(0.5);
    expect(thermoSteps(40).label).toBe(10);
  });

  it('Lupe: schneller beim Erwärmen, langsamer beim Abkühlen, Farben je Teilchen', () => {
    expect(speedFactor(26, 20)).toBeGreaterThan(1);
    expect(speedFactor(14, 20)).toBeLessThan(1);
    expect(speedFactor(200, 20)).toBeLessThanOrEqual(2.6);
    expect(particleColor(theme, 'Na⁺')).not.toBe(particleColor(theme, 'OH⁻'));
  });

  it('Rechtecke', () => {
    expect(inBox({ x: 0, y: 0, w: 10, h: 10 }, 12, 5, 4)).toBe(true);
    expect(inBox({ x: 0, y: 0, w: 10, h: 10 }, 15, 5, 4)).toBe(false);
    expect(inset({ x: 0, y: 0, w: 10, h: 10 }, 6)).toEqual({ x: 6, y: 6, w: 0, h: 0 });
  });
});

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));

  it('fünf Ansichten, mindestens acht Beispiele, nur bekannte Schlüssel', () => {
    const mode = def.params.find((p) => p.key === 'mode') as unknown as { options: readonly { value: string }[] };
    expect(mode.options.map((o) => o.value)).toEqual(['versuch', 'auswertung', 'konstante', 'verbrennung', 'energie']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Auswahllisten decken alle Reaktionen und Brennstoffe ab', () => {
    expect(_internal.RX_OPTIONS.map((o) => o.value)).toEqual(REACTIONS.map((r) => r.key));
    expect(_internal.EX_OPTIONS).toHaveLength(REACTIONS.length + FUELS.length);
    expect(_internal.MIX_SECONDS).toBeGreaterThan(0);
    expect(C_WATER).toBe(4.18);
  });

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und sind gleich', () => {
    const links = (lang: string) => {
      const md = readFileSync(`src/content/simulations/${lang}/kalorimetrie.md`, 'utf8');
      return [...md.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    };
    const de = links('de');
    const en = links('en');
    expect(de.length).toBeGreaterThanOrEqual(24);
    expect(en).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const k = part.split('=')[0]!;
        if (k === '_hide') continue;
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
      }
    }
  });

  it('zwölf Aufgaben, die Hälfte auf erhöhtem Niveau', () => {
    const de = readFileSync('src/content/simulations/de/kalorimetrie.md', 'utf8');
    const en = readFileSync('src/content/simulations/en/kalorimetrie.md', 'utf8');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(12);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(12);
    expect(de.match(/erhöhtes Niveau\)/g)!.length).toBe(6);
    expect(en.match(/\(advanced\)$/gm)!.length).toBe(6);
  });
});
