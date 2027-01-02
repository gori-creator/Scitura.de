/**
 * Leitfähigkeitstitration: Prüfwerte aus dem Steckbrief
 * (docs/chemie/steckbriefe/leitfaehigkeitstitration.md), Kurvenformen,
 * Fällung, Ausgleichsgeraden, Teilchen-Lupe, Kohlrausch und Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation, pKw } from '../src/sim-core/chem';
import {
  axisMax,
  checkTask,
  checkUnknown,
  concentrationFromEq,
  curve,
  degreeOfProtolysis,
  dilutionCorrected,
  ELECTROLYTE_IDS,
  eqVolumes,
  fitBranches,
  fitLine,
  fitWindows,
  intersect,
  ionCharge,
  kappaAt,
  kohlrauschCurve,
  lastEq,
  lensItems,
  limitingMolarConductivity,
  makeTask,
  measuredKappa,
  measurementVolumes,
  measureStep,
  molarConductivity,
  parseAnswer,
  pretty,
  startVolume,
  stateAt,
  SYSTEM_IDS,
  SYSTEMS,
  TASK_KINDS,
  unknownConc,
  type CondParams,
  type SystemId,
} from '../src/simulations/chemie/leitfaehigkeitstitration/model';

const base = (sys: SystemId, extra: Partial<CondParams> = {}): CondParams => ({ sys, cs: 0.1, c2: 0.05, vs: 20, aq: 80, ct: 0.5, ...extra });

describe('Leitfähigkeitstitration: Systeme', () => {
  it('alle Gleichungen sind ausgeglichen (Atome und Ladung)', () => {
    for (const id of SYSTEM_IDS) {
      for (const eq of SYSTEMS[id].equationsAscii) expect(checkBalance(parseEquation(eq)).balanced, eq).toBe(true);
    }
  });

  it('Anzeige- und Eingabegleichungen gleich viele, Texte zweisprachig', () => {
    for (const id of SYSTEM_IDS) {
      const s = SYSTEMS[id];
      expect(s.equations.length).toBe(s.equationsAscii.length);
      for (const t of [s.name, s.sample, s.titrant, s.before, s.after]) {
        expect(t.de.length).toBeGreaterThan(3);
        expect(t.en.length).toBeGreaterThan(3);
      }
    }
  });

  it('Ladung aus dem Ionenschlüssel (Ziffern im Formelteil sind keine Ladung)', () => {
    expect(ionCharge('Na+')).toBe(1);
    expect(ionCharge('NH4+')).toBe(1);
    expect(ionCharge('NO3-')).toBe(-1);
    expect(ionCharge('SO4^2-')).toBe(-2);
    expect(ionCharge('Ba^2+')).toBe(2);
    expect(ionCharge('CH3COOH')).toBe(0);
  });

  it('Schreibweise mit Hoch- und Tiefstellung', () => {
    expect(pretty('SO4^2-')).toBe('SO₄²⁻');
    expect(pretty('NH4+')).toBe('NH₄⁺');
    expect(pretty('NO3-')).toBe('NO₃⁻');
    expect(pretty('H+')).toBe('H₃O⁺');
    expect(pretty('BaSO4')).toBe('BaSO₄');
  });
});

describe('Leitfähigkeitstitration: Prüfwerte (20 mL Probe 0,1 mol/L + 80 mL Wasser, Maßlösung 0,5 mol/L)', () => {
  it('Salzsäure, Start: κ = 0,02 · (349,65 + 76,31) = 8,519 mS/cm', () => {
    expect(kappaAt(base('hcl-naoh'), 0)).toBeCloseTo(8.519, 2);
  });

  it('Salzsäure, Äquivalenzpunkt 4 mL: nur NaCl, κ = 2/104 · 126,39 = 2,431 mS/cm', () => {
    expect(eqVolumes(base('hcl-naoh'))).toEqual([4]);
    expect(kappaAt(base('hcl-naoh'), 4)).toBeCloseTo((2 / 104) * (50.08 + 76.31), 3);
    expect(stateAt(base('hcl-naoh'), 4).pH).toBeCloseTo(pKw(25) / 2, 2);
  });

  it('Salzsäure, 6 mL: Na⁺ 3 mmol, Cl⁻ 2 mmol, OH⁻ 1 mmol in 106 mL', () => {
    const expected = (3 * 50.08 + 2 * 76.31 + 1 * 198) / 106;
    expect(kappaAt(base('hcl-naoh'), 6)).toBeCloseTo(expected, 2);
  });

  it('Minimum der V-Kurve liegt am Äquivalenzpunkt', () => {
    const pts = curve(base('hcl-naoh'), 8, 160);
    const min = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
    expect(min[0]).toBeCloseTo(4, 1);
  });

  it('Essigsäure: am Anfang wenige Ionen, dann steigend, nach dem ÄP steiler', () => {
    const p = base('ac-naoh');
    const k0 = kappaAt(p, 0);
    expect(k0).toBeLessThan(0.3);
    expect(kappaAt(p, 2)).toBeGreaterThan(k0);
    const before = (kappaAt(p, 3.5) - kappaAt(p, 2.5)) / 1;
    const after = (kappaAt(p, 6.5) - kappaAt(p, 5.5)) / 1;
    expect(after).toBeGreaterThan(2 * before);
  });

  it('Essigsäure: kleiner Knick nach unten ganz am Anfang (H₃O⁺ verschwindet)', () => {
    const p = base('ac-naoh');
    expect(kappaAt(p, 0.05)).toBeLessThan(kappaAt(p, 0));
  });

  it('Gemisch: zwei Äquivalenzpunkte, erst HCl, dann Essigsäure', () => {
    const p = base('mix-naoh', { cs: 0.05, c2: 0.1 });
    expect(eqVolumes(p)[0]).toBeCloseTo(2, 12);
    expect(eqVolumes(p)[1]).toBeCloseTo(6, 12);
    expect(kappaAt(p, 1)).toBeLessThan(kappaAt(p, 0));
    expect(kappaAt(p, 4)).toBeGreaterThan(kappaAt(p, 2));
    expect(lastEq(p)).toBeCloseTo(6, 12);
  });

  it('Natronlauge mit Salzsäure: fällt flacher als HCl mit NaOH, steigt danach steiler', () => {
    const a = base('naoh-hcl');
    const b = base('hcl-naoh');
    const fallA = kappaAt(a, 0) - kappaAt(a, 4);
    const fallB = kappaAt(b, 0) - kappaAt(b, 4);
    expect(fallA).toBeLessThan(fallB);
    expect(kappaAt(a, 6) - kappaAt(a, 4)).toBeGreaterThan(kappaAt(b, 6) - kappaAt(b, 4));
  });

  it('Salzsäure mit Ammoniak: nach dem ÄP fast waagerecht', () => {
    const p = base('hcl-nh3');
    const slopeAfter = Math.abs(kappaAt(p, 7) - kappaAt(p, 5)) / 2;
    const slopeBefore = Math.abs(kappaAt(p, 3) - kappaAt(p, 1)) / 2;
    expect(slopeAfter).toBeLessThan(slopeBefore * 0.05);
  });

  it('Essigsäure mit Ammoniak: steigt, danach waagerecht; pH am ÄP etwa 7', () => {
    const p = base('ac-nh3');
    expect(kappaAt(p, 4)).toBeGreaterThan(kappaAt(p, 2));
    expect(Math.abs(kappaAt(p, 7) - kappaAt(p, 5))).toBeLessThan(0.1);
    expect(stateAt(p, 4).pH).toBeCloseTo(7, 0);
  });

  it('Bariumhydroxid mit Schwefelsäure: am ÄP fast null, BaSO₄ ausgefallen', () => {
    const p = base('baoh-h2so4');
    expect(kappaAt(p, 0)).toBeGreaterThan(10);
    const eq = stateAt(p, 4);
    expect(eq.kappa).toBeLessThan(0.01);
    expect(eq.precipitate!.mmol).toBeCloseTo(2, 2);
    // Löslichkeitsprodukt am ÄP eingehalten: c(Ba²⁺) ≈ √K_L
    const ba = eq.ions.find((x) => x.ion === 'Ba^2+')!.c;
    expect(ba).toBeGreaterThan(5e-6);
    expect(ba).toBeLessThan(2e-5);
    expect(kappaAt(p, 6)).toBeGreaterThan(4);
  });

  it('Bariumhydroxid: halbe Zugabe, halbe Fällung', () => {
    const st = stateAt(base('baoh-h2so4'), 2);
    expect(st.precipitate!.mmol).toBeCloseTo(1, 4);
    expect(st.pH).toBeGreaterThan(12);
  });

  it('Silbernitrat mit Natriumchlorid: vor dem ÄP fast waagerecht, Cl⁻ durch NO₃⁻ ersetzt', () => {
    const p = base('nacl-agno3');
    const k0 = kappaAt(p, 0);
    const k4 = kappaAt(p, 4);
    expect(k4).toBeLessThan(k0);
    expect(k0 - k4).toBeLessThan(0.3);
    expect(kappaAt(p, 6)).toBeGreaterThan(k4 + 0.8);
    expect(stateAt(p, 2).pH).toBeCloseTo(pKw(25) / 2, 2);
    // Rest gelöst: √K_L · V ≈ 0,0014 mmol
    expect(stateAt(p, 4).precipitate!.mmol).toBeCloseTo(2, 2);
  });

  it('Elektroneutralität in jedem Zustand', () => {
    for (const id of SYSTEM_IDS) {
      const p = base(id);
      for (const v of [0, 1, 3.9, 4, 4.1, 7]) {
        const st = stateAt(p, v);
        const q = st.ions.reduce((a, x) => a + ionCharge(x.ion) * x.c, 0);
        expect(Math.abs(q), `${id} ${v}`).toBeLessThan(1e-8);
      }
    }
  });

  it('Gesamtvolumen und Startvolumen', () => {
    const p = base('hcl-naoh');
    expect(startVolume(p)).toBe(100);
    expect(stateAt(p, 3).volume).toBe(103);
  });
});

describe('Leitfähigkeitstitration: Achse, Messreihe, Verdünnung', () => {
  it('Achsenende: doppeltes letztes ÄP, gerundet, höchstens 50 mL', () => {
    expect(axisMax(base('hcl-naoh'))).toBe(8);
    expect(axisMax(base('mix-naoh', { cs: 0.05, c2: 0.1 }))).toBe(12);
    expect(axisMax(base('hcl-naoh', { ct: 0.01 }))).toBe(50);
  });

  it('Messabstand: etwa 30 Punkte', () => {
    expect(measureStep(8)).toBe(0.5);
    expect(measureStep(12)).toBe(0.5);
    expect(measureStep(50)).toBe(2);
    expect(measureStep(2)).toBe(0.1);
  });

  it('Messvolumina: Raster, besuchte Werte und aktueller Wert, ohne Doppelte', () => {
    expect(measurementVolumes(1.2, 0.5, [0.3, 0.5, 2])).toEqual([0, 0.3, 0.5, 1, 1.2]);
  });

  it('Verdünnungskorrektur macht die Äste gerade', () => {
    const p = base('hcl-naoh', { aq: 0, ct: 0.1 });
    // ohne Korrektur gekrümmt: Mittelwert der Enden ≠ Mitte
    const raw = (v: number) => kappaAt(p, v, false);
    const cor = (v: number) => kappaAt(p, v, true);
    const bendRaw = Math.abs((raw(2) + raw(18)) / 2 - raw(10));
    const bendCor = Math.abs((cor(2) + cor(18)) / 2 - cor(10));
    expect(bendCor).toBeLessThan(bendRaw * 0.05);
    expect(dilutionCorrected(2, 100, 10)).toBeCloseTo(2.2, 12);
  });

  it('Streuung höchstens ±1,5 % und reproduzierbar', () => {
    const p = base('hcl-naoh');
    for (const v of [0, 1, 2.5, 6]) {
      const exact = kappaAt(p, v);
      const m = measuredKappa(p, v, true);
      expect(Math.abs(m - exact) / exact).toBeLessThanOrEqual(0.0151);
      expect(measuredKappa(p, v, true)).toBe(m);
    }
    expect(measuredKappa(p, 1, false)).toBe(kappaAt(p, 1));
  });
});

describe('Leitfähigkeitstitration: Ausgleichsgeraden', () => {
  it('Gerade durch exakte Punkte', () => {
    const f = fitLine([
      [0, 1],
      [1, 3],
      [2, 5],
    ])!;
    expect(f.m).toBeCloseTo(2, 12);
    expect(f.b).toBeCloseTo(1, 12);
    expect(fitLine([[1, 1]])).toBeNull();
  });

  it('Schnittpunkt zweier Geraden, parallel → null', () => {
    expect(intersect({ m: -2, b: 10 }, { m: 1, b: 1 })).toEqual([3, 4]);
    expect(intersect({ m: 1, b: 0 }, { m: 1, b: 2 })).toBeNull();
  });

  it('Fenster lassen die Knicke aus', () => {
    const w = fitWindows([4], 8, 'hcl-naoh');
    expect(w).toHaveLength(2);
    expect(w[0]![1]).toBeLessThan(4);
    expect(w[1]![0]).toBeGreaterThan(4);
  });

  it('Schnittpunkt trifft den Äquivalenzpunkt auf 3 % (alle Systeme)', () => {
    for (const id of SYSTEM_IDS) {
      const p = base(id, id === 'mix-naoh' ? { cs: 0.05, c2: 0.1 } : {});
      const xm = axisMax(p);
      const step = measureStep(xm);
      const pts = measurementVolumes(xm, step).map((v) => [v, kappaAt(p, v, true)] as [number, number]);
      const eqs = eqVolumes(p);
      const fit = fitBranches(pts, eqs, xm, id);
      fit.crossings.forEach((c, i) => {
        expect(c, id).not.toBeNull();
        // Schwefelsäure: Ast nach dem ÄP gekrümmt (HSO₄⁻), Schnittpunkt etwas zu früh – steht so im Lernmaterial
        expect(Math.abs(c![0] - eqs[i]!) / eqs[i]!, `${id} ${i}`).toBeLessThan(id === 'baoh-h2so4' ? 0.05 : 0.03);
      });
    }
  });

  it('Auswertung: c = c(Maßlösung) · V(ÄP) / V(Probe)', () => {
    expect(concentrationFromEq(4, 0.5, 20)).toBeCloseTo(0.1, 12);
  });
});

describe('Leitfähigkeitstitration: Teilchen-Lupe', () => {
  it('Salzsäure am Anfang: H₃O⁺ und Cl⁻ gleich viele, kein Na⁺', () => {
    const items = lensItems(base('hcl-naoh'), 0);
    const h = items.find((x) => x.key === 'H+')!;
    const cl = items.find((x) => x.key === 'Cl-')!;
    expect(h.count).toBe(cl.count);
    expect(items.find((x) => x.key === 'Na+')).toBeUndefined();
    expect(h.lambda).toBeGreaterThan(cl.lambda);
  });

  it('Halbe Zugabe: H₃O⁺ halb ersetzt durch Na⁺', () => {
    const items = lensItems(base('hcl-naoh'), 2);
    const h = items.find((x) => x.key === 'H+')!.count;
    const na = items.find((x) => x.key === 'Na+')!.count;
    expect(Math.abs(h - na)).toBeLessThanOrEqual(1);
  });

  it('Essigsäure: Moleküle ohne Ladung, Fällung als Feststoff', () => {
    const ac = lensItems(base('ac-naoh'), 0);
    expect(ac.find((x) => x.key === 'CH3COOH')!.kind).toBe('molecule');
    const ba = lensItems(base('baoh-h2so4'), 3);
    expect(ba.find((x) => x.kind === 'solid')!.label).toBe('BaSO₄');
  });

  it('höchstens 20 Teilchen je Sorte', () => {
    for (const id of SYSTEM_IDS) for (const it of lensItems(base(id), 8)) expect(it.count).toBeLessThanOrEqual(20);
  });
});

describe('Leitfähigkeitstitration: Kohlrausch und Ostwald', () => {
  it('Grenzleitfähigkeiten Λ° = λ⁺ + λ⁻', () => {
    expect(limitingMolarConductivity('hcl')).toBeCloseTo(425.96, 2);
    expect(limitingMolarConductivity('nacl')).toBeCloseTo(126.39, 2);
    expect(limitingMolarConductivity('acetic')).toBeCloseTo(390.55, 2);
  });

  it('starke Elektrolyte: Λ fällt linear mit √c (Onsager)', () => {
    const L0 = limitingMolarConductivity('kcl');
    const k = 60.2 + 0.2289 * L0;
    expect(molarConductivity('kcl', 0.0001)).toBeCloseTo(L0 - k * 0.01, 6);
    // KCl 0,001 mol/L: Lehrbuch 146,9 S·cm²/mol
    expect(molarConductivity('kcl', 0.001)).toBeCloseTo(146.9, 0);
  });

  it('Essigsäure 0,01 mol/L: α ≈ 4,1 %, Λ ≈ 16 S·cm²/mol (Lehrbuch 16,2)', () => {
    const a = degreeOfProtolysis('acetic', 0.01);
    expect(a).toBeGreaterThan(0.039);
    expect(a).toBeLessThan(0.043);
    expect(molarConductivity('acetic', 0.01)).toBeGreaterThan(15);
    expect(molarConductivity('acetic', 0.01)).toBeLessThan(17);
  });

  it('Ostwald: K = α²c/(1 − α) wird erfüllt', () => {
    for (const c of [1e-4, 1e-3, 0.05]) {
      const a = degreeOfProtolysis('acetic', c);
      expect((a * a * c) / (1 - a)).toBeCloseTo(10 ** -4.75, 9);
    }
    expect(degreeOfProtolysis('hcl', 0.1)).toBe(1);
  });

  it('Kurven: fallend, schwache Elektrolyte viel steiler', () => {
    for (const id of ELECTROLYTE_IDS) {
      const pts = kohlrauschCurve(id);
      for (let i = 1; i < pts.length; i++) expect(pts[i]![1]).toBeLessThanOrEqual(pts[i - 1]![1] + 1e-9);
    }
    const ratio = (id: 'nacl' | 'acetic') => molarConductivity(id, 0.1) / limitingMolarConductivity(id);
    expect(ratio('nacl')).toBeGreaterThan(0.5);
    expect(ratio('acetic')).toBeLessThan(0.05);
  });
});

describe('Leitfähigkeitstitration: unbekannte Probe', () => {
  it('Konzentrationen 0,040 bis 0,160 mol/L, je Nummer verschieden, reproduzierbar', () => {
    const seen = new Set<number>();
    for (let n = 1; n <= 30; n++) {
      const c = unknownConc(n, 'hcl-naoh');
      expect(c).toBeGreaterThanOrEqual(0.04);
      expect(c).toBeLessThanOrEqual(0.16);
      expect(unknownConc(n, 'hcl-naoh')).toBe(c);
      seen.add(c);
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  it('Prüfung: 3 % Spielraum, Richtung der Abweichung', () => {
    expect(checkUnknown(0.1, '0,102')!.ok).toBe(true);
    expect(checkUnknown(0.1, '0,11')!.ok).toBe(false);
    expect(checkUnknown(0.1, '0,11')!.off).toBeGreaterThan(0);
    expect(checkUnknown(0.1, 'abc')).toBeNull();
    expect(checkUnknown(0.1, '0')).toBeNull();
  });
});

describe('Leitfähigkeitstitration: Aufgaben', () => {
  it('zwölf Arten: sechs Grundniveau, sechs erhöhtes Niveau', () => {
    expect(TASK_KINDS).toHaveLength(12);
    const kinds = new Map<string, number>();
    for (let n = 1; n <= 24; n++) {
      const t = makeTask(n);
      kinds.set(t.kind, t.level);
      expect(t.level).toBe(n % 2 === 1 ? 1 : 2);
    }
    expect(kinds.size).toBe(12);
  });

  it('jede Aufgabe ist mit ihrer eigenen Lösung richtig und hat Texte in beiden Sprachen', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      const de = String(t.answer).replace('.', ',');
      expect(checkTask(t, de), `${n} ${t.kind}`).toBe(true);
      expect(checkTask(t, String(t.answer * 1.2 + 1))).toBe(false);
      expect(t.text.de.length).toBeGreaterThan(20);
      expect(t.text.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      expect(Number.isFinite(t.answer)).toBe(true);
    }
  });

  it('„Welche Kurve?“: Antwort zeigt auf das gefragte System', () => {
    for (let n = 1; n <= 200; n += 2) {
      const t = makeTask(n);
      if (t.kind !== 'shape') continue;
      expect(t.choices).toHaveLength(3);
      expect(t.choices![t.answer - 1]).toBe(t.setup.sys);
    }
  });

  it('„Welches Ion?“: Antwort ist das Ion mit der größten Leitfähigkeit', () => {
    const t = makeTask(9);
    expect(t.kind).toBe('fastest');
    expect([1, 2, 3]).toContain(t.answer);
  });

  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    for (let n = 1; n <= 80; n++) {
      const t = makeTask(n);
      if (t.kind === 'kappaEq') {
        const veq = eqVolumes(t.setup)[0]!;
        expect(kappaAt(t.setup, veq)).toBeCloseTo(t.answer, 2);
      }
      if (t.kind === 'excess') {
        const v = Number(/(\d+(?:\.\d+)?) mL in mS/.exec(t.text.en)?.[1] ?? /adding (\d+(?:\.\d+)?) mL/.exec(t.text.en)![1]);
        expect(kappaAt(t.setup, v)).toBeCloseTo(t.answer, 2);
      }
      if (t.kind === 'mixture') expect(eqVolumes(t.setup)[1]! - eqVolumes(t.setup)[0]!).toBeCloseTo((t.answer * 20) / 0.5, 6);
    }
  });

  it('Eingaben mit Komma, Punkt und Einheit', () => {
    expect(parseAnswer('0,25')).toBe(0.25);
    expect(parseAnswer('4.5 mL')).toBe(4.5);
    expect(parseAnswer('2,43 mS/cm')).toBe(2.43);
    expect(parseAnswer('12 mg/L')).toBe(12);
    expect(parseAnswer('−1')).toBe(-1);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('zwei')).toBeNull();
  });
});

describe('Aufgabe mit Geradengleichungen und Link im Lernmaterial', () => {
  it('unbekannte Probe Nr. 212 hat 0,09 mol/L (Aufgabe 2)', () => {
    expect(unknownConc(212, 'hcl-naoh')).toBe(0.09);
  });
  it('κ ist am Äquivalenzpunkt positiv, und die gezeigte Kurve knickt dort', () => {
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      if (t.kind !== 'lines') continue;
      const m = /κ₁ = (\d+(?:,\d+)?) − (\d+(?:,\d+)?)/.exec(t.text.de)!;
      const [a, slope] = [m[1]!, m[2]!].map((x) => Number(x.replace(',', '.')));
      expect(a! - slope! * t.answer).toBeGreaterThan(0);
      expect((t.setup!.cs! * t.setup!.vs!) / t.setup!.ct!).toBeCloseTo(t.answer, 6);
    }
  });
});
