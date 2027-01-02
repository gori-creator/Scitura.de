import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  advanceRefine,
  ANODE_MATERIALS,
  anodeReactions,
  CATHODE_MATERIALS,
  cathodeReactions,
  cellProducts,
  cellResistance,
  currentAt,
  CURRENT_DENSITIES,
  depositsAt,
  dissolvesAt,
  electrolysis,
  electrolyte,
  electrolytePh,
  ELECTROLYTES,
  fitDecomposition,
  gasOverpotential,
  gasRatio,
  gasVolumeMl,
  initialRefine,
  MIX_WINDOW,
  overallElectrons,
  pick,
  productMoles,
  rawCopper,
  REFINE_METALS,
  resistanceFactor,
  voltageForCurrent,
  type CellSetup,
  type ElectrodeSetup,
} from '../src/simulations/chemie/elektrolyse/model';
import { competitionLines, curveLines, experimentLines, observation, overallEquation, refineLines, waterLines, type PanelContext } from '../src/simulations/chemie/elektrolyse/panels';
import type { ElectrodeMaterial } from '../src/sim-core/chem';
import def from '../src/simulations/chemie/elektrolyse/index';
import type { PanelLine } from '../src/simulations/chemie/elektrolyse/util';

/** Aufbau wie in der Ansicht „Abscheidung“. */
const setup = (key: string, c: number, cathode: ElectrodeMaterial = 'graphite', anode: ElectrodeMaterial = 'graphite', j = 100, withEta = true): ElectrodeSetup => ({ electrolyte: electrolyte(key), c, cathode, anode, j, withEta });

/** Zelle wie in den Ansichten „Versuch“ und „Zersetzungsspannung“. */
const cell = (key: string, c?: number, cathode: ElectrodeMaterial = 'graphite', anode: ElectrodeMaterial = 'graphite'): CellSetup => {
  const e = electrolyte(key);
  return { electrolyte: e, c: c ?? e.c, cathode, anode, withEta: true, area: 2, R0: 8 };
};

const theme = {
  bg: '#fff',
  text: '#111',
  muted: '#666',
  grid: '#ddd',
  axis: '#333',
  font: 'sans-serif',
  dark: false,
  series: ['#1', '#2', '#3', '#4', '#5', '#6'],
} as unknown as PanelContext['theme'];
const pc = (lang: 'de' | 'en', advanced = false): PanelContext => ({ theme, lang, advanced });
const allText = (lines: PanelLine[]) => lines.map((l) => `${l.label ?? ''} ${l.text}`).join('\n');

