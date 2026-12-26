/**
 * Radikalische Substitution: Bilanz aller gezeigten Gleichungen, Prüfwerte
 * aus dem Steckbrief (docs/chemie/steckbriefe/radikalische-substitution.md),
 * Mehrfachsubstitution, Kettenkinetik, Teilchenreaktor und Aufgaben.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkBalance, elementCounts, isRadical, moleculeById, parseEquation, radicalElectrons } from '../src/sim-core/chem';
import { halogenMolecule, isobutylMolecule, propylMolecule, formulaSub, formulaUnicode } from '../src/simulations/chemie/radikalische-substitution/common';
import {
  activationGap,
  addEquations,
  allEquations,
  balanced,
  bondLimits,
  BOILING_POINT_C,
  bromineLeft,
  canSplit,
  carbonTotal,
  chainEnergetics,
  chainLength,
  chainProfile,
  chainRun,
  checkTask,
  chlorinePerCarbon,
  chBond,
  H_COUNT,
  HALOGENS,
  halogenTotal,
  KIN,
  makeTask,
  productFractions,
  productName,
  productShares,
  radicalStabilization,
  reactivity,
  reactivityAt,
  spectralRegion,
  stepEquation,
  stepPhase,
  STEPS,
  substitutionByIntegration,
  substitutionDistribution,
  TASK_COUNT,
} from '../src/simulations/chemie/radikalische-substitution/model';
import { P_ATOMS, P_KINDS, Reactor } from '../src/simulations/chemie/radikalische-substitution/reactor';
import { hTypes } from '../src/simulations/chemie/radikalische-substitution/scene-selectivity';
import { STRINGS } from '../src/simulations/chemie/radikalische-substitution/strings';

const close = (a: number, b: number, tol: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe('Gleichungen: Bilanz', () => {
  it('jede gezeigte Gleichung ist in Atomen und Ladung ausgeglichen', () => {
    const list = allEquations();
    expect(list.length).toBeGreaterThan(50);
    for (const eq of list) expect(balanced(eq), eq).toBe(true);
  });

  it('jeder Schritt für jedes Halogen (Weg A und B)', () => {
    for (const x of HALOGENS) {
      for (const s of STEPS) {
        const a = checkBalance(parseEquation(stepEquation(s, x, 'a')));
        expect(a.balanced, `${s} ${x}`).toBe(true);
        expect(a.chargeDifference).toBe(0);
        const b = checkBalance(parseEquation(stepEquation(s, x, 'b')));
        expect(b.balanced, `B ${s} ${x}`).toBe(true);
      }
    }
  });

  it('Radikale tragen keine Ladung, aber einen Radikalpunkt', () => {
    const eq = parseEquation(stepEquation('start', 'Cl'));
    const cl = eq.products[0]!;
    expect(cl.coefficient).toBe(2);
    expect(cl.formula.charge).toBe(0);
    expect(cl.formula.radical).toBe(1);
    // Heterolyse zum Vergleich: Ionen ohne Radikalpunkt
    const het = parseEquation('Cl2 -> Cl+ + Cl-');
    expect(het.products.map((t) => t.formula.charge)).toEqual([1, -1]);
    expect(het.products.every((t) => !t.formula.radical)).toBe(true);
  });

  it('Summe der Kettenschritte: Radikale kürzen sich, übrig bleibt die Summengleichung', () => {
    for (const x of HALOGENS) {
      const sum = addEquations(stepEquation('chain1', x), stepEquation('chain2', x));
      expect(sum.cancelled.sort()).toEqual([`${x}·`, 'CH3·'].sort());
      expect(sum.left).toEqual({ CH4: 1, [`${x}2`]: 1 });
      expect(sum.right).toEqual({ [`H${x}`]: 1, [`CH3${x}`]: 1 });
      const target = parseEquation(stepEquation('sum', x));
      expect(Object.keys(sum.left).sort()).toEqual(target.reactants.map((t) => t.formula.source).sort());
    }
  });

  it('Weg B ergibt dieselbe Summe (nur die Energie unterscheidet sich)', () => {
    const sum = addEquations(stepEquation('chain1', 'Cl', 'b'), stepEquation('chain2', 'Cl', 'b'));
    expect(sum.left).toEqual({ CH4: 1, Cl2: 1 });
    expect(sum.right).toEqual({ CH3Cl: 1, HCl: 1 });
  });

  it('Phasen der Schritte', () => {
    expect(STEPS.map(stepPhase)).toEqual(['start', 'chain', 'chain', 'sum', 'term', 'term', 'term']);
  });

  it('Abbruch und Start: Zahl der Radikale', () => {
    const radicals = (side: ReturnType<typeof parseEquation>['reactants']) => side.reduce((s, t) => s + (t.formula.radical ?? 0) * t.coefficient, 0);
    for (const s of STEPS) {
      if (s === 'sum') continue;
      const eq = parseEquation(stepEquation(s, 'Cl'));
      const d = radicals(eq.products) - radicals(eq.reactants);
      expect(d, s).toBe(s === 'start' ? 2 : stepPhase(s) === 'chain' ? 0 : -2);
    }
  });
});

describe('Energetik: Prüfwerte', () => {
  it('Chlor: +7,9 / −107,6 / −99,7 kJ/mol, Hess −99,6', () => {
    const e = chainEnergetics('Cl');
    close(e.step1, 7.9, 0.05);
    close(e.step2, -107.6, 0.05);
    close(e.sum, -99.7, 0.05);
    close(e.hess, -99.6, 0.05);
    close(e.sum, e.hess, 2);
    close(e.start, 242.6, 0.05);
  });

  it('Brom: +73,0 kJ/mol, Summe −28,3, Hess −28,0', () => {
    const e = chainEnergetics('Br');
    close(e.step1, 73.0, 0.05);
    close(e.sum, -28.3, 0.05);
    close(e.hess, -28.0, 0.05);
  });

  it('Bindungsweg und Hess-Weg stimmen für alle Halogene auf 2 kJ/mol', () => {
    for (const x of HALOGENS) {
      const e = chainEnergetics(x);
      close(e.sum, e.hess, 2);
    }
  });

  it('Reihenfolge F ≫ Cl > Br ≫ I im ersten Kettenschritt', () => {
    const s1 = HALOGENS.map((x) => chainEnergetics(x).step1);
    for (let i = 1; i < s1.length; i++) expect(s1[i]!).toBeGreaterThan(s1[i - 1]!);
    expect(chainEnergetics('F').step1).toBeLessThan(0);
    expect(chainEnergetics('I').sum).toBeGreaterThan(0);
    expect(HALOGENS.map(reactivity)).toEqual(['explosive', 'fast', 'slow', 'none']);
  });

  it('Weg B: +89,1 kJ/mol gegen +7,9 für Weg A', () => {
    const e = chainEnergetics('Cl');
    close(e.wrong1, 89.1, 0.05);
    expect(e.wrong1).toBeGreaterThan(e.step1 + 80);
  });

  it('Energieprofil: gültige Stufen, Endwert = Summe', () => {
    for (const x of HALOGENS) {
      for (const path of ['a', 'b'] as const) {
        const p = chainProfile(x, path);
        expect(p.map((s) => s.kind)).toEqual(['state', 'ts', 'state', 'ts', 'state']);
        expect(p[1]!.energy).toBeGreaterThan(Math.max(p[0]!.energy, p[2]!.energy));
        expect(p[3]!.energy).toBeGreaterThan(Math.max(p[2]!.energy, p[4]!.energy));
        const e = chainEnergetics(x);
        close(p[4]!.energy, path === 'a' ? e.sum : e.wrong1 + e.wrong2, 1e-9);
      }
    }
  });

  it('Licht liefert nur den Start: die Kette setzt mehr Wärme frei, als Licht für eine Kette braucht? (Fehlvorstellung 5)', () => {
    const e = chainEnergetics('Cl');
    // Ein Lichtquant (242,6 kJ/mol) startet viele Ketten; schon zehn Kettendurchläufe setzen das Vierfache frei
    expect(-10 * e.sum).toBeGreaterThan(4 * e.start);
  });
});

describe('Grenzwellenlängen', () => {
  it('Cl–Cl 493 nm, Br–Br 620 nm, H3C–H 272 nm', () => {
    const m = Object.fromEntries(bondLimits().map((b) => [b.id, b.nm]));
    close(m['Cl-Cl']!, 493, 0.6);
    close(m['Br-Br']!, 620, 0.6);
    close(m['CH3-H']!, 272, 0.6);
  });

  it('blaues Licht (450 nm) spaltet Cl2, aber nicht C–H', () => {
    expect(canSplit(450, 242.6)).toBe(true);
    expect(canSplit(450, 439.3)).toBe(false);
    expect(canSplit(600, 192.8)).toBe(true);
    expect(canSplit(650, 192.8)).toBe(false);
  });

  it('Farbbereiche', () => {
    expect(spectralRegion(272).de).toBe('UV-C');
    expect(spectralRegion(493).de).toBe('blau');
    expect(spectralRegion(620).de).toBe('rot');
  });
});

describe('Selektivität', () => {
  const share = (alk: Parameters<typeof productShares>[0], x: Parameters<typeof productShares>[1]) => productShares(alk, x).map((s) => Math.round(s.share * 1000) / 10);

  it('Propan + Cl2: 42,9 : 57,1 (statistisch 75 : 25)', () => {
    expect(share('propane', 'Cl')).toEqual([42.9, 57.1]);
    expect(productShares('propane', 'Cl').map((s) => s.statistical)).toEqual([0.75, 0.25]);
  });

  it('Propan + Br2: 3,6 : 96,4', () => {
    expect(share('propane', 'Br')).toEqual([3.6, 96.4]);
  });

  it('2-Methylpropan + Cl2: 64,3 : 35,7; + Br2: 99,5 % tertiär', () => {
    expect(share('isobutane', 'Cl')).toEqual([64.3, 35.7]);
    expect(share('isobutane', 'Br')[1]).toBe(99.5);
  });

  it('Iod: keine Produkte; Fluor fast statistisch', () => {
    expect(productShares('propane', 'I')).toEqual([]);
    const f = productShares('propane', 'F');
    close(f[1]!.share, f[1]!.statistical, 0.06);
  });

  it('Temperaturmodell: sekundär : primär = 1,99 bei 600 K, ΔE_A = 3,44 kJ/mol', () => {
    close(reactivityAt('Cl', 600).sec, 1.99, 0.005);
    close(activationGap('Cl', 'sec'), 3.44, 0.005);
    expect(reactivityAt('Cl', 298.15).sec).toBeCloseTo(4, 10);
    // höher = weniger selektiv
    expect(reactivityAt('Br', 600).tert).toBeLessThan(reactivityAt('Br', 423.15).tert);
  });

  it('Anteile summieren sich zu 1; H-Zählung passt zu den Molekülen', () => {
    for (const alk of ['methane', 'ethane', 'propane', 'isobutane'] as const) {
      for (const x of ['F', 'Cl', 'Br'] as const) close(productShares(alk, x).reduce((s, r) => s + r.share, 0), 1, 1e-12);
    }
    const prop = hTypes(moleculeById('propane')!);
    expect(prop.filter((t) => t === 'prim').length).toBe(H_COUNT.propane.prim);
    expect(prop.filter((t) => t === 'sec').length).toBe(H_COUNT.propane.sec);
    const iso = hTypes(moleculeById('2-methylpropane')!);
    expect(iso.filter((t) => t === 'prim').length).toBe(9);
    expect(iso.filter((t) => t === 'tert').length).toBe(1);
  });

  it('Radikalstabilität tertiär > sekundär > primär > Methyl', () => {
    expect(chBond('methyl')).toBeGreaterThan(chBond('prim'));
    expect(chBond('prim')).toBeGreaterThan(chBond('sec'));
    expect(chBond('sec')).toBeGreaterThan(chBond('tert'));
    close(radicalStabilization('tert'), 439.3 - 403.8, 1e-9);
  });

  it('Produktnamen', () => {
    expect(productName('propane', 'sec', 'Br').de).toBe('2-Brompropan');
    expect(productName('isobutane', 'tert', 'Cl').de).toBe('2-Chlor-2-methylpropan');
    expect(productName('isobutane', 'prim', 'Cl').en).toBe('1-chloro-2-methylpropane');
  });
});

describe('Mehrfachsubstitution', () => {
  it('Grenzfälle: kleiner Umsatz → fast nur CH3Cl; Chlor-Überschuss, voller Umsatz → nur CCl4', () => {
    const f = productFractions(substitutionDistribution(1, 0.001));
    expect(f[0]!).toBeGreaterThan(0.999);
    const d = substitutionDistribution(4, 1);
    close(d[4]!, 1, 1e-12);
    expect(substitutionDistribution(1, 0)).toEqual([1, 0, 0, 0, 0]);
  });

  it('Massenbilanz: Summe = 1 (Kohlenstoff), Cl je C = verbrauchtes Cl2 je CH4', () => {
    for (const r of [0.25, 0.5, 1, 2, 3.5]) {
      for (const u of [0.1, 0.5, 0.9, 1]) {
        const d = substitutionDistribution(r, u);
        close(d.reduce((s, x) => s + x, 0), 1, 1e-12);
        close(chlorinePerCarbon(d), Math.min(4, r * u), 1e-12);
      }
    }
  });

  it('RK4 aus dem Kern stimmt mit der geschlossenen Formel überein', () => {
    for (const [r, u] of [
      [1, 0.5],
      [2, 0.8],
      [0.5, 1],
      [3, 0.3],
    ]) {
      const a = substitutionDistribution(r!, u!);
      const b = substitutionByIntegration(r!, u!);
      a.forEach((v, i) => close(v, b[i]!, 1e-6));
    }
  });

  it('Methan-Überschuss bevorzugt Chlormethan', () => {
    const low = productFractions(substitutionDistribution(0.25, 1))[0]!;
    const high = productFractions(substitutionDistribution(2, 1))[0]!;
    expect(low).toBeGreaterThan(0.85);
    expect(high).toBeLessThan(low);
  });

  it('Siedetemperaturen steigen mit der Zahl der Cl-Atome (Destillation)', () => {
    for (let i = 1; i < BOILING_POINT_C.length; i++) expect(BOILING_POINT_C[i]!).toBeGreaterThan(BOILING_POINT_C[i - 1]!);
  });
});

describe('Kettenreaktion: Konzentrations-Zeit-Verlauf (Modell)', () => {
  it('im Dunkeln keine Reaktion (Chlor)', () => {
    const run = chainRun('Cl', 1, 'off', 20, 20);
    const end = run[run.length - 1]!;
    close(end.c[KIN.CH4]!, 1, 1e-12);
    expect(end.c[KIN.CH3X]!).toBe(0);
  });

  it('im Licht: Methan wird verbraucht, Kettenlänge ≫ 1, Erhaltung von C und Cl', () => {
    const run = chainRun('Cl', 1, 'on', 30, 30);
    const end = run[run.length - 1]!;
    expect(end.c[KIN.CH4]!).toBeLessThan(0.5);
    expect(chainLength(end)).toBeGreaterThan(5);
    for (const s of run) {
      close(carbonTotal(s.c), 1, 1e-6);
      close(halogenTotal(s.c), 2, 1e-6);
    }
  });

  it('Lichtblitz: Kette läuft kurz nach und kommt dann zum Stillstand', () => {
    const run = chainRun('Cl', 1, 'flash', 20, 40);
    const at = (t: number) => run.find((s) => s.t >= t - 1e-9)!;
    expect(at(2.5).c[KIN.CH3X]!).toBeGreaterThan(at(2).c[KIN.CH3X]!);
    // Umsatzrate während des Blitzes gegen später (Radikale verschwinden durch Abbruch)
    const during = (at(0).c[KIN.CH4]! - at(1.5).c[KIN.CH4]!) / 1.5;
    const late = (at(10).c[KIN.CH4]! - at(20).c[KIN.CH4]!) / 10;
    expect(late).toBeLessThan(during / 10);
    expect(at(20).c[KIN.X]!).toBeLessThan(at(1.5).c[KIN.X]! / 20);
  });

  it('Brom langsamer als Chlor, Iod ohne Produkt, Fluor auch im Dunkeln', () => {
    const p = (x: 'F' | 'Cl' | 'Br' | 'I', prog: 'on' | 'off') => {
      const r = chainRun(x, 1, prog, 20, 20);
      return r[r.length - 1]!.c[KIN.CH3X]!;
    };
    expect(p('Br', 'on')).toBeLessThan(p('Cl', 'on') / 3);
    expect(p('I', 'on')).toBe(0);
    expect(p('F', 'off')).toBeGreaterThan(0.1);
  });
});

describe('Teilchenreaktor', () => {
  it('Atombilanz bleibt erhalten', () => {
    const r = new Reactor({ halogen: 'Cl', ratio: 1, seed: 3 });
    const a0 = r.atoms();
    for (let i = 0; i < 1800; i++) r.step(1 / 60, 1);
    expect(r.atoms()).toEqual(a0);
    expect(r.photons).toBeGreaterThan(0);
    expect(r.products()).toBeGreaterThan(0);
  });

  it('im Dunkeln passiert nichts, obwohl CH4 und Cl2 oft zusammenstoßen', () => {
    const r = new Reactor({ halogen: 'Cl', ratio: 1, seed: 5 });
    for (let i = 0; i < 1800; i++) r.step(1 / 60, 0);
    expect(r.count('CH4')).toBe(22);
    expect(r.count('X2')).toBe(22);
    expect(r.photons + r.chain1 + r.chain2 + r.terms).toBe(0);
  });

  it('nur Methan belichtet: Licht geht durch, keine Reaktion', () => {
    const r = new Reactor({ halogen: 'Cl', ratio: 1, only: 'ch4', seed: 2 });
    for (let i = 0; i < 1200; i++) r.step(1 / 60, 1);
    expect(r.passed).toBeGreaterThan(0);
    expect(r.photons).toBe(0);
    expect(r.count('CH4')).toBe(r.particles.length);
  });

  it('erst Halogen belichten, dann Methan im Dunkeln: Reaktion nur mit vorhandenen Radikalen', () => {
    const r = new Reactor({ halogen: 'Cl', ratio: 1, only: 'x2', seed: 4 });
    expect(r.flash(3)).toBe(3);
    const radicals = r.radicals();
    expect(radicals).toBe(6);
    r.addMethane(22);
    for (let i = 0; i < 1800; i++) r.step(1 / 60, 0);
    expect(r.photons).toBe(3);
    // höchstens so viele Ketten wie Radikale, und am Ende keine Radikale mehr oder wenige
    expect(r.radicals()).toBeLessThanOrEqual(radicals);
  });

  it('gleicher Startwert → gleicher Verlauf (Bildtests)', () => {
    const run = () => {
      const r = new Reactor({ halogen: 'Cl', ratio: 1, seed: 9 });
      for (let i = 0; i < 600; i++) r.step(1 / 60, 1);
      return r.particles.map((p) => `${p.kind}${p.x.toFixed(4)}`).join();
    };
    expect(run()).toBe(run());
  });

  it('Iod bildet keine Produkte, Fluor reagiert ohne Licht', () => {
    const i = new Reactor({ halogen: 'I', ratio: 1, seed: 1 });
    for (let k = 0; k < 1800; k++) i.step(1 / 60, 1);
    expect(i.products()).toBe(0);
    const f = new Reactor({ halogen: 'F', ratio: 1, seed: 1 });
    for (let k = 0; k < 3600; k++) f.step(1 / 60, 0);
    expect(f.products()).toBeGreaterThan(0);
  });

  it('Atomtabelle der Teilchenarten passt zu den Formeln', () => {
    const formula: Record<string, string> = { CH4: 'CH4', X2: 'Cl2', X: 'Cl', CH3: 'CH3', HX: 'HCl', CH3X: 'CH3Cl', CH2X: 'CH2Cl', CH2X2: 'CH2Cl2', C2H6: 'C2H6' };
    for (const k of P_KINDS) {
      const f = parseEquation(`${formula[k]} -> ${formula[k]}`).reactants[0]!.formula.atoms;
      expect([f.C ?? 0, f.H ?? 0, f.Cl ?? 0], k).toEqual(P_ATOMS[k]);
    }
  });
});

describe('Moleküle der Simulation', () => {
  it('zeichnet die Ionen der Heterolyse ohne zusätzliche H-Atome', () => {
    for (const x of HALOGENS) for (const kind of ['Xplus', 'Xminus'] as const) expect(halogenMolecule(kind, x).atoms.map((a) => a.el)).toEqual([x]);
  });
  it('Halogen-Moleküle haben die richtigen Atome und Radikale', () => {
    for (const x of HALOGENS) {
      expect(elementCounts(halogenMolecule('CH3X', x))).toEqual({ C: 1, H: 3, [x]: 1 });
      expect(elementCounts(halogenMolecule('CH2X2', x))).toEqual({ C: 1, H: 2, [x]: 2 });
      expect(elementCounts(halogenMolecule('HX', x))).toEqual({ H: 1, [x]: 1 });
      expect(isRadical(halogenMolecule('X', x))).toBe(true);
      expect(isRadical(halogenMolecule('CH2X', x))).toBe(true);
      expect(elementCounts(halogenMolecule('CH2X', x))).toEqual({ C: 1, H: 2, [x]: 1 });
      expect(isRadical(halogenMolecule('X2', x))).toBe(false);
    }
  });

  it('Propan- und 2-Methylpropan-Abkömmlinge', () => {
    expect(elementCounts(propylMolecule('sec-X', 'Br'))).toEqual({ C: 3, H: 7, Br: 1 });
    expect(elementCounts(propylMolecule('prim-X', 'Cl'))).toEqual({ C: 3, H: 7, Cl: 1 });
    expect(elementCounts(isobutylMolecule('tert-X', 'Br'))).toEqual({ C: 4, H: 9, Br: 1 });
    expect(elementCounts(isobutylMolecule('prim-X', 'Cl'))).toEqual({ C: 4, H: 9, Cl: 1 });
    const rad = isobutylMolecule('prim-rad', 'Cl');
    expect(elementCounts(rad)).toEqual({ C: 4, H: 9 });
    expect(radicalElectrons(rad).reduce((a, b) => a + b, 0)).toBe(1);
  });

  it('Formelschreibweise', () => {
    expect(formulaSub('CH3X·', 'Cl')).toBe('CH_{3}Cl·');
    expect(formulaSub('2 X2', 'Br')).toBe('2 Br_{2}');
    expect(formulaUnicode('CH2Cl2')).toBe('CH₂Cl₂');
  });
});

describe('Schulversuch', () => {
  it('Brom im Dunkeln bleibt, im Licht nimmt es ab (Halbwertszeit 40 s)', () => {
    expect(bromineLeft(100, 0)).toBe(1);
    close(bromineLeft(40, 1), 0.5, 1e-12);
    expect(bromineLeft(200, 1)).toBeLessThan(0.05);
  });
});

describe('Aufgaben', () => {
  it('14 Aufgabenarten, zwei Niveaus, jede mit Lösung in beiden Sprachen', () => {
    const kinds = new Set<number>();
    for (let n = 1; n <= 2 * TASK_COUNT; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(20);
      expect(t.solution.en.length).toBeGreaterThan(20);
      if (t.options) {
        expect(t.correct).toBeGreaterThanOrEqual(0);
        expect(t.correct).toBeLessThan(t.options.length);
        expect(checkTask(t, String(t.correct! + 1))).toBe('ok');
        expect(checkTask(t, String(((t.correct! + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isFinite(t.value)).toBe(true);
        expect(checkTask(t, String(t.value).replace('.', ','))).toBe('ok');
        expect(checkTask(t, String(t.value! + 3 * (t.tolerance ?? 1) + 1))).toBe('wrong');
      }
    }
    expect(kinds.size).toBe(TASK_COUNT);
  });

  it('Rechenaufgaben treffen die Prüfwerte', () => {
    expect(makeTask(9).value!).toBeCloseTo(57.14, 1);
    expect(makeTask(13).value!).toBeCloseTo(89.1, 1);
    const t14 = makeTask(14);
    expect([493, 620]).toContain(Math.round(t14.value!));
  });

  it('Eingaben: Komma, Einheit, Unsinn', () => {
    const t = makeTask(13);
    expect(checkTask(t, '89,1 kJ/mol')).toBe('ok');
    expect(checkTask(t, '89.5')).toBe('ok');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '')).toBe('invalid');
  });

  it('gleiche Nummer → gleiche Aufgabe', () => {
    expect(JSON.stringify(makeTask(23))).toBe(JSON.stringify(makeTask(23)));
  });
});

describe('Texte', () => {
  it('Deutsch und Englisch haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });

  it('jeder verwendete Schlüssel existiert', () => {
    const dir = 'src/simulations/chemie/radikalische-substitution';
    const used = new Set<string>();
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts'))) {
      const src = readFileSync(`${dir}/${f}`, 'utf8');
      for (const m of src.matchAll(/(?:\btr|ctx\.t)\('([a-zA-Z0-9]+)'/g)) used.add(m[1]!);
    }
    expect(used.size).toBeGreaterThan(50);
    for (const k of used) expect(STRINGS.de, k).toHaveProperty(k);
  });
});
