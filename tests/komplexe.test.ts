import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation, parseFormula } from '../src/sim-core/chem';
import {
  allEquations,
  angleDeg,
  BEST_REAGENT,
  CHELATE_PAIRS,
  CHELATE_SITES,
  chargeSum,
  chelateEquation,
  chelateExchange,
  checkTask,
  COMPLEX_IDS,
  COMPLEXES,
  complexCharge,
  complexFormula,
  complexFormulaPlain,
  complexName,
  coordinationNumber,
  denticity,
  donorAtoms,
  EXCHANGE_IDS,
  fractions,
  freeLigand,
  freeMetalFraction,
  GEOMETRY_CN,
  lgBeta,
  lgBetaTotal,
  LIGANDS,
  ligandCount,
  makeTask,
  meanLigands,
  METALS,
  minLigandAngle,
  overallEquation,
  parseAnswer,
  PROBE_IDS,
  PROBES,
  prettyEquation,
  REAGENT_IDS,
  roman,
  rotate,
  sitePositions,
  speciation,
  speciesFormula,
  superCharge,
  SYSTEMS,
  TASK_COUNT,
  testResult,
  type ComplexId,
  type LigandId,
  type V3,
} from '../src/simulations/chemie/komplexe/model';
import { buildModel, modelExtent, polyhedronEdges } from '../src/simulations/chemie/komplexe/draw';
import sim from '../src/simulations/chemie/komplexe/index';

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

describe('Liganden', () => {
  it('Ladung und Zähnigkeit', () => {
    const expected: Record<LigandId, [number, number]> = {
      h2o: [0, 1],
      nh3: [0, 1],
      cl: [-1, 1],
      cn: [-1, 1],
      scn: [-1, 1],
      oh: [-1, 1],
      co: [0, 1],
      en: [0, 2],
      edta: [-4, 6],
    };
    for (const [id, [q, d]] of Object.entries(expected) as [LigandId, [number, number]][]) {
      expect(LIGANDS[id].charge, id).toBe(q);
      expect(denticity(id), id).toBe(d);
    }
  });

  it('Formel des freien Teilchens passt zur Ladung', () => {
    for (const lg of Object.values(LIGANDS)) {
      const f = parseFormula(lg.formula);
      expect(f.charge, lg.id).toBe(lg.charge);
    }
  });

  it('Donoratome sind N, O, C, Cl oder S', () => {
    for (const lg of Object.values(LIGANDS)) for (const d of lg.donors) expect(['N', 'O', 'C', 'Cl', 'S']).toContain(d);
    expect(LIGANDS.cn.donors).toEqual(['C']);
    expect(LIGANDS.co.donors).toEqual(['C']);
    expect(LIGANDS.edta.donors.filter((d) => d === 'N').length).toBe(2);
    expect(LIGANDS.edta.donors.filter((d) => d === 'O').length).toBe(4);
  });

  it('Kurzzeichen nur bei mehrzähnigen Liganden', () => {
    for (const lg of Object.values(LIGANDS)) expect(Boolean(lg.short), lg.id).toBe(lg.donors.length > 1);
  });
});

