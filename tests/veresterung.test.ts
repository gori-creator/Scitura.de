import { describe, expect, it } from 'vitest';
import { checkBalance, molarMass, parseEquation } from '../src/sim-core/chem';
import {
  baseAmounts,
  ACIDS,
  acidFormula,
  ALCOHOLS,
  alcoholFormula,
  allEsters,
  applyEvent,
  boilingComparison,
  bondSum,
  CARBONATE_EQUATION,
  carbonHybrid,
  checkTask,
  C_NAOH,
  DIRECTIONS,
  electronCount,
  equationBalanced,
  equilibriumAmounts,
  equilibriumExtent,
  ester,
  esterFormula,
  esterVolume,
  formalCharge,
  isotopeDestination,
  K_EST,
  makeTask,
  MAX_STAGES,
  newBench,
  N_H2SO4,
  observation,
  overallEquation,
  quotient,
  rateConstant,
  rates,
  SAMPLE_FRACTION,
  SCALE,
  simulate,
  smellLevel,
  stageCharge,
  stageComposition,
  stageCount,
  stages,
  startSample,
  stepAmounts,
  stepBench,
  sub,
  TASK_COUNT,
  timeTo95,
  timeWindow,
  titrate,
  TUBE_KINDS,
  yieldOf,
  type Amounts,
  type EqRun,
} from '../src/simulations/chemie/veresterung/model';
import { arrowList } from '../src/simulations/chemie/veresterung/scene-mechanism';
import { resonanceStage } from '../src/simulations/chemie/veresterung/formula';
import { STRINGS } from '../src/simulations/chemie/veresterung/strings';

const run = (n0: Amounts, o: Partial<EqRun> = {}): EqRun => ({ n0, cat: true, warm: true, mark: false, events: [], ...o });

