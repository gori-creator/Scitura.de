/**
 * Tests der Simulation „Reaktionsgeschwindigkeit“: Schulversuche (Magnesium, Marmor,
 * Kreuz-Versuch), mittlere und momentane Geschwindigkeit, Geschwindigkeitsgesetze,
 * Anfangsgeschwindigkeitsmethode, lineare Auftragungen, Teilchenkasten, Aufgaben,
 * Texte und Lernmaterial. Prüfwerte von Hand gerechnet (Steckbrief
 * docs/chemie/steckbriefe/reaktionsgeschwindigkeit.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, parseEquation } from '../src/sim-core/chem';
import {
  C_CROSS,
  controlledFactors,
  CONC_SERIES,
  crossSeries,
  crossTime,
  EXP,
  EXPERIMENTS,
  expCurve,
  expK,
  expWindow,
  finalValue,
  halfLifeMarks,
  initialRate,
  initialRuns,
  instantRate,
  intervalRates,
  ION_EQUATIONS,
  kFromRun,
  kFromSlope,
  kUnit,
  LAW_IDS,
  LAWS,
  lawCurve,
  lawHalfLife,
  lawK,
  lawRate,
  lawStart,
  lawWindow,
  linearFit,
  meanRate,
  molarVolume,
  niceCeil,
  ordersFromRuns,
  plotPoints,
  PLOTS,
  PLOT_ORDER,
  reactantIndices,
  reactionRate,
  rgtFactor,
  sampleAt,
  TEMP_SERIES,
  totalOrder,
  transform,
  variant,
  type ExpSetup,
} from '../src/simulations/chemie/reaktionsgeschwindigkeit/model';
import { collisionRatio, effectiveFraction, expectedRatio, Reactor, scenarioOptions, SCENARIOS, solidSites, T_BASE, T_HOT } from '../src/simulations/chemie/reaktionsgeschwindigkeit/particles';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/reaktionsgeschwindigkeit/tasks';
import { STRINGS } from '../src/simulations/chemie/reaktionsgeschwindigkeit/strings';

const mg: ExpSetup = { exp: 'mg', c: 1, T: 20, grain: 'grob', m: 0.05 };
const marmor: ExpSetup = { exp: 'marmor', c: 1, T: 20, grain: 'grob', m: 0.05 };
const thio: ExpSetup = { exp: 'thio', c: 0.15, T: 20, grain: 'grob', m: 0 };

describe('Gleichungen', () => {
  it('alle Versuchs- und Ionengleichungen sind ausgeglichen', () => {
    for (const id of EXPERIMENTS) {
      expect(checkBalance(parseEquation(EXP[id].equation)).balanced, EXP[id].equation).toBe(true);
      expect(checkBalance(parseEquation(ION_EQUATIONS[id])).balanced, ION_EQUATIONS[id]).toBe(true);
    }
  });

  it('alle Reaktionen mit Geschwindigkeitsgesetz sind ausgeglichen', () => {
    for (const id of LAW_IDS) {
      expect(checkBalance(parseEquation(LAWS[id].equation)).balanced, LAWS[id].equation).toBe(true);
    }
  });

  it('Koeffizienten der Stoffliste passen zur Gleichung', () => {
    for (const id of LAW_IDS) {
      const r = LAWS[id];
      const eq = parseEquation(r.equation);
      const coeffs = [...eq.reactants.map((t) => -t.coefficient), ...eq.products.map((t) => t.coefficient)];
      expect(r.species.map((s) => s.nu), id).toEqual(coeffs);
      // Ordnungen nur für Edukte
      for (const j of Object.keys(r.orders)) expect(r.species[Number(j)]!.nu).toBeLessThan(0);
    }
  });
});

describe('Schulversuche (Prüfwerte 1–5)', () => {
  it('molares Gasvolumen bei 20 °C: 24,06 L/mol', () => {
    expect(molarVolume()).toBeCloseTo(24.06, 2);
  });

  it('Magnesium: 0,05 g ergeben 49,5 mL Wasserstoff, unabhängig von c und T', () => {
    expect(finalValue(mg)).toBeCloseTo(49.5, 1);
    expect(finalValue({ ...mg, c: 2, T: 40 })).toBeCloseTo(49.5, 1);
    const curve = expCurve(mg, expWindow(mg));
    expect(curve[curve.length - 1]!.x).toBeGreaterThan(0.98 * 49.5);
    expect(curve[curve.length - 1]!.x).toBeLessThanOrEqual(49.5 + 1e-6);
  });

  it('Magnesium: Säure bleibt im Überschuss (Bilanz H⁺)', () => {
    const curve = expCurve({ ...mg, m: 0.08, c: 0.5 }, 3600);
    const last = curve[curve.length - 1]!;
    const nMg = 0.08 / 24.305;
    // verbrauchtes HCl = 2 · n(Mg)
    expect((0.5 - last.c) * 0.05).toBeCloseTo(2 * nMg, 4);
  });

  it('Marmor: Massenabnahme 1,100 g bei 50 mL Salzsäure (1 mol/L)', () => {
    expect(finalValue(marmor)).toBeCloseTo(1.1, 2);
  });

  it('Marmor: k = ln 2/150 s, v₀ = 4,62 mmol/(L·s), mittlere Geschwindigkeit 0–150 s = 3,33 mmol/(L·s)', () => {
    expect(expK(marmor)).toBeCloseTo(0.004621, 5);
    const curve = expCurve(marmor, 300, 300);
    const c150 = sampleAt(curve, 150, (s) => s.c);
    expect(c150).toBeCloseTo(0.5, 3);
    expect(((1 - c150) / 150) * 1000).toBeCloseTo(3.33, 2);
    // v₀ der Massenabnahme: k·c₀·V·M/2
    expect(initialRate(marmor)).toBeCloseTo((0.004621 * 0.05 * 44.01) / 2, 5);
  });

  it('RGT-Regel über Arrhenius: Faktor 1,97 (50 kJ/mol) und 2,11 (55 kJ/mol)', () => {
    expect(rgtFactor(50, 20)).toBeCloseTo(1.97, 2);
    expect(rgtFactor(55, 20)).toBeCloseTo(2.105, 3);
    expect(expK({ ...marmor, T: 30 }) / expK(marmor)).toBeCloseTo(1.97, 2);
  });

  it('Kreuz-Versuch: 19,9 s bei 0,15 mol/L und 107 s bei 0,03 mol/L', () => {
    expect(crossTime(0.15, 20)).toBeCloseTo(19.9, 1);
    expect(crossTime(0.03, 20)).toBeCloseTo(107.2, 0);
    expect(crossTime(C_CROSS, 20)).toBe(Infinity);
  });

  it('Kreuz-Versuch: 1/t steigt fast proportional zu c, t sinkt mit der Temperatur', () => {
    const sc = crossSeries('c', 0.1, 20);
    expect(sc.map((p) => p.c)).toEqual(CONC_SERIES);
    const inv = sc.map((p) => 1 / p.t / p.c);
    // nahezu proportional: Abweichung < 10 %
    expect(Math.max(...inv) / Math.min(...inv)).toBeLessThan(1.1);
    const st = crossSeries('T', 0.1, 20);
    expect(st.map((p) => p.T)).toEqual(TEMP_SERIES);
    for (let i = 1; i < st.length; i++) expect(st[i]!.t).toBeLessThan(st[i - 1]!.t);
  });

  it('feiner zerteilt und höhere Konzentration: schneller, Endwert gleich', () => {
    for (const base of [mg, marmor]) {
      const fine = { ...base, grain: 'fein' as const };
      expect(initialRate(fine)).toBeCloseTo(12 * initialRate(base), 8);
      expect(finalValue(fine)).toBeCloseTo(finalValue(base), 8);
    }
    expect(initialRate({ ...mg, c: 2 })).toBeCloseTo(2 * initialRate(mg), 8);
    expect(finalValue({ ...mg, c: 2 })).toBeCloseTo(finalValue(mg), 8);
  });

  it('Messkurven steigen monoton und Zeitfenster sind „schön“', () => {
    for (const s of [mg, marmor, thio]) {
      const curve = expCurve(s, expWindow(s));
      for (let i = 1; i < curve.length; i++) expect(curve[i]!.x).toBeGreaterThanOrEqual(curve[i - 1]!.x - 1e-12);
    }
    expect(niceCeil(173)).toBe(200);
    expect(niceCeil(26)).toBe(30);
    expect(niceCeil(0.7)).toBeCloseTo(0.8, 10);
    expect(sampleAt([{ t: 0, v: 0 }, { t: 2, v: 4 }], 1, (p) => p.v)).toBe(2);
  });

  it('Vergleichsversuch ändert genau einen Faktor', () => {
    const v = variant(mg, 'c', { c: 2, T: 40, grain: 'fein' })!;
    expect(controlledFactors(mg, v)).toEqual(['T', 'grain', 'm']);
    const vT = variant(marmor, 'T', { c: 2, T: 40, grain: 'fein' })!;
    expect(controlledFactors(marmor, vT)).toEqual(['c', 'grain']);
    expect(variant(thio, 'grain', { c: 2, T: 40, grain: 'fein' })).toBeNull();
    expect(variant(mg, 'none', { c: 2, T: 40, grain: 'fein' })).toBeNull();
  });
});

describe('mittlere und momentane Geschwindigkeit (Prüfwert 6)', () => {
  const r = LAWS.n2o5;
  const curve = lawCurve(r, lawStart(r), 80, 800);

  it('t½ = 18,6 min, nach 10 min c = 0,689 mol/L', () => {
    expect(lawHalfLife(r, 1)).toBeCloseTo(18.63, 1);
    expect(sampleAt(curve, 10, (s) => s.c[0]!)).toBeCloseTo(0.6894, 3);
  });

  it('mittlere Geschwindigkeit 0–10 min: −0,0311 (N₂O₅), 0,0622 (NO₂), 0,0156 (O₂)', () => {
    expect(meanRate(curve, 0, 0, 10)).toBeCloseTo(-0.0311, 4);
    expect(meanRate(curve, 1, 0, 10)).toBeCloseTo(0.0621, 3);
    expect(meanRate(curve, 2, 0, 10)).toBeCloseTo(0.01553, 4);
  });

  it('Reaktionsgeschwindigkeit (1/ν)·Δc/Δt ist für jeden Stoff gleich', () => {
    const vs = r.species.map((_, i) => reactionRate(r, i, meanRate(curve, i, 0, 10)));
    for (const v of vs) expect(v).toBeCloseTo(vs[0]!, 5);
    expect(vs[0]).toBeCloseTo(0.01553, 4);
  });

  it('Stoffbilanz: N-Atome bleiben erhalten', () => {
    for (const s of curve.filter((_, i) => i % 100 === 0)) {
      expect(2 * s.c[0]! + s.c[1]!).toBeCloseTo(2, 6);
      expect(s.c[2]!).toBeCloseTo((1 - s.c[0]!) / 2, 6);
    }
  });

  it('Tangente: momentane Geschwindigkeit = −k·c', () => {
    expect(instantRate(r, curve, 0, 0)).toBeCloseTo(-0.0372, 4);
    expect(instantRate(r, curve, 0, 10)).toBeCloseTo(-0.0372 * 0.6894, 4);
  });

  it('Abschnitte gleicher Länge: Geschwindigkeit nimmt ab', () => {
    const parts = intervalRates(curve, 80, 5);
    expect(parts).toHaveLength(5);
    for (let i = 1; i < parts.length; i++) expect(Math.abs(parts[i]!.v)).toBeLessThan(Math.abs(parts[i - 1]!.v));
    // 1. Ordnung: gleiche Abschnitte → gleicher Faktor
    const f1 = parts[1]!.v / parts[0]!.v;
    const f2 = parts[2]!.v / parts[1]!.v;
    expect(f1).toBeCloseTo(f2, 3);
  });
});

describe('Geschwindigkeitsgesetze (Prüfwerte 7–8)', () => {
  it('Gesamtordnungen und Edukte', () => {
    expect(LAW_IDS.map((id) => totalOrder(LAWS[id]))).toEqual([1, 2, 2, 1, 0]);
    expect(reactantIndices(LAWS.ester)).toEqual([0, 1]);
    expect(reactantIndices(LAWS.no2)).toEqual([0]);
  });

  it('Esterverseifung: v₀ = 2,64 mmol/(L·min), Ester doppelt 5,28, beide doppelt 10,56', () => {
    const runs = initialRuns(LAWS.ester, 0.02);
    expect(runs.map((x) => x.v * 1000)).toEqual([2.64, 5.28, 5.28, 10.56].map((x) => expect.closeTo(x, 6)));
    expect(ordersFromRuns(runs)).toEqual([expect.closeTo(1, 8), expect.closeTo(1, 8)]);
    expect(kFromRun(runs[0]!, [1, 1])).toBeCloseTo(6.6, 8);
  });

  it('Esterverseifung: t½ = 1/(k·c₀) = 7,58 min', () => {
    expect(lawHalfLife(LAWS.ester, 0.02)).toBeCloseTo(7.58, 2);
    const curve = lawCurve(LAWS.ester, lawStart(LAWS.ester), 40, 400);
    expect(sampleAt(curve, 7.576, (s) => s.c[0]!)).toBeCloseTo(0.01, 4);
  });

  it('tert-Butylchlorid: Ordnung 0 bezüglich OH⁻', () => {
    const runs = initialRuns(LAWS.tbucl, 0.1);
    expect(ordersFromRuns(runs).map((o) => Math.round(o))).toEqual([1, 0]);
    expect(runs[0]!.v).toBeCloseTo(0.00693, 6);
  });

  it('Ordnung 0: t½ = c₀/(2k) = 12,5 min, nach 25 min verbraucht', () => {
    const r = LAWS.nh3;
    expect(lawHalfLife(r, 0.1)).toBeCloseTo(12.5, 8);
    const curve = lawCurve(r, lawStart(r), 40, 400);
    expect(sampleAt(curve, 12.5, (s) => s.c[0]!)).toBeCloseTo(0.05, 4);
    expect(sampleAt(curve, 30, (s) => s.c[0]!)).toBeCloseTo(0, 6);
    expect(lawRate(r, [0])).toBe(0);
    expect(lawRate(r, [0.08])).toBeCloseTo(0.004, 10);
  });

  it('2. Ordnung (NO₂): Halbwertszeit verdoppelt sich', () => {
    const r = LAWS.no2;
    const curve = lawCurve(r, lawStart(r), lawWindow(r, r.c0), 600);
    const marks = halfLifeMarks(curve, 2);
    expect(marks).toHaveLength(2);
    expect(marks[1]! - marks[0]!).toBeCloseTo(2 * marks[0]!, 0);
    expect(marks[0]).toBeCloseTo(lawHalfLife(r, r.c0), 1);
  });

  it('Temperatur: k steigt nach Arrhenius', () => {
    expect(lawK(LAWS.ester, 0)).toBe(LAWS.ester.k);
    expect(lawK(LAWS.ester, 10) / LAWS.ester.k).toBeGreaterThan(1.5);
    expect(lawK(LAWS.ester, -10)).toBeLessThan(LAWS.ester.k);
  });

  it('Einheiten von k', () => {
    expect(kUnit(0, 'de')).toBe('mol/(L·min)');
    expect(kUnit(1, 'de')).toBe('1/min');
    expect(kUnit(2, 'de')).toBe('L/(mol·min)');
  });
});

describe('lineare Auftragungen', () => {
  it('Reihenfolge und Umrechnung', () => {
    expect(PLOTS.map((p) => PLOT_ORDER[p])).toEqual([0, 1, 2]);
    expect(transform('c', 0.5)).toBe(0.5);
    expect(transform('ln', Math.E)).toBeCloseTo(1, 12);
    expect(transform('inv', 4)).toBe(0.25);
  });

  it('je Ordnung ist genau eine Auftragung eine Gerade', () => {
    for (const id of ['nh3', 'n2o5', 'no2'] as const) {
      const r = LAWS[id];
      const tEnd = id === 'nh3' ? 20 : lawWindow(r, r.c0);
      const curve = lawCurve(r, lawStart(r), tEnd, 400);
      const fits = PLOTS.map((p) => linearFit(plotPoints(curve, p, 9, tEnd)));
      const best = fits.findIndex((f) => f.r2 > 0.9999);
      expect(best, id).toBe(totalOrder(r));
      expect(kFromSlope(PLOTS[best]!, fits[best]!.b)).toBeCloseTo(r.k, 3);
      for (let j = 0; j < 3; j++) if (j !== best) expect(fits[j]!.r2).toBeLessThan(0.99);
    }
  });

  it('Ausgleichsgerade durch exakte Punkte', () => {
    const f = linearFit([[0, 1], [1, 3], [2, 5]]);
    expect(f.a).toBeCloseTo(1, 12);
    expect(f.b).toBeCloseTo(2, 12);
    expect(f.r2).toBeCloseTo(1, 12);
  });
});

describe('Teilchenkasten', () => {
  it('Anteil wirksamer Stöße und Stoßzahl steigen mit T', () => {
    expect(effectiveFraction(T_BASE)).toBeCloseTo(Math.exp(-3), 10);
    expect(effectiveFraction(T_HOT)).toBeCloseTo(Math.exp(-2), 10);
    expect(collisionRatio(T_BASE, T_HOT)).toBeCloseTo(Math.sqrt(1.5), 10);
    expect(expectedRatio('temp')).toBeCloseTo(Math.sqrt(1.5) * Math.E, 8);
    expect(expectedRatio('konz')).toBe(2);
  });

  it('Feststoff: vier kleine Blöcke haben zusammen doppelten Umfang', () => {
    expect(solidSites(1)).toHaveLength(16);
    expect(solidSites(4)).toHaveLength(16);
  });

  it('Teilchenbilanz: A + Produkt bleibt erhalten', () => {
    for (const sc of SCENARIOS) {
      for (const o of scenarioOptions(sc)) {
        const rx = new Reactor(o);
        const a0 = rx.count(0);
        const b0 = rx.count(1);
        for (let i = 0; i < 300; i++) rx.step(1 / 60);
        expect(rx.count(0) + rx.count(2), sc).toBe(a0);
        expect(rx.count(1) + rx.count(2), sc).toBe(b0);
        expect(rx.effective).toBe(rx.count(2));
        expect(rx.effective).toBeLessThanOrEqual(rx.collisions);
      }
    }
  });

  it('geänderter Faktor beschleunigt die Reaktion (über mehrere Startwerte gemittelt)', () => {
    for (const sc of SCENARIOS) {
      let left = 0;
      let right = 0;
      for (let seed = 1; seed <= 4; seed++) {
        const [a, b] = scenarioOptions(sc, seed * 11).map((o) => new Reactor(o));
        for (let i = 0; i < 600; i++) {
          a!.step(1 / 60);
          b!.step(1 / 60);
        }
        left += a!.count(2);
        right += b!.count(2);
      }
      expect(right, sc).toBeGreaterThan(left);
    }
  });

  it('Verlauf der Produktteilchen wird alle 0,25 s aufgezeichnet', () => {
    const rx = new Reactor(scenarioOptions('temp')[1]);
    for (let i = 0; i < 120; i++) rx.step(1 / 60);
    expect(rx.history.length).toBeGreaterThanOrEqual(8);
    expect(rx.history[1]![0]).toBeCloseTo(0.25, 6);
  });
});

describe('Aufgaben', () => {
  it('14 Arten, zwei Niveaus, Lösungen werden erkannt', () => {
    const kinds = new Set<number>();
    for (let n = 1; n <= 2 * TASK_COUNT; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      expect(t.level).toBe(t.kind <= 7 ? 'basic' : 'advanced');
      expect(t.question.de.length).toBeGreaterThan(20);
      expect(t.question.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(5);
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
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
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(t.question.de, t.question.de).not.toMatch(/\d\.\d/);
      expect(t.question.en, t.question.en).not.toMatch(/\d,\d/);
      expect(t.question.de).not.toMatch(/ -\d/);
    }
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

  it('Lernmaterial DE und EN vorhanden, mit Fehlvorstellungen und Links in die Simulation', () => {
    for (const lang of ['de', 'en'] as const) {
      const md = readFileSync(`src/content/simulations/${lang}/reaktionsgeschwindigkeit.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThan(lang === 'de' ? 125 : 100);
      expect(md).toMatch(/mode=gesetz/);
      expect(md).toMatch(/mode=teilchen/);
      expect(md).not.toMatch(/nums=(true|false)|show=(true|false)|hl=(true|false)/);
    }
  });
});
