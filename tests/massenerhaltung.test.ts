import { describe, expect, it } from 'vitest';
import { elementBySymbol, molarMass } from '../src/sim-core/chem';
import {
  atomMass,
  balanceMass,
  checkTask,
  conversion,
  coreMolarMass,
  DALTON,
  DALTON_IDS,
  DALTON_STATEMENTS,
  daltonAtoms,
  daltonMasses,
  display,
  EXP_IDS,
  EXPERIMENTS,
  formulaMass,
  makeTask,
  massRatio,
  massTrend,
  numText,
  oxygenPerIron,
  PAIR_IDS,
  PAIRS,
  parseAnswer,
  reactPair,
  shapeBonds,
  shapeOffsets,
  sideAtoms,
  sideMass,
  simpleRatio,
  TASK_KINDS,
  type Shape,
} from '../src/simulations/chemie/massenerhaltung/model';

/** Atome einer Formelgleichung je Seite zählen (Koeffizienten, Indizes, Klammern) */
function equationAtoms(eq: string): { left: Record<string, number>; right: Record<string, number> } {
  const side = (s: string) => {
    const out: Record<string, number> = {};
    for (const term of s.split(' + ')) {
      const m = /^(\d+)\s+(.*)$/.exec(term.trim());
      const coef = m ? Number(m[1]) : 1;
      const f = (m ? m[2]! : term.trim()).replace(/_/g, '');
      // Klammern auflösen: Cu(OH)2 → CuO2H2
      const flat = f.replace(/\(([^)]+)\)(\d+)/g, (_, inner: string, k: string) => inner.replace(/([A-Z][a-z]?)(\d*)/g, (_m: string, el: string, n: string) => `${el}${(Number(n) || 1) * Number(k)}`));
      const re = /([A-Z][a-z]?)(\d*)/g;
      let a: RegExpExecArray | null;
      while ((a = re.exec(flat))) out[a[1]!] = (out[a[1]!] ?? 0) + coef * (a[2] ? Number(a[2]) : 1);
    }
    return out;
  };
  const [l, r] = eq.split(' → ') as [string, string];
  return { left: side(l), right: side(r) };
}

describe('Atommassen und Formelmassen', () => {
  it('Atommassen stammen aus den Elementdaten des Kerns (auf 0,01 u gerundet)', () => {
    for (const el of ['H', 'C', 'O', 'Mg', 'S', 'Fe', 'Cu']) {
      expect(Math.abs(atomMass(el) - elementBySymbol(el)!.molarMass)).toBeLessThanOrEqual(0.00501);
    }
    expect(atomMass('O')).toBe(16);
    expect(atomMass('Fe')).toBe(55.85);
    expect(() => atomMass('Xx')).toThrow();
  });

  it('Prüfwerte: CO₂ = 44,01 u, H₂O = 18,02 u, CH₄ = 16,05 u', () => {
    expect(formulaMass('CO_2')).toBe(44.01);
    expect(formulaMass('H_2O')).toBe(18.02);
    expect(formulaMass('CH_4')).toBe(16.05);
    expect(formulaMass('FeS')).toBe(87.91);
  });

  it('Summe gerundeter Atommassen weicht kaum von der molaren Masse des Kerns ab', () => {
    for (const f of ['CO_2', 'H_2O', 'FeS', 'MgO', 'Cu_2S', 'Fe_2O_3', 'CH_4']) {
      expect(Math.abs(formulaMass(f) - coreMolarMass(f))).toBeLessThan(0.03);
      expect(coreMolarMass(f)).toBeCloseTo(molarMass(f.replace(/_/g, '')), 9);
    }
  });

  it('Stahlwolle: 3 Fe + 2 O₂ → Fe₃O₄ bindet 0,382 g Sauerstoff je g Eisen', () => {
    expect(oxygenPerIron()).toBeCloseTo(0.382, 3);
  });
});