describe('Komplexe: Ladung, Koordinationszahl, Formel', () => {
  it('mindestens 15 Komplexe', () => {
    expect(COMPLEX_IDS.length).toBeGreaterThanOrEqual(15);
  });

  it('Ladung aus der Formel stimmt mit der Ladungsrechnung überein', () => {
    for (const id of COMPLEX_IDS) {
      const c = COMPLEXES[id];
      const f = parseFormula(complexFormulaPlain(c));
      expect(f.charge, id).toBe(complexCharge(c));
    }
  });

  it('bekannte Ladungen', () => {
    const q: Partial<Record<ComplexId, number>> = {
      'cu-aqua': 2,
      'cu-ammin': 2,
      cucl4: -2,
      'ag-ammin': 1,
      'fe-scn': 2,
      'fecn6-4': -4,
      'fecn6-3': -3,
      cocl4: -2,
      'zn-hydroxo': -2,
      cisplatin: 0,
      'ni-co4': 0,
      'ca-edta': -2,
      'ni-en': 2,
    };
    for (const [id, v] of Object.entries(q) as [ComplexId, number][]) expect(complexCharge(COMPLEXES[id]), id).toBe(v);
  });

  it('Koordinationszahl passt zur Gestalt', () => {
    for (const id of COMPLEX_IDS) {
      const c = COMPLEXES[id];
      expect(coordinationNumber(c), id).toBe(GEOMETRY_CN[c.geo]);
    }
  });

  it('Koordinationszahl ≠ Zahl der Liganden bei Chelatkomplexen', () => {
    expect(ligandCount(COMPLEXES['ni-en'])).toBe(3);
    expect(coordinationNumber(COMPLEXES['ni-en'])).toBe(6);
    expect(ligandCount(COMPLEXES['ca-edta'])).toBe(1);
    expect(coordinationNumber(COMPLEXES['ca-edta'])).toBe(6);
    expect(ligandCount(COMPLEXES['cu-ammin'])).toBe(6);
  });

  it('Formeln zum Anzeigen', () => {
    expect(complexFormula(COMPLEXES['cu-ammin'])).toBe('[Cu(NH_3)_4(H_2O)_2]²⁺');
    expect(complexFormula(COMPLEXES['fecn6-4'])).toBe('[Fe(CN)_6]⁴⁻');
    expect(complexFormula(COMPLEXES['ag-ammin'])).toBe('[Ag(NH_3)_2]⁺');
    expect(complexFormula(COMPLEXES['ni-en'])).toBe('[Ni(en)_3]²⁺');
    expect(complexFormula(COMPLEXES.cisplatin)).toBe('[Pt(NH_3)_2Cl_2]');
  });

  it('Oxidationszahlen im Bereich 0 … +3', () => {
    for (const id of COMPLEX_IDS) {
      const ox = COMPLEXES[id].ox;
      expect(ox, id).toBeGreaterThanOrEqual(0);
      expect(ox, id).toBeLessThanOrEqual(3);
    }
    expect(COMPLEXES['ni-co4'].ox).toBe(0);
    expect(COMPLEXES['fecn6-3'].ox).toBe(3);
  });

  it('Ladungsrechnung als Text', () => {
    expect(chargeSum(COMPLEXES.cocl4)).toContain('−2');
    expect(chargeSum(COMPLEXES['cu-ammin'])).toContain('+2');
  });

  it('jeder Komplex hat Farbe und Hinweis in beiden Sprachen', () => {
    for (const id of COMPLEX_IDS) {
      const c = COMPLEXES[id];
      expect(c.color.name.de.length, id).toBeGreaterThan(2);
      expect(c.color.name.en.length, id).toBeGreaterThan(2);
      expect(c.note.de.length, id).toBeGreaterThan(20);
      expect(c.note.en.length, id).toBeGreaterThan(20);
      expect(METALS[c.metal], id).toBeDefined();
    }
  });
});

describe('Namen nach IUPAC', () => {
  it('deutsche Namen', () => {
    expect(complexName(COMPLEXES['cu-ammin'], 'de')).toBe('Tetraammindiaquakupfer(II)-Ion');
    expect(complexName(COMPLEXES['fe-scn'], 'de')).toBe('Pentaaquathiocyanatoeisen(III)-Ion');
    expect(complexName(COMPLEXES['cu-en'], 'de')).toBe('Diaquabis(ethylendiamin)kupfer(II)-Ion');
    expect(complexName(COMPLEXES['ni-en'], 'de')).toBe('Tris(ethylendiamin)nickel(II)-Ion');
  });

  it('Anionen enden auf -at', () => {
    for (const id of COMPLEX_IDS) {
      const c = COMPLEXES[id];
      const name = complexName(c, 'de');
      if (complexCharge(c) < 0) expect(name, id).toMatch(/at\([IV0]+\)-Ion$/);
    }
    expect(complexName(COMPLEXES['fecn6-4'], 'de')).toContain('ferrat(II)');
    expect(complexName(COMPLEXES.cocl4, 'de')).toContain('cobaltat(II)');
  });

  it('neutrale Komplexe ohne „Ion“', () => {
    expect(complexName(COMPLEXES.cisplatin, 'de')).toBe('Diammindichloridoplatin(II)');
    expect(complexName(COMPLEXES['ni-co4'], 'de')).toMatch(/nickel\(0\)$/);
  });

  it('englische Namen enden auf „ion“ bei geladenen Komplexen', () => {
    for (const id of COMPLEX_IDS) {
      const c = COMPLEXES[id];
      const en = complexName(c, 'en');
      if (complexCharge(c) !== 0) expect(en, id).toMatch(/ ion$/);
      else expect(en, id).not.toMatch(/ ion$/);
    }
  });

  it('römische Zahlen und Ladungszeichen', () => {
    expect(roman(0)).toBe('0');
    expect(roman(1)).toBe('I');
    expect(roman(2)).toBe('II');
    expect(roman(3)).toBe('III');
    expect(superCharge(2)).toBe('²⁺');
    expect(superCharge(-4)).toBe('⁴⁻');
    expect(superCharge(1)).toBe('⁺');
    expect(superCharge(-1)).toBe('⁻');
    expect(superCharge(0)).toBe('');
  });
});