describe('Mechanismus: Stufen', () => {
  it('Veresterung hat sieben, Verseifung vier Stufen', () => {
    expect(stageCount('ver')).toBe(7);
    expect(stageCount('sap')).toBe(4);
    expect(MAX_STAGES).toBe(7);
  });
  it('Bilanz: Atome und Ladung bleiben in jeder Stufe gleich', () => {
    for (const d of DIRECTIONS) {
      const list = stages(d);
      const first = stageComposition(list[0]!);
      const q = stageCharge(list[0]!);
      for (const s of list) {
        expect(stageComposition(s), `${d} ${s.id}`).toEqual(first);
        expect(stageCharge(s), `${d} ${s.id}`).toBe(q);
      }
    }
  });
  it('Veresterung: C 4, H 11, O 3, Ladung +1 (mit H⁺); Verseifung: C 4, H 9, O 3, Ladung −1', () => {
    expect(stageComposition(stages('ver')[0]!)).toEqual({ C: 4, H: 11, O: 3 });
    expect(stageCharge(stages('ver')[0]!)).toBe(1);
    expect(stageComposition(stages('sap')[0]!)).toEqual({ C: 4, H: 9, O: 3 });
    expect(stageCharge(stages('sap')[0]!)).toBe(-1);
  });
  it('Formalladungen passen zu den angegebenen Ladungen (C, O, H)', () => {
    for (const d of DIRECTIONS) {
      for (const s of stages(d)) {
        for (const at of s.atoms) {
          const fc = formalCharge(s, at.id);
          if (fc === null) continue;
          expect(fc, `${d} ${s.id} ${at.id}`).toBe(at.charge ?? 0);
        }
      }
    }
  });
  it('Oktettregel: O immer 8 Elektronen, C 8 außer im Carbenium-Ion (6), H 2 oder 0 (H⁺)', () => {
    for (const d of DIRECTIONS) {
      for (const s of stages(d)) {
        for (const at of s.atoms) {
          const n = electronCount(s, at.id);
          if (n === null) continue;
          if (at.f === 'O') expect(n, `${d} ${s.id} ${at.id}`).toBe(8);
          if (at.f === 'C') expect(n, `${d} ${s.id} ${at.id}`).toBe(at.charge === 1 ? 6 : 8);
          if (at.f === 'H') expect(n, `${d} ${s.id} ${at.id}`).toBe(at.charge === 1 ? 0 : 2);
        }
      }
    }
  });
  it('genau eine Carbenium-Stufe mit C⁺ (Elektrophil)', () => {
    const plus = stages('ver').filter((s) => s.atoms.some((a) => a.id === 'C' && a.charge === 1));
    expect(plus.map((s) => s.id)).toEqual(['carbenium']);
  });
  it('Hybridisierung: sp³ nur im tetraedrischen Zwischenprodukt', () => {
    expect(stages('ver').map(carbonHybrid)).toEqual(['sp2', 'sp2', 'sp2', 'sp3', 'sp3', 'sp2', 'sp2']);
    expect(stages('sap').map(carbonHybrid)).toEqual(['sp2', 'sp3', 'sp2', 'sp2']);
  });
  it('Katalysator H⁺ steht am Anfang und am Ende frei', () => {
    const list = stages('ver');
    const freeH = (i: number) => list[i]!.atoms.filter((a) => a.f === 'H' && a.charge === 1 && bondSum(list[i]!, a.id) === 0);
    expect(freeH(0)).toHaveLength(1);
    expect(freeH(list.length - 1)).toHaveLength(1);
    expect(freeH(3)).toHaveLength(0);
  });
  it('alle Stufen außer der letzten haben Pfeile; Pfeilanker existieren', () => {
    for (const d of DIRECTIONS) {
      const list = stages(d);
      list.forEach((s, i) => {
        if (i < list.length - 1) expect(s.arrows.length, `${d} ${s.id}`).toBeGreaterThan(0);
        else expect(s.arrows).toHaveLength(0);
        for (const a of [...s.arrows, ...(s.wrong ? [s.wrong] : [])]) {
          for (const an of [a.from, a.to]) {
            if ('atom' in an) expect(s.atoms.some((x) => x.id === an.atom), `${s.id} ${an.atom}`).toBe(true);
            else if ('lp' in an) {
              const at = s.atoms.find((x) => x.id === an.lp);
              expect(at?.lp?.[an.k], `${s.id} lp ${an.lp}:${an.k}`).toBeDefined();
            } else expect(s.bonds.some((b) => (b.a === an.bond[0] && b.b === an.bond[1]) || (b.a === an.bond[1] && b.b === an.bond[0])), `${s.id} bond ${an.bond}`).toBe(true);
          }
        }
      });
    }
  });
  it('Pfeile beginnen nie an einem Atom ohne freies Elektronenpaar (Ausnahme: falscher Pfeil)', () => {
    for (const d of DIRECTIONS) {
      for (const s of stages(d)) {
        for (const a of s.arrows) expect('atom' in a.from, `${s.id}`).toBe(false);
        if (s.wrong) expect(s.wrong.why.de.startsWith('Falsch') || s.wrong.why.de.startsWith('Möglich')).toBe(true);
      }
    }
  });
  it('jede Stufe mit Pfeilen hat einen falschen Pfeil zur Pfeilprüfung', () => {
    for (const d of DIRECTIONS) for (const s of stages(d).slice(0, -1)) expect(s.wrong, `${d} ${s.id}`).toBeDefined();
  });
  it('Pfeilliste: falscher Pfeil nur mit Schalter, genau einmal', () => {
    const s = stages('ver')[3]!;
    expect(arrowList(s, false, 3).some((a) => a.wrong)).toBe(false);
    const l = arrowList(s, true, 3);
    expect(l.filter((a) => a.wrong)).toHaveLength(1);
    expect(l).toHaveLength(s.arrows.length + 1);
  });
  it('¹⁸O: Alkohol-Sauerstoff landet bei der Veresterung im Ester, bei der Verseifung im Alkohol', () => {
    expect(isotopeDestination('ver')).toBe('ester');
    expect(isotopeDestination('sap')).toBe('alc');
    // genau ein markiertes Atom in jeder Stufe
    for (const d of DIRECTIONS) for (const s of stages(d)) expect(s.atoms.filter((a) => a.iso)).toHaveLength(1);
    // das Wasser enthält den Säure-Sauerstoff
    const last = stages('ver')[6]!;
    expect(last.atoms.find((a) => a.mol === 'water' && a.f === 'O')!.iso).toBeFalsy();
  });
  it('Grenzformeln: gleiche Atome, gleiche Ladung, andere Bindungen', () => {
    for (const d of DIRECTIONS) {
      for (const s of stages(d)) {
        const r = resonanceStage(s);
        if (!r) continue;
        expect(stageComposition(r)).toEqual(stageComposition(s));
        expect(stageCharge(r)).toBe(stageCharge(s));
        for (const at of r.atoms) {
          const fc = formalCharge(r, at.id);
          if (fc !== null) expect(fc, `${s.id} ${at.id}`).toBe(at.charge ?? 0);
        }
      }
    }
    expect(stages('ver').filter((s) => s.resonance).map((s) => s.id)).toEqual(['protoniert', 'abgespalten']);
    expect(stages('sap').filter((s) => s.resonance).map((s) => s.id)).toEqual(['produkte']);
  });
  it('Gesamtgleichungen sind ausgeglichen', () => {
    for (const d of DIRECTIONS) expect(equationBalanced(overallEquation(d))).toBe(true);
    expect(equationBalanced(CARBONATE_EQUATION)).toBe(true);
  });
});

