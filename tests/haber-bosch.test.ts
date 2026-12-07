/**
 * Haber-Bosch-Verfahren: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/haber-bosch.md),
 * Gleichgewicht über Temperatur und Druck, Modellkinetik mit Optimum, Kreislauf,
 * Massen und Wärme, Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import {
  checkTask,
  crossover,
  de,
  deltaG,
  DH,
  DS,
  EA_CAT,
  EA_NOCAT,
  en,
  equilibrium,
  fractionAfter,
  heatPerTonne,
  K_REF,
  kp,
  M_H2,
  M_N2,
  M_NH3,
  makeTask,
  nh3Fraction,
  nh3FromN2,
  optimumTemperature,
  parseAnswer,
  passConversion,
  rateConstant,
  rng,
  T_REF,
  TASK_KINDS,
  totalConversion,
  totalConversionLimit,
} from '../src/simulations/chemie/haber-bosch/model';

const C = (c: number) => c + 273.15;

describe('Thermodynamik der Ammoniaksynthese', () => {
  it('Tabellenwerte', () => {
    expect(DH).toBe(-91.8);
    expect(DS).toBe(-198.1);
  });

  it('ΔG bei 25 °C ist negativ (≈ −32,7 kJ/mol)', () => {
    expect(deltaG(298.15)).toBeCloseTo(-32.74, 1);
  });

  it('ΔG wird mit steigender Temperatur größer (ΔS < 0)', () => {
    let last = -Infinity;
    for (let T = 300; T <= 1000; T += 50) {
      const g = deltaG(T);
      expect(g).toBeGreaterThan(last);
      last = g;
    }
  });

  it('Umkehrtemperatur ΔH/ΔS ≈ 463 K (190 °C)', () => {
    expect(crossover()).toBeCloseTo(463.4, 0);
    expect(deltaG(crossover())).toBeCloseTo(0, 9);
    expect(kp(crossover())).toBeCloseTo(1, 9);
  });

  it('K_p bei 25 °C ≈ 5,4 · 10⁵ bar⁻²', () => {
    const k = kp(298.15);
    expect(k).toBeGreaterThan(4e5);
    expect(k).toBeLessThan(7e5);
  });

  it('K_p bei 450 °C ≈ 1,9 · 10⁻⁴ bar⁻²', () => {
    expect(kp(C(450))).toBeCloseTo(1.92e-4, 5);
  });

  it('K_p fällt mit der Temperatur (exotherm)', () => {
    for (let c = 200; c < 700; c += 25) expect(kp(C(c + 25))).toBeLessThan(kp(C(c)));
  });

  it('van ’t Hoff: ln(K₁/K₂) = −ΔH/R · (1/T₁ − 1/T₂)', () => {
    const T1 = 600;
    const T2 = 800;
    const lhs = Math.log(kp(T1) / kp(T2));
    const rhs = ((-DH * 1000) / 8.314462618) * (1 / T1 - 1 / T2);
    expect(lhs).toBeCloseTo(rhs, 6);
  });
});

describe('Gleichgewichtszusammensetzung', () => {
  const table: [number, number, number][] = [
    [450, 200, 0.364],
    [200, 200, 0.869],
    [400, 200, 0.461],
    [450, 100, 0.252],
    [450, 300, 0.433],
  ];
  for (const [c, p, x] of table) {
    it(`${c} °C, ${p} bar → ${(x * 100).toFixed(1)} % NH₃`, () => {
      expect(nh3Fraction(C(c), p)).toBeCloseTo(x, 2);
    });
  }

  it('Anteile summieren sich zu 1', () => {
    for (const c of [200, 350, 500, 700])
      for (const p of [50, 200, 400])
        for (const ig of [0, 0.1, 0.2]) {
          const e = equilibrium(C(c), p, 3, ig);
          expect(e.x.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
          for (const v of e.x) expect(v).toBeGreaterThanOrEqual(0);
        }
  });

  it('Massenwirkungsgesetz ist erfüllt: x(NH₃)² / (x(N₂) · x(H₂)³ · p²) = K_p', () => {
    for (const c of [300, 450, 600])
      for (const p of [50, 200, 400]) {
        const [n2, h2, nh3] = equilibrium(C(c), p).x;
        const q = (nh3 * nh3) / (n2 * h2 ** 3 * p * p);
        expect(q / kp(C(c))).toBeCloseTo(1, 5);
      }
  });

  it('bei 3 : 1 bleibt das Verhältnis H₂ : N₂ im Gleichgewicht 3 : 1', () => {
    const [n2, h2] = equilibrium(C(450), 200).x;
    expect(h2 / n2).toBeCloseTo(3, 9);
  });

  it('Umsatz des Stickstoffs passt zum NH₃-Anteil: x = 2ξ/(4 − 2ξ)', () => {
    const e = equilibrium(C(450), 200);
    expect(e.x[2]).toBeCloseTo((2 * e.conversionN2) / (4 - 2 * e.conversionN2), 9);
    expect(e.conversionN2).toBeCloseTo(0.534, 2);
  });

  it('höhere Temperatur → weniger NH₃ (bei jedem Druck)', () => {
    for (const p of [50, 100, 200, 300, 400])
      for (let c = 200; c < 700; c += 25) expect(nh3Fraction(C(c + 25), p)).toBeLessThan(nh3Fraction(C(c), p));
  });

  it('höherer Druck → mehr NH₃ (bei jeder Temperatur)', () => {
    for (let c = 200; c <= 700; c += 50)
      for (let p = 50; p < 400; p += 25) expect(nh3Fraction(C(c), p + 25)).toBeGreaterThan(nh3Fraction(C(c), p));
  });

  it('Verhältnis H₂ : N₂ = 3 liefert den größten Anteil', () => {
    const vals = [1, 2, 3, 4, 5].map((r) => nh3Fraction(C(450), 200, r));
    expect(vals[0]).toBeCloseTo(0.248, 2);
    expect(vals[1]).toBeCloseTo(0.343, 2);
    expect(vals[3]).toBeCloseTo(0.351, 2);
    expect(Math.max(...vals)).toBe(vals[2]);
  });

  it('feines Maximum liegt beim stöchiometrischen Verhältnis 3', () => {
    let best = 0;
    let bestR = 0;
    for (let r = 2; r <= 4; r += 0.05) {
      const x = nh3Fraction(C(450), 200, r);
      if (x > best) [best, bestR] = [x, r];
    }
    expect(bestR).toBeCloseTo(3, 1);
  });

  it('Inertgas senkt den Anteil (10 % → 29,6 %)', () => {
    expect(nh3Fraction(C(450), 200, 3, 0.1)).toBeCloseTo(0.296, 2);
    let last = 1;
    for (const ig of [0, 0.04, 0.08, 0.12, 0.16, 0.2]) {
      const x = nh3Fraction(C(450), 200, 3, ig);
      expect(x).toBeLessThan(last);
      last = x;
    }
  });

  it('Inertgas wirkt wie ein kleinerer Partialdruck: Umsatz sinkt', () => {
    expect(equilibrium(C(450), 200, 3, 0.2).conversionN2).toBeLessThan(equilibrium(C(450), 200, 3, 0).conversionN2);
  });

  it('alle Reglerstellungen liefern endliche Werte', () => {
    for (let c = 200; c <= 700; c += 25)
      for (let p = 50; p <= 400; p += 25)
        for (let r = 1; r <= 5; r += 0.5)
          for (let ig = 0; ig <= 20; ig += 4) {
            const x = nh3Fraction(C(c), p, r, ig / 100);
            expect(Number.isFinite(x)).toBe(true);
            expect(x).toBeGreaterThan(0);
            expect(x).toBeLessThan(1);
          }
  });
});

describe('Modellkinetik und Kompromiss', () => {
  it('k(T_REF) = K_REF mit Katalysator', () => {
    expect(rateConstant(T_REF, true)).toBeCloseTo(K_REF, 12);
  });

  it('Aktivierungsenergien: ohne Katalysator deutlich höher', () => {
    expect(EA_CAT).toBe(100);
    expect(EA_NOCAT).toBeGreaterThan(2 * EA_CAT);
  });

  it('k steigt mit der Temperatur (Arrhenius)', () => {
    for (let c = 200; c < 800; c += 50) {
      expect(rateConstant(C(c + 50))).toBeGreaterThan(rateConstant(C(c)));
      expect(rateConstant(C(c + 50), false)).toBeGreaterThan(rateConstant(C(c), false));
    }
  });

  it('Katalysator beschleunigt um viele Zehnerpotenzen', () => {
    const f = rateConstant(T_REF, true) / rateConstant(T_REF, false);
    expect(f).toBeGreaterThan(1e8);
  });

  it('Anteil nach der Verweilzeit liegt nie über dem Gleichgewicht', () => {
    for (let c = 200; c <= 800; c += 20)
      for (const t of [5, 30, 120]) {
        const x = fractionAfter(C(c), 200, t);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(nh3Fraction(C(c), 200) + 1e-12);
      }
  });

  it('nach langer Zeit wird das Gleichgewicht erreicht', () => {
    expect(fractionAfter(C(600), 200, 1e4)).toBeCloseTo(nh3Fraction(C(600), 200), 6);
  });

  it('kalt: gute Lage, aber in 30 s fast nichts (300 °C → ~1,3 %)', () => {
    expect(nh3Fraction(C(300), 200)).toBeGreaterThan(0.6);
    expect(fractionAfter(C(300), 200, 30)).toBeLessThan(0.03);
  });

  it('Optimum bei 200 bar: 5 s → ~555 °C, 20 s → ~489 °C, 60 s → ~444 °C', () => {
    expect(optimumTemperature(200, 5).T - 273.15).toBeCloseTo(555, -1);
    expect(optimumTemperature(200, 20).T - 273.15).toBeCloseTo(489, -1);
    expect(optimumTemperature(200, 60).T - 273.15).toBeCloseTo(444, -1);
  });

  it('längere Verweilzeit → Optimum bei tieferer Temperatur und höherem Anteil', () => {
    let lastT = Infinity;
    let lastX = 0;
    for (const t of [5, 10, 20, 40, 80, 120]) {
      const o = optimumTemperature(200, t);
      expect(o.T).toBeLessThan(lastT);
      expect(o.x).toBeGreaterThan(lastX);
      lastT = o.T;
      lastX = o.x;
    }
  });

  it('Optimum ist wirklich ein Maximum', () => {
    const o = optimumTemperature(200, 30);
    expect(fractionAfter(o.T - 10, 200, 30)).toBeLessThan(o.x);
    expect(fractionAfter(o.T + 10, 200, 30)).toBeLessThan(o.x);
  });

  it('technischer Bereich: Optimum bei 30 s zwischen 400 und 550 °C', () => {
    const c = optimumTemperature(200, 30).T - 273.15;
    expect(c).toBeGreaterThan(400);
    expect(c).toBeLessThan(550);
  });

  it('ohne Katalysator entsteht praktisch nichts', () => {
    expect(fractionAfter(C(450), 200, 30, false)).toBeLessThan(1e-6);
    expect(fractionAfter(C(800), 200, 120, false)).toBeLessThan(1e-3);
  });

  it('Katalysator ändert das Gleichgewicht nicht', () => {
    expect(fractionAfter(C(500), 200, 1e12, false)).toBeCloseTo(fractionAfter(C(500), 200, 1e6, true), 6);
  });
});

describe('Kreislauf', () => {
  it('Umsatz je Durchgang aus dem Austrittsanteil', () => {
    expect(passConversion(0)).toBe(0);
    expect(passConversion(1 / 3)).toBeCloseTo(0.5, 12);
    expect(passConversion(0.364)).toBeCloseTo(0.534, 3);
  });

  it('passt zur Gleichgewichtsrechnung', () => {
    const e = equilibrium(C(450), 200);
    expect(passConversion(e.x[2])).toBeCloseTo(e.conversionN2, 9);
  });

  it('ohne Ablassen: 1 − (1 − c)ⁿ', () => {
    for (const c of [0.15, 0.2, 0.3, 0.5])
      for (const n of [1, 2, 3, 5, 10]) expect(totalConversion(c, n)).toBeCloseTo(1 - (1 - c) ** n, 12);
  });

  it('Gesamtumsatz wächst mit jedem Durchgang', () => {
    let last = 0;
    for (let n = 1; n <= 20; n++) {
      const v = totalConversion(0.25, n, 0.02);
      expect(v).toBeGreaterThan(last);
      last = v;
    }
  });

  it('Grenzwert: ohne Ablassen 100 %', () => {
    expect(totalConversionLimit(0.3, 0)).toBe(1);
    expect(totalConversionLimit(0, 0)).toBe(0);
  });

  it('Grenzwert mit Ablassen ist die Summe der geometrischen Reihe', () => {
    for (const c of [0.2, 0.44])
      for (const pg of [0.01, 0.05, 0.1]) {
        expect(totalConversion(c, 2000, pg)).toBeCloseTo(totalConversionLimit(c, pg), 9);
        expect(totalConversionLimit(c, pg)).toBeLessThan(1);
      }
  });

  it('mehr Ablassen → weniger Gesamtumsatz', () => {
    let last = 1.01;
    for (let pg = 0; pg <= 0.1; pg += 0.01) {
      const v = totalConversionLimit(0.44, pg);
      expect(v).toBeLessThan(last);
      last = v;
    }
  });

  it('Anlage bei 450 °C, 200 bar, 30 s, 2 % → ~97,5 %', () => {
    const per = passConversion(fractionAfter(C(450), 200, 30));
    expect(per).toBeCloseTo(0.441, 2);
    expect(totalConversionLimit(per, 0.02)).toBeCloseTo(0.975, 2);
  });
});

describe('Massen und Wärme', () => {
  it('molare Massen', () => {
    expect(M_NH3).toBeCloseTo(17.03, 2);
    expect(M_N2).toBeCloseTo(28.01, 2);
    expect(M_H2).toBeCloseTo(2.016, 3);
  });

  it('28 t N₂ → ~34 t NH₃', () => {
    expect(nh3FromN2(28)).toBeCloseTo(34.05, 1);
  });

  it('Massenerhaltung: N₂ + H₂ = NH₃', () => {
    const mN2 = 1;
    const mH2 = (mN2 / M_N2) * 3 * M_H2;
    expect(mN2 + mH2).toBeCloseTo(nh3FromN2(mN2), 2);
  });

  it('Wärme je Tonne NH₃ ≈ 2,70 GJ', () => {
    expect(heatPerTonne()).toBeCloseTo(2.695, 2);
  });
});

describe('Zahlformat', () => {
  it('deutsch mit Komma und echtem Minus', () => {
    expect(de(1.5, 1)).toBe('1,5');
    expect(de(-2.25, 2)).toBe('−2,25');
    expect(en(-2.25, 2)).toBe('−2.25');
  });

  it('sehr kleine und große Zahlen wissenschaftlich', () => {
    expect(de(1.92e-4, 2)).toBe('1,92 · 10⁻⁴');
    expect(en(5.4e5, 1)).toBe('5.4 · 10⁵');
  });
});

describe('Antworten einlesen', () => {
  it('Komma, Punkt, Minus', () => {
    expect(parseAnswer('2,5')).toBe(2.5);
    expect(parseAnswer('2.5')).toBe(2.5);
    expect(parseAnswer('−3')).toBe(-3);
    expect(parseAnswer(' 12 ')).toBe(12);
  });

  it('Zehnerpotenzen', () => {
    expect(parseAnswer('1,9e-4')).toBeCloseTo(1.9e-4, 12);
    expect(parseAnswer('1,9·10^-4')).toBeCloseTo(1.9e-4, 12);
    expect(parseAnswer('1.9x10-4')).toBeCloseTo(1.9e-4, 12);
  });

  it('Unsinn wird abgelehnt', () => {
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('1,2,3')).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('12 Aufgabenarten, je 6 auf zwei Niveaus', () => {
    expect(TASK_KINDS.length).toBe(12);
    const levels = TASK_KINDS.map((_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 1).length).toBe(6);
    expect(levels.filter((l) => l === 2).length).toBe(6);
  });

  it('Reihenfolge der Arten wiederholt sich', () => {
    for (let n = 1; n <= 48; n++) expect(makeTask(n).kind).toBe(TASK_KINDS[(n - 1) % 12]);
  });

  it('gleiche Nummer → gleiche Aufgabe', () => {
    for (let n = 1; n <= 30; n++) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('alle Aufgaben haben endliche Lösungen und Texte in beiden Sprachen', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(t.text.de.length).toBeGreaterThan(20);
      expect(t.text.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      expect(t.text.de).not.toMatch(/NaN|undefined|Infinity/);
      expect(t.solution.en).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('Auswahlaufgaben: Antwort ist eine gültige Nummer, Auswahl ohne Doppelte', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (!t.choices) continue;
      expect(t.tol).toBe(0);
      expect(Number.isInteger(t.answer)).toBe(true);
      expect(t.answer).toBeGreaterThanOrEqual(1);
      expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      expect(t.solution.de.startsWith(`(${t.answer})`)).toBe(true);
    }
  });

  it('richtige Lösung wird anerkannt, falsche nicht', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      const s = String(t.answer).replace('.', ',');
      expect(checkTask(t, s)).toBe(true);
      expect(checkTask(t, String(t.answer * 1.5 + 7))).toBe(false);
      expect(checkTask(t, 'x')).toBeNull();
    }
  });

  it('Rechenaufgaben: Toleranz greift', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      if (t.tol === 0) continue;
      expect(checkTask(t, String(t.answer * (1 + t.tol * 0.5)))).toBe(true);
      expect(checkTask(t, String(t.answer * (1 + t.tol * 3)))).toBe(false);
    }
  });

  it('K_p-Aufgabe rechnet mit ΔG = ΔH − TΔS', () => {
    const n = TASK_KINDS.indexOf('kp') + 1;
    const t = makeTask(n);
    expect(t.answer).toBeGreaterThan(1e-6);
    expect(t.answer).toBeLessThan(1e-2);
    expect(t.unit).toBe('bar⁻²');
  });

  it('Masse-Aufgabe passt zu nh3FromN2', () => {
    for (let k = 0; k < 5; k++) {
      const t = makeTask(TASK_KINDS.indexOf('mass') + 1 + 12 * k);
      expect(t.answer / nh3FromN2(1)).toBeCloseTo(Math.round(t.answer / nh3FromN2(1)), 6);
    }
  });

  it('Durchgang-Aufgabe: Werte zwischen 0 und 100 %', () => {
    for (let k = 0; k < 8; k++) {
      const t = makeTask(TASK_KINDS.indexOf('passes') + 1 + 12 * k);
      expect(t.answer).toBeGreaterThan(0);
      expect(t.answer).toBeLessThan(100);
    }
  });

  it('Zufallsquelle ist reproduzierbar und liegt in [0, 1)', () => {
    const a = rng(5);
    const b = rng(5);
    for (let i = 0; i < 200; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});