describe('Versuche auf der Waage', () => {
  it('sechs Versuche mit Namen, Beobachtung und Deutung in beiden Sprachen', () => {
    expect(EXP_IDS).toHaveLength(6);
    for (const id of EXP_IDS) {
      const e = EXPERIMENTS[id];
      expect(e.id).toBe(id);
      for (const t of [e.name, e.word, e.observe, e.whyOpen, e.whyClosed]) {
        expect(t.de.length).toBeGreaterThan(3);
        expect(t.en.length).toBeGreaterThan(3);
      }
      expect(e.duration).toBeGreaterThan(0);
      expect(e.timeScale).toBeGreaterThan(0);
    }
  });

  it('Formelgleichungen der Versuche sind ausgeglichen', () => {
    for (const id of EXP_IDS) {
      const f = EXPERIMENTS[id].formula;
      if (!f) continue;
      const { left, right } = equationAtoms(f);
      expect(left).toEqual(right);
    }
  });

  it('Gasfluss passt zum Vorzeichen der Massenänderung im offenen Gefäß', () => {
    for (const id of EXP_IDS) {
      const e = EXPERIMENTS[id];
      if (e.gas === 'in') expect(e.dmOpen).toBeGreaterThan(0);
      if (e.gas === 'out') expect(e.dmOpen).toBeLessThan(0);
      if (e.gas === 'none') expect(e.dmOpen).toBe(0);
    }
  });

  it('geschlossen bleibt die Masse zu jeder Zeit gleich', () => {
    for (const id of EXP_IDS) {
      const e = EXPERIMENTS[id];
      for (let t = 0; t <= e.duration * 1.5; t += e.duration / 10) {
        const X = conversion(e, t, true);
        expect(balanceMass(e, X, true)).toBe(e.m0Closed);
      }
      expect(massTrend(e, true)).toBe('same');
    }
  });

  it('offen: Stahlwolle wird schwerer, Kerze und Brause leichter, Fällung bleibt gleich', () => {
    expect(massTrend(EXPERIMENTS.stahlwolle, false)).toBe('up');
    expect(massTrend(EXPERIMENTS.kerze, false)).toBe('down');
    expect(massTrend(EXPERIMENTS.brause, false)).toBe('down');
    expect(massTrend(EXPERIMENTS.streich, false)).toBe('down');
    expect(massTrend(EXPERIMENTS.cus, false)).toBe('down');
    expect(massTrend(EXPERIMENTS.faellung, false)).toBe('same');
  });

  it('Umsatz wächst monoton von 0 bis 1 und bleibt dann bei 1', () => {
    for (const id of EXP_IDS) {
      const e = EXPERIMENTS[id];
      let last = -1;
      for (let t = 0; t <= e.duration * 2; t += e.duration / 40) {
        const X = conversion(e, t, false);
        expect(X).toBeGreaterThanOrEqual(last - 1e-12);
        expect(X).toBeGreaterThanOrEqual(0);
        expect(X).toBeLessThanOrEqual(1);
        last = X;
      }
      expect(conversion(e, 0, false)).toBe(0);
      expect(conversion(e, e.duration, false)).toBeCloseTo(1, 9);
      expect(conversion(e, e.duration * 3, false)).toBe(1);
    }
  });

  it('geschlossen begrenzt der Sauerstoff im Gefäß den Umsatz (Stahlwolle, Kerze)', () => {
    const sw = EXPERIMENTS.stahlwolle;
    expect(conversion(sw, sw.duration * 2, true)).toBeCloseTo(sw.xClosed, 9);
    expect(sw.xClosed).toBeLessThan(0.5);
    const k = EXPERIMENTS.kerze;
    expect(conversion(k, k.duration, true)).toBeCloseTo(k.xClosed, 9);
    // Brause, Fällung: kein Sauerstoff nötig – voller Umsatz
    expect(conversion(EXPERIMENTS.brause, 100, true)).toBe(1);
    expect(conversion(EXPERIMENTS.faellung, 100, true)).toBe(1);
  });

  it('Anzeige der Waage: offen nachher = vorher + Δm, auf 0,01 g gerundet', () => {
    const sw = EXPERIMENTS.stahlwolle;
    expect(display(balanceMass(sw, 1, false))).toBe(42.46);
    expect(display(balanceMass(EXPERIMENTS.kerze, 1, false))).toBe(24.5);
    expect(display(balanceMass(EXPERIMENTS.brause, 1, false))).toBe(153.3);
    expect(display(1.005)).toBeCloseTo(1, 2);
  });

  it('Stahlwolle offen: Zunahme passt zur gebundenen Sauerstoffmasse (≈ 1,2 g Eisen umgesetzt)', () => {
    const sw = EXPERIMENTS.stahlwolle;
    const iron = sw.dmOpen / oxygenPerIron();
    expect(iron).toBeGreaterThan(1);
    expect(iron).toBeLessThan(1.4);
  });

  it('Massenänderungen sind klein gegenüber der Gesamtmasse (höchstens 2 %)', () => {
    for (const id of EXP_IDS) {
      const e = EXPERIMENTS[id];
      expect(Math.abs(e.dmOpen) / e.m0Open).toBeLessThanOrEqual(0.02);
    }
  });

  it('erhitzte Versuche: Streichholzköpfe und Kupfer + Schwefel; Fällung ohne Schalter', () => {
    expect(EXP_IDS.filter((id) => EXPERIMENTS[id].heated).sort()).toEqual(['cus', 'streich']);
    expect(EXPERIMENTS.faellung.closable).toBe(false);
    expect(EXP_IDS.filter((id) => EXPERIMENTS[id].closable)).toHaveLength(5);
  });
});