describe('Gleichgewicht (von Hand gerechnet)', () => {
  it('1 mol + 1 mol, K = 4 → x = 2/3 mol', () => {
    expect(equilibriumExtent({ acid: 1, alc: 1, ester: 0, water: 0 })).toBeCloseTo(2 / 3, 10);
  });
  it('1 mol + 3 mol → 0,903 mol; 1 mol + 2 mol → 0,845 mol', () => {
    expect(equilibriumExtent({ acid: 1, alc: 3, ester: 0, water: 0 })).toBeCloseTo((16 - Math.sqrt(112)) / 6, 10);
    expect(equilibriumExtent({ acid: 1, alc: 3, ester: 0, water: 0 })).toBeCloseTo(0.903, 3);
    expect(equilibriumExtent({ acid: 1, alc: 2, ester: 0, water: 0 })).toBeCloseTo(0.845, 3);
  });
  it('Rückreaktion: 1 mol Ester + 1 mol Wasser → gleiche Lage (Ester 2/3)', () => {
    const e = equilibriumAmounts({ acid: 0, alc: 0, ester: 1, water: 1 });
    expect(e.ester).toBeCloseTo(2 / 3, 10);
    expect(e.acid).toBeCloseTo(1 / 3, 10);
  });
  it('im Gleichgewicht ist Q = K', () => {
    for (const n of [
      { acid: 1, alc: 1, ester: 0, water: 0 },
      { acid: 2, alc: 0.5, ester: 0.5, water: 1 },
      { acid: 0.5, alc: 3, ester: 0, water: 2 },
    ]) expect(quotient(equilibriumAmounts(n))).toBeCloseTo(K_EST, 8);
  });
  it('Gleichgewichtsmengen sind nie negativ', () => {
    for (const s of [0, 0.5, 1, 3]) for (const b of [0, 1, 4]) for (const e of [0, 1]) for (const w of [0, 2]) {
      const q = equilibriumAmounts({ acid: s, alc: b, ester: e, water: w });
      for (const v of Object.values(q)) expect(v).toBeGreaterThanOrEqual(-1e-12);
    }
  });
  it('schon im Gleichgewicht: kein Umsatz (0,5/0,5/1/1)', () => {
    expect(equilibriumExtent({ acid: 0.5, alc: 0.5, ester: 1, water: 1 })).toBeCloseTo(0, 10);
  });
  it('Ausbeute bezogen auf das unterschüssige Edukt', () => {
    const n0 = { acid: 1, alc: 3, ester: 0, water: 0 };
    expect(yieldOf(n0, equilibriumAmounts(n0))).toBeCloseTo(0.903, 3);
  });
  it('Le Chatelier: Wasser entfernen erhöht die Estermenge', () => {
    const r = run({ acid: 1, alc: 1, ester: 0, water: 0 }, { events: [{ t: 6, kind: 'water' }] });
    const c = simulate(r, 12, 300);
    const before = c.find((s) => s.t >= 5.95)!.n.ester;
    const after = c[c.length - 1]!.n.ester;
    expect(before).toBeCloseTo(2 / 3, 2);
    expect(after).toBeGreaterThan(before + 0.1);
    // neue Lage von Hand: Start 1/3, 1/3, 2/3, 0 → Q = K
    const eq = equilibriumAmounts({ acid: 1 / 3, alc: 1 / 3, ester: 2 / 3, water: 0 });
    expect(after).toBeCloseTo(eq.ester, 2);
  });
  it('Alkohol zugeben verschiebt zum Ester, Ester entfernen verschiebt ebenfalls nach rechts', () => {
    const base = startSample(run({ acid: 1 / 3, alc: 1 / 3, ester: 2 / 3, water: 2 / 3 }));
    expect(quotient(applyEvent(base, 'alcohol').n)).toBeLessThan(K_EST);
    expect(quotient(applyEvent(base, 'ester').n)).toBe(0);
    expect(applyEvent(base, 'water').n.water).toBe(0);
  });
});