describe('Elektrolyse: Prüfwerte aus dem Steckbrief', () => {
  it('1: Zinkiodid 0,5 mol/L → Zink und Iod, 1,31 V', () => {
    const r = electrolysis(setup('zni2', 0.5));
    expect(r.atCathode.product).toBe('Zn');
    expect(r.atAnode.product).toBe('I₂');
    expect(r.atCathode.Erev).toBeCloseTo(-0.769, 3);
    expect(r.Urev).toBeCloseTo(1.309, 3);
    // Bei Metallen und Iod keine Überspannung im Modell
    expect(r.Uz).toBeCloseTo(r.Urev, 9);
  });

  it('2: Zinkbromid 0,5 mol/L → 1,84 V', () => {
    const r = electrolysis(setup('znbr2', 0.5));
    expect(r.atCathode.product).toBe('Zn');
    expect(r.atAnode.product).toBe('Br₂');
    expect(r.Urev).toBeCloseTo(1.839, 3);
  });

  it('3: Kupfer(II)-chlorid 1 mol/L → Gegenspannung 1,00 V, Chlor knapp vor Sauerstoff', () => {
    const r = electrolysis(setup('cucl2', 1));
    expect(r.atCathode.product).toBe('Cu');
    expect(r.atAnode.product).toBe('Cl₂');
    expect(r.Urev).toBeCloseTo(1.002, 3);
    expect(r.alsoAnode?.product).toBe('O₂');
  });

  it('4: Wasser an platiniertem Platin bei 1 mA/cm² → 1,70 V', () => {
    const r = electrolysis(setup('h2so4', 0.5, 'pt-black', 'pt-black', 1));
    expect(r.atCathode.product).toBe('H₂');
    expect(r.atAnode.product).toBe('O₂');
    expect(r.Urev).toBeCloseTo(1.23, 3);
    expect(r.Uz).toBeCloseTo(1.70, 2);
    // blankes Platin
    expect(electrolysis(setup('h2so4', 0.5, 'pt', 'pt', 1)).Uz).toBeCloseTo(2.43, 2);
  });

  it('5: Kochsalzlösung 5 mol/L an Graphit, 100 mA/cm² → H₂ und Cl₂, 2,64 V', () => {
    const r = electrolysis(setup('nacl', 5));
    expect(r.atCathode.product).toBe('H₂');
    expect(r.atCathode.Edep).toBeCloseTo(-1.124, 2);
    expect(pick(r.cathode, 'metal').Edep).toBeCloseTo(-2.67, 2);
    expect(r.atAnode.product).toBe('Cl₂');
    expect(r.atAnode.Edep).toBeCloseTo(1.519, 2);
    expect(pick(r.anode, 'o2').Edep).toBeCloseTo(1.556, 2);
    expect(r.alsoAnode?.product).toBe('O₂');
    expect(r.Uz).toBeCloseTo(2.64, 2);
  });

  it('6: verdünnte Kochsalzlösung 0,1 mol/L → vor allem Sauerstoff', () => {
    const r = electrolysis(setup('nacl', 0.1));
    expect(r.atAnode.product).toBe('O₂');
    expect(pick(r.anode, 'halogen').Edep).toBeCloseTo(1.619, 2);
    expect(r.alsoAnode?.product).toBe('Cl₂');
  });

  it('7: Kupfersulfat an Graphit → Kupfer und Sauerstoff, Gegenspannung 0,48 V', () => {
    const r = electrolysis(setup('cuso4', 1));
    expect(r.atCathode.product).toBe('Cu');
    expect(r.atAnode.product).toBe('O₂');
    expect(r.Urev).toBeCloseTo(0.476, 3);
  });

  it('8: 300 C → 0,099 g Kupfer, 37 mL H₂, 19 mL O₂ (20 °C)', () => {
    const cu = electrolysis(setup('cuso4', 1)).atCathode;
    const n = productMoles(cu, 300);
    expect(n).toBeCloseTo(1.555e-3, 5);
    expect(n * 63.55).toBeCloseTo(0.099, 3);
    const w = electrolysis(setup('na2so4', 0.5, 'pt', 'pt'));
    expect(gasVolumeMl(productMoles(w.atCathode, 300))).toBeCloseTo(37.4, 0);
    expect(gasVolumeMl(productMoles(w.atAnode, 300))).toBeCloseTo(18.7, 0);
  });

  it('9: Überspannung H₂ an Graphit bei 100 mA/cm² ≈ 0,71 V', () => {
    expect(gasOverpotential('graphite', 'H2', 100)).toBeCloseTo(0.71, 2);
    expect(gasOverpotential('graphite', 'H2', 1)).toBeCloseTo(0.47, 6);
  });

  it('10: Kupferanode in Kupfersulfat → Zersetzungsspannung 0', () => {
    const r = electrolysis(setup('cuso4', 1, 'cu', 'cu'));
    expect(r.atAnode.key).toBe('dissolve');
    expect(r.atCathode.product).toBe('Cu');
    expect(r.Uz).toBeCloseTo(0, 9);
    expect(r.alsoAnode).toBeNull();
    expect(currentAt(cell('cuso4', 1, 'cu', 'cu'), 0.5)).toBeCloseTo(0.5 / cellResistance(cell('cuso4')), 6);
  });
});

