/**
 * Prinzip von Le Chatelier: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/le-chatelier.md),
 * Störungen und Zeitverlauf, Kolbenprober, Temperaturabhängigkeit und Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import {
  balanced,
  checkTask,
  CONC,
  CONC_IDS,
  conversion,
  de,
  deltaNu,
  direction,
  disturb,
  disturbedIndex,
  DISTURBANCES,
  en,
  equilibriumConc,
  expectedShift,
  GAS,
  GAS_IDS,
  gasAmounts,
  gasEquilibrium,
  gasPressure,
  gasXi,
  kineticSteps,
  kModel,
  kNH3,
  kNO2,
  makeTask,
  modelFraction,
  nh3Fraction,
  no2Fraction,
  parseAnswer,
  quotient,
  R_LBAR,
  relax,
  relaxTime,
  steady,
  TASK_KINDS,
  tempDH,
  tempFraction,
  tempK,
  TEMP_IDS,
} from '../src/simulations/chemie/le-chatelier/model';

const eqOf = (id: (typeof CONC_IDS)[number]) => equilibriumConc(CONC[id].species, CONC[id].c0, CONC[id].K);

describe('Systeme', () => {
  it('alle Gleichungen sind ausgeglichen (Atome und Ladung)', () => {
    for (const id of CONC_IDS) expect(balanced(CONC[id].equation), id).toBe(true);
    for (const id of GAS_IDS) expect(balanced(GAS[id].equation), id).toBe(true);
  });

  it('Koeffizienten und Δν', () => {
    expect(deltaNu(CONC.thio.species)).toBe(-1);
    expect(deltaNu(CONC.ester.species)).toBe(0);
    expect(deltaNu(GAS.no2.species)).toBe(1);
    expect(deltaNu(GAS.hi.species)).toBe(0);
  });

  it('Startwerte passen zur Zahl der Stoffe', () => {
    for (const id of CONC_IDS) expect(CONC[id].c0.length).toBe(CONC[id].species.length);
    for (const id of GAS_IDS) expect(GAS[id].n0.length).toBe(GAS[id].species.length);
  });

  it('Texte zweisprachig', () => {
    for (const id of CONC_IDS) {
      expect(CONC[id].note.de.length).toBeGreaterThan(10);
      expect(CONC[id].note.en.length).toBeGreaterThan(10);
    }
    for (const id of GAS_IDS) expect(GAS[id].note.en.length).toBeGreaterThan(10);
  });
});

describe('Gleichgewicht vor der Störung', () => {
  it('Eisenthiocyanat: 2,26 mmol/L Komplex aus je 5 mmol/L', () => {
    const c = eqOf('thio');
    expect(c[2]! * 1000).toBeCloseTo(2.257, 2);
    expect(c[0]! * 1000).toBeCloseTo(2.743, 2);
    expect(quotient(CONC.thio.species, c)).toBeCloseTo(300, 1);
  });

  it('Ester: ⅓ und ⅔', () => {
    const c = eqOf('ester');
    expect(c[0]).toBeCloseTo(1 / 3, 5);
    expect(c[2]).toBeCloseTo(2 / 3, 5);
  });

  it('Modell: K = 1 → halb und halb', () => {
    expect(eqOf('model')[2]).toBeCloseTo(0.5, 6);
  });

  it('Richtung aus Q und K', () => {
    expect(direction(1, 4)).toBe(1);
    expect(direction(8, 4)).toBe(-1);
    expect(direction(4, 4)).toBe(0);
    expect(direction(Infinity, 4)).toBe(-1);
    expect(direction(NaN, 4)).toBe(0);
  });
});

describe('Störungen', () => {
  it('betroffener Stoff', () => {
    expect(disturbedIndex(CONC.thio.species, 'addR')).toBe(0);
    expect(disturbedIndex(CONC.thio.species, 'addP')).toBe(2);
    expect(disturbedIndex(CONC.ester.species, 'remP')).toBe(3);
    expect(disturbedIndex(CONC.ester.species, 'dil')).toBe(-1);
  });

  it('zugeben, entziehen und verdünnen ändern die richtigen Konzentrationen', () => {
    const s = CONC.thio;
    const c = eqOf('thio');
    const a = disturb(s, c, 'addR', 0.5);
    expect(a[0]).toBeCloseTo(c[0]! + 0.0025, 10);
    expect(a[1]).toBe(c[1]);
    const r = disturb(s, c, 'remR', 0.5);
    expect(r[0]).toBeCloseTo(c[0]! / 2, 12);
    const d = disturb(s, c, 'dil', 0);
    d.forEach((v, i) => expect(v).toBeCloseTo(c[i]! / 2, 12));
    const full = disturb(s, c, 'remR', 2);
    expect(full[0]).toBe(0);
  });

  for (const id of CONC_IDS) {
    for (const d of DISTURBANCES) {
      it(`${id}, ${d}: Q nach der Störung zeigt die Richtung nach Le Chatelier`, () => {
        const s = CONC[id];
        const c = eqOf(id);
        const after = disturb(s, c, d, 0.5);
        const dir = direction(quotient(s.species, after), s.K, 1e-6);
        expect(dir).toBe(expectedShift(s, d));
      });
    }
  }

  it('Verdünnen: Δν = −1 nach links, Δν = 0 keine Verschiebung', () => {
    expect(expectedShift(CONC.thio, 'dil')).toBe(-1);
    expect(expectedShift(CONC.ester, 'dil')).toBe(0);
  });

  it('nach der Störung ist K wieder erfüllt, aber die Lage anders', () => {
    const s = CONC.thio;
    const c = eqOf('thio');
    const after = equilibriumConc(s.species, disturb(s, c, 'addR', 0.5), s.K);
    expect(quotient(s.species, after)).toBeCloseTo(s.K, 1);
    expect(after[2]).toBeGreaterThan(c[2]!);
    // Der zugegebene Stoff wird nur zum Teil verbraucht
    expect(after[0]).toBeGreaterThan(c[0]!);
  });

  it('verdünnte Lösung: weniger als die Hälfte des Komplexes', () => {
    const s = CONC.thio;
    const c = eqOf('thio');
    const after = equilibriumConc(s.species, disturb(s, c, 'dil', 0), s.K);
    expect(after[2]).toBeLessThan(c[2]! / 2);
    expect(after[2]! * 1000).toBeCloseTo(0.834, 2);
  });

  it('Ester: 80 % Wasser entziehen gibt mehr Ester', () => {
    const s = CONC.ester;
    const c = eqOf('ester');
    const after = equilibriumConc(s.species, disturb(s, c, 'remP', 0.8), s.K);
    expect(after[2]).toBeGreaterThan(c[2]!);
    expect(quotient(s.species, after)).toBeCloseTo(4, 3);
  });
});

describe('Zeitverlauf', () => {
  it('k(rück) = k(hin)/K', () => {
    for (const id of CONC_IDS) {
      const k = kineticSteps(CONC[id]);
      expect(k[1]!.k).toBeCloseTo(CONC[id].kf / CONC[id].K, 12);
    }
  });

  it('flacher Abschnitt: v(hin) = v(rück)', () => {
    for (const id of CONC_IDS) {
      const st = steady(CONC[id], eqOf(id), 0, 5);
      expect(st).toHaveLength(2);
      expect(st[0]!.vf).toBeCloseTo(st[0]!.vr, 8);
      expect(st[1]!.t).toBe(5);
    }
  });

  for (const id of CONC_IDS) {
    for (const d of DISTURBANCES) {
      it(`${id}, ${d}: Verlauf endet im neuen Gleichgewicht`, () => {
        const s = CONC[id];
        const after = disturb(s, eqOf(id), d, 0.5);
        const run = relax(s, after, 10);
        expect(run[0]!.t).toBeCloseTo(10, 10);
        const last = run[run.length - 1]!;
        const eq = equilibriumConc(s.species, after, s.K);
        const scale = Math.max(...s.c0);
        last.c.forEach((v, i) => expect(Math.abs(v - eq[i]!)).toBeLessThan(0.02 * scale));
        if (run[0]!.vf > 0) expect(Math.abs(last.vf - last.vr) / Math.max(last.vf, 1e-12)).toBeLessThan(0.05);
        for (const q of run) for (const v of q.c) expect(v).toBeGreaterThanOrEqual(-1e-12);
      });
    }
  }

  it('Einstellzeit endlich und positiv', () => {
    for (const id of CONC_IDS) {
      const t = relaxTime(CONC[id], disturb(CONC[id], eqOf(id), 'addR', 0.5));
      expect(Number.isFinite(t)).toBe(true);
      expect(t).toBeGreaterThan(0);
    }
  });
});

describe('Kolbenprober', () => {
  it('N₂O₄ bei 100 mL: 17,8 % zerfallen, 0,875 bar', () => {
    const n = gasEquilibrium(GAS.no2, 100);
    expect(conversion(GAS.no2, n)).toBeCloseTo(0.1776, 3);
    expect(gasPressure(GAS.no2, n, 100)).toBeCloseTo(0.875, 2);
    // MWG erfüllt
    const c = n.map((x) => x / 0.1);
    expect(c[1]! ** 2 / c[0]!).toBeCloseTo(4.6e-3, 6);
  });

  it('Volumen halbieren: Druck steigt weniger als auf das Doppelte', () => {
    const n100 = gasEquilibrium(GAS.no2, 100);
    const n50 = gasEquilibrium(GAS.no2, 50);
    const p100 = gasPressure(GAS.no2, n100, 100);
    const pJump = gasPressure(GAS.no2, n100, 50);
    const p50 = gasPressure(GAS.no2, n50, 50);
    expect(pJump).toBeCloseTo(2 * p100, 10);
    expect(p50).toBeLessThan(pJump);
    expect(p50).toBeGreaterThan(p100);
    expect(conversion(GAS.no2, n50)).toBeCloseTo(0.1292, 3);
  });

  it('je kleiner das Volumen, desto weniger N₂O₄ zerfallen', () => {
    let prev = 1;
    for (let V = 100; V >= 20; V -= 5) {
      const a = conversion(GAS.no2, gasEquilibrium(GAS.no2, V));
      expect(a).toBeLessThan(prev);
      prev = a;
    }
  });

  it('HI: Druck verschiebt nichts', () => {
    const a = gasEquilibrium(GAS.hi, 100);
    const b = gasEquilibrium(GAS.hi, 25);
    a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 10));
    expect(conversion(GAS.hi, a)).toBeCloseTo(0.786, 3);
  });

  it('Stoffmengen aus der Reaktionslaufzahl und zurück', () => {
    for (const id of GAS_IDS) {
      const n = gasEquilibrium(GAS[id], 60);
      const back = gasAmounts(GAS[id], gasXi(GAS[id], n));
      back.forEach((v, i) => expect(v).toBeCloseTo(n[i]!, 12));
    }
  });

  it('Druck aus dem idealen Gasgesetz', () => {
    // 1 mol in 24,79 L bei 298 K → 1 bar
    expect(R_LBAR * 298).toBeCloseTo(24.78, 2);
    expect(gasPressure({ ...GAS.no2, n0: [1, 0] }, [1, 0], 24777)).toBeCloseTo(1, 2);
  });
});

describe('Temperatur', () => {
  it('N₂O₄: K wächst beim Erwärmen (endotherm)', () => {
    expect(kNO2(298)).toBeCloseTo(4.6e-3, 8);
    expect(kNO2(323)).toBeCloseTo(0.02746, 4);
    expect(kNO2(273)).toBeLessThan(kNO2(298));
    expect(no2Fraction(298)).toBeCloseTo(0.1776, 3);
    expect(no2Fraction(373)).toBeGreaterThan(0.8);
    expect(no2Fraction(273)).toBeLessThan(0.07);
  });

  it('Ammoniak: K_p und Anteil bei 450 °C und 200 bar', () => {
    expect(kNH3(723)).toBeCloseTo(1.93e-4, 5);
    expect(nh3Fraction(723, 200)).toBeCloseTo(0.364, 2);
    // exotherm: wärmer → weniger NH₃; mehr Druck → mehr NH₃
    expect(nh3Fraction(873, 200)).toBeLessThan(nh3Fraction(723, 200));
    expect(nh3Fraction(723, 400)).toBeGreaterThan(nh3Fraction(723, 200));
  });

  it('Modell: Vorzeichen von ΔH bestimmt die Richtung', () => {
    expect(kModel(298, 40)).toBeCloseTo(1, 10);
    expect(modelFraction(298, 40)).toBeCloseTo(0.5, 10);
    expect(modelFraction(353, 40)).toBeGreaterThan(0.5);
    expect(modelFraction(353, -40)).toBeLessThan(0.5);
    expect(modelFraction(353, 0)).toBeCloseTo(0.5, 10);
  });

  it('Anteil zwischen 0 und 1, K positiv', () => {
    for (const id of TEMP_IDS) {
      const range = id === 'nh3' ? [473, 973] : [253, 373];
      for (let T = range[0]!; T <= range[1]!; T += 20) {
        const f = tempFraction(id, T, 30, 200);
        expect(f).toBeGreaterThanOrEqual(0);
        expect(f).toBeLessThanOrEqual(1);
        expect(tempK(id, T, 30)).toBeGreaterThan(0);
      }
    }
    expect(tempDH('no2', 0)).toBeCloseTo(57.2, 6);
    expect(tempDH('nh3', 0)).toBeCloseTo(-91.8, 6);
    expect(tempDH('model', 20)).toBe(20);
  });
});

describe('Zahlen und Eingaben', () => {
  it('Formatierung', () => {
    expect(de(0.1234, 3)).toBe('0,123');
    expect(en(0.1234, 3)).toBe('0.123');
    expect(de(4.6e-3)).toContain('10⁻³');
    expect(de(-2, 1)).toBe('−2,0');
  });

  it('Eingaben', () => {
    expect(parseAnswer('0,25')).toBe(0.25);
    expect(parseAnswer('2,7·10^-2')).toBeCloseTo(0.027, 12);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('rechts')).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('zwölf Arten, beide Niveaus', () => {
    expect(TASK_KINDS).toHaveLength(12);
    const levels = new Set(TASK_KINDS.map((_, i) => makeTask(i + 1).level));
    expect(levels).toEqual(new Set([1, 2]));
  });

  for (let n = 1; n <= 48; n++) {
    it(`Aufgabe ${n} ist lösbar und vollständig`, () => {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % 12]);
      expect(Number.isFinite(t.answer)).toBe(true);
      for (const s of [t.text.de, t.text.en, t.solution.de, t.solution.en]) {
        expect(s.length).toBeGreaterThan(10);
        expect(s).not.toMatch(/NaN|undefined|Infinity/);
      }
      if (t.choices) {
        expect(t.tol).toBe(0);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(t.solution.de.startsWith(`(${t.answer})`)).toBe(true);
      }
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer * 3 + 7))).toBe(false);
      expect(checkTask(t, 'x')).toBeNull();
    });
  }

  it('Antworten der Auswahlaufgaben passen zur Chemie', () => {
    // Druckaufgabe über alle Reaktionen: Seite mit weniger Gasteilchen
    for (let n = 3; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('press');
      if (t.text.de.startsWith('H₂(g) + I₂(g)')) expect(t.answer).toBe(3);
      if (t.text.de.startsWith('N₂(g) + 3 H₂(g)')) expect(t.answer).toBe(1);
      if (t.text.de.startsWith('CaCO₃')) expect(t.answer).toBe(2);
    }
    for (let n = 4; n <= 120; n += 12) {
      const t = makeTask(n);
      const endo = t.text.de.includes('ΔH = 5') || t.text.de.includes('ΔH = 1');
      const heat = t.text.de.includes('erwärmt');
      expect(t.answer).toBe(endo === heat ? 1 : 2);
    }
  });

  it('Rechenaufgaben: Ester und Kolbenprober', () => {
    const t = makeTask(8);
    expect(t.kind).toBe('newc');
    expect(t.answer).toBeGreaterThan(2 / 3);
    const s = makeTask(12);
    expect(s.kind).toBe('syringe');
    expect(s.answer).toBeGreaterThan(0);
    expect(s.answer).toBeLessThan(0.3);
  });

  it('Zahl in der Lösung gilt selbst als richtige Antwort (genug Stellen)', () => {
    for (let n = 1; n <= 300; n++) {
      const t = makeTask(n);
      if (!['vant'].includes(t.kind)) continue;
      const read = (s: string, de: boolean) =>
        (s.match(/\d[\d.,]*(?: · 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/g) ?? []).map((z) => {
          const plain = z.replace(/[.,]$/, '').replace(/ · 10(.+)/, (_, e: string) => 'e' + [...e].map((c) => (c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join(''));
          return Number(de ? plain.replace(',', '.') : plain.replace(/,/g, ''));
        });
      expect(read(t.solution.de, true).some((x) => checkTask(t, String(x)) === true), t.solution.de).toBe(true);
      expect(read(t.solution.en, false).some((x) => checkTask(t, String(x)) === true), t.solution.en).toBe(true);
    }
  });
});