describe('Rechnung nach einem Eingriff', () => {
  const n0 = { acid: 1, alc: 1, ester: 0, water: 0 };
  it('ohne Eingriff und vor dem Eingriff zählen die Startmengen', () => {
    expect(baseAmounts(run(n0), 5)).toEqual({ n: n0, changed: false });
    expect(baseAmounts(run(n0, { events: [{ t: 8, kind: 'water' }] }), 5).changed).toBe(false);
  });
  it('nach „Wasser entfernen“ führt die Rechnung auf die Mengen, die der Verlauf erreicht', () => {
    const r = run(n0, { events: [{ t: 8, kind: 'water' }] });
    const base = baseAmounts(r, 8.5);
    expect(base.changed).toBe(true);
    expect(base.n.water).toBe(0);
    const eq = equilibriumAmounts(base.n);
    const curve = simulate(r, 100, 400);
    const end = curve[curve.length - 1]!.n;
    for (const k of ['acid', 'alc', 'ester', 'water'] as const) expect(eq[k]).toBeCloseTo(end[k], 3);
    // vorher standen hier die Werte für die Startmengen
    expect(Math.abs(eq.ester - equilibriumAmounts(n0).ester)).toBeGreaterThan(0.05);
  });
});

describe('Kinetik (Modell)', () => {
  it('Katalysator und Wärme beschleunigen, ändern aber K nicht', () => {
    expect(rateConstant(true, true)).toBeGreaterThan(rateConstant(true, false));
    expect(rateConstant(true, false)).toBeGreaterThan(rateConstant(false, false));
    const n = { acid: 1 / 3, alc: 1 / 3, ester: 2 / 3, water: 2 / 3 };
    for (const [c, w] of [[true, true], [false, false], [true, false]] as const) {
      const r = rates(n, rateConstant(c, w));
      expect(r.fwd).toBeCloseTo(r.back, 12);
    }
  });
  it('mit und ohne Katalysator dasselbe Endergebnis', () => {
    const a = simulate(run({ acid: 1, alc: 1, ester: 0, water: 0 }), 40, 400);
    const b = simulate(run({ acid: 1, alc: 1, ester: 0, water: 0 }, { cat: false }), 4000, 400);
    expect(a[a.length - 1]!.n.ester).toBeCloseTo(2 / 3, 3);
    expect(b[b.length - 1]!.n.ester).toBeCloseTo(2 / 3, 3);
  });
  it('ohne Katalysator dauert es viel länger (Faktor = Katalysatorfaktor)', () => {
    const t1 = timeTo95(run({ acid: 1, alc: 1, ester: 0, water: 0 }));
    const t2 = timeTo95(run({ acid: 1, alc: 1, ester: 0, water: 0 }, { cat: false }));
    expect(t2 / t1).toBeCloseTo(50, 0);
    expect(t1).toBeGreaterThan(1);
    expect(t1).toBeLessThan(4);
  });
  it('Stoffbilanz im Verlauf: Säure + Ester und Alkohol + Ester bleiben konstant', () => {
    const c = simulate(run({ acid: 2, alc: 1, ester: 0.5, water: 0 }), 8, 200);
    for (const s of c) {
      expect(s.n.acid + s.n.ester).toBeCloseTo(2.5, 9);
      expect(s.n.alc + s.n.ester).toBeCloseTo(1.5, 9);
      expect(s.n.water - s.n.ester).toBeCloseTo(-0.5, 9);
    }
  });
  it('dynamisches Gleichgewicht: Mengen konstant, Markierung wandert in den Alkohol', () => {
    const c = simulate(run({ acid: 0.5, alc: 0.5, ester: 1, water: 1 }, { mark: true }), 20, 400);
    const end = c[c.length - 1]!;
    expect(end.n.ester).toBeCloseTo(1, 9);
    expect(end.eStar + end.aStar).toBeCloseTo(1, 9);
    // Gleichverteilung: Anteil markiert in Ester und Alkohol gleich → 1 · 1/1,5
    expect(end.eStar).toBeCloseTo(2 / 3, 3);
    expect(end.aStar).toBeCloseTo(1 / 3, 3);
    expect(end.fwd).toBeCloseTo(end.back, 6);
    expect(end.fwd).toBeGreaterThan(1);
  });
  it('RK4-Schritt hält Mengen nicht negativ', () => {
    let s = startSample(run({ acid: 0.01, alc: 3, ester: 0, water: 0 }));
    for (let i = 0; i < 2000; i++) s = stepAmounts(s, rateConstant(true, true), 0.05);
    expect(s.n.acid).toBeGreaterThanOrEqual(0);
  });
  it('Zeitfenster sind „schöne“ Werte und reichen bis fast ins Gleichgewicht', () => {
    for (const c of [true, false]) for (const w of [true, false]) {
      const T = timeWindow(c, w);
      expect([2, 4, 6, 10, 20, 40, 60, 100, 200, 400, 600, 1000, 2000]).toContain(T);
      expect(T).toBeGreaterThanOrEqual(timeTo95(run({ acid: 1, alc: 1, ester: 0, water: 0 }, { cat: c, warm: w })) * 0.9);
    }
  });
});