describe('Konkurrenz an den Elektroden', () => {
  it('ohne Überspannung gewinnt Wasser gegen Chlor und Zink', () => {
    const nacl = electrolysis(setup('nacl', 5, 'graphite', 'graphite', 100, false));
    expect(nacl.atAnode.product).toBe('O₂');
    expect(nacl.Uz).toBeCloseTo(1.23, 3);
    const zn = electrolysis(setup('znbr2', 0.5, 'graphite', 'graphite', 100, false));
    expect(zn.atCathode.product).toBe('H₂');
    expect(zn.atAnode.product).toBe('O₂');
  });

  it('mit Überspannung scheidet sich Zink statt Wasserstoff ab', () => {
    const zn = electrolysis(setup('znbr2', 0.5));
    expect(zn.atCathode.product).toBe('Zn');
    expect(pick(zn.cathode, 'h2').Edep).toBeLessThan(zn.atCathode.Edep);
  });

  it('Natrium entsteht nie aus wässriger Lösung', () => {
    for (const m of CATHODE_MATERIALS)
      for (const j of CURRENT_DENSITIES)
        for (const c of [0.01, 1, 5]) expect(electrolysis(setup('nacl', c, m, 'graphite', j)).atCathode.product, `${m} ${j} ${c}`).not.toBe('Na');
  });

  it('Kathode: höchstes, Anode: tiefstes Abscheidungspotenzial', () => {
    for (const e of ELECTROLYTES) {
      if (e.key === 'water') continue;
      const r = electrolysis(setup(e.key, e.c || 1));
      for (const x of r.cathode) expect(x.Edep).toBeLessThanOrEqual(r.atCathode.Edep + 1e-12);
      for (const x of r.anode) expect(x.Edep).toBeGreaterThanOrEqual(r.atAnode.Edep - 1e-12);
      expect(r.Uz).toBeCloseTo(r.atAnode.Edep - r.atCathode.Edep, 12);
      expect(r.etaSum).toBeGreaterThanOrEqual(-1e-12);
    }
  });

  it('„daneben“ nur innerhalb des Fensters von 0,1 V', () => {
    for (const lc of [-2, -1.5, -1, -0.5, 0, 0.5, 0.7]) {
      const r = electrolysis(setup('nacl', 10 ** lc));
      if (r.alsoAnode) expect(Math.abs(r.alsoAnode.Edep - r.atAnode.Edep)).toBeLessThan(MIX_WINDOW);
    }
    expect(electrolysis(setup('hcl', 1, 'pt-black', 'pt-black', 1)).alsoAnode).toBeNull();
  });

  it('Überspannung wächst mit der Stromdichte und hängt vom Werkstoff ab', () => {
    const etas = CURRENT_DENSITIES.map((j) => gasOverpotential('pt', 'O2', j)!);
    for (let i = 1; i < etas.length; i++) expect(etas[i]!).toBeGreaterThan(etas[i - 1]!);
    expect(gasOverpotential('hg', 'H2', 1)!).toBeGreaterThan(gasOverpotential('pt-black', 'H2', 1)!);
    // Quecksilber: kein Tabellenwert für Sauerstoff
    expect(gasOverpotential('hg', 'O2', 10)).toBeNull();
  });

  it('pH: Säuren sauer, Lauge basisch, Salzlösungen neutral angenommen', () => {
    expect(electrolytePh(electrolyte('hcl'), 1)).toBeCloseTo(0, 9);
    expect(electrolytePh(electrolyte('h2so4'), 0.5)).toBeCloseTo(0, 9);
    expect(electrolytePh(electrolyte('naoh'), 1)).toBeCloseTo(14, 9);
    expect(electrolytePh(electrolyte('cucl2'), 1)).toBe(7);
    expect(electrolytePh(electrolyte('water'), 0)).toBe(7);
    // Gleichung je nach pH
    expect(pick(cathodeReactions(setup('hcl', 1)), 'h2').equation).toBe('2 H⁺ + 2 e⁻ → H₂');
    expect(pick(cathodeReactions(setup('nacl', 1)), 'h2').equation).toContain('OH⁻');
    expect(pick(anodeReactions(setup('naoh', 1)), 'o2').equation).toBe('4 OH⁻ → O₂ + 2 H₂O + 4 e⁻');
  });

  it('Gegenspannung der Wasserzerlegung ist unabhängig vom pH (1,23 V)', () => {
    for (const k of ['h2so4', 'na2so4', 'naoh']) expect(electrolysis(setup(k, electrolyte(k).c, 'pt', 'pt', 1)).Urev, k).toBeCloseTo(1.23, 3);
  });

  it('Kupferanode löst sich nur, wenn sie Anode ist', () => {
    expect(anodeReactions(setup('cucl2', 1, 'graphite', 'cu')).some((r) => r.key === 'dissolve')).toBe(true);
    expect(anodeReactions(setup('cucl2', 1)).some((r) => r.key === 'dissolve')).toBe(false);
    expect(ANODE_MATERIALS).toContain('cu');
    // Kupferanode in Natriumsulfat: Kupfer geht in Lösung statt Sauerstoff
    expect(electrolysis(setup('na2so4', 0.5, 'graphite', 'cu')).atAnode.key).toBe('dissolve');
  });
});