describe('Teilchenbild nach Dalton', () => {
  it('fünf Reaktionen, alle Gleichungen ausgeglichen (Atome je Seite gleich)', () => {
    expect(DALTON_IDS).toHaveLength(5);
    for (const id of DALTON_IDS) {
      const r = DALTON[id];
      expect(sideAtoms(r.reactants)).toEqual(sideAtoms(r.products));
      const { left, right } = equationAtoms(r.formula);
      expect(left).toEqual(right);
      expect(left).toEqual(sideAtoms(r.reactants));
    }
  });

  it('Masse vorher = nachher in u; Prüfwerte CO₂ 44,01 u und CH₄ + 2 O₂ = 80,05 u', () => {
    for (const id of DALTON_IDS) {
      const r = DALTON[id];
      expect(sideMass(r.reactants)).toBeCloseTo(sideMass(r.products), 9);
    }
    expect(sideMass(DALTON.c.products)).toBe(44.01);
    expect(sideMass(DALTON.ch4.reactants)).toBe(80.05);
    expect(sideMass(DALTON.fes.products)).toBe(87.91);
  });

  it('Atome je Molekül passen zur Formel und zur Form', () => {
    for (const id of DALTON_IDS) {
      for (const s of [...DALTON[id].reactants, ...DALTON[id].products]) {
        const count: Record<string, number> = {};
        for (const a of s.atoms) count[a] = (count[a] ?? 0) + 1;
        expect(count).toEqual(equationAtoms(`${s.formula} → ${s.formula}`).left);
        expect(shapeOffsets(s.shape)).toHaveLength(s.atoms.length);
      }
    }
  });

  it('Bindungen verweisen nur auf vorhandene Plätze', () => {
    const shapes: Shape[] = ['single', 'pair', 'line3', 'bent3', 'tetra5', 'oxide5'];
    for (const sh of shapes) {
      const n = shapeOffsets(sh).length;
      for (const [a, b] of shapeBonds(sh)) {
        expect(a).toBeLessThan(n);
        expect(b).toBeLessThan(n);
        expect(a).not.toBe(b);
      }
    }
  });

  it('Zuordnung der Atome: jedes Edukt- und jedes Produkt-Atom genau einmal, gleiches Element', () => {
    for (const id of DALTON_IDS) {
      const r = DALTON[id];
      const list = daltonAtoms(r);
      const total = Object.values(sideAtoms(r.reactants)).reduce((a, b) => a + b, 0) * r.units;
      expect(list).toHaveLength(total);
      const keyF = new Set(list.map((a) => `${a.from.s}:${a.from.k}:${a.from.slot}`));
      const keyT = new Set(list.map((a) => `${a.to.s}:${a.to.k}:${a.to.slot}`));
      expect(keyF.size).toBe(total);
      expect(keyT.size).toBe(total);
      for (const a of list) {
        expect(r.reactants[a.from.s]!.atoms[a.from.slot]).toBe(a.el);
        expect(r.products[a.to.s]!.atoms[a.to.slot]).toBe(a.el);
        expect(a.unit).toBeGreaterThanOrEqual(0);
        expect(a.unit).toBeLessThan(r.units);
      }
    }
  });

  it('Gesamtmasse bleibt bei jedem Fortschritt gleich, offen wie geschlossen', () => {
    for (const id of DALTON_IDS) {
      const r = DALTON[id];
      const ref = sideMass(r.reactants) * r.units;
      for (let p = 0; p <= 1.0001; p += 0.1) {
        for (const open of [true, false]) {
          const m = daltonMasses(r, p, open);
          expect(m.total).toBeCloseTo(ref, 1);
          if (!open) expect(m.outside).toBe(0);
        }
      }
    }
  });

  it('offen: Holzkohle-Waage sinkt auf 0, Rost-Waage steigt, Eisen + Schwefel bleibt', () => {
    const c0 = daltonMasses(DALTON.c, 0, true);
    const c1 = daltonMasses(DALTON.c, 1, true);
    expect(c0.balance).toBeCloseTo(4 * 12.01, 6);
    expect(c1.balance).toBe(0);
    expect(c1.outside).toBeCloseTo(4 * 44.01, 6);
    const f0 = daltonMasses(DALTON.fe, 0, true);
    const f1 = daltonMasses(DALTON.fe, 1, true);
    expect(f1.balance - f0.balance).toBeCloseTo(6 * 2 * 16, 6);
    expect(daltonMasses(DALTON.fes, 0, true).balance).toBe(daltonMasses(DALTON.fes, 1, true).balance);
  });

  it('Methan: alles Gas, nur geschlossen sinnvoll', () => {
    expect(DALTON.ch4.openable).toBe(false);
    expect([...DALTON.ch4.reactants, ...DALTON.ch4.products].every((s) => s.phase === 'g')).toBe(true);
    expect(DALTON_IDS.filter((id) => DALTON[id].openable)).toHaveLength(4);
  });

  it('Dalton-Aussagen: fünf richtige, drei falsche, zweisprachig', () => {
    expect(DALTON_STATEMENTS.filter((s) => s.right)).toHaveLength(5);
    expect(DALTON_STATEMENTS.filter((s) => !s.right)).toHaveLength(3);
    for (const s of DALTON_STATEMENTS) expect(s.text.en.length).toBeGreaterThan(10);
  });
});