describe('Ester-Baukasten', () => {
  it('Ethylethanoat: Name, Formel, Masse, Siedetemperatur, Geruch', () => {
    const e = ester('c2', 'et');
    expect(e.iupac.de).toBe('Ethylethanoat');
    expect(e.iupac.en).toBe('Ethyl ethanoate');
    expect(e.classic.de).toBe('Ethansäureethylester');
    expect(e.condensed).toBe('CH3COOC2H5');
    expect(e.molecular).toBe('C4H8O2');
    expect(e.M).toBeCloseTo(88.11, 2);
    expect(e.bp).toBe(77);
    expect(e.smell).toBe('klebstoff');
  });
  it('Bananenester 3-Methylbutylethanoat: 130,19 g/mol', () => {
    const e = ester('c2', 'iso');
    expect(e.classic.de).toBe('Ethansäure-3-methylbutylester');
    expect(e.molecular).toBe('C7H14O2');
    expect(e.M).toBeCloseTo(130.19, 2);
    expect(e.smell).toBe('banane');
  });
  it('alle 28 Ester: Summenformel CnH2nO2, Halbstruktur passt dazu, Gleichung ausgeglichen', () => {
    const list = allEsters();
    expect(list).toHaveLength(ACIDS.length * ALCOHOLS.length);
    for (const e of list) {
      expect(e.molecular).toBe(esterFormula(e.acid.c, e.alcohol.c));
      expect(molarMass(e.condensed)).toBeCloseTo(e.M, 6);
      expect(equationBalanced(e.equation), e.key).toBe(true);
      // Massenbilanz der Kondensation
      expect(molarMass(acidFormula(e.acid)) + molarMass(alcoholFormula(e.alcohol))).toBeCloseTo(e.M + molarMass('H2O'), 6);
    }
  });
  it('Siedetemperaturen: Ester tiefer als die Säure (keine Wasserstoffbrücken)', () => {
    for (const e of allEsters()) {
      const rows = boilingComparison(e);
      const es = rows.find((r) => r.id === 'ester')!;
      expect(es.hbond).toBe(false);
      if (es.bp !== null && e.acid.c + e.alcohol.c <= 4) expect(es.bp).toBeLessThan(e.acid.bp + 5);
    }
    // Ethylethanoat leichter flüchtig als Ethansäure, etwa wie Ethanol
    expect(ester('c2', 'et').bp!).toBeLessThan(ester('c2', 'et').acid.bp);
  });
  it('Siedetemperatur steigt mit der Kettenlänge (gleiche Säure)', () => {
    for (const ac of ACIDS) {
      const bps = ['me', 'et', 'pr', 'bu'].map((al) => ester(ac.id, al).bp!);
      for (let i = 1; i < bps.length; i++) expect(bps[i]!).toBeGreaterThan(bps[i - 1]!);
    }
  });
  it('Säure- und Alkoholformeln', () => {
    expect(acidFormula(ACIDS[0]!)).toBe('CH2O2');
    expect(acidFormula(ACIDS[1]!)).toBe('C2H4O2');
    expect(alcoholFormula(ALCOHOLS[0]!)).toBe('CH4O');
    expect(molarMass(acidFormula(ACIDS[1]!))).toBeCloseTo(60.05, 2);
    expect(molarMass(alcoholFormula(ALCOHOLS[1]!))).toBeCloseTo(46.07, 2);
  });
  it('Massenbilanz der Gesamtreaktion: 60,05 + 46,07 = 88,11 + 18,02', () => {
    const eq = parseEquation(overallEquation('ver'));
    expect(checkBalance(eq).balanced).toBe(true);
    expect(molarMass('C2H4O2') + molarMass('C2H6O')).toBeCloseTo(molarMass('C4H8O2') + molarMass('H2O'), 6);
    expect(molarMass('C2H4O2') + molarMass('C2H6O')).toBeCloseTo(106.12, 1);
  });
});

