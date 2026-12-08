/**
 * Tests der Simulation „Polykondensation und Polyaddition“: Monomere und
 * Wiederholungseinheiten (molare Massen, Atombilanzen, Strukturformeln,
 * Verknüpfung mit abgespaltenem Wasser), Stufenwachstum (Carothers-Gleichung,
 * Überschuss, Zufallslauf), Gleichgewicht mit Wasserentzug, Nylonseiltrick,
 * Aufgaben, Texte und Lernmaterial. Prüfwerte von Hand gerechnet
 * (Steckbrief docs/chemie/steckbriefe/polykondensation.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, molarMass, parseEquation, parseFormula } from '../src/sim-core/chem';
import {
  carothers,
  chlorideMmol,
  conversionFor,
  degreeOfPolymerization,
  equilibriumConversion,
  equilibriumDegree,
  hclMmol,
  linkStep,
  massBalance,
  maxDegree,
  meanDegree,
  monomerStructure,
  monomerSum,
  NYLON,
  NYLON_EQUATION,
  nylonMax,
  nylonYield,
  POLYMER,
  POLYMERS,
  repeatEquation,
  repeatMass,
  repeatStructure,
  repeatUnits,
  rng,
  STEP_B,
  STEP_STEPS,
  stepRun,
  stepStateAt,
  structureFormula,
  SYSTEMS,
  UNIT_TEXT,
  waterFor,
  waterMass,
  type PolymerId,
} from '../src/simulations/chemie/polykondensation/model';
import { WATER_LEVELS } from '../src/simulations/chemie/polykondensation/scene-equilibrium';
import { formulaText } from '../src/simulations/chemie/polykondensation/structure';
import { STRINGS } from '../src/simulations/chemie/polykondensation/strings';
import { checkTask, makeTask, SEGMENT, TASK_COUNT } from '../src/simulations/chemie/polykondensation/tasks';

/** Atome aus einem Text wie „–CO–(CH₂)₄–NH–“ zählen */
function textAtoms(text: string): Record<string, number> {
  let s = text.replace(/[₀-₉]/g, (d) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).replace(/[–~]/g, '');
  s = s.replace(/\(([^()]*)\)(\d+)/g, (_, inner: string, n: string) => inner.repeat(Number(n)));
  s = s.replace(/[()]/g, '');
  const out: Record<string, number> = {};
  for (const m of s.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[m[1]!] = (out[m[1]!] ?? 0) + (m[2] ? Number(m[2]) : 1);
  return out;
}

const add = (...fs: Record<string, number>[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const f of fs) for (const [k, n] of Object.entries(f)) out[k] = (out[k] ?? 0) + n;
  for (const k of Object.keys(out)) if (out[k] === 0) delete out[k];
  return out;
};
const times = (f: Record<string, number>, k: number) => Object.fromEntries(Object.entries(f).map(([e, n]) => [e, n * k]));
const atoms = (formula: string) => parseFormula(formula).atoms;

describe('Monomere und Wiederholungseinheiten', () => {
  it('fünf Kunststoffe: vier Polykondensate, ein Polyaddukt', () => {
    expect(POLYMERS).toEqual(['pet', 'pa66', 'pa6', 'pla', 'pu']);
    expect(POLYMERS.filter((id) => POLYMER[id].kind === 'kond').length).toBe(4);
    expect(POLYMER.pu.kind).toBe('add');
    expect(POLYMER.pu.water).toBe(0);
    expect(POLYMERS.map((id) => POLYMER[id].link)).toEqual(['ester', 'amid', 'amid', 'ester', 'urethan']);
  });

  it('Prüfwerte molare Massen (von Hand): PET 192,17, PA 6,6 226,32, PU 258,32 g/mol', () => {
    expect(molarMass('C8H6O4')).toBeCloseTo(166.13, 2);
    expect(molarMass('C2H6O2')).toBeCloseTo(62.07, 2);
    expect(repeatMass('pet')).toBeCloseTo(192.17, 2);
    expect(166.13 + 62.07 - 36.03).toBeCloseTo(repeatMass('pet'), 1);
    expect(molarMass('C6H10O4')).toBeCloseTo(146.14, 2);
    expect(molarMass('C6H16N2')).toBeCloseTo(116.21, 2);
    expect(repeatMass('pa66')).toBeCloseTo(226.32, 2);
    expect(molarMass('C8H12N2O2')).toBeCloseTo(168.2, 2);
    expect(molarMass('C4H10O2')).toBeCloseTo(90.12, 2);
    expect(repeatMass('pu')).toBeCloseTo(258.32, 2);
    expect(repeatMass('pa6')).toBeCloseTo(113.16, 2);
    expect(repeatMass('pla')).toBeCloseTo(72.06, 2);
  });

  it('Massenbilanz: Monomere = Wiederholungseinheit + Wasser', () => {
    for (const id of POLYMERS) {
      expect(monomerSum(id) - waterMass(id), id).toBeCloseTo(repeatMass(id), 6);
      expect(waterMass(id), id).toBeCloseTo(POLYMER[id].water * molarMass('H2O'), 6);
      const b = massBalance(id, 3);
      expect(b.monomers, id).toBeCloseTo(b.polymer + b.water, 6);
    }
    expect(massBalance('pu', 1).water).toBe(0);
  });

  it('Reaktionsgleichungen der Wiederholungseinheit sind ausgeglichen', () => {
    for (const id of POLYMERS) {
      const eq = repeatEquation(id);
      expect(checkBalance(parseEquation(eq)).balanced, eq).toBe(true);
      expect(eq.includes('H2O'), id).toBe(POLYMER[id].water > 0);
    }
  });

  it('Prüfwert: PA 6,6 mit 20 000 g/mol → 88,4 Einheiten, X̄ₙ = 176,7', () => {
    expect(repeatUnits('pa66', 20000)).toBeCloseTo(88.37, 1);
    expect(degreeOfPolymerization('pa66', 20000)).toBeCloseTo(176.7, 1);
    // A–B-Polymer: Einheiten = Monomerbausteine
    expect(degreeOfPolymerization('pa6', 25000)).toBeCloseTo(repeatUnits('pa6', 25000), 9);
  });

  it('typische molare Massen liegen auf dem Raster des Reglers (500 g/mol)', () => {
    for (const id of POLYMERS) expect(POLYMER[id].mTypical % 500, id).toBe(0);
  });
});

describe('Strukturformeln', () => {
  it('Monomere: gezeichnete Struktur = Summenformel', () => {
    for (const id of POLYMERS) {
      POLYMER[id].monomers.forEach((m, i) => {
        expect(structureFormula(monomerStructure(id, i as 0 | 1)), `${id} ${m.formula}`).toEqual(atoms(m.formula));
      });
    }
  });

  it('Wiederholungseinheit: gezeichnete Struktur = Summenformel', () => {
    for (const id of POLYMERS) expect(structureFormula(repeatStructure(id)), id).toEqual(atoms(POLYMER[id].repeat));
  });

  it('Verknüpfung: Edukte = Produkt + Nebenprodukt (Atombilanz)', () => {
    for (const id of POLYMERS) {
      const st = linkStep(id);
      const ms = POLYMER[id].monomers;
      const educts = ms.length === 2 ? add(atoms(ms[0]!.formula), atoms(ms[1]!.formula)) : times(atoms(ms[0]!.formula), 2);
      expect(structureFormula(st.educts), id).toEqual(educts);
      // das Produkt zeigt das abgespaltene Wasser mit: gleiche Atome wie die Edukte
      expect(structureFormula(st.product), id).toEqual(educts);
      const by = st.byproduct ? atoms(st.byproduct) : {};
      expect(add(structureFormula(st.product, (a) => a.tag !== 'leave'), by), id).toEqual(educts);
      expect(st.byproduct === 'H2O', id).toBe(POLYMER[id].kind === 'kond');
    }
  });

  it('abgespalten wird bei Kondensation genau ein H₂O, bei der Polyaddition nichts', () => {
    for (const id of POLYMERS) {
      const st = linkStep(id);
      const leave = structureFormula(st.product, (a) => a.tag === 'leave');
      expect(leave, id).toEqual(POLYMER[id].kind === 'kond' ? { H: 2, O: 1 } : {});
    }
  });

  it('Wiederholungseinheit hat zwei offene Enden', () => {
    for (const id of POLYMERS) expect(repeatStructure(id).atoms.filter((a) => a.label === '~').length, id).toBe(2);
  });

  it('Textform der Einheit und Strukturausschnitt passen zur Summenformel', () => {
    for (const id of POLYMERS) {
      expect(textAtoms(UNIT_TEXT[id]), id).toEqual(atoms(POLYMER[id].repeat));
      const seg = textAtoms(SEGMENT[id]);
      const k = (seg.C ?? 0) / (atoms(POLYMER[id].repeat).C ?? 1);
      expect(Number.isInteger(k) && k >= 1, id).toBe(true);
      expect(seg, id).toEqual(times(atoms(POLYMER[id].repeat), k));
    }
  });

  it('Gleichung zum Anzeigen: Indizes tiefgestellt, Koeffizienten bleiben', () => {
    expect(formulaText(NYLON_EQUATION)).toBe('C₆H₈Cl₂O₂ + C₆H₁₆N₂ → C₁₂H₂₂N₂O₂ + 2 HCl');
  });
});

describe('Stufenwachstum', () => {
  it('Prüfwerte Carothers: p 0,5 → 2, 0,95 → 20, 0,99 → 100', () => {
    expect(carothers(0.5)).toBeCloseTo(2, 9);
    expect(carothers(0.95)).toBeCloseTo(20, 9);
    expect(carothers(0.99)).toBeCloseTo(100, 9);
    for (const x of [2, 10, 50, 200]) expect(carothers(conversionFor(x))).toBeCloseTo(x, 9);
    expect(conversionFor(200)).toBeCloseTo(0.995, 9);
  });

  it('Prüfwerte Überschuss: r 0,9 → 19, r 0,99 → 199; r = 1 unbegrenzt', () => {
    expect(maxDegree(0.9)).toBeCloseTo(19, 9);
    expect(maxDegree(0.99)).toBeCloseTo(199, 9);
    expect(maxDegree(0.95)).toBeCloseTo(39, 9);
    expect(carothers(1, 0.9)).toBeCloseTo(19, 9);
    expect(carothers(0.5, 0.9)).toBeLessThan(carothers(0.5, 1));
    expect(carothers(0, 0.8)).toBeCloseTo(1, 9);
  });

  it('Zufallslauf: Anzahlen, keine Ringe, Wasser = Verknüpfungen', () => {
    const run = stepRun(1);
    expect(run.type.length).toBe(2 * STEP_B);
    expect(run.groupsA).toBe(2 * STEP_B);
    let prevT = 0;
    for (const e of run.events) {
      expect(e.t).toBeGreaterThanOrEqual(prevT);
      expect(run.type[e.a]).toBe(0);
      expect(run.type[e.b]).toBe(1);
      prevT = e.t;
    }
    for (const t of [0, 40, 120, STEP_STEPS]) {
      const st = stepStateAt(run, t);
      expect(st.sizes.reduce((a, b) => a + b, 0), `t ${t}`).toBe(2 * STEP_B);
      // lineare Ketten ohne Ringe: Moleküle = Monomere − Verknüpfungen
      expect(st.sizes.length, `t ${t}`).toBe(2 * STEP_B - st.water);
      expect(st.p).toBeCloseTo(st.water / run.groupsA, 12);
      // A und B wechseln sich in jeder Kette ab
      for (const ch of st.chains) for (let i = 1; i < ch.length; i++) expect(run.type[ch[i]!]).not.toBe(run.type[ch[i - 1]!]);
    }
  });

  it('Teilchenbild folgt der Carothers-Gleichung; am Ende 99 % Umsatz und X̄ₙ = 100', () => {
    const run = stepRun(1);
    for (const t of [50, 100, 150, 200, 250, STEP_STEPS]) {
      const st = stepStateAt(run, t);
      expect(meanDegree(st), `t ${t}`).toBeCloseTo(carothers(st.p), 6);
    }
    const end = stepStateAt(run, STEP_STEPS);
    expect(end.p).toBeCloseTo(0.99, 3);
    expect(meanDegree(end)).toBeCloseTo(100, 6);
    expect(stepStateAt(run, 0).sizes.length).toBe(2 * STEP_B);
  });

  it('erst kurze Stücke: bei Schritt 100 fast 90 % Umsatz, aber X̄ₙ unter 10', () => {
    const st = stepStateAt(stepRun(1), 100);
    expect(st.p).toBeGreaterThan(0.85);
    expect(st.p).toBeLessThan(0.92);
    expect(meanDegree(st)).toBeLessThan(10.5);
    expect(Math.max(...st.sizes)).toBeLessThan(60);
  });

  it('Überschuss im Teilchenbild: weniger lange Ketten, X̄ₙ unter der Grenze', () => {
    const lens = [1, 0.95, 0.9, 0.8].map((r) => {
      const run = stepRun(r);
      const st = stepStateAt(run, STEP_STEPS);
      expect(meanDegree(st), `r ${r}`).toBeCloseTo(carothers(st.p, r), 6);
      if (r < 1) expect(meanDegree(st), `r ${r}`).toBeLessThan(maxDegree(r));
      return meanDegree(st);
    });
    for (let i = 1; i < lens.length; i++) expect(lens[i]!).toBeLessThan(lens[i - 1]!);
    expect(lens[2]).toBeCloseTo(15.83, 1);
  });

  it('Lauf ist reproduzierbar, Zufallsgenerator auch', () => {
    expect(stepRun(0.9).events).toEqual(stepRun(0.9).events);
    const a = rng(7);
    const b = rng(7);
    for (let i = 0; i < 5; i++) expect(a()).toBe(b());
  });
});

describe('Gleichgewicht', () => {
  it('Prüfwerte Polyester (K = 4): geschlossen p = 2/3, X̄ₙ = 3; w = 0,01 → 21', () => {
    expect(SYSTEMS.ester).toBe(4);
    expect(equilibriumConversion(4, 1)).toBeCloseTo(2 / 3, 9);
    expect(equilibriumDegree(4, 1)).toBeCloseTo(3, 9);
    expect(equilibriumDegree(4, 0.01)).toBeCloseTo(21, 9);
    expect(equilibriumDegree(4, 0.0001)).toBeCloseTo(201, 9);
  });

  it('X̄ₙ = 1/(1 − p) passt zum Umsatz im Gleichgewicht', () => {
    for (const K of [SYSTEMS.ester, SYSTEMS.amid]) {
      for (const w of WATER_LEVELS) {
        const p = equilibriumConversion(K, w);
        expect(p / (1 - p)).toBeCloseTo(Math.sqrt(K / w), 6);
        expect(equilibriumDegree(K, w)).toBeCloseTo(carothers(p), 6);
      }
    }
  });

  it('weniger Wasser → längere Ketten; Polyamid günstiger als Polyester', () => {
    for (let i = 1; i < WATER_LEVELS.length; i++) expect(equilibriumDegree(4, WATER_LEVELS[i]!)).toBeGreaterThan(equilibriumDegree(4, WATER_LEVELS[i - 1]!));
    for (const w of WATER_LEVELS) expect(equilibriumDegree(SYSTEMS.amid, w)).toBeGreaterThan(equilibriumDegree(SYSTEMS.ester, w));
  });

  it('Prüfwert: für X̄ₙ = 100 darf höchstens 0,04 % des Wassers bleiben', () => {
    expect(waterFor(4, 100)).toBeCloseTo(4 / 99 ** 2, 12);
    expect(waterFor(4, 100) * 100).toBeCloseTo(0.0408, 3);
    expect(equilibriumDegree(4, waterFor(4, 100))).toBeCloseTo(100, 9);
  });
});

describe('Nylonseiltrick', () => {
  it('Gleichung ausgeglichen, Produkt = Wiederholungseinheit PA 6,6', () => {
    expect(checkBalance(parseEquation(NYLON_EQUATION)).balanced).toBe(true);
    expect(NYLON_EQUATION).toContain(POLYMER.pa66.repeat);
    expect(molarMass(NYLON.chloride)).toBeCloseTo(183.03, 2);
  });

  it('Prüfwert: 0,50 g Dichlorid = 2,73 mmol → höchstens 0,618 g Nylon und 5,46 mmol HCl', () => {
    expect(chlorideMmol(0.5)).toBeCloseTo(2.732, 3);
    expect(nylonMax(0.5)).toBeCloseTo(0.618, 3);
    expect(hclMmol(0.5, 1e6, true, true)).toBeCloseTo(5.464, 3);
    expect(nylonMax(1)).toBeCloseTo(2 * nylonMax(0.5), 12);
  });

  it('Ausbeute: steigt beim Ziehen, ohne Ziehen nur eine Haut, ohne NaOH die Hälfte', () => {
    expect(nylonYield(0, true, true)).toBe(0);
    let prev = 0;
    for (let t = 10; t <= NYLON.duration; t += 10) {
      const y = nylonYield(t, true, true);
      expect(y).toBeGreaterThan(prev);
      expect(y).toBeLessThan(1);
      prev = y;
    }
    expect(nylonYield(NYLON.duration, true, true)).toBeGreaterThan(0.95);
    expect(nylonYield(NYLON.duration, false, true)).toBeLessThanOrEqual(NYLON.skin);
    for (const t of [20, 90, 180]) expect(nylonYield(t, true, false)).toBeCloseTo(nylonYield(t, true, true) / 2, 12);
  });

  it('Prüfwert: nach 60 s mit Natronlauge 0,46 g, ohne 0,23 g', () => {
    expect(nylonMax(0.5) * nylonYield(60, true, true)).toBeCloseTo(0.455, 2);
    expect(nylonMax(0.5) * nylonYield(60, true, false)).toBeCloseTo(0.228, 2);
  });
});

describe('Aufgaben', () => {
  it('12 Arten, zwei Niveaus, Lösungen werden erkannt', () => {
    const kinds = new Set<number>();
    for (let n = 1; n <= 3 * TASK_COUNT; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(t.question.de.length).toBeGreaterThan(20);
      expect(t.question.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(t.solution.en.length).toBeGreaterThan(5);
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(new Set(t.options.map((o) => o.de)).size, t.question.de).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
      } else {
        expect(checkTask(t, t.answer.toFixed(4).replace('.', ',')), t.question.de).toBe('ok');
        expect(checkTask(t, `${t.answer.toFixed(4)} ${t.unit ?? ''}`)).toBe('ok');
        expect(checkTask(t, String(t.answer * 3 + 7))).toBe('wrong');
        expect(checkTask(t, 'abc')).toBe('invalid');
      }
    }
    expect(kinds.size).toBe(TASK_COUNT);
  });

  it('Dezimalkomma im Deutschen, kein „-“ als Minus', () => {
    for (let n = 1; n <= 2 * TASK_COUNT; n++) {
      const t = makeTask(n);
      for (const s of [t.question.de, t.solution.de]) {
        expect(s, s).not.toMatch(/\d\.\d/);
        expect(s, s).not.toMatch(/(^|[ (=])-\d/);
      }
      // Stoffnamen wie „ethane-1,2-diol“ und „polyamide 6,6“ ausgenommen
      expect(t.question.en.replace(/\d,\d-|6,6/g, ''), t.question.en).not.toMatch(/\d,\d/);
    }
  });

  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    const all = Array.from({ length: 6 * TASK_COUNT }, (_, i) => makeTask(i + 1));
    const numeric = all.filter((t) => !t.options);
    expect(numeric.length).toBeGreaterThan(10);
    for (const t of all.filter((x) => x.kind === 7)) expect([0.9, 0.95, 0.98, 0.99, 0.995].some((p) => Math.abs(t.answer - carothers(p)) < 1e-9)).toBe(true);
    for (const t of all.filter((x) => x.kind === 8)) expect([50, 100, 200, 250].some((x) => Math.abs(t.answer - 100 * conversionFor(x)) < 1e-9)).toBe(true);
    for (const t of all.filter((x) => x.kind === 9)) expect([0.9, 0.95, 0.98, 0.99].some((r) => Math.abs(t.answer - maxDegree(r)) < 1e-9)).toBe(true);
    for (const t of all.filter((x) => x.kind === 10)) expect([1, 0.01, 0.0025, 0.0001].some((w) => Math.abs(t.answer - equilibriumDegree(4, w)) < 1e-9)).toBe(true);
    for (const t of all.filter((x) => x.kind === 11)) expect(POLYMERS.some((id: PolymerId) => [20000, 30000, 45000, 60000].some((m) => Math.abs(repeatUnits(id, m) - t.answer) < 1e-9))).toBe(true);
    // Prüfwerte: p = 0,95 → 20; r = 0,9 → 19; w = 0,0025 → 41
    expect(carothers(0.95)).toBeCloseTo(20, 9);
    expect(equilibriumDegree(4, 0.0025)).toBeCloseTo(41, 9);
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

  it('jeder verwendete Textschlüssel existiert', () => {
    const de = STRINGS.de as Record<string, string>;
    for (const f of ['index', 'scene-blocks', 'scene-step', 'scene-equilibrium', 'scene-experiment', 'scene-quiz']) {
      const src = readFileSync(`src/simulations/chemie/polykondensation/${f}.ts`, 'utf8');
      for (const m of src.matchAll(/\btr\('(\w+)'/g)) expect(de[m[1]!], `${f}: ${m[1]}`).toBeDefined();
    }
    for (const k of ['explain_ester', 'explain_amid', 'explain_urethan', 'sys_ester', 'sys_amid', 'curve_ester', 'curve_amid', 'canvasB', 'canvasS', 'canvasG', 'canvasV', 'canvasQ']) expect(de[k], k).toBeDefined();
  });

  it('Phasen beim Nylonseiltrick: Heptan oben (leichter als Wasser)', () => {
    expect(STRINGS.de.phaseTop).toContain('Heptan');
    expect(STRINGS.de.phaseBottom).toContain('Wasser');
    expect(STRINGS.en.phaseTop).toContain('heptane');
  });

  it('Lernmaterial DE und EN vorhanden, mit Links in alle Ansichten', () => {
    for (const lang of ['de', 'en'] as const) {
      const md = readFileSync(`src/content/simulations/${lang}/polykondensation.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThan(125);
      for (const mode of ['bausteine', 'stufen', 'gleichgewicht', 'versuch', 'ueben']) expect(md, mode).toMatch(new RegExp(`mode=${mode}`));
      expect(md).not.toMatch(/(nums|naoh|pull)=(true|false)/);
      expect(md).not.toMatch(/TODO/);
    }
  });
});