describe('Feste Massenverhältnisse', () => {
  it('Prüfwerte: Fe : S ≈ 1,742 (7 : 4), Cu : S ≈ 3,96, Mg : O ≈ 1,52, H : O ≈ 0,126', () => {
    expect(massRatio(PAIRS.fes)).toBeCloseTo(1.742, 3);
    expect(massRatio(PAIRS.cus)).toBeCloseTo(3.964, 2);
    expect(massRatio(PAIRS.mgo)).toBeCloseTo(1.519, 3);
    expect(massRatio(PAIRS.h2o)).toBeCloseTo(0.126, 3);
    expect(simpleRatio(PAIRS.fes)).toEqual([7, 4]);
    expect(simpleRatio(PAIRS.mgo)).toEqual([3, 2]);
    expect(simpleRatio(PAIRS.h2o)).toEqual([1, 8]);
    expect(simpleRatio(PAIRS.cus)).toEqual([4, 1]);
  });

  it('10 g Fe + 10 g S → 15,74 g FeS, 4,26 g S übrig', () => {
    const r = reactPair(PAIRS.fes, 10, 10);
    expect(r.product).toBeCloseTo(15.74, 2);
    expect(r.restB).toBeCloseTo(4.26, 2);
    expect(r.restA).toBe(0);
    expect(r.limiting).toBe('a');
  });

  it('Masse bleibt erhalten: Produkt + Reste = Edukte, für viele Kombinationen', () => {
    for (const id of PAIR_IDS) {
      for (let a = 0; a <= 20; a += 2.5) {
        for (let b = 0; b <= 20; b += 2.5) {
          const r = reactPair(PAIRS[id], a, b);
          expect(r.product + r.restA + r.restB).toBeCloseTo(a + b, 9);
          expect(r.usedA / Math.max(r.usedB, 1e-12)).toBeCloseTo(r.usedB > 0 ? massRatio(PAIRS[id]) : 0, 6);
          expect(r.restA === 0 || r.restB === 0).toBe(true);
        }
      }
    }
  });

  it('genau passende Mengen: nichts übrig', () => {
    const r = reactPair(PAIRS.fes, 7, 7 / massRatio(PAIRS.fes));
    expect(r.limiting).toBe('none');
    expect(r.restA + r.restB).toBe(0);
  });

  it('negative Eingaben zählen als 0', () => {
    const r = reactPair(PAIRS.mgo, -3, 5);
    expect(r.product).toBe(0);
    expect(r.restB).toBe(5);
  });

  it('Formeln der Verbindungen passen zur Atomzahl', () => {
    for (const id of PAIR_IDS) {
      const p = PAIRS[id];
      const { left } = equationAtoms(`${p.product} → ${p.product}`);
      expect(left[p.a]).toBe(p.na);
      expect(left[p.b]).toBe(p.nb);
    }
  });
});