describe('Versuch', () => {
  it('drei Gläser; ohne Katalysator kaum Ester, mit Katalysator deutlich, mit Überschuss am meisten', () => {
    const b = newBench(true);
    expect(b.tubes.map((t) => t.kind)).toEqual(TUBE_KINDS);
    stepBench(b, 20);
    const [o, k, u] = b.tubes.map((t) => t.sample.n.ester);
    expect(o!).toBeLessThan(0.05);
    expect(k!).toBeGreaterThan(o! * 10);
    expect(u!).toBeGreaterThan(k!);
    expect(observation(b.tubes[0]!)).toBe('none');
    expect(smellLevel(b.tubes[2]!)).toBeGreaterThanOrEqual(smellLevel(b.tubes[1]!));
  });
  it('Wasserbad beschleunigt', () => {
    const warm = newBench(true);
    const cold = newBench(false);
    stepBench(warm, 30);
    stepBench(cold, 30);
    expect(warm.tubes[1]!.sample.n.ester).toBeGreaterThan(cold.tubes[1]!.sample.n.ester * 3);
  });
  it('ausgegossene Gläser reagieren nicht weiter', () => {
    const b = newBench(true);
    stepBench(b, 10);
    b.tubes[1]!.poured = true;
    const e = b.tubes[1]!.sample.n.ester;
    stepBench(b, 30);
    expect(b.tubes[1]!.sample.n.ester).toBe(e);
  });
  it('Esterphase: 0,1 mol Ester = 8,81 g = 9,79 mL', () => {
    const b = newBench(true);
    b.tubes[1]!.sample = { ...b.tubes[1]!.sample, n: { acid: 0, alc: 0, ester: 1, water: 1 } };
    expect(esterVolume(b.tubes[1]!)).toBeCloseTo(9.79, 2);
  });
  it('Titration im Gleichgewicht (von Hand): Blindwert 0,75 mL, Verbrauch 7,40–7,45 mL, K ≈ 4', () => {
    const b = newBench(true);
    stepBench(b, 1440);
    const t = titrate(b.tubes[1]!);
    expect(t.blank).toBeCloseTo((2 * N_H2SO4 * SAMPLE_FRACTION * 1000) / C_NAOH, 9);
    expect(t.blank).toBeCloseTo(0.75, 9);
    expect(t.volume).toBeGreaterThanOrEqual(7.4);
    expect(t.volume).toBeLessThanOrEqual(7.45);
    expect(t.nAcid).toBeCloseTo(SCALE / 3, 3);
    expect(t.q).toBeGreaterThan(3.8);
    expect(t.q).toBeLessThan(4.2);
  });
  it('Titration ohne Katalysator: kein Blindwert; frisch angesetzt: 20 mL', () => {
    const b = newBench(true);
    const t = titrate(b.tubes[0]!);
    expect(t.blank).toBe(0);
    expect(t.volume).toBeCloseTo(20, 9);
    expect(t.q).toBeCloseTo(0, 9);
  });
  it('Natriumcarbonat-Gleichung: Bilanz C 6/6, Ladung −2/−2', () => {
    const c = checkBalance(parseEquation(CARBONATE_EQUATION));
    expect(c.balanced).toBe(true);
  });
});

