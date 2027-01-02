import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseEquation } from '../src/sim-core/chem';
import {
  application,
  APPLICATIONS,
  CHAIN,
  clampTemperature,
  conditions,
  cycleDuration,
  cycleParticles,
  efficiencyCurves,
  ELECTROLYSIS,
  energyBalance,
  FUEL_CELLS,
  fullStore,
  ionNote,
  ionText,
  KIT,
  kitFuelCellVoltage,
  maxCurrentDensity,
  mlPerCoulomb,
  operatingPoint,
  oxText,
  particleBalance,
  partText,
  PART_IDS,
  REACTIONS,
  roundTripEfficiency,
  stackState,
  startCycle,
  stepCycle,
  supplyStep,
  cellsFor,
  type FuelCellId,
} from '../src/simulations/chemie/brennstoffzelle/model';
import { drawCellScene, legendKinds } from '../src/simulations/chemie/brennstoffzelle/cell';
import { drawCycleEnergy, drawCycleView } from '../src/simulations/chemie/brennstoffzelle/cycle';
import { drawEnergyView, drawLossBars, drawReactionCard } from '../src/simulations/chemie/brennstoffzelle/panels';
import { drawStackView } from '../src/simulations/chemie/brennstoffzelle/stack';
import type { Theme } from '../src/simulations/chemie/brennstoffzelle/util';
import def from '../src/simulations/chemie/brennstoffzelle/index';

const IDS: FuelCellId[] = ['pem', 'afc', 'sofc', 'dmfc'];

/* ------------------------------------------------------------------ */
/* Zeichenfläche zum Mitschreiben: sammelt alle Texte                  */
/* ------------------------------------------------------------------ */

// Path2D gibt es in Node nicht; die Zeichenwege werden hier nur gesammelt, nicht ausgewertet.
if (!('Path2D' in globalThis))
  (globalThis as Record<string, unknown>).Path2D = class {
    moveTo() {}
    lineTo() {}
    arc() {}
    rect() {}
    closePath() {}
    bezierCurveTo() {}
    quadraticCurveTo() {}
    ellipse() {}
    roundRect() {}
    addPath() {}
  };