describe('Geometrie', () => {
  it('Plätze sind Einheitsvektoren', () => {
    for (const geo of ['linear', 'tetraeder', 'quadrat', 'oktaeder'] as const) {
      for (const p of sitePositions(geo)) expect(close(Math.hypot(...p), 1)).toBe(true);
      expect(sitePositions(geo).length).toBe(GEOMETRY_CN[geo]);
    }
  });

  it('Winkel: linear 180°, tetraedrisch 109,47°, quadratisch und oktaedrisch 90°', () => {
    expect(minLigandAngle(COMPLEXES['ag-ammin'])).toBeCloseTo(180, 6);
    expect(minLigandAngle(COMPLEXES.cocl4)).toBeCloseTo(109.47, 2);
    expect(minLigandAngle(COMPLEXES.cisplatin)).toBeCloseTo(90, 6);
    expect(minLigandAngle(COMPLEXES['cu-aqua'])).toBeCloseTo(90, 6);
  });

  it('Chelatplätze liegen cis (90°) und werden nicht doppelt belegt', () => {
    const pos = sitePositions('oktaeder');
    for (const pair of [...CHELATE_SITES.en, ...CHELATE_SITES.en2]) expect(angleDeg(pos[pair[0]!]!, pos[pair[1]!]!)).toBeCloseTo(90, 6);
    expect(new Set(CHELATE_SITES.en.flat()).size).toBe(6);
    expect(new Set(CHELATE_SITES.edta[0]).size).toBe(6);
  });

  it('jeder Platz höchstens einmal belegt', () => {
    for (const id of COMPLEX_IDS) {
      const d = donorAtoms(COMPLEXES[id]);
      expect(new Set(d.map((a) => a.site)).size, id).toBe(d.length);
      expect(d.length, id).toBe(coordinationNumber(COMPLEXES[id]));
    }
  });

  it('Kupfer-Amminkomplex: axiale Bindungen gestreckt', () => {
    const d = donorAtoms(COMPLEXES['cu-ammin']);
    const axial = d.filter((a) => Math.abs(a.dir[1]) > 0.9);
    const eq = d.filter((a) => Math.abs(a.dir[1]) < 0.1);
    expect(axial.length).toBe(2);
    for (const a of axial) expect(a.symbol).toBe('O');
    for (const a of eq) expect(a.symbol).toBe('N');
    expect(Math.min(...axial.map((a) => a.r))).toBeGreaterThan(Math.max(...eq.map((a) => a.r)));
  });

  it('Drehung erhält die Länge', () => {
    const p: V3 = [0.3, -0.7, 0.4];
    const q = rotate(p, 0.8, -0.5);
    expect(close(Math.hypot(...q), Math.hypot(...p))).toBe(true);
  });

  it('Modell: Zentralion plus Atome, alle Bindungen gültig', () => {
    for (const id of COMPLEX_IDS) {
      const c = COMPLEXES[id];
      const m = buildModel(c);
      expect(m.atoms[0]!.symbol, id).toBe(c.metal);
      expect(m.bonds.filter((b) => b.dative).length, id).toBe(coordinationNumber(c));
      for (const b of m.bonds) {
        expect(b.a, id).toBeLessThan(m.atoms.length);
        expect(b.b, id).toBeLessThan(m.atoms.length);
      }
      expect(modelExtent(c), id).toBeGreaterThan(1);
    }
  });

  it('Chelatringe: zwei C-Atome je en-Brücke', () => {
    const m = buildModel(COMPLEXES['ni-en']);
    expect(m.atoms.filter((a) => a.symbol === 'C').length).toBe(6);
    expect(m.atoms.filter((a) => a.symbol === 'N').length).toBe(6);
    const e = buildModel(COMPLEXES['ca-edta']);
    expect(e.atoms.filter((a) => a.symbol === 'C').length).toBe(10);
  });

  it('Polyeder: Oktaeder 12 Kanten, Tetraeder 6, Quadrat 4, linear keine', () => {
    expect(polyhedronEdges(COMPLEXES['cu-aqua']).length).toBe(12);
    expect(polyhedronEdges(COMPLEXES.cocl4).length).toBe(6);
    expect(polyhedronEdges(COMPLEXES.cisplatin).length).toBe(4);
    expect(polyhedronEdges(COMPLEXES['ag-ammin']).length).toBe(0);
  });
});