describe('Strom-Spannungs-Kurve', () => {
  it('unter der Gegenspannung fließt kein Strom, darüber steigt er monoton', () => {
    for (const k of ['cucl2', 'zni2', 'hcl', 'nacl', 'na2so4']) {
      const s = cell(k);
      const p = cellProducts(s);
      expect(currentAt(s, p.Urev - 0.05), k).toBe(0);
      let last = 0;
      for (let U = 0; U <= 8; U += 0.5) {
        const I = currentAt(s, U);
        expect(I, `${k} ${U}`).toBeGreaterThanOrEqual(last - 1e-12);
        last = I;
      }
      expect(last).toBeGreaterThan(0.1);
    }
  });

  it('currentAt ist die Umkehrung von voltageForCurrent', () => {
    const s = cell('hcl');
    for (const U of [1.5, 2, 3, 6]) {
      const I = currentAt(s, U);
      if (I > 0) expect(voltageForCurrent(s, I)).toBeCloseTo(U, 6);
    }
  });

  it('Messreihe Salzsäure: Ausgleichsgerade schneidet bei ≈ 2,2 V', () => {
    const s = cell('hcl');
    const pts = [];
    for (let U = 0; U <= 4.001; U += 0.25) pts.push({ U, I: currentAt(s, U) });
    const fit = fitDecomposition(pts)!;
    expect(fit.Uz).toBeGreaterThan(2.0);
    expect(fit.Uz).toBeLessThan(2.4);
    expect(fit.Uz).toBeGreaterThan(cellProducts(s).Urev);
  });

  it('Zinkiodid: gemessene Zersetzungsspannung ≈ Gegenspannung', () => {
    const s = cell('zni2');
    const pts = [];
    for (let U = 0; U <= 4.001; U += 0.25) pts.push({ U, I: currentAt(s, U) });
    expect(fitDecomposition(pts)!.Uz).toBeCloseTo(1.31, 1);
  });

  it('fitDecomposition braucht zwei Punkte im steilen Teil', () => {
    expect(fitDecomposition([])).toBeNull();
    expect(fitDecomposition([{ U: 1, I: 0 }, { U: 2, I: 0 }])).toBeNull();
    expect(fitDecomposition([{ U: 1, I: 0 }, { U: 3, I: 0.2 }])).toBeNull();
    const f = fitDecomposition([{ U: 2, I: 0.1 }, { U: 3, I: 0.3 }])!;
    expect(f.Uz).toBeCloseTo(1.5, 9);
    expect(f.n).toBe(2);
  });

  it('reines Wasser leitet praktisch nicht, konzentrierte Lösung besser', () => {
    expect(currentAt(cell('water'), 12)).toBeLessThan(1e-4);
    expect(resistanceFactor(electrolyte('nacl'), 5)).toBeLessThan(resistanceFactor(electrolyte('nacl'), 0.1));
    expect(cellResistance(cell('nacl'))).toBeLessThan(cellResistance(cell('hcl')));
  });

  it('Produkte hängen nicht von der Spannung ab (feste Bezugsstromdichte)', () => {
    const s = cell('nacl');
    const p = cellProducts(s);
    expect(p.atCathode.product).toBe('H₂');
    expect(p.atAnode.product).toBe('Cl₂');
    // auch bei kleinem Strom bleibt es Chlor
    expect(voltageForCurrent(s, 0)).toBeCloseTo(pick(anodeReactions({ ...s, j: 0 }), 'halogen').Erev - pick(cathodeReactions({ ...s, j: 0 }), 'h2').Erev, 9);
  });
});