describe('Aufgaben', () => {
  it('12 Arten, je 6 auf zwei Niveaus, mindestens zwei Vorhersage-Aufgaben', () => {
    expect(TASK_KINDS).toHaveLength(12);
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 1)).toHaveLength(6);
    expect(tasks.filter((t) => t.level === 2)).toHaveLength(6);
    expect(tasks.filter((t) => t.predict).length).toBeGreaterThanOrEqual(2);
    expect(tasks.map((t) => t.kind)).toEqual([...TASK_KINDS]);
  });

  it('jede Aufgabe ist lösbar: die eigene Antwort wird als richtig erkannt', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer)).toBe(true);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(checkTask(t, String(t.answer))).toBe(true);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      } else {
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer + 5))).toBe(false);
      }
      for (const s of [t.text.de, t.text.en, t.solution.de, t.solution.en]) expect(s).not.toMatch(/undefined|NaN/);
    }
  });

  it('gleiche Nummer → gleiche Aufgabe', () => {
    expect(makeTask(29)).toEqual(makeTask(29));
  });

  it('Vorhersage-Aufgaben passen zum Versuchsmodell', () => {
    const order = ['up', 'same', 'down'];
    const steel = makeTask(2);
    expect(steel.kind).toBe('steel');
    expect(order[steel.answer - 1]).toBe(massTrend(EXPERIMENTS.stahlwolle, false));
    const ball = makeTask(10);
    expect(ball.kind).toBe('closed');
    expect(order[ball.answer - 1]).toBe(massTrend(EXPERIMENTS.brause, true));
    for (let n = 3; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('candle');
      const closed = t.text.de.includes('Glasglocke');
      expect(order[t.answer - 1]).toBe(massTrend(EXPERIMENTS.kerze, closed));
    }
  });

  it('Summen- und Produktaufgaben rechnen mit 7 : 4', () => {
    for (let n = 1; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('sum');
      const m = /^([\d,]+) g Eisen reagieren vollständig mit ([\d,]+) g/.exec(t.text.de)!;
      const a = Number(m[1]!.replace(',', '.'));
      const b = Number(m[2]!.replace(',', '.'));
      expect(t.answer).toBeCloseTo(a + b, 6);
      expect(a / b).toBeCloseTo(7 / 4, 1);
    }
    for (let n = 12; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('product');
      const fe = Number(/aus ([\d,]+) g Eisen/.exec(t.text.de)![1]!.replace(',', '.'));
      expect(t.answer).toBeCloseTo((fe * 11) / 7, 1);
    }
  });

  it('Überschuss-Aufgabe: Rest = Schwefel − 4/7 · Eisen', () => {
    for (let n = 8; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('excess');
      const m = /Du erhitzt ([\d,]+) g Eisen mit ([\d,]+) g Schwefel/.exec(t.text.de)!;
      const fe = Number(m[1]!.replace(',', '.'));
      const s = Number(m[2]!.replace(',', '.'));
      expect(t.answer).toBeCloseTo(s - (fe * 4) / 7, 1);
      expect(t.answer).toBeGreaterThan(0);
    }
  });

  it('Teilchenmasse in u stimmt mit formulaMass überein', () => {
    for (let n = 11; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('u');
      const f = /Teilchens (\S+) in u/.exec(t.text.de)![1]!;
      expect(t.answer).toBeCloseTo(formulaMass(f.replace(/(\d+)/g, '_$1')), 6);
    }
  });

  it('Verhältnis-Aufgabe nutzt massRatio', () => {
    for (let n = 9; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('ratio');
      const id = PAIR_IDS.find((k) => t.text.de.includes(`In ${PAIRS[k].product.replace('_', '')} `))!;
      expect(t.answer).toBeCloseTo(massRatio(PAIRS[id]), 2);
    }
  });

  it('Zahlen: Dezimalkomma, echtes Minus; Antworten mit Komma werden gelesen', () => {
    expect(numText(-1.5, 1)).toEqual({ de: '−1,5', en: '−1.5' });
    expect(parseAnswer('0,7')).toBe(0.7);
    expect(parseAnswer('−2')).toBe(-2);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('x')).toBeNull();
  });
});