describe('Ligandenaustausch', () => {
  it('lg β ist die Summe der lg K', () => {
    expect(lgBeta(SYSTEMS['cu-nh3'])[4]).toBeCloseTo(11.75, 6);
    expect(lgBeta(SYSTEMS['ni-nh3'])[6]).toBeCloseTo(8.6, 6);
    expect(lgBeta(SYSTEMS['ag-nh3'])[2]).toBeCloseTo(7.23, 6);
    expect(lgBetaTotal(SYSTEMS['ni-en'])).toBeCloseTo(18.3, 6);
    expect(lgBetaTotal(SYSTEMS['cu-en'])).toBeCloseTo(19.6, 6);
  });

  it('Anteile summieren sich zu 1', () => {
    for (const id of Object.keys(SYSTEMS) as (keyof typeof SYSTEMS)[]) {
      for (const L of [0, 1e-9, 1e-5, 1e-3, 0.1, 1]) {
        const a = fractions(SYSTEMS[id], L);
        expect(a.reduce((s, x) => s + x, 0), `${id} ${L}`).toBeCloseTo(1, 10);
        for (const x of a) expect(x).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('ohne Ligand nur das Aqua-Ion', () => {
    const a = fractions(SYSTEMS['cu-nh3'], 0);
    expect(a[0]).toBe(1);
    expect(meanLigands(a)).toBe(0);
  });

  it('Stoffbilanz: frei + gebunden = gesamt', () => {
    for (const id of EXCHANGE_IDS) {
      const s = SYSTEMS[id];
      for (const ratio of [0.5, 1, 2, 4, 8]) {
        const cL = ratio * s.cM;
        const L = freeLigand(s, s.cM, cL);
        const total = L + s.cM * meanLigands(fractions(s, L));
        expect(total / cL, `${id} ${ratio}`).toBeCloseTo(1, 6);
      }
    }
  });

  it('Bildungsfunktion steigt mit der Zugabe', () => {
    for (const id of EXCHANGE_IDS) {
      let last = -1;
      for (let r = 0; r <= 10; r += 0.5) {
        const n = speciation(SYSTEMS[id], r).nbar;
        expect(n, `${id} ${r}`).toBeGreaterThanOrEqual(last - 1e-12);
        last = n;
      }
    }
  });

  it('Kupfer + Ammoniak: bei 8 NH₃ je Cu²⁺ überwiegt die Tetraamminstufe', () => {
    const sp = speciation(SYSTEMS['cu-nh3'], 8);
    expect(sp.main).toBe(4);
    expect(sp.alpha[4]).toBeGreaterThan(0.8);
    expect(sp.alpha[4]).toBeLessThan(0.92);
  });

  it('bei 2 NH₃ je Cu²⁺ liegen mehrere Stufen nebeneinander vor', () => {
    const sp = speciation(SYSTEMS['cu-nh3'], 2);
    const present = sp.alpha.filter((a) => a > 0.1).length;
    expect(present).toBeGreaterThanOrEqual(3);
    expect(sp.nbar).toBeGreaterThan(1.5);
    expect(sp.nbar).toBeLessThan(2.1);
  });

  it('Silber: kaum Monoamminstufe (lg K₂ > lg K₁)', () => {
    const sp = speciation(SYSTEMS['ag-nh3'], 1);
    expect(sp.alpha[1]).toBeLessThan(sp.alpha[0]! + sp.alpha[2]!);
  });

  it('Stufenformeln: erste und letzte Stufe', () => {
    expect(speciesFormula(SYSTEMS['cu-nh3'], 0)).toBe('[Cu(H_2O)_6]²⁺');
    expect(speciesFormula(SYSTEMS['cu-nh3'], 4)).toBe('[Cu(NH_3)_4(H_2O)_2]²⁺');
    expect(speciesFormula(SYSTEMS['ni-nh3'], 6)).toBe('[Ni(NH_3)_6]²⁺');
    expect(speciesFormula(SYSTEMS['fe-scn'], 1)).toBe('[Fe(SCN)(H_2O)_5]²⁺');
  });

  it('jede Stufe hat dieselbe Koordinationszahl wie das Aqua-Ion (Ladung stimmt)', () => {
    for (const id of Object.keys(SYSTEMS) as (keyof typeof SYSTEMS)[]) {
      const s = SYSTEMS[id];
      for (let i = 0; i <= s.lgK.length; i++) {
        const f = parseFormula(speciesFormula(s, i, true));
        expect(f.charge, `${id} ${i}`).toBe(s.ox + i * LIGANDS[s.ligand].charge);
      }
    }
  });

  it('Gesamtgleichungen', () => {
    expect(overallEquation(SYSTEMS['cu-nh3'])).toBe('[Cu(H_2O)_6]²⁺ + 4 NH_3 ⇌ [Cu(NH_3)_4(H_2O)_2]²⁺ + 4 H_2O');
  });
});

describe('Chelateffekt', () => {
  it('Nickel: Teilchen 4 → 7, lg K = 9,7', () => {
    const ex = chelateExchange(CHELATE_PAIRS.ni);
    expect(ex.left).toBe(4);
    expect(ex.right).toBe(7);
    expect(ex.lgK).toBeCloseTo(9.7, 6);
    expect(ex.donors).toBe(6);
  });

  it('Kupfer: Austausch begünstigt', () => {
    const ex = chelateExchange(CHELATE_PAIRS.cu);
    expect(ex.lgK).toBeGreaterThan(5);
    expect(ex.right).toBeGreaterThan(ex.left);
  });

  it('bei gleicher Zahl N-Atome bleibt mit en viel weniger freies Metall-Ion', () => {
    for (const id of ['ni', 'cu'] as const) {
      const pair = CHELATE_PAIRS[id];
      const mono = freeMetalFraction(SYSTEMS[pair.mono], 0.06);
      const chel = freeMetalFraction(SYSTEMS[pair.chelate], 0.06);
      expect(chel, id).toBeLessThan(mono / 1000);
    }
  });

  it('Gleichungen ausgeglichen', () => {
    for (const id of ['ni', 'cu'] as const) {
      const r = checkBalance(parseEquation(chelateEquation(CHELATE_PAIRS[id], true)));
      expect(r.balanced, id).toBe(true);
    }
    expect(chelateEquation(CHELATE_PAIRS.ni)).toBe('[Ni(NH_3)_6]²⁺ + 3 en ⇌ [Ni(en)_3]²⁺ + 6 NH_3');
  });
});

describe('Nachweise', () => {
  it('alle Kombinationen liefern ein Ergebnis', () => {
    for (const p of PROBE_IDS)
      for (const r of REAGENT_IDS) {
        const res = testResult(p, r);
        expect(res.observation.de.length, `${p}+${r}`).toBeGreaterThan(5);
        expect(res.observation.en.length, `${p}+${r}`).toBeGreaterThan(5);
        expect(res.explain.de.length, `${p}+${r}`).toBeGreaterThan(10);
      }
  });

  it('das passende Reagenz ist jeweils ein üblicher Nachweis', () => {
    for (const p of PROBE_IDS) expect(testResult(p, BEST_REAGENT[p]).test, p).toBe(true);
  });

  it('bekannte Beobachtungen', () => {
    expect(testResult('fe3', 'scn').color.name.de).toBe('blutrot');
    expect(testResult('fe3', 'gelb').precipitate).toBeDefined();
    expect(testResult('fe3', 'nh3').precipitate).toBeDefined();
    expect(testResult('fe3', 'nh3').test).toBe(false);
    expect(testResult('ni2', 'dmg').precipitate).toBeDefined();
    expect(testResult('ag', 'hcl').precipitate).toBeDefined();
    expect(testResult('cu2', 'nh3').color.name.de).toBe('tiefblau');
  });

  it('ohne typische Reaktion bleibt die Farbe der Probe', () => {
    const res = testResult('fe2', 'scn');
    expect(res.equation).toBe('');
    expect(res.color).toEqual(PROBES.fe2.color);
  });

  it('alle angezeigten Gleichungen sind ausgeglichen', () => {
    const eqs = allEquations();
    expect(eqs.length).toBeGreaterThanOrEqual(20);
    for (const e of eqs) {
      const r = checkBalance(parseEquation(e));
      expect(r.balanced, e).toBe(true);
    }
  });

  it('Gleichungen lassen sich hübsch darstellen', () => {
    expect(prettyEquation('[Fe(CN)6]^4-')).toBe('[Fe(CN)₆]⁴⁻');
    expect(prettyEquation('Fe^3+ + 3 OH^-')).toBe('Fe³⁺ + 3 OH⁻');
    for (const e of allEquations()) expect(prettyEquation(e)).not.toContain('^');
  });
});

describe('Aufgaben', () => {
  it('mindestens 10 Aufgaben, beide Niveaus', () => {
    expect(TASK_COUNT).toBeGreaterThanOrEqual(10);
    const levels = new Set<number>();
    for (let n = 1; n <= TASK_COUNT; n++) levels.add(makeTask(n).level);
    expect(levels).toEqual(new Set([1, 2]));
  });

  it('jede Aufgabe ist mit ihrer Lösung richtig', () => {
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer)), `Aufgabe ${n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 7)), `Aufgabe ${n}`).toBe(false);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      if (t.show) expect(COMPLEXES[t.show]).toBeDefined();
    }
  });

  it('Lösungen der Rechenaufgaben stimmen mit dem Modell überein', () => {
    const all = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    const fe = all.find((t) => t.text.de.includes('sechs Cyanid'))!;
    expect(fe.answer).toBe(complexCharge(COMPLEXES['fecn6-3']));
    const kz = all.find((t) => t.text.de.includes('Koordinationszahl in'))!;
    expect(kz.answer).toBe(coordinationNumber(COMPLEXES['cu-ammin']));
    const beta = all.find((t) => t.text.de.includes('lg β₄'))!;
    expect(beta.answer).toBeCloseTo(lgBeta(SYSTEMS['cu-nh3'])[4]!, 6);
    const edta = all.find((t) => t.text.de.includes('EDTA'))!;
    expect(edta.answer).toBe(complexCharge(COMPLEXES['ca-edta']));
  });

  it('Aufgabennummer läuft im Kreis', () => {
    expect(makeTask(TASK_COUNT + 1)).toBe(makeTask(1));
    expect(makeTask(0)).toBe(makeTask(TASK_COUNT));
  });

  it('Eingaben lesen', () => {
    expect(parseAnswer('−3')).toBe(-3);
    expect(parseAnswer('-3')).toBe(-3);
    expect(parseAnswer('+2')).toBe(2);
    expect(parseAnswer('11,75')).toBe(11.75);
    expect(parseAnswer(' 6 ')).toBe(6);
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('')).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBeNull();
  });
});

describe('Simulation', () => {
  it('mindestens 8 Beispiele mit gültigen Schlüsseln', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    const keys = new Set(sim.params.map((p) => p.key));
    for (const pr of sim.presets!) for (const k of Object.keys(pr.values)) expect(keys.has(k as never), `${pr.id}: ${k}`).toBe(true);
  });

  it('Beispiele nennen nur vorhandene Komplexe, Systeme und Proben', () => {
    for (const pr of sim.presets!) {
      const v = pr.values as Record<string, unknown>;
      if ('k' in v) expect(COMPLEX_IDS).toContain(v.k);
      if ('sys' in v) expect(EXCHANGE_IDS).toContain(v.sys);
      if ('pr' in v) expect(PROBE_IDS).toContain(v.pr);
      if ('re' in v) expect(REAGENT_IDS).toContain(v.re);
      if ('ch' in v) expect(Object.keys(CHELATE_PAIRS)).toContain(v.ch);
    }
  });

  it('mindestens vier Ansichten', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(4);
  });

  it('Parameter-Schlüssel beginnen nicht mit _', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });
});