describe('Stoffmengen und Gase', () => {
  it('Wasserzerlegung: Volumen H₂ : O₂ = 2 : 1', () => {
    const r = electrolysis(setup('na2so4', 0.5, 'pt-black', 'pt-black', 1));
    expect(gasRatio(r.atCathode, r.atAnode)).toBe(2);
    expect(gasVolumeMl(productMoles(r.atCathode, 100)) / gasVolumeMl(productMoles(r.atAnode, 100))).toBeCloseTo(2, 9);
    expect(overallElectrons(r.atCathode, r.atAnode)).toBe(4);
  });

  it('kein Gasverhältnis, wenn ein Pol kein Gas liefert', () => {
    const r = electrolysis(setup('cucl2', 1));
    expect(gasRatio(r.atCathode, r.atAnode)).toBeNull();
    const zi = electrolysis(setup('zni2', 0.5));
    expect(gasRatio(zi.atCathode, zi.atAnode)).toBeNull();
    expect(overallElectrons(zi.atCathode, zi.atAnode)).toBe(2);
  });

  it('Gasvolumen bei 20 °C: 24,06 L/mol', () => {
    expect(gasVolumeMl(1)).toBeCloseTo(24056, -1);
  });
});

describe('Kupferraffination', () => {
  const raw = rawCopper(0.05);

  it('Rohkupfer: Anteile 30/30/20/15/5 % der Fremdmetalle', () => {
    expect(raw.zn + raw.fe + raw.ni + raw.ag + raw.au).toBeCloseTo(0.05, 12);
    expect(raw.ag).toBeCloseTo(0.0075, 12);
    expect(rawCopper(1).zn).toBeCloseTo(0.2 * 0.3, 12);
    expect(rawCopper(-1).zn).toBe(0);
  });

  it('unedle Metalle lösen sich, edle fallen als Schlamm, nur Kupfer scheidet sich ab', () => {
    const Ecu = REFINE_METALS.find((m) => m.key === 'cu')!.E0;
    const Ean = Ecu + 0.15;
    const Eca = Ecu - 0.15;
    const sol = REFINE_METALS.filter((m) => dissolvesAt(m, Ean)).map((m) => m.key);
    expect(sol).toEqual(['zn', 'fe', 'ni', 'cu']);
    const dep = REFINE_METALS.filter((m) => dissolvesAt(m, Ean) && depositsAt(m, Eca)).map((m) => m.key);
    expect(dep).toEqual(['cu']);
  });

  it('Bilanz nach 10 h bei 2 A: Ladung, Kupfer, Schlamm, Verarmung', () => {
    const st = advanceRefine(raw, initialRefine(), 2 * 3600 * 10);
    expect(st.Q).toBe(72000);
    expect(st.cathodeCu).toBeCloseTo((72000 / (2 * 96485.33212)) * 63.55, 6);
    expect(st.cathodeCu).toBeCloseTo(23.71, 2);
    expect(st.anodeLoss).toBeGreaterThan(st.cathodeCu);
    expect(st.slime.ag / st.slime.au).toBeCloseTo(3, 9);
    expect(st.ions.zn).toBeGreaterThan(0);
    expect(st.dCu).toBeLessThan(0);
  });

  it('Schritte addieren sich; ohne Fremdmetalle keine Verarmung', () => {
    const a = advanceRefine(raw, advanceRefine(raw, initialRefine(), 500), 700);
    const b = advanceRefine(raw, initialRefine(), 1200);
    expect(a.cathodeCu).toBeCloseTo(b.cathodeCu, 9);
    expect(a.slime.au).toBeCloseTo(b.slime.au, 12);
    const pure = advanceRefine(rawCopper(0), initialRefine(), 5000);
    expect(pure.dCu).toBeCloseTo(0, 12);
    expect(pure.anodeLoss).toBeCloseTo(pure.cathodeCu, 9);
    expect(advanceRefine(raw, initialRefine(), 0)).toEqual(initialRefine());
  });
});