describe('Aufgaben', () => {
  it('14 Aufgabenarten, zwei Niveaus', () => {
    expect(TASK_COUNT).toBe(14);
    const levels = Array.from({ length: 14 }, (_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 'basic')).toHaveLength(7);
    expect(levels.filter((l) => l === 'advanced')).toHaveLength(7);
  });
  it('richtige Antworten werden als richtig erkannt, über mehrere Runden', () => {
    for (let n = 1; n <= 70; n++) {
      const t = makeTask(n);
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        const wrong = String(((t.answer + 1) % t.options.length) + 1);
        expect(checkTask(t, wrong)).toBe('wrong');
        // keine doppelten Antworten
        expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${n}`).toBe(t.options.length);
      } else expect(checkTask(t, String(t.answer + 10 * (t.tolerance ?? 1) + 1))).toBe('wrong');
    }
  });
  it('ungültige Eingaben', () => {
    const t = makeTask(1);
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '9')).toBe('invalid');
  });
  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    for (let n = 1; n <= 70; n++) {
      const t = makeTask(n);
      if (t.kind === 11) {
        const b = Number(/(\d+(,\d)?) mol Ethanol/.exec(t.question.de)![1]!.replace(',', '.'));
        expect(t.answer).toBeCloseTo(equilibriumExtent({ acid: 1, alc: b, ester: 0, water: 0 }), 3);
      }
      if (t.kind === 10) expect(t.answer).toBeCloseTo(4, 6);
      if (t.kind === 9) expect(t.unit).toBe('g/mol');
    }
  });
  it('Einheiten in der Antwort werden akzeptiert', () => {
    const t = makeTask(9);
    expect(checkTask(t, `${String(t.answer).replace('.', ',')} g/mol`)).toBe('ok');
    const m = makeTask(14);
    expect(checkTask(m, `${String(m.answer).replace('.', ',')} g`)).toBe('ok');
  });
  it('Formeln mit tiefgestellten Ziffern', () => {
    expect(sub('C4H8O2')).toBe('C₄H₈O₂');
    expect(sub('CH3COOC2H5')).toBe('CH₃COOC₂H₅');
  });
});

describe('Texte', () => {
  it('EN hat alle Schlüssel von DE', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
  it('Platzhalter stimmen in beiden Sprachen überein', () => {
    const vars = (s: string) => (s.match(/\{(\w+)\}/g) ?? []).sort().join(',');
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(vars(STRINGS.en[k]), k).toBe(vars(STRINGS.de[k]));
  });
  it('Beobachtungen und Gläser haben Texte', () => {
    const de = STRINGS.de as Record<string, string>;
    for (const o of ['none', 'weak', 'clear', 'strong']) expect(de[`obs_${o}`]).toBeTruthy();
    for (const k of TUBE_KINDS) expect(de[`tube_${k}`]).toBeTruthy();
  });
  it('keine Platzhalter, die mit Indizes kollidieren', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    for (const k of Object.keys(de)) {
      const names = (de[k]!.match(/\{(\w+)\}/g) ?? []).map((m) => m.slice(1, -1));
      for (const n of names) {
        expect(de[k]!.includes(`_{${n}}`), k).toBe(false);
        expect(en[k]!.includes(`_{${n}}`), k).toBe(false);
      }
    }
  });
  it('Stufen haben Namen und Erklärungen in beiden Sprachen', () => {
    for (const d of DIRECTIONS) {
      for (const s of stages(d)) {
        for (const l of ['de', 'en'] as const) {
          expect(s.name[l].length).toBeGreaterThan(3);
          expect(s.step[l].length).toBeGreaterThan(10);
          expect(s.note[l].length).toBeGreaterThan(10);
          for (const a of s.arrows) expect(a.text[l].length).toBeGreaterThan(10);
        }
      }
    }
  });
});
