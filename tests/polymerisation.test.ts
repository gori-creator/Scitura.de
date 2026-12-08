/**
 * Tests der Simulation „Polymerisation“: Monomere (molare Massen,
 * Polymerisationsgrad, Massenanteile, Reaktionsenthalpie), Mechanismus
 * (Bilanzen aller Schritte, Halbpfeile, Produkte), Teilchenbild (Kettenläufe,
 * Längen, Initiatormenge), Kinetik von Styrol (geschlossene Lösung gegen RK4,
 * Kettenlänge, Temperatur), Aufgaben, Texte und Lernmaterial. Prüfwerte von
 * Hand gerechnet (Steckbrief docs/chemie/steckbriefe/polymerisation.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, MEAN_BOND_ENTHALPY, parseEquation } from '../src/sim-core/chem';
import {
  addFormula,
  bondEnthalpyEstimate,
  CHAIN_STEPS,
  chainRun,
  chainStateAt,
  components,
  conversionAt,
  conversionNumeric,
  deadEndConversion,
  degreeOfPolymerization,
  eaDecay,
  histogram,
  INITIATOR_FORMULA,
  INITIATOR_LEVELS,
  INITIATOR_RADICAL,
  initialConc,
  initialDegree,
  K0,
  kineticChainLength,
  massFraction,
  meanLength,
  mechanismSteps,
  MONOMER,
  monomerMass,
  MONOMERS,
  PARTICLES,
  polymerizationRate,
  productOf,
  ratesAt,
  relativeViscosity,
  rng,
  sampleState,
  STYRENE,
  tacticSides,
  timeToConversion,
} from '../src/simulations/chemie/polymerisation/model';
import { experimentNumbers, initiatorGrams, probeAt } from '../src/simulations/chemie/polymerisation/scene-experiment';
import { monomerStructure, segmentStructure } from '../src/simulations/chemie/polymerisation/scene-monomer';
import { STRINGS } from '../src/simulations/chemie/polymerisation/strings';
import { checkTask, makeTask, segmentText, TASK_COUNT } from '../src/simulations/chemie/polymerisation/tasks';

describe('Monomere und Polymere', () => {
  it('sechs Monomere mit Doppelbindung, Kurzzeichen und Formel', () => {
    expect(MONOMERS.length).toBe(6);
    expect(MONOMERS.map((id) => MONOMER[id].short)).toEqual(['PE', 'PP', 'PVC', 'PS', 'PTFE', 'PMMA']);
    for (const id of MONOMERS) {
      const s = monomerStructure(id);
      expect(s.bonds.filter((b) => b.order === 2 && s.atoms[b.a]!.label === 'C' && s.atoms[b.b]!.label === 'C').length, id).toBe(1);
      expect(MONOMER[id].dHlit, id).toBeLessThan(0);
    }
  });

  it('molare Massen der Monomere (von Hand)', () => {
    expect(monomerMass('ethen')).toBeCloseTo(28.05, 1);
    expect(monomerMass('propen')).toBeCloseTo(42.08, 1);
    expect(monomerMass('vinylchlorid')).toBeCloseTo(62.5, 1);
    expect(monomerMass('styrol')).toBeCloseTo(104.15, 1);
    expect(monomerMass('tfe')).toBeCloseTo(100.02, 1);
    expect(monomerMass('mma')).toBeCloseTo(100.12, 1);
  });

  it('Prüfwerte: Polymerisationsgrad PE 28 000 g/mol → 998, PS 100 000 g/mol → 960', () => {
    expect(Math.round(degreeOfPolymerization('ethen', 28000))).toBe(998);
    expect(Math.round(degreeOfPolymerization('styrol', 100000))).toBe(960);
    // doppelte Masse, doppelter Polymerisationsgrad
    expect(degreeOfPolymerization('propen', 84000)).toBeCloseTo(2 * degreeOfPolymerization('propen', 42000), 9);
  });

  it('Prüfwert: Massenanteil Chlor in PVC 56,7 %, Fluor in PTFE 76 %', () => {
    expect(massFraction('vinylchlorid', 'Cl') * 100).toBeCloseTo(56.7, 1);
    expect(massFraction('tfe', 'F') * 100).toBeCloseTo(76.0, 0);
    expect(massFraction('ethen', 'C') + massFraction('ethen', 'H')).toBeCloseTo(1, 9);
    expect(massFraction('ethen', 'Cl')).toBe(0);
  });

  it('Prüfwert: Δ_rH aus Bindungsenthalpien 612 − 2 · 348 = −84 kJ/mol', () => {
    expect(MEAN_BOND_ENTHALPY['C=C']).toBe(612);
    expect(MEAN_BOND_ENTHALPY['C-C']).toBe(348);
    expect(bondEnthalpyEstimate()).toBe(-84);
  });

  it('Strukturausschnitt: keine Doppelbindung, n Einheiten', () => {
    for (const id of MONOMERS) {
      for (const units of [3, 4]) {
        const s = segmentStructure(id, units, null);
        const cc = s.bonds.filter((b) => s.atoms[b.a]!.label === 'C' && s.atoms[b.b]!.label === 'C');
        // Hauptkette: 2 C je Einheit, keine C=C mehr
        expect(cc.every((b) => b.order === 1) || id === 'mma', id).toBe(true);
        expect(s.atoms.filter((a) => a.label === 'C').length, id).toBeGreaterThanOrEqual(2 * units);
      }
    }
  });

  it('Taktizität: isotaktisch eine Seite, syndiotaktisch abwechselnd, ataktisch beide', () => {
    const iso = tacticSides('iso', 10);
    const syn = tacticSides('syndio', 10);
    const ata = tacticSides('ata', 10);
    expect(new Set(iso).size).toBe(1);
    for (let i = 1; i < 10; i++) expect(syn[i]).toBe(-syn[i - 1]!);
    expect(new Set(ata).size).toBe(2);
    expect(tacticSides('ata', 10)).toEqual(ata);
  });
});

describe('Mechanismus', () => {
  it('fünf Schritte, alle Gleichungen ausgeglichen (alle Monomere, beide Abbrüche)', () => {
    for (const id of MONOMERS) {
      for (const term of ['rek', 'disp'] as const) {
        const steps = mechanismSteps(id, term);
        expect(steps.map((s) => s.id)).toEqual(['zerfall', 'kettenstart', 'wachstum1', 'wachstum2', 'abbruch']);
        for (const s of steps) expect(checkBalance(parseEquation(s.equation)).balanced, `${id} ${term} ${s.id}: ${s.equation}`).toBe(true);
      }
    }
  });

  it('Zerfall: Dibenzoylperoxid → 2 Benzoyloxy-Radikale', () => {
    expect(addFormula(INITIATOR_RADICAL, INITIATOR_RADICAL)).toBe(INITIATOR_FORMULA);
    const s = mechanismSteps('ethen', 'rek')[0]!;
    expect(s.equation).toContain(INITIATOR_FORMULA);
    expect(s.arrows.length).toBe(2);
  });

  it('Halbpfeile: Start und Wachstum je drei, Rekombination zwei', () => {
    const s = mechanismSteps('styrol', 'rek');
    expect(s[1]!.arrows.length).toBe(3);
    expect(s[2]!.arrows.length).toBe(3);
    expect(s[4]!.arrows.length).toBe(2);
  });

  it('Produkte: Radikalzahl bleibt beim Wachstum gleich, Abbruch vernichtet zwei Radikale', () => {
    const rad = (atoms: { radical?: number }[]) => atoms.reduce((n, a) => n + (a.radical ?? 0), 0);
    for (const id of MONOMERS) {
      const steps = mechanismSteps(id, 'rek');
      const p0 = productOf(steps[0]!);
      expect(rad(steps[0]!.atoms)).toBe(0);
      expect(rad(p0.atoms), id).toBe(2);
      for (const k of [1, 2, 3]) expect(rad(productOf(steps[k]!).atoms), `${id} ${k}`).toBe(rad(steps[k]!.atoms));
      expect(rad(steps[4]!.atoms)).toBe(2);
      expect(rad(productOf(steps[4]!).atoms), id).toBe(0);
    }
  });

  it('Rekombination ergibt ein Molekül, Disproportionierung zwei (eines mit C=C)', () => {
    const rek = productOf(mechanismSteps('styrol', 'rek')[4]!);
    const disp = productOf(mechanismSteps('styrol', 'disp')[4]!);
    const nComp = (p: { atoms: unknown[]; bonds: Parameters<typeof components>[1] }) => new Set(components(p.atoms.length, p.bonds)).size;
    expect(nComp(rek)).toBe(1);
    expect(nComp(disp)).toBe(2);
    expect(disp.bonds.some((b) => b.order === 2 && disp.atoms[b.a]!.label === 'C' && disp.atoms[b.b]!.label === 'C')).toBe(true);
  });

  it('Wachstum: die Doppelbindung des Monomers wird zur Einfachbindung, eine neue C–C-Bindung entsteht', () => {
    const st = mechanismSteps('ethen', 'rek')[2]!;
    const p = productOf(st);
    const cc2 = (bonds: typeof p.bonds, atoms: typeof p.atoms) => bonds.filter((b) => b.order === 2 && atoms[b.a]!.label === 'C' && atoms[b.b]!.label === 'C').length;
    expect(cc2(st.bonds, st.atoms)).toBe(1);
    expect(cc2(p.bonds, p.atoms)).toBe(0);
    expect(p.bonds.filter((b) => b.state === 'new').length).toBe(1);
  });

  it('Tetrafluorethen: Disproportionierung fällt auf Rekombination zurück (kein H)', () => {
    const s = mechanismSteps('tfe', 'disp');
    expect(s[4]!.equation).toBe(mechanismSteps('tfe', 'rek')[4]!.equation);
  });
});

describe('Teilchenbild', () => {
  it('Kettenlauf: Monomere werden genau einmal verbraucht, Ketten in sich stimmig', () => {
    for (const level of Object.keys(INITIATOR_LEVELS) as (keyof typeof INITIATOR_LEVELS)[]) {
      const run = chainRun(level);
      const used = run.chains.flatMap((c) => c.monomers);
      expect(new Set(used).size).toBe(used.length);
      expect(used.length).toBe(run.used.filter((t) => Number.isFinite(t)).length);
      expect(run.chains.length).toBeLessThanOrEqual(2 * INITIATOR_LEVELS[level]);
      for (const c of run.chains) {
        expect(c.adds.length).toBe(c.monomers.length);
        for (let i = 1; i < c.adds.length; i++) expect(c.adds[i]!).toBeGreaterThanOrEqual(c.adds[i - 1]!);
        if (c.end !== null) expect(c.end).toBeGreaterThanOrEqual(c.start);
        if (c.partner !== null) expect(run.chains[c.partner]!.partner).toBe(run.chains.indexOf(c));
      }
    }
  });

  it('mehr Initiator → mehr und kürzere Ketten (Mittelwerte etwa 72, 32, 15)', () => {
    const mean = (l: keyof typeof INITIATOR_LEVELS) => meanLength(chainStateAt(chainRun(l), l, CHAIN_STEPS));
    const a = mean('wenig');
    const b = mean('mittel');
    const c = mean('viel');
    expect(a).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(c);
    expect(a).toBeCloseTo(71.8, 0);
    expect(b).toBeCloseTo(31.6, 0);
    expect(c).toBeCloseTo(15.2, 0);
  });

  it('Zustand: Umsatz wächst mit der Zeit, Initiator nimmt ab, Masse bleibt erhalten', () => {
    const run = chainRun('mittel');
    let last = -1;
    for (let t = 0; t <= CHAIN_STEPS; t += 20) {
      const st = chainStateAt(run, 'mittel', t);
      expect(st.consumed).toBeGreaterThanOrEqual(last);
      last = st.consumed;
      const inChains = [...st.dead, ...st.growing].reduce((a, b) => a + b, 0);
      expect(inChains).toBe(st.consumed);
      expect(st.consumed).toBeLessThanOrEqual(PARTICLES);
      expect(st.initiators).toBeGreaterThanOrEqual(0);
    }
    expect(chainStateAt(run, 'mittel', 0).consumed).toBe(0);
  });

  it('Histogramm zählt jede Kette genau einmal', () => {
    const lens = [1, 5, 10, 11, 25, 70, 200];
    const h = histogram(lens, 10, 8);
    expect(h.reduce((a, b) => a + b, 0)).toBe(lens.length);
    expect(h[0]).toBe(3);
    expect(h[6]).toBe(1);
    // zu lange Ketten landen in der letzten Klasse
    expect(h[7]).toBe(1);
  });

  it('Zufallsgenerator ist reproduzierbar', () => {
    const a = rng(9);
    const b = rng(9);
    for (let i = 0; i < 5; i++) expect(a()).toBe(b());
    expect(chainRun('wenig', 4)).toEqual(chainRun('wenig', 4));
  });
});

describe('Kinetik: Styrol mit Dibenzoylperoxid', () => {
  it('Anfangskonzentrationen: [M] = 906/104,15 = 8,70 mol/L, [I] bei 1 % = 0,0374 mol/L', () => {
    const c = initialConc(1);
    expect(c.M).toBeCloseTo(8.7, 2);
    expect(c.I).toBeCloseTo(0.0374, 4);
    expect(initialConc(2).I).toBeCloseTo(2 * c.I, 9);
  });

  it('Halbwertszeiten des Initiators: 10 h bei 73 °C, 1 h bei 92 °C; E_A ≈ 127 kJ/mol', () => {
    expect(Math.LN2 / ratesAt(73 + K0).kd / 3600).toBeCloseTo(10, 6);
    expect(Math.LN2 / ratesAt(92 + K0).kd / 3600).toBeCloseTo(1, 6);
    expect(eaDecay()).toBeCloseTo(127.4, 1);
  });

  it('Prüfwert: Initiator × 4 → R_p × 2 und ν × ½', () => {
    const r = ratesAt(80 + K0);
    const M = 8.7;
    expect(polymerizationRate(r, M, 0.04) / polymerizationRate(r, M, 0.01)).toBeCloseTo(2, 9);
    expect(kineticChainLength(r, M, 0.04) / kineticChainLength(r, M, 0.01)).toBeCloseTo(0.5, 9);
  });

  it('geschlossene Lösung stimmt mit RK4 überein', () => {
    for (const T of [60, 80, 100]) {
      for (const w of [0.5, 2]) {
        for (const h of [0.5, 2, 6]) {
          expect(conversionAt(T + K0, w, h * 3600), `${T} ${w} ${h}`).toBeCloseTo(conversionNumeric(T + K0, w, h * 3600), 4);
        }
      }
    }
  });

  it('Prüfwerte 90 °C, 1 %: Umsatz 45 % nach 1 h, 81 % nach 4 h, P̄ₙ ≈ 486', () => {
    expect(conversionAt(90 + K0, 1, 3600)).toBeCloseTo(0.453, 3);
    expect(conversionAt(90 + K0, 1, 4 * 3600)).toBeCloseTo(0.812, 3);
    expect(Math.round(initialDegree(90 + K0, 1))).toBe(486);
  });

  it('wärmer: schneller, aber kürzere Ketten; Grenzumsatz durch verbrauchten Initiator', () => {
    const x80 = conversionAt(80 + K0, 1, 3600);
    const x90 = conversionAt(90 + K0, 1, 3600);
    expect(x90).toBeGreaterThan(x80);
    expect(initialDegree(90 + K0, 1)).toBeLessThan(initialDegree(80 + K0, 1));
    expect(deadEndConversion(100 + K0, 1)).toBeLessThan(deadEndConversion(80 + K0, 1));
    expect(deadEndConversion(100 + K0, 1)).toBeCloseTo(conversionAt(100 + K0, 1, 1e7), 6);
  });

  it('Zeit bis zum Umsatz kehrt conversionAt um', () => {
    const t = timeToConversion(90 + K0, 1, 0.5)!;
    expect(conversionAt(90 + K0, 1, t)).toBeCloseTo(0.5, 9);
    expect(t / 3600).toBeCloseTo(1.18, 2);
    expect(timeToConversion(100 + K0, 0.5, 0.9)).toBeNull();
  });

  it('Probe wird zäh und schließlich fest', () => {
    expect(sampleState(relativeViscosity(0, 500))).toBe('fluessig');
    expect(probeAt(90, 1, 0).state).toBe('fluessig');
    expect(probeAt(90, 1, 1.5).state).toBe('zaeh');
    expect(probeAt(90, 1, 8).state).toBe('fest');
    let last = 0;
    for (let h = 0; h <= 8; h += 0.5) {
      const p = probeAt(80, 2, h);
      expect(p.eta).toBeGreaterThanOrEqual(last);
      last = p.eta;
    }
  });

  it('Kennzahlen des Versuchs: M̄ₙ = P̄ₙ · M(Styrol), Initiatormenge in g', () => {
    const n = experimentNumbers(90, 1);
    expect(n.degree).toBeCloseTo(2 * n.nu, 9);
    expect(n.mn).toBeCloseTo(n.degree * 104.15, -1);
    expect(n.halfLife).toBeCloseTo(Math.LN2 / ratesAt(90 + K0).kd / 3600, 9);
    expect(initiatorGrams(1)).toBeCloseTo(0.0906, 4);
    expect(STYRENE.f).toBe(0.6);
  });

  it('Prüfwert Massenbilanz: 10 g Styrol → 10 g Polystyrol (kein Nebenprodukt)', () => {
    const t = Array.from({ length: 4 * TASK_COUNT }, (_, i) => makeTask(i + 1)).find((x) => x.kind === 5)!;
    expect(t.unit).toBe('g');
    expect(t.solution.de).toMatch(/kein Nebenprodukt/);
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
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(new Set(t.options.map((o) => o.de)).size, t.question.de).toBe(t.options.length);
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

  it('Dezimalkomma im Deutschen, kein „-“ als Minus', () => {
    for (let n = 1; n <= 2 * TASK_COUNT; n++) {
      const t = makeTask(n);
      for (const s of [t.question.de, t.solution.de]) {
        expect(s, s).not.toMatch(/\d\.\d/);
        expect(s, s).not.toMatch(/(^|[ (=])-\d/);
      }
      expect(t.question.en, t.question.en).not.toMatch(/\d,\d/);
    }
  });

  it('Prüfwerte in Aufgaben: Polymerisationsgrad, Δ_rH, ν-Faktor, molare Masse', () => {
    const all = Array.from({ length: 6 * TASK_COUNT }, (_, i) => makeTask(i + 1));
    for (const t of all.filter((x) => x.kind === 3)) expect([28000, 56000, 84000, 125000, 210000].some((m) => MONOMERS.some((id) => Math.abs(m / monomerMass(id) - t.answer) < 1e-9))).toBe(true);
    for (const t of all.filter((x) => x.kind === 7)) expect(Math.abs(t.answer % 84)).toBe(0);
    for (const t of all.filter((x) => x.kind === 8)) expect([0.5, 1 / 3, 0.25, 2].some((f) => Math.abs(f - t.answer) < 1e-9)).toBe(true);
    for (const t of all.filter((x) => x.kind === 9)) expect([250, 400, 500, 800].some((nu) => Math.abs(2 * nu * monomerMass('styrol') - t.answer) < 1e-6)).toBe(true);
    const t7 = all.find((x) => x.kind === 7)!;
    expect(checkTask(t7, String(t7.answer).replace('-', '−'))).toBe('ok');
  });

  it('Strukturausschnitt als Text', () => {
    expect(segmentText('ethen', 3)).toBe('–CH₂–CH₂–CH₂–CH₂–CH₂–CH₂–');
    expect(segmentText('vinylchlorid', 2)).toContain('CHCl');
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
    for (const f of ['index', 'scene-monomer', 'scene-mechanism', 'scene-chain', 'scene-experiment', 'scene-quiz']) {
      const src = readFileSync(`src/simulations/chemie/polymerisation/${f}.ts`, 'utf8');
      for (const m of src.matchAll(/\btr\('(\w+)'/g)) expect(de[m[1]!], `${f}: ${m[1]}`).toBeDefined();
    }
    for (const k of ['state_fluessig', 'state_zaeh', 'state_fest', 'ball_fluessig', 'ball_zaeh', 'ball_fest', 'grp_start', 'grp_grow', 'grp_stop', 'tac_iso', 'tac_syndio', 'tac_ata']) expect(de[k], k).toBeDefined();
  });

  it('Lernmaterial DE und EN vorhanden, mit Links in alle Ansichten', () => {
    for (const lang of ['de', 'en'] as const) {
      const md = readFileSync(`src/content/simulations/${lang}/polymerisation.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThan(lang === 'de' ? 125 : 100);
      for (const mode of ['monomer', 'mech', 'kette', 'versuch', 'ueben']) expect(md, mode).toMatch(new RegExp(`mode=${mode}`));
      expect(md).not.toMatch(/(nums)=(true|false)/);
    }
  });
});