describe('Texte der Anzeigen', () => {
  it('Gesamtgleichungen', () => {
    const eq = (k: string, c: number, cat: ElectrodeMaterial = 'graphite', an: ElectrodeMaterial = 'graphite') => {
      const r = electrolysis(setup(k, c, cat, an));
      return overallEquation(r.atCathode, r.atAnode, electrolytePh(electrolyte(k), c));
    };
    expect(eq('cucl2', 1)).toBe('Cu²⁺ + 2 Cl⁻ → Cu + Cl₂');
    expect(eq('zni2', 0.5)).toBe('Zn²⁺ + 2 I⁻ → Zn + I₂');
    expect(eq('hcl', 1)).toBe('2 H⁺ + 2 Cl⁻ → H₂ + Cl₂');
    expect(eq('nacl', 5)).toBe('2 H₂O + 2 Cl⁻ → H₂ + 2 OH⁻ + Cl₂');
    expect(eq('na2so4', 0.5)).toBe('2 H₂O → 2 H₂ + O₂');
    expect(eq('cuso4', 1)).toContain('2 Cu²⁺ + 2 H₂O → 2 Cu + O₂ + 4 H⁺');
    expect(eq('cuso4', 1, 'cu', 'cu')).toBe('Cu (Anode) → Cu (Kathode)');
  });

  it('Beobachtungen in beiden Sprachen', () => {
    const r = electrolysis(setup('zni2', 0.5));
    expect(observation(r.atCathode, 'de')).toContain('Zink');
    expect(observation(r.atAnode, 'en')).toContain('iodine');
  });

  it('Versuch: Produkte versteckbar, Gegenspannung nach dem Abklemmen', () => {
    const e = electrolyte('zni2');
    const res = cellProducts(cell('zni2'));
    const run = { U: 4, I: 0.25, Q: 48, running: true, disconnected: false };
    const hidden = experimentLines(pc('de'), e, res, 7, run, true, false);
    expect(hidden.some((l) => l.hidden)).toBe(true);
    expect(allText(experimentLines(pc('de'), e, res, 7, run, false, false))).toContain('Zn²⁺ + 2 I⁻ → Zn + I₂');
    const off = allText(experimentLines(pc('de'), e, res, 7, { ...run, disconnected: true }, false, false));
    expect(off).toContain('Gegenspannung');
    expect(off).toContain('1,31 V');
    const below = allText(experimentLines(pc('en'), electrolyte('znbr2'), cellProducts(cell('znbr2')), 7, { U: 1.5, I: 0, Q: 0, running: false, disconnected: false }, false, false));
    expect(below).toContain('decomposition voltage');
  });

  it('Wasserzerlegung: Verhältnis und Nachweise', () => {
    const res = cellProducts(cell('na2so4', 0.5, 'pt-black', 'pt-black'));
    const t = allText(waterLines(pc('de'), electrolyte('na2so4'), res, 16.8, 8.4, 0.5, false));
    expect(t).toContain('2 : 1');
    expect(t).toContain('Knallgasprobe');
    const pure = allText(waterLines(pc('en'), electrolyte('water'), cellProducts(cell('water', 0, 'pt-black', 'pt-black')), 0, 0, 1e-6, false));
    expect(pure.toLowerCase()).toContain('ions');
  });

  it('Kurve: Ergebnis versteckbar, Abscheidung nennt U_Z', () => {
    const s = cell('hcl');
    const pts = [];
    for (let U = 0; U <= 4.001; U += 0.25) pts.push({ U, I: currentAt(s, U) });
    const fit = fitDecomposition(pts);
    const lines = curveLines(pc('de'), cellProducts(s), 0, fit, true);
    expect(lines.some((l) => l.hidden)).toBe(true);
    const comp = allText(competitionLines(pc('de', true), electrolysis(setup('nacl', 5)), 7, true, false));
    expect(comp).toContain('2,64 V');
    expect(comp).toContain('Überspannung');
  });

  it('Raffination: Schlamm und Fremdionen werden genannt', () => {
    const st = advanceRefine(rawCopper(0.05), initialRefine(), 72000);
    const t = allText(refineLines(pc('de', true), rawCopper(0.05), st, false));
    expect(t).toContain('Anodenschlamm');
    expect(t).toContain('Zn²⁺');
    expect(allText(refineLines(pc('en', true), rawCopper(0.05), st, false))).toContain('Anode slime');
  });

  it('Aufgabenmodus: Gleichungen und Erklärungen bleiben verdeckt', () => {
    const open = (lines: PanelLine[]) => lines.filter((l) => !l.hidden).map((l) => l.text).join(' ');
    const water = cellProducts(cell('na2so4', 0.5, 'pt-black', 'pt-black'));
    const w = open(waterLines(pc('de'), electrolyte('na2so4'), water, 0, 0, 0.5, true, true));
    expect(w).not.toContain('→');
    expect(w).not.toContain('Knallgas');
    const r = open(refineLines(pc('de', true), rawCopper(0.05), initialRefine(), true, true));
    expect(r).not.toContain('gelöst');
    expect(r).not.toContain('unedler');
    expect(open(curveLines(pc('de'), cellProducts(cell('hcl')), 0, null, true, true))).not.toContain('Überspannung');
  });

  it('Kupferanode: Gesamtgleichung in beiden Sprachen', () => {
    const r = cellProducts(cell('cuso4', 1, 'cu', 'cu'));
    expect(overallEquation(r.atCathode, r.atAnode, 7)).toBe('Cu (Anode) → Cu (Kathode)');
    expect(overallEquation(r.atCathode, r.atAnode, 7, 'en')).toBe('Cu (anode) → Cu (cathode)');
  });
});

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));

  it('fünf Ansichten, mindestens acht Beispiele, nur bekannte Schlüssel', () => {
    const mode = def.params.find((p) => p.key === 'mode') as unknown as { options: readonly { value: string }[] };
    expect(mode.options.map((o) => o.value)).toEqual(['versuch', 'wasser', 'kurve', 'abscheid', 'raffi']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Elektrolyte und Werkstoffe der Beispiele gibt es', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of ['el', 'wel']) if (typeof v[k] === 'string') expect(ELECTROLYTES.some((e) => e.key === v[k]), `${p.id}.${k}`).toBe(true);
      if (typeof v.cat === 'string') expect(CATHODE_MATERIALS).toContain(v.cat);
      if (typeof v.an === 'string') expect(ANODE_MATERIALS).toContain(v.an);
      if (typeof v.j === 'string') expect(CURRENT_DENSITIES.map(String)).toContain(v.j);
    }
  });

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und sind gleich', () => {
    const links = (lang: string) => {
      const md = readFileSync(`src/content/simulations/${lang}/elektrolyse.md`, 'utf8');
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
    const de = readFileSync('src/content/simulations/de/elektrolyse.md', 'utf8');
    const en = readFileSync('src/content/simulations/en/elektrolyse.md', 'utf8');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(12);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(12);
    expect(de.match(/erhöhtes Niveau\)/g)!.length).toBe(6);
  });
});
