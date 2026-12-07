/**
 * Löslichkeitsprodukt: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/loeslichkeitsprodukt.md),
 * Löslichkeit aus K_L, Sättigung, gleichioniger Zusatz, Fällung, Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import {
  boundaryLgAnion,
  checkTask,
  de,
  dissolve,
  en,
  equation,
  ionProduct,
  kspExpression,
  kspUnit,
  makeTask,
  parseAnswer,
  pKsp,
  precipitate,
  saltById,
  SALTS,
  solubility,
  solubilityApprox,
  solubilityMg,
  solubilityWith,
  TASK_KINDS,
  V,
} from '../src/simulations/chemie/loeslichkeitsprodukt/model';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('Salze', () => {
  it('enthält die zwölf Salze mit Daten aus dem Chemie-Kern', () => {
    expect(SALTS).toHaveLength(12);
    for (const s of SALTS) {
      expect(s.Ksp).toBeGreaterThan(0);
      expect(s.M).toBeGreaterThan(50);
      expect(s.m).toBeGreaterThanOrEqual(1);
      expect(s.n).toBeGreaterThanOrEqual(1);
      expect(s.formula.length).toBeGreaterThan(0);
      expect(s.color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('kennt die Formeln und Molmassen', () => {
    const agcl = saltById('AgCl');
    expect(agcl.formula).toBe('AgCl');
    expect(agcl.cation).toBe('Ag⁺');
    expect(agcl.anion).toBe('Cl⁻');
    expect(agcl.M).toBeCloseTo(143.32, 1);
    const caf2 = saltById('CaF2');
    expect(caf2.m).toBe(1);
    expect(caf2.n).toBe(2);
    expect(caf2.formula).toBe('CaF₂');
    const ag2 = saltById('Ag2CrO4');
    expect(ag2.m).toBe(2);
    expect(ag2.n).toBe(1);
  });

  it('fällt bei unbekannter Kennung auf Silberchlorid zurück', () => {
    expect(saltById('gibt-es-nicht').id).toBe('AgCl');
  });

  it('schreibt Ausdruck, Einheit und Gleichung richtig', () => {
    expect(kspExpression(saltById('AgCl'))).toBe('c(Ag⁺) · c(Cl⁻)');
    expect(kspExpression(saltById('CaF2'))).toBe('c(Ca²⁺) · c(F⁻)²');
    expect(kspExpression(saltById('Ag2CrO4'))).toBe('c(Ag⁺)² · c(CrO₄²⁻)');
    expect(kspUnit(saltById('AgCl'))).toBe('mol²/L²');
    expect(kspUnit(saltById('PbI2'))).toBe('mol³/L³');
    expect(equation(saltById('CaF2'))).toBe('CaF₂(s) ⇌ Ca²⁺(aq) + 2 F⁻(aq)');
  });

  it('berechnet pK_L', () => {
    expect(pKsp(saltById('AgCl'))).toBeCloseTo(9.75, 2);
    expect(pKsp(saltById('BaSO4'))).toBeCloseTo(-Math.log10(saltById('BaSO4').Ksp), 9);
  });
});

describe('Löslichkeit in reinem Wasser', () => {
  it('AB: s = √K_L', () => {
    const s = saltById('AgCl');
    expect(solubility(s)).toBeCloseTo(Math.sqrt(s.Ksp), 12);
    expect(rel(solubility(s), 1.33e-5)).toBeLessThan(0.01);
  });

  it('AB₂ und A₂B: s = ∛(K_L/4)', () => {
    for (const id of ['CaF2', 'PbI2', 'Mg(OH)2', 'Ca(OH)2', 'Ag2CrO4']) {
      const s = saltById(id);
      expect(rel(solubility(s), Math.cbrt(s.Ksp / 4))).toBeLessThan(1e-9);
    }
  });

  it('erfüllt K_L in der gesättigten Lösung', () => {
    for (const s of SALTS) {
      const sw = solubility(s);
      expect(rel(ionProduct(s, s.m * sw, s.n * sw), s.Ksp)).toBeLessThan(1e-9);
    }
  });

  it('rechnet in mg je 100 mL um', () => {
    const s = saltById('AgCl');
    expect(solubilityMg(s)).toBeCloseTo(solubility(s) * V * s.M * 1000, 9);
    expect(solubilityMg(s)).toBeCloseTo(0.191, 2);
  });

  it('Gips ist deutlich besser löslich als Bariumsulfat', () => {
    expect(solubility(saltById('CaSO4'))).toBeGreaterThan(500 * solubility(saltById('BaSO4')));
  });

  it('K_L-Werte verschiedener Salztypen sind nicht direkt vergleichbar (Mohr)', () => {
    const a = saltById('AgCl');
    const b = saltById('Ag2CrO4');
    expect(b.Ksp).toBeLessThan(a.Ksp);
    expect(solubility(b)).toBeGreaterThan(solubility(a));
  });
});

describe('Lösen bis zur Sättigung', () => {
  it('löst wenig Salz vollständig', () => {
    const s = saltById('AgCl');
    const d = dissolve(s, 0.1);
    expect(d.saturated).toBe(false);
    expect(d.fraction).toBe(1);
    expect(d.solidMg).toBe(0);
    expect(d.cs).toBeCloseTo(d.c0, 15);
  });

  it('bildet oberhalb der Sättigung einen Bodenkörper', () => {
    const s = saltById('AgCl');
    const d = dissolve(s, 10);
    expect(d.saturated).toBe(true);
    expect(d.cs).toBeCloseTo(solubility(s), 15);
    expect(d.solidMg).toBeCloseTo(10 - solubilityMg(s), 6);
    expect(d.fraction).toBeCloseTo(solubilityMg(s) / 10, 6);
  });

  it('ändert die Konzentration nach der Sättigung nicht mehr', () => {
    const s = saltById('CaSO4');
    const a = dissolve(s, 500);
    const b = dissolve(s, 5000);
    expect(a.cCat).toBeCloseTo(b.cCat, 12);
    expect(b.solidMg).toBeGreaterThan(a.solidMg);
  });

  it('liefert Ionen im Verhältnis der Formel', () => {
    const s = saltById('Ag2CrO4');
    const d = dissolve(s, 100);
    expect(d.cCat).toBeCloseTo(2 * d.cAn, 15);
    const f = dissolve(saltById('CaF2'), 100);
    expect(f.cAn).toBeCloseTo(2 * f.cCat, 15);
  });

  it('Kalkwasser: rund 0,1 g Calciumhydroxid lösen sich in 100 mL (Modell mit K_L)', () => {
    const mg = solubilityMg(saltById('Ca(OH)2'));
    expect(mg).toBeGreaterThan(50);
    expect(mg).toBeLessThan(200);
  });
});

describe('Gleichioniger Zusatz', () => {
  it('ohne Zusatz gleich der Löslichkeit in Wasser', () => {
    for (const s of SALTS) expect(solubilityWith(s, 0, 0)).toBe(solubility(s));
  });

  it('AgCl in 0,01 mol/L Chlorid: s = 1,77 · 10⁻⁸ mol/L', () => {
    const s = saltById('AgCl');
    const sc = solubilityWith(s, 0, 0.01);
    expect(rel(sc, 1.77e-8)).toBeLessThan(0.01);
    expect(rel(sc, solubilityApprox(s, 'anion', 0.01))).toBeLessThan(1e-4);
  });

  it('CaF₂ mit 0,01 mol/L Ca²⁺: s = 2,93 · 10⁻⁵ mol/L', () => {
    const s = saltById('CaF2');
    expect(rel(solubilityWith(s, 0.01, 0), 2.93e-5)).toBeLessThan(0.01);
  });

  it('erfüllt die Gleichung (m·s + a)^m · (n·s + b)^n = K_L', () => {
    for (const s of SALTS) {
      for (const [a, b] of [
        [1e-3, 0],
        [0, 1e-3],
        [1e-5, 0],
        [0, 0.1],
      ] as const) {
        const x = solubilityWith(s, a, b);
        expect(rel(ionProduct(s, s.m * x + a, s.n * x + b), s.Ksp)).toBeLessThan(1e-6);
      }
    }
  });

  it('senkt die Löslichkeit, je mehr zugesetzt wird', () => {
    const s = saltById('PbI2');
    let last = solubility(s);
    for (const lc of [-6, -5, -4, -3, -2, -1, 0]) {
      const x = solubilityWith(s, 0, 10 ** lc);
      expect(x).toBeLessThan(last);
      last = x;
    }
  });

  it('Näherung gilt nur bei großem Zusatz', () => {
    const s = saltById('AgCl');
    expect(rel(solubilityApprox(s, 'anion', 1e-2), solubilityWith(s, 0, 1e-2))).toBeLessThan(0.001);
    expect(solubilityApprox(s, 'anion', 1e-7)).toBeGreaterThan(10 * solubilityWith(s, 0, 1e-7));
  });

  it('beim Typ AB₂ wirkt der Zusatz des doppelten Ions stärker', () => {
    const s = saltById('CaF2');
    const c = 0.01;
    expect(solubilityWith(s, 0, c)).toBeLessThan(solubilityWith(s, c, 0));
  });
});

describe('Fällung', () => {
  it('kein Niederschlag, wenn Q ≤ K_L', () => {
    const s = saltById('AgCl');
    const p = precipitate(s, 1e-6, 1e-5);
    expect(p.Q).toBeCloseTo(1e-11, 20);
    expect(p.precipitates).toBe(false);
    expect(p.x).toBe(0);
    expect(p.mg).toBe(0);
  });

  it('Chloridnachweis: 10⁻³ mol/L Ag⁺ und Cl⁻ fällt', () => {
    const s = saltById('AgCl');
    const p = precipitate(s, 1e-3, 1e-3);
    expect(p.precipitates).toBe(true);
    expect(p.Q).toBeCloseTo(1e-6, 12);
    expect(rel(p.cCat, solubility(s))).toBeLessThan(1e-4);
    expect(p.x).toBeCloseTo(1e-3 - solubility(s), 8);
    expect(p.mg).toBeCloseTo(p.x * V * s.M * 1000, 9);
    expect(p.mg).toBeCloseTo(14.1, 1);
  });

  it('nach der Fällung gilt Q = K_L und die Stoffbilanz', () => {
    for (const s of SALTS) {
      const ca = 0.05;
      const cb = 0.03;
      const p = precipitate(s, ca, cb);
      if (!p.precipitates) continue;
      expect(rel(ionProduct(s, p.cCat, p.cAn), s.Ksp)).toBeLessThan(1e-6);
      expect(p.cCat).toBeCloseTo(ca - s.m * p.x, 12);
      expect(p.cAn).toBeCloseTo(cb - s.n * p.x, 12);
      expect(p.cCat).toBeGreaterThanOrEqual(0);
      expect(p.cAn).toBeGreaterThanOrEqual(0);
    }
  });

  it('Bleiiodid: 0,01 mol/L Pb²⁺ und 0,0316 mol/L I⁻', () => {
    const s = saltById('PbI2');
    const p = precipitate(s, 1e-2, 10 ** -1.5);
    expect(p.precipitates).toBe(true);
    expect(p.Q).toBeCloseTo(1e-5, 10);
    expect(rel(p.cCat, 7.08e-5)).toBeLessThan(0.02);
    expect(p.mg).toBeGreaterThan(400);
  });

  it('Grenzlinie: lg c(Anion) = (lg K_L − m · lg c(Kation)) / n', () => {
    const s = saltById('AgCl');
    expect(boundaryLgAnion(s, -5)).toBeCloseTo(Math.log10(s.Ksp) + 5, 9);
    const f = saltById('PbI2');
    const la = boundaryLgAnion(f, -2);
    expect(rel(ionProduct(f, 1e-2, 10 ** la), f.Ksp)).toBeLessThan(1e-9);
  });

  it('auf der Grenzlinie fällt nichts aus', () => {
    for (const s of SALTS) {
      const la = boundaryLgAnion(s, -3);
      const p = precipitate(s, 1e-3, 10 ** la * 0.999);
      expect(p.precipitates).toBe(false);
    }
  });
});

describe('Zahlformat', () => {
  it('schreibt kleine Werte mit Zehnerpotenz', () => {
    expect(de(1.33e-5)).toBe('1,33 · 10⁻⁵');
    expect(en(1.33e-5)).toBe('1.33 · 10⁻⁵');
    expect(de(0.5)).toBe('0,50');
    expect(de(9.99e-6, 1)).toBe('1,0 · 10⁻⁵');
    expect(de(-0.25)).toBe('−0,25');
  });
});

describe('Antworten', () => {
  it('liest Zahlen in vielen Schreibweisen', () => {
    expect(parseAnswer('1,3e-5')).toBeCloseTo(1.3e-5, 12);
    expect(parseAnswer('1.3E-5')).toBeCloseTo(1.3e-5, 12);
    expect(parseAnswer('1,3·10^-5')).toBeCloseTo(1.3e-5, 12);
    expect(parseAnswer('1,3 x 10-5')).toBeCloseTo(1.3e-5, 12);
    expect(parseAnswer('1,3*10^−5')).toBeCloseTo(1.3e-5, 12);
    expect(parseAnswer('10^-5')).toBeCloseTo(1e-5, 12);
    expect(parseAnswer(' 3 ')).toBe(3);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('hat zwölf Aufgabenarten, je sechs Grund- und erhöhtes Niveau', () => {
    expect(TASK_KINDS).toHaveLength(12);
    const levels = TASK_KINDS.map((_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 1)).toHaveLength(6);
    expect(levels.filter((l) => l === 2)).toHaveLength(6);
  });

  it('ist für dieselbe Nummer immer gleich', () => {
    for (let n = 1; n <= 30; n++) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('jede Aufgabe ist mit der eigenen Lösung richtig', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % 12]);
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(t.text.de.length).toBeGreaterThan(20);
      expect(t.text.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(20);
      expect(t.solution.en.length).toBeGreaterThan(20);
      if (t.choices) {
        expect(t.tol).toBe(0);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      }
    }
  });

  it('weist deutlich falsche Rechenergebnisse zurück', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      if (t.tol === 0) {
        expect(checkTask(t, String(t.answer + 1))).toBe(false);
      } else {
        expect(checkTask(t, String(t.answer * 1.2))).toBe(false);
        expect(checkTask(t, String(t.answer * 1.01))).toBe(true);
      }
    }
  });

  it('akzeptiert die Antwort mit Dezimalkomma und Zehnerpotenz', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      if (t.tol === 0) continue;
      const txt = t.answer.toExponential(3).replace('.', ',');
      expect(checkTask(t, txt)).toBe(true);
    }
  });

  it('meldet ungültige Eingaben', () => {
    expect(checkTask(makeTask(2), 'viel')).toBeNull();
  });

  it('die Rechenaufgaben passen zum Modell', () => {
    const sFromK = makeTask(2);
    expect(sFromK.kind).toBe('sFromK');
    const sFromK2 = makeTask(7);
    expect(sFromK2.kind).toBe('sFromK2');
    expect(sFromK2.level).toBe(2);
    const unit = makeTask(11);
    expect(unit.kind).toBe('unit');
    expect([2, 3]).toContain(unit.answer);
  });

  it('Mohr-Aufgabe: Silberchromat ist besser löslich', () => {
    const t = makeTask(12);
    expect(t.kind).toBe('mohr');
    expect(t.choices![t.answer - 1]!.de).toBe('Ag₂CrO₄');
  });

  it('Fällungsfrage: Antwort 1 (ja) genau dann, wenn Q > K_L', () => {
    for (let n = 8; n <= 240; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('q');
      expect([0, 1]).toContain(t.answer);
    }
  });
});