function recorder() {
  const texts: string[] = [];
  const handler: ProxyHandler<Record<string, unknown>> = {
    get(target, key) {
      if (key in target) return target[key as string];
      if (key === 'fillText' || key === 'strokeText') return (s: string) => texts.push(String(s));
      if (key === 'measureText') return (s: string) => ({ width: String(s).length * 6.5, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
      if (key === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (key === 'createLinearGradient' || key === 'createRadialGradient' || key === 'createPattern') return () => ({ addColorStop() {} });
      if (key === 'getLineDash') return () => [];
      return () => undefined;
    },
    set(target, key, value) {
      target[key as string] = value;
      return true;
    },
  };
  const g = new Proxy<Record<string, unknown>>({}, handler) as unknown as CanvasRenderingContext2D;
  return { g, texts, all: () => texts.join('\n').replace(/\u00a0/g, ' ') };
}

const theme = {
  bg: '#ffffff',
  text: '#111111',
  muted: '#666666',
  grid: '#dddddd',
  axis: '#333333',
  panel: '#f6f6f6',
  border: '#cccccc',
  font: 'sans-serif',
  dark: false,
  series: ['#1f77b4', '#d62728', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#e377c2'],
} as unknown as Theme;
const fmt = (v: number, d: number) => v.toFixed(d).replace('.', ',');
const box = { x: 0, y: 0, w: 900, h: 560 };

/* ------------------------------------------------------------------ */
/* Gleichungen                                                         */
/* ------------------------------------------------------------------ */

describe('Gleichungen der Zelltypen', () => {
  const count = (eq: string, factor: number) => {
    const p = parseEquation(eq);
    return { p, factor };
  };

  it('alle Gleichungen lassen sich lesen', () => {
    for (const id of IDS) for (const k of ['anode', 'cathode', 'overall'] as const) expect(() => parseEquation(REACTIONS[id][k]), `${id}.${k}`).not.toThrow();
    for (const k of ['anode', 'cathode', 'overall'] as const) expect(() => parseEquation(ELECTROLYSIS[k])).not.toThrow();
    expect(count(REACTIONS.pem.overall, 1).factor).toBe(1);
  });

  it('Elektronen: abgegeben an der Anode = aufgenommen an der Kathode (mit Faktoren)', () => {
    const electrons = (eq: string) => {
      const m = eq.match(/(\d*)\s*e-/);
      return m ? Number(m[1] || 1) : 0;
    };
    for (const id of [...IDS, 'el'] as const) {
      const r = id === 'el' ? ELECTROLYSIS : REACTIONS[id];
      expect(electrons(r.anode) * r.factors[0], id).toBe(electrons(r.cathode) * r.factors[1]);
    }
  });

  it('PEM, alkalisch und Festoxid haben dieselbe Gesamtreaktion (nur der Zustand des Wassers unterscheidet sich)', () => {
    const strip = (s: string) => s.replace(/\((g|l|aq|s)\)/g, '');
    expect(strip(REACTIONS.pem.overall)).toBe(strip(REACTIONS.afc.overall));
    expect(strip(REACTIONS.pem.overall)).toBe(strip(REACTIONS.sofc.overall));
    expect(REACTIONS.sofc.overall).toContain('H2O(g)');
    expect(REACTIONS.dmfc.overall).toContain('CO2');
  });

  it('Elektrolyse ist die Umkehrung der PEM-Zelle', () => {
    expect(ELECTROLYSIS.overall).toBe('2 H2O(l) -> 2 H2(g) + O2(g)');
    expect(REACTIONS.pem.overall).toBe('2 H2(g) + O2(g) -> 2 H2O(l)');
  });

  it('Oxidationszahlen und wandernde Ionen', () => {
    expect(oxText('pem', 'anode', 'de')).toBe('H: 0 → +I (Oxidation)');
    expect(oxText('dmfc', 'anode', 'de')).toBe('C: −II → +IV (Oxidation)');
    expect(oxText('sofc', 'cathode', 'en')).toBe('O: 0 → −II (reduction)');
    expect(ionText('pem')).toBe('H⁺');
    expect(ionText('afc')).toBe('OH⁻');
    expect(ionText('sofc')).toBe('O²⁻');
    // Kationen wandern zum Pluspol, Anionen zum Minuspol
    expect(ionNote('pem', 'de')).toContain('vom Minuspol zum Pluspol');
    expect(ionNote('afc', 'de')).toContain('vom Pluspol zum Minuspol');
    expect(ionNote('sofc', 'en')).toContain('from the positive to the negative pole');
  });

  it('jedes Bauteil hat Namen und Erklärung in beiden Sprachen', () => {
    for (const id of IDS)
      for (const part of PART_IDS) {
        const p = partText(id, part);
        for (const lang of ['de', 'en'] as const) {
          expect(p.name[lang].length, `${id}.${part}`).toBeGreaterThan(3);
          expect(p.text[lang].length, `${id}.${part}`).toBeGreaterThan(10);
        }
      }
    expect(partText('afc', 'electrolyte').name.de).toContain('Kalilauge');
    expect(partText('sofc', 'electrolyte').text.de).toContain('O²⁻');
  });
});

/* ------------------------------------------------------------------ */
/* Teilchen                                                            */
/* ------------------------------------------------------------------ */

describe('Teilchen im Schnitt', () => {
  const expected: Record<FuelCellId, { H: number; O: number; C: number; charge: number }> = {
    pem: { H: 4, O: 2, C: 0, charge: 0 },
    afc: { H: 8, O: 6, C: 0, charge: -4 },
    sofc: { H: 4, O: 4, C: 0, charge: -4 },
    dmfc: { H: 12, O: 10, C: 2, charge: 0 },
  };

  it('Atome und Ladung bleiben zu jedem Zeitpunkt erhalten', () => {
    for (const id of IDS) {
      for (let k = 0; k < 200; k++) {
        const s = k / 200;
        const b = particleBalance(cycleParticles(id, s));
        expect(b, `${id} bei s = ${s}`).toEqual(expected[id]);
      }
    }
  });

  it('Elektronen laufen nur zwischen Oxidation und Reduktion durch den Draht', () => {
    for (const id of IDS) {
      const early = cycleParticles(id, 0.1).filter((p) => p.kind === 'e');
      const middle = cycleParticles(id, 0.42).filter((p) => p.kind === 'e');
      const late = cycleParticles(id, 0.85).filter((p) => p.kind === 'e');
      expect(early.length, id).toBe(0);
      expect(middle.length, id).toBe(id === 'dmfc' ? 12 : 4);
      expect(
        middle.some((p) => p.wire !== undefined),
        id,
      ).toBe(true);
      expect(late.length, id).toBe(0);
    }
  });

  it('das richtige Ion wandert, und zwar in die richtige Richtung', () => {
    const at = (id: FuelCellId, s: number, kind: string) => cycleParticles(id, s).filter((p) => p.kind === kind);
    const h1 = at('pem', 0.3, 'hplus')[0]!.u;
    const h2 = at('pem', 0.55, 'hplus')[0]!.u;
    expect(h2).toBeGreaterThan(h1);
    const o1 = at('sofc', 0.65, 'o2m')[0]!.u;
    const o2 = at('sofc', 0.95, 'o2m')[0]!.u;
    expect(o2).toBeLessThan(o1);
    expect(at('afc', 0.8, 'oh').length).toBe(4);
    expect(at('pem', 0.5, 'oh').length).toBe(0);
  });

  it('Wasser entsteht bei PEM an der Kathode, bei der alkalischen und der Festoxid-Zelle an der Anode', () => {
    const waterU = (id: FuelCellId) =>
      cycleParticles(id, 0.9)
        .filter((p) => p.kind === 'h2o')
        .map((p) => p.u);
    expect(Math.min(...waterU('pem'))).toBeGreaterThan(0.6);
    expect(Math.max(...waterU('sofc'))).toBeLessThan(0.4);
    expect(Math.max(...waterU('afc'))).toBeLessThan(0.4);
  });

  it('die Legende nennt die Teilchen, die vorkommen', () => {
    for (const id of IDS) {
      const kinds = new Set<string>();
      for (let k = 0; k < 50; k++) for (const p of cycleParticles(id, k / 50)) kinds.add(p.kind);
      for (const k of kinds) expect(legendKinds(id), `${id}: ${k}`).toContain(k);
    }
  });

  it('Gaszufuhr: füllt sich und leert sich stetig', () => {
    let s = 0;
    for (let i = 0; i < 60; i++) s = supplyStep(s, true, 0.1);
    expect(s).toBeGreaterThan(0.99);
    let d = 1;
    for (let i = 0; i < 20; i++) d = supplyStep(d, false, 0.1);
    expect(d).toBeLessThan(0.3);
    expect(d).toBeGreaterThan(0);
  });
});

/* ------------------------------------------------------------------ */
/* Kennlinie und Energie                                               */
/* ------------------------------------------------------------------ */

describe('Arbeitspunkt und Energiebilanz', () => {
  it('Temperatur bleibt im Bereich des Zelltyps', () => {
    expect(clampTemperature('pem', 800)).toBe(95);
    expect(clampTemperature('sofc', 20)).toBe(600);
    expect(conditions('sofc', 900).temperature).toBe(900);
  });

  it('Spannung sinkt mit dem Strom, Leistung hat ein Maximum vor dem Grenzstrom', () => {
    for (const id of IDS) {
      const c = conditions(id, FUEL_CELLS.find((f) => f.id === id)!.temperature);
      const jmax = maxCurrentDensity(id, c);
      let last = Infinity;
      for (let k = 0; k <= 10; k++) {
        const U = operatingPoint(id, (jmax * k) / 10, c).U;
        expect(U, `${id} k = ${k}`).toBeLessThanOrEqual(last + 1e-9);
        last = U;
      }
      expect(operatingPoint(id, jmax, c).U, id).toBeGreaterThan(0);
    }
  });

  it('PEM bei 80 °C und 0,7 V: etwa 47 % bezogen auf den Brennwert', () => {
    const c = conditions('pem', 80);
    let j = 0;
    while (operatingPoint('pem', j, c).U > 0.7) j += 0.001;
    const op = operatingPoint('pem', j, c);
    expect(op.etaHHV).toBeCloseTo(0.7 / 1.481, 2);
    expect(Math.round(op.etaHHV * 100)).toBe(47);
    expect(op.etaLHV).toBeGreaterThan(op.etaHHV);
    // Wärme = (U_th − U) · j
    expect(op.heat).toBeCloseTo((1.481 - op.U) * op.j, 2);
  });

  it('Luft statt Sauerstoff und weniger Druck senken die Spannung', () => {
    const pure = operatingPoint('pem', 0.8, conditions('pem', 80, 1, false)).U;
    const air = operatingPoint('pem', 0.8, conditions('pem', 80, 1, true)).U;
    const air3 = operatingPoint('pem', 0.8, conditions('pem', 80, 3, true)).U;
    expect(pure).toBeGreaterThan(air);
    expect(air3).toBeGreaterThan(air);
  });

  it('Energiebilanz bei 25 °C: 285,8 = 237,1 + 48,7 kJ/mol, höchstens 83 %', () => {
    const eb = energyBalance('pem', 25, 'hhv', 0);
    expect(eb.dH).toBeCloseTo(285.8, 0);
    expect(eb.dG).toBeCloseTo(237.1, 0);
    expect(eb.TdS).toBeCloseTo(48.7, 0);
    expect(eb.etaMax * 100).toBeCloseTo(83.0, 0);
    expect(eb.electric).toBe(0);
    expect(eb.heat).toBeCloseTo(eb.dH, 6);
  });

  it('Heizwert (Wasser gasförmig): 241,8 kJ/mol, höchstens 94,5 %', () => {
    const eb = energyBalance('pem', 25, 'lhv', 0.7);
    expect(eb.waterGas).toBe(true);
    expect(eb.dH).toBeCloseTo(241.8, 0);
    expect(eb.etaMax * 100).toBeCloseTo(94.5, 0);
    expect(eb.electric).toBeCloseTo((2 * 96485.33 * 0.7) / 1000, 1);
    expect(eb.electric + eb.heat).toBeCloseTo(eb.dH, 6);
  });

  it('elektrische Energie ist nie größer als |ΔG|', () => {
    const eb = energyBalance('pem', 25, 'hhv', 2);
    expect(eb.electric).toBeCloseTo(eb.dG, 6);
    expect(eb.eta).toBeCloseTo(eb.etaMax, 6);
  });

  it('Festoxid-Zelle bei 800 °C: höchstens 80,3 %, Carnot 72,2 %, gleich groß bei etwa 1000 °C', () => {
    const curves = efficiencyCurves('sofc');
    const at800 = curves.find((q) => q.T === 800)!;
    expect(at800.fc * 100).toBeCloseTo(80.3, 0);
    expect(at800.carnot * 100).toBeCloseTo(72.2, 0);
    const cross = curves.find((q) => q.carnot >= q.fc)!;
    expect(cross.T).toBeGreaterThan(900);
    expect(cross.T).toBeLessThan(1100);
    // Die Brennstoffzelle wird mit der Temperatur schlechter, Carnot besser
    expect(curves[0]!.fc).toBeGreaterThan(at800.fc);
    expect(curves[0]!.carnot).toBeLessThan(at800.carnot);
  });
});

/* ------------------------------------------------------------------ */
/* Stapel                                                              */
/* ------------------------------------------------------------------ */

describe('Stapel und Anwendungen', () => {
  const pem80 = conditions('pem', 80);

  it('Auto: 330 Zellen, 300 A → etwa 64 kW, 3,7 kg/h, 1,5 h mit 5,6 kg', () => {
    const st = stackState('pem', 330, 300, 300, 5.6, pem80);
    expect(st.j).toBeCloseTo(1, 6);
    expect(st.P / 1000).toBeCloseTo(64.5, -1);
    expect(st.fuelGH / 1000).toBeCloseTo(3.72, 1);
    expect(st.runtime).toBeCloseTo(1.5, 1);
    expect(st.U).toBeCloseTo(330 * st.cellU, 6);
    expect(st.overLimit).toBe(false);
  });

  it('Faraday: 37,6 mg Wasserstoff je Ampere und Stunde in einer Zelle', () => {
    const st = stackState('pem', 1, 4, 1, 0, pem80);
    expect(st.fuelGH * 1000).toBeCloseTo(37.6, 0);
    // Wasser: 9-mal so viel Masse wie Wasserstoff (18 : 2)
    expect(st.waterGH / st.fuelGH).toBeCloseTo(18.015 / 2.016, 3);
  });

  it('Methanol: sechs Elektronen je Molekül, CO₂ entsteht', () => {
    const st = stackState('dmfc', 1, 10, 1, 0, conditions('dmfc', 70));
    expect(st.fuelMol).toBeCloseTo(1 / (6 * 96485.33), 8);
    expect(st.co2Mol).toBeCloseTo(st.fuelMol, 10);
    expect(st.fuelLMin).toBe(0);
  });

  it('Zellen für 230 V bei 0,7 V: 329', () => {
    expect(cellsFor(230, 0.7)).toBe(329);
    expect(cellsFor(0.7, 0.7)).toBe(1);
  });

  it('zu viel Strom für die Fläche: Grenzstrom überschritten', () => {
    expect(stackState('pem', 10, 10, 100, 1, pem80).overLimit).toBe(true);
  });

  it('ohne Strom kein Verbrauch und unendliche Laufzeit', () => {
    const st = stackState('pem', 10, 10, 0, 1, pem80);
    expect(st.fuelGH).toBe(0);
    expect(st.runtime).toBe(Infinity);
  });

  it('Anwendungen haben plausible Werte und Bilder', () => {
    const images = Object.keys(def.images ?? {});
    for (const a of APPLICATIONS) {
      expect(images, a.id).toContain(a.image);
      const st = stackState('pem', a.cells, a.area, a.current, a.tank, pem80);
      expect(st.overLimit, a.id).toBe(false);
      expect(st.j, a.id).toBeLessThanOrEqual(1.2);
    }
    expect(application('gibt-es-nicht').id).toBe('school');
  });
});

/* ------------------------------------------------------------------ */
/* Kreislauf                                                           */
/* ------------------------------------------------------------------ */

describe('Kreislauf aus Elektrolyse und Brennstoffzelle', () => {
  it('Faraday: 0,3 A für 10 min ergeben etwa 22,8 mL Wasserstoff', () => {
    expect(0.3 * 600 * mlPerCoulomb(2)).toBeCloseTo(22.8, 1);
  });

  it('Speichern: doppelt so viel Wasserstoff wie Sauerstoff, Speicher läuft nicht über', () => {
    let s = startCycle();
    for (let i = 0; i < 100; i++) s = stepCycle(s, 'store', 1, 5);
    expect(s.h2).toBeCloseTo(KIT.storeML, 6);
    expect(s.o2).toBeCloseTo(KIT.storeML / 2, 6);
    expect(s.current).toBe(0);
  });

  it('weniger Sonne: langsamer, ohne Sonne gar nicht', () => {
    expect(cycleDuration('store', 0.5)).toBeCloseTo(2 * cycleDuration('store', 1), 6);
    expect(cycleDuration('store', 0)).toBe(Infinity);
    const s = stepCycle(startCycle(), 'store', 0, 100);
    expect(s.h2).toBe(0);
  });

  it('Nutzen: Speicher wird leer, Energie heraus kleiner als hinein', () => {
    let s = fullStore();
    const steps = Math.ceil(cycleDuration('use', 0) / 10) + 2;
    for (let i = 0; i < steps; i++) s = stepCycle(s, 'use', 0, 10);
    expect(s.h2).toBeCloseTo(0, 6);
    expect(s.current).toBe(0);
    expect(s.energyOut / s.energyIn).toBeCloseTo(roundTripEfficiency(), 3);
    expect(roundTripEfficiency()).toBeGreaterThan(0.4);
    expect(roundTripEfficiency()).toBeLessThan(0.6);
  });

  it('Schul-Brennstoffzelle liefert unter Last etwa 0,9 V', () => {
    const U = kitFuelCellVoltage(KIT.fuelCellCurrent);
    expect(U).toBeGreaterThan(0.8);
    expect(U).toBeLessThan(1.0);
  });

  it('Kette Strom → Wasserstoff → Strom im Großen: etwa 35 %', () => {
    expect(CHAIN.electrolyser * CHAIN.fuelCell).toBeCloseTo(0.35, 6);
    expect(CHAIN.battery).toBeGreaterThan(CHAIN.electrolyser * CHAIN.fuelCell);
  });
});

/* ------------------------------------------------------------------ */
/* Zeichnen (Texte)                                                    */
/* ------------------------------------------------------------------ */

describe('Zeichnen', () => {
  it('Schnitt: Pole, Rollen und Gase stehen dran; ohne Rollen keine Anode', () => {
    for (const id of IDS) {
      const r = recorder();
      const layout = drawCellScene(r.g, { box, theme, lang: 'de', id, phase: 0.4, supply: 1, load: 'motor', brightness: 1, motorAngle: 0, highlight: null, roles: true });
      expect(r.all(), id).toContain('Anode');
      expect(r.all(), id).toContain('Kathode');
      expect(Object.keys(layout.parts).length, id).toBeGreaterThanOrEqual(8);
      const q = recorder();
      drawCellScene(q.g, { box, theme, lang: 'en', id, phase: 0.4, supply: 0, load: 'lamp', brightness: 0, motorAngle: 0, highlight: 'electrolyte', roles: false });
      expect(q.all(), id).not.toContain('anode');
      expect(q.all(), id).toContain('off');
    }
  });

  it('Schnitt schmal: zweizeilige Pol-Beschriftung', () => {
    const r = recorder();
    drawCellScene(r.g, { box: { x: 0, y: 0, w: 330, h: 400 }, theme, lang: 'de', id: 'pem', phase: 0.3, supply: 1, load: 'motor', brightness: 1, motorAngle: 0, highlight: null, roles: true });
    expect(r.texts).toContain('Minuspol:');
    expect(r.texts).toContain('Anode (Oxidation)');
  });

  it('Reaktionskarte: Halbgleichungen, Oxidationszahlen, Bauteil', () => {
    const r = recorder();
    drawReactionCard(r.g, theme, box, { id: 'dmfc', lang: 'de', roles: true, ox: true, states: true, part: { name: 'Membran', text: 'Lässt nur H⁺ durch.' } });
    const all = r.all();
    expect(all).toContain('C: −II → +IV');
    expect(all).toContain('Membran');
    const e = recorder();
    drawReactionCard(e.g, theme, box, { id: 'pem', lang: 'de', electrolysis: true, roles: true, ox: false, states: false });
    expect(e.all()).toContain('Elektrolyseur');
    const h = recorder();
    drawReactionCard(h.g, theme, box, { id: 'pem', lang: 'de', roles: false, ox: true, states: false, hideEq: true });
    expect(h.all()).toContain('Gesamtreaktion');
    expect(h.all()).not.toContain('→');
    expect(h.all()).not.toContain('H⁺');
  });

  it('Verluste: alle Anteile, verdeckt ohne Zellspannung', () => {
    const op = operatingPoint('pem', 1, conditions('pem', 80));
    const r = recorder();
    drawLossBars(r.g, theme, box, { op, lang: 'de', hide: false, fmt, detail: true });
    expect(r.all()).toContain('Aktivierung');
    expect(r.all()).toContain('ohmscher Verlust');
    expect(r.all()).toContain(`Zellspannung U: ${fmt(op.U, 2)} V`);
    const h = recorder();
    drawLossBars(h.g, theme, box, { op, lang: 'de', hide: true, fmt, detail: true });
    expect(h.all()).not.toContain(`Zellspannung U: ${fmt(op.U, 2)} V`);
  });

  it('Energie: ΔH, ΔG, T·ΔS und Aufteilung; verdeckt mit Fragezeichen', () => {
    const eb = energyBalance('pem', 25, 'hhv', 0.7);
    const r = recorder();
    drawEnergyView(r.g, theme, box, { eb, id: 'pem', lang: 'de', T: 25, U: 0.7, hide: false, fmt });
    const all = r.all();
    expect(all).toContain('|ΔH| = 285,8 kJ');
    expect(all).toContain('|ΔG| = 237,1 kJ');
    expect(all).toMatch(/elektrisch/);
    const h = recorder();
    drawEnergyView(h.g, theme, box, { eb, id: 'pem', lang: 'en', T: 25, U: 0.7, hide: true, fmt });
    expect(h.all()).toContain('electrical: ?');
    expect(h.all()).toContain('|ΔG| = ?');
    expect(h.all()).toContain('max. ?');
    expect(h.all()).not.toContain('237,1');
  });

  it('Stapel: Rechenweg mit Faraday, verdeckte Leistung', () => {
    const app = application('car');
    const st = stackState('pem', 330, 300, 300, 5.6, conditions('pem', 80));
    const opts = {
      box,
      theme,
      lang: 'de' as const,
      id: 'pem' as const,
      app,
      state: st,
      cells: 330,
      area: 300,
      current: 300,
      tank: 5.6,
      tankLeft: 0.5,
      phase: 0,
      stackImg: null,
      tankImg: null,
      appImg: null,
      fmt,
      narrow: false,
    };
    const r = recorder();
    drawStackView(r.g, { ...opts, hide: false });
    expect(r.all()).toContain('Faraday');
    expect(r.all()).toContain('kW');
    const h = recorder();
    drawStackView(h.g, { ...opts, hide: true, narrow: true });
    expect(h.all()).toContain('P = ?');
  });

  it('Kreislauf: Speicher, Geräte und Energie', () => {
    const r = recorder();
    const layout = drawCycleView(r.g, { box, theme, lang: 'de', state: fullStore(), phase: 'use', sun: 1, time: 1, fanAngle: 0, solarImg: null, kitImg: null, fanImg: null, hide: false, fmt });
    expect(r.all()).toContain('Brennstoffzelle');
    expect(r.all()).toContain('30,0 mL');
    expect(layout.hits.map((h) => h.id).sort()).toEqual(['store', 'use']);
    const e = recorder();
    drawCycleEnergy(e.g, theme, box, { ...fullStore(), energyOut: 10 }, 'de', fmt, false);
    expect(e.all()).toContain('Elektrolyse');
  });
});

/* ------------------------------------------------------------------ */
/* Definition und Lernmaterial                                         */
/* ------------------------------------------------------------------ */

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  type Opt = { options: readonly { value: string }[] };
  const opts = (k: string) => (def.params.find((p) => p.key === k) as unknown as Opt).options.map((o) => o.value);

  it('fünf Ansichten, mindestens acht Beispiele, nur bekannte Schlüssel', () => {
    expect(opts('mode')).toEqual(['aufbau', 'kennlinie', 'energie', 'stapel', 'kreislauf']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Werte der Beispiele sind erlaubt', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of ['mode', 'fc', 'app', 'ph', 'basis', 'load', 'lvl']) if (typeof v[k] === 'string') expect(opts(k), `${p.id}.${k}`).toContain(v[k]);
    }
  });

  it('jedes Beispiel des Stapels passt zu seiner Anwendung', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      if (v.mode !== 'stapel' || typeof v.app !== 'string') continue;
      const a = application(v.app);
      expect(v.n, p.id).toBe(a.cells);
      expect(v.A, p.id).toBe(a.area);
      expect(v.I, p.id).toBe(a.current);
    }
  });

  const read = (lang: string) => readFileSync(`src/content/simulations/${lang}/brennstoffzelle.md`, 'utf8');

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und gültige Werte und sind gleich', () => {
    const links = (lang: string) => [...read(lang).matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    const de = links('de');
    expect(de.length).toBeGreaterThanOrEqual(24);
    expect(links('en')).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const [k, val] = part.split('=') as [string, string];
        if (k === '_hide') continue;
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
        if (['mode', 'fc', 'app', 'ph', 'basis', 'load', 'lvl', 'speed'].includes(k)) expect(opts(k), `${q}: ${k}`).toContain(val);
        if (['gas', 'air', 'roles', 'ox', 'num'].includes(k)) expect(['0', '1'], `${q}: ${k}`).toContain(val);
      }
    }
  });

  it('zwölf Aufgaben, die Hälfte auf erhöhtem Niveau', () => {
    const de = read('de');
    const en = read('en');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(12);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(12);
    expect(de.match(/\(Grundniveau\)/g)!.length).toBe(6);
    expect(de.match(/\(erhöhtes Niveau\)/g)!.length).toBe(6);
    expect(en.match(/\(higher level\)/g)!.length).toBe(6);
  });

  it('Lernmaterial nennt die Prüfwerte aus dem Steckbrief', () => {
    const de = read('de');
    for (const v of ['1,23 V', '1,48 V', '83 %', '37,6 mg', '22,8 mL']) expect(de, v).toContain(v);
  });
});
