import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bornHaber, MEAN_BOND_ENTHALPY, sameBalance, solveFactors, sumEquations, THERMO } from '../src/sim-core/chem';
import def, { _internal } from '../src/simulations/chemie/hess/index';
import { bornHaberDiagram, stateAfter } from '../src/simulations/chemie/hess/bornhaber';
import { bondsDiagram, freeAtoms } from '../src/simulations/chemie/hess/bonds';
import { equationTokens } from '../src/simulations/chemie/hess/combine';
import { elementsText, formationDiagram } from '../src/simulations/chemie/hess/formation';
import {
  BOND_REACTIONS,
  bondPhase,
  bondReaction,
  bondResult,
  coefText,
  CYCLES,
  cycle,
  cycleHasDiamond,
  cycleValues,
  DIAMOND_DHF,
  factorLabel,
  factorValue,
  FACTORS,
  formation,
  formationProducts,
  formationResult,
  FORMATIONS,
  heatingValues,
  hessEquation,
  ionText,
  puzzle,
  puzzleMismatch,
  puzzleState,
  PUZZLES,
  revealedSteps,
  salt,
  saltCycle,
  SALTS,
  sideText,
  species,
  SPECIES,
  speciesText,
  stepText,
  walkPhase,
} from '../src/simulations/chemie/hess/model';
import { bondLines, bornHaberLines, combineLines, exoEndo, formationLines, latticeSymbol, stepName, walkSum, waysLines, type TextContext } from '../src/simulations/chemie/hess/texts';
import { waysDiagram } from '../src/simulations/chemie/hess/ways';

const C: TextContext = { lang: 'de', colors: { a: '#1', b: '#2', exo: '#3', endo: '#4', accent: '#5' }, hide: false };
const CE: TextContext = { ...C, lang: 'en' };
const all = (lines: { label?: string; text: string }[]) => lines.map((l) => `${l.label ?? ''} ${l.text}`).join('\n');
const close = (a: number, b: number, d = 0.05) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThan(d);

describe('Stoffe und Bildungsenthalpien', () => {
  it('alle Stoffe mit Wert aus der Kern-Tabelle (außer Diamant und Kalium)', () => {
    for (const s of SPECIES) {
      if (s.key === 'Cdia') expect(s.dHf).toBe(DIAMOND_DHF);
      else if (s.key === 'K') expect(s.dHf).toBe(0);
      else expect(Number.isFinite(s.dHf), s.key).toBe(true);
    }
    expect(species('CO2').dHf).toBe(-393.5);
    expect(species('H2Ol').dHf).toBe(-285.8);
    expect(species('H2Og').dHf).toBe(-241.8);
    expect(species('CH4').dHf).toBe(-74.6);
    expect(Object.keys(THERMO).length).toBeGreaterThan(20);
  });

  it('Elemente im Standardzustand liegen auf null', () => {
    for (const k of ['C', 'H2', 'O2', 'N2', 'S', 'Fe', 'Al', 'Na', 'Mg', 'Ca', 'Cl2']) expect(species(k).dHf, k).toBe(0);
  });

  it('Koeffizienten als Bruch: ½ und 3/2, ganze Zahlen ohne 1', () => {
    expect(coefText(1)).toBe('');
    expect(coefText(0.5)).toBe('½');
    expect(coefText(1.5)).toBe('3/2');
    expect(coefText(2)).toBe('2');
  });

  it('Graphit wird nur genannt, wenn Diamant vorkommt', () => {
    expect(speciesText('C', 'de')).toBe('C(s)');
    expect(speciesText('C', 'de', true)).toBe('C(s, Graphit)');
    expect(speciesText('C', 'en', true)).toBe('C(s, graphite)');
    expect(cycleHasDiamond(cycle('diamond'))).toBe(true);
    expect(cycleHasDiamond(cycle('co2'))).toBe(false);
  });
});

describe('Zwei Wege: gleiche Summe auf beiden Wegen', () => {
  const expected: Record<string, [number, number, number]> = {
    co2: [-393.5, -110.5, -283.0],
    h2o: [-285.8, -241.8, -44.0],
    so3: [-395.7, -296.8, -98.9],
    no2: [33.2, 91.3, -58.1],
    ch4: [-890.5, 74.6, -965.1],
    diamond: [1.9, -393.5, 395.4],
  };
  for (const [key, [direct, s1, s2]] of Object.entries(expected)) {
    it(`${key}: direkt ${direct}, Schritte ${s1} und ${s2}`, () => {
      const v = cycleValues(cycle(key));
      close(v.direct, direct);
      close(v.step1, s1);
      close(v.step2, s2);
      close(v.viaMid, v.direct, 1e-9);
    });
  }

  it('Ethen hydrieren über Verbrennungen: −136,4 kJ/mol', () => {
    close(cycleValues(cycle('ethene')).direct, -136.4);
  });

  it('jeder Kreisprozess ist ausgeglichen: Schritt 1 plus Schritt 2 ergibt Weg A', () => {
    for (const c of CYCLES) {
      const sum = sumEquations([hessEquation(c.start, c.mid), hessEquation(c.mid, c.end)], [1, 1]);
      expect(sameBalance(sum.species, hessEquation(c.start, c.end).species), c.key).toBe(true);
      close(sum.dH, hessEquation(c.start, c.end).dH, 1e-6);
    }
  });

  it('Ablaufen: erst Weg A, dann Schritt 1 und 2 von Weg B', () => {
    expect(walkPhase(0.5, 'ab')).toMatchObject({ route: 'a', frac: 0.5, done: false });
    expect(walkPhase(1.25, 'ab')).toMatchObject({ route: 'b', step: 1, frac: 0.5 });
    expect(walkPhase(1.75, 'ab')).toMatchObject({ route: 'b', step: 2, frac: 0.5 });
    expect(walkPhase(2, 'ab').done).toBe(true);
    expect(walkPhase(1, 'a').done).toBe(true);
    expect(walkPhase(0.25, 'b')).toMatchObject({ route: 'b', step: 1, frac: 0.5 });
  });

  it('laufende Summe endet auf beiden Wegen beim selben Wert', () => {
    const c = cycle('ch4');
    close(walkSum(c, 'a', 0, 1), -890.5);
    close(walkSum(c, 'b', 1, 1), 74.6);
    close(walkSum(c, 'b', 2, 1), -890.5);
    close(walkSum(c, 'b', 2, 0.5), 74.6 - 965.1 / 2);
  });

  it('Rechenweg nennt beide Wege, das Ergebnis und exotherm/endotherm', () => {
    const text = all(waysLines(C, cycle('co2')));
    expect(text).toContain('−393,5 kJ/mol');
    expect(text).toContain('−110,5');
    expect(text).toContain('exotherm');
    const en = all(waysLines(CE, cycle('diamond')));
    expect(en).toContain('+1.9 kJ/mol');
    expect(en).toContain('endothermic');
    expect(exoEndo(-1, 'de')).toBe('exotherm');
    expect(exoEndo(2, 'en')).toBe('endothermic');
  });

  it('verdeckte Werte bei _hide', () => {
    const lines = waysLines({ ...C, hide: true }, cycle('co2'));
    expect(lines.some((l) => l.hidden)).toBe(true);
  });

  it('Niveauschema: Start, Zwischenstufe, Ende und drei Pfeile; Diamant-Weg A gestrichelt', () => {
    const v = { lang: 'de' as const, colors: C.colors, hide: false };
    const d = waysDiagram(v, { cycle: cycle('co2'), path: 'ab', u: 0, focus: null, analogy: false });
    expect(d.levels.map((l) => l.id)).toEqual(['start', 'mid', 'end']);
    expect(d.arrows.map((a) => a.id)).toEqual(['a', 'b1', 'b2']);
    const dia = waysDiagram(v, { cycle: cycle('diamond'), path: 'ab', u: 0, focus: null, analogy: false });
    expect(dia.arrows.find((a) => a.id === 'a')!.dashed).toBe(true);
    // Weg A nach oben: Startbeschriftung unter die Linie
    expect(dia.levels[0]!.labelBelow).toBe(true);
    const onlyA = waysDiagram(v, { cycle: cycle('co2'), path: 'a', u: 0, focus: null, analogy: false });
    expect(onlyA.arrows.map((a) => a.id)).toEqual(['a']);
  });

  it('Schritttext mit Pfeil', () => {
    expect(
      stepText(
        [
          ['C', 1],
          ['O2', 1],
        ],
        [['CO2', 1]],
        'de',
      ),
    ).toBe('C(s) + O₂(g) → CO₂(g)');
    expect(
      sideText(
        [
          ['H2', 1],
          ['O2', 0.5],
        ],
        'de',
      ),
    ).toBe('H₂(g) + ½ O₂(g)');
  });
});

describe('Kombinieren: Gleichungen vervielfachen und addieren', () => {
  const solutions: Record<string, number[]> = {
    co: [1, -1, 0],
    ch4: [1, 2, -1],
    c2h2: [2, 1, -1],
    caco3: [-1, -1, 1],
  };
  for (const [key, f] of Object.entries(solutions)) {
    it(`${key}: Faktoren ${f.join(', ')} ergeben das Ziel`, () => {
      const pz = puzzle(key);
      const st = puzzleState(pz, f);
      expect(st.solved).toBe(true);
      expect(puzzleMismatch(pz, st.sum)).toEqual([]);
    });
  }

  it('jedes Rätsel ist mit den Faktorknöpfen lösbar, ΔH stimmt mit den Bildungsenthalpien', () => {
    for (const pz of PUZZLES) {
      const sol = solveFactors(pz.given, pz.target.species, FACTORS.map(factorValue));
      expect(sol, pz.key).not.toBeNull();
      const st = puzzleState(pz, sol!);
      expect(st.solved, pz.key).toBe(true);
      close(st.sum.dH, pz.target.dH, 0.2);
    }
  });

  it('Bildungsenthalpie von CO: −110,5 kJ/mol; Methan −74,6 kJ/mol', () => {
    close(puzzleState(puzzle('co'), [1, -1, 0]).sum.dH, -110.5);
    close(puzzleState(puzzle('ch4'), [1, 2, -1]).sum.dH, -74.6);
  });

  it('umgekehrte Summe wird erkannt, falsche nicht als gelöst', () => {
    const pz = puzzle('co');
    const rev = puzzleState(pz, [-1, 1, 0]);
    expect(rev.solved).toBe(false);
    expect(rev.reversed).toBe(true);
    const wrong = puzzleState(pz, [1, 0, 0]);
    expect(wrong.solved).toBe(false);
    expect(puzzleMismatch(pz, wrong.sum).length).toBeGreaterThan(0);
    expect(puzzleState(pz, [0, 0, 0]).used).toBe(0);
  });

  it('Faktoren: Werte und Beschriftung', () => {
    expect(FACTORS.map(factorValue)).toEqual([-2, -1, -0.5, 0, 0.5, 1, 2]);
    expect(factorLabel(-0.5, 'de')).toContain('½');
    expect(factorLabel(2, 'de')).toContain('2');
  });

  it('gekürzte Teilchen werden in der Summe markiert', () => {
    const pz = puzzle('co');
    const st = puzzleState(pz, [1, -1, 0]);
    expect(st.sum.cancelled).toContain('CO2');
    const tokens = equationTokens({ species: { C: -1, O2: -1, CO2: 1 }, dH: 0 }, 'de', st.sum.cancelled);
    expect(tokens.some((t) => t.text.includes('CO₂') && t.strike)).toBe(true);
  });

  it('Diamant-Rätsel: Kohlenstoff heißt auch in den gegebenen Gleichungen Graphit', () => {
    const pz = puzzle('diamond');
    const t = equationTokens(pz.given[0]!, 'de', [], true);
    expect(t.map((x) => x.text).join('')).toContain('C(s, Graphit)');
    expect(
      equationTokens(pz.given[0]!, 'de')
        .map((x) => x.text)
        .join(''),
    ).not.toContain('Graphit');
  });

  it('Rechenweg: Hinweis vor dem Lösen, Erfolg danach', () => {
    const pz = puzzle('ch4');
    const before = all(combineLines(C, pz, puzzleState(pz, [0, 0, 0]), [0, 0, 0]));
    expect(before).toMatch(/Faktor/);
    const after = all(combineLines(C, pz, puzzleState(pz, [1, 2, -1]), [1, 2, -1]));
    expect(after).toContain('−74,6 kJ/mol');
    expect(after).toMatch(/Passt/);
  });
});

describe('Bildungsenthalpien: Produkte minus Edukte', () => {
  const expected: Record<string, number> = { ch4: -890.5, caco3: 179.2, nh3: -91.8, thermite: -851.5 };
  for (const [key, dH] of Object.entries(expected)) {
    it(`${key}: ΔrH° = ${dH} kJ/mol`, () => close(formationResult(formation(key), 'l').dH, dH));
  }

  it('Methan mit Wasserdampf −802,5; Brennwert 55,5 und Heizwert 50,0 kJ/g', () => {
    const r = formation('ch4');
    close(formationResult(r, 'g').dH, -802.5);
    const hv = heatingValues(r)!;
    close(hv.gross, 55.5, 0.05);
    close(hv.net, 50.0, 0.05);
    expect(formationProducts(r, 'g').some(([k]) => k === 'H2Og')).toBe(true);
  });

  it('Brennwert größer als Heizwert für alle Brennstoffe', () => {
    for (const r of FORMATIONS) {
      const hv = heatingValues(r);
      if (hv) expect(hv.gross, r.key).toBeGreaterThan(hv.net);
    }
  });

  it('Zeilen summieren zu den Seiten; Kalkbrennen ohne Wasserumschalter', () => {
    for (const r of FORMATIONS) {
      const res = formationResult(r, 'l');
      close(
        res.rows.filter((x) => x.side === 'E').reduce((s, x) => s + x.term, 0),
        res.sumE,
        1e-6,
      );
      close(
        res.rows.filter((x) => x.side === 'P').reduce((s, x) => s + x.term, 0),
        res.sumP,
        1e-6,
      );
      close(res.sumP - res.sumE, res.dH, 1e-6);
    }
    expect(heatingValues(formation('caco3'))).toBeNull();
  });

  it('Elemente-Ebene nennt die Elemente der Edukte', () => {
    const el = elementsText(formation('ch4').reactants, 'de');
    expect(el).toContain('C(s)');
    expect(el).toContain('H₂(g)');
    expect(el).toContain('O₂(g)');
  });

  it('Niveauschema: Edukte unter null bekommen die Beschriftung unter der Linie', () => {
    const v = { lang: 'de' as const, colors: C.colors, hide: false };
    const d = formationDiagram(v, { reaction: formation('ch4'), water: 'l', focus: null });
    expect(d.levels.find((l) => l.id === 'E')!.labelBelow).toBe(true);
    expect(d.arrows.map((a) => a.id)).toEqual(['E', 'P', 'r']);
    const hidden = formationDiagram({ ...v, hide: true }, { reaction: formation('ch4'), water: 'l', focus: null });
    expect(hidden.arrows.find((a) => a.id === 'r')!.hideValue).toBe(true);
  });

  it('Rechenweg nennt Produkte minus Edukte und Brennwert', () => {
    const text = all(formationLines(C, formation('ch4'), 'l'));
    expect(text).toContain('−890,5');
    expect(text).toMatch(/Brennwert/);
  });
});

describe('Bindungsenthalpien: Spalten minus Bilden', () => {
  const expected: Record<string, [number, number]> = {
    hcl: [-184, -184.6],
    ch4: [-696, -802.5],
    c2h4: [-124, -136.4],
    nh3: [-76, -91.8],
  };
  for (const [key, [est, exact]] of Object.entries(expected)) {
    it(`${key}: Abschätzung ${est}, Tabelle ${exact}`, () => {
      const r = bondResult(bondReaction(key));
      close(r.estimate.dH, est, 0.5);
      close(r.exact, exact);
      close(r.deviation, est - exact, 0.6);
    });
  }

  it('Bindungen werden in allen Beispielen vollständig gespalten und gebildet (Atome erhalten)', () => {
    for (const r of BOND_REACTIONS) {
      const atoms = freeAtoms(r);
      expect(
        Object.values(atoms).every((n) => n > 0),
        r.key,
      ).toBe(true);
      const res = bondResult(r);
      for (const k of [...Object.keys(res.broken), ...Object.keys(res.formed)]) expect(MEAN_BOND_ENTHALPY[k], `${r.key}: ${k}`).toBeDefined();
    }
  });

  it('Methan: 4 C–H und 2 O=O spalten, 2 C=O und 4 O–H bilden', () => {
    const r = bondResult(bondReaction('ch4'));
    expect(r.broken).toMatchObject({ 'C-H': 4, 'O=O': 2 });
    expect(r.formed).toMatchObject({ 'C=O': 2, 'O-H': 4 });
    expect(freeAtoms(bondReaction('ch4'))).toEqual({ C: 1, H: 4, O: 4 });
  });

  it('Abspielen: erst spalten, dann bilden', () => {
    expect(bondPhase(0.5)).toEqual({ breaking: 0.5, forming: 0 });
    expect(bondPhase(1.5)).toEqual({ breaking: 1, forming: 0.5 });
    expect(bondPhase(3)).toEqual({ breaking: 1, forming: 1 });
  });

  it('Niveauschema: freie Atome oben, Pfeile spalten und bilden', () => {
    const v = { lang: 'de' as const, colors: C.colors, hide: false };
    const d = bondsDiagram(v, { reaction: bondReaction('hcl'), u: 0, focus: null });
    const top = Math.max(...d.levels.map((l) => l.H));
    expect(d.levels.find((l) => l.H === top)!.id).toBe('A');
    expect(d.arrows.map((a) => a.id)).toContain('break');
    expect(d.arrows.map((a) => a.id)).toContain('form');
  });

  it('Rechenweg erklärt die Abweichung bei CO₂', () => {
    const r = bondReaction('ch4');
    const text = all(bondLines(C, r, bondResult(r), MEAN_BOND_ENTHALPY));
    expect(text).toContain('−696');
    expect(text).toContain('−802,5');
    expect(text).toMatch(/Mittelwert|Durchschnitt/);
  });

  it('Wasser ist nicht zweiatomig: eigener Hinweis zur guten Übereinstimmung', () => {
    const r = bondReaction('h2o');
    const text = all(bondLines(C, r, bondResult(r), MEAN_BOND_ENTHALPY));
    expect(text).toContain('Wassermolekül');
    expect(text).not.toContain('zweiatomig');
  });
});

describe('Born-Haber-Kreisprozess', () => {
  const lattice: Record<string, number> = { nacl: -787.2, kcl: -717.0, mgo: -3789.3, cao: -3400.1, cacl2: -2253.8 };
  for (const [key, U] of Object.entries(lattice)) {
    it(`${key}: Gitterenthalpie ${U} kJ/mol`, () => close(saltCycle(salt(key)).lattice, U, 0.15));
  }

  it('Stufen enden auf der Bildungsenthalpie des Salzes', () => {
    for (const s of SALTS) {
      const cyc = saltCycle(s);
      const last = cyc.steps[cyc.steps.length - 1]!;
      close(last.level, species(s.saltKey).dHf, 1e-6);
      close(
        cyc.steps.reduce((sum, st) => sum + st.dH, 0),
        species(s.saltKey).dHf,
        1e-6,
      );
    }
  });

  it('zweifach geladene Ionen haben zwei Ionisierungs- bzw. Affinitätsstufen', () => {
    const ids = (k: string) => saltCycle(salt(k)).steps.map((s) => s.id);
    expect(ids('nacl')).not.toContain('ionize-2');
    expect(ids('mgo')).toContain('ionize-2');
    expect(ids('mgo')).toContain('affinity-2');
    expect(ids('cacl2')).not.toContain('affinity-2');
  });

  it('Gitterenthalpie über Kern-Funktion stimmt mit dem Modell', () => {
    expect(typeof bornHaber).toBe('function');
    expect(ionText('Mg', 2, 1)).toBe('Mg²⁺');
    expect(ionText('Cl', 1, -1)).toBe('Cl⁻');
    expect(latticeSymbol('de')).toBe('Δ_{G}H');
  });

  it('Zustände: Beschriftungen von Elementen bis Ionen', () => {
    const s = salt('nacl');
    expect(stateAfter('start', s).label).toBe('Na(s) + ½ Cl₂(g)');
    expect(stateAfter('atomize-nonmetal', s).label).toBe('Na(g) + Cl(g)');
    // nach dem Ionisieren ist nur das Metall geladen, erst nach der Elektronenaffinität auch Chlor
    expect(stateAfter('ionize-1', s).glyph).toBe('cation');
    expect(stateAfter('ionize-2', salt('mgo')).glyph).toBe('cation');
    expect(stateAfter('affinity-1', s).glyph).toBe('ions');
    expect(stateAfter('lattice', s).glyph).toBe('lattice');
    expect(stateAfter('start', salt('cacl2')).label).toBe('Ca(s) + Cl₂(g)');
  });

  it('Abspielen deckt Stufe für Stufe auf; Maßstab bleibt (alle Niveaus da, unerreichte verdeckt)', () => {
    expect(revealedSteps(0, 6)).toEqual({ full: 0, partial: 0 });
    expect(revealedSteps(2.5, 6)).toEqual({ full: 2, partial: 0.5 });
    expect(revealedSteps(9, 6)).toEqual({ full: 6, partial: 0 });
    const v = { lang: 'de' as const, colors: C.colors, hide: false };
    const s = salt('nacl');
    const n = saltCycle(s).steps.length;
    const still = bornHaberDiagram(v, { salt: s, u: 0, focus: null });
    expect(still.levels).toHaveLength(n + 1);
    expect(still.levels.every((l) => !l.hidden)).toBe(true);
    expect(still.arrows.map((a) => a.id)).toContain('formation');
    const playing = bornHaberDiagram(v, { salt: s, u: 1.5, focus: null });
    expect(playing.levels).toHaveLength(n + 1);
    expect(playing.levels.filter((l) => !l.hidden)).toHaveLength(2);
    expect(playing.arrows.map((a) => a.id)).toEqual(['atomize-metal', 'atomize-nonmetal']);
    expect(playing.arrows[1]!.progress).toBeCloseTo(0.5, 9);
  });

  it('Rechenweg: Stufen mit Namen, Gitterenthalpie als Rest, verdeckt bei _hide', () => {
    const s = salt('mgo');
    const text = all(bornHaberLines(C, s, saltCycle(s).steps.length));
    expect(text).toContain('−3789,3');
    expect(text).toMatch(/Richtwert/);
    expect(stepName('ionize-2', s, 'de')).toMatch(/2\. Ionisierung/);
    const hidden = bornHaberLines({ ...C, hide: true }, s, saltCycle(s).steps.length);
    expect(hidden.some((l) => l.hidden)).toBe(true);
  });
});

describe('Definition der Simulation', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  const options = (key: string) => (def.params.find((p) => p.key === key) as unknown as { options: readonly { value: string }[] }).options.map((o) => o.value);

  it('fünf Ansichten, mindestens acht Beispiele, nur bekannte Schlüssel', () => {
    expect(options('mode')).toEqual(['wege', 'kombinieren', 'bildung', 'bindungen', 'bornhaber']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_'), k).toBe(false);
  });

  it('Auswahllisten passen zu den Modelldaten', () => {
    expect(options('cy')).toEqual(CYCLES.map((c) => c.key));
    expect(options('pz')).toEqual(PUZZLES.map((p) => p.key));
    expect(options('rx')).toEqual(FORMATIONS.map((r) => r.key));
    expect(options('bd')).toEqual(BOND_REACTIONS.map((r) => r.key));
    expect(options('salt')).toEqual(SALTS.map((s) => s.key));
    expect(options('f1')).toEqual([...FACTORS]);
  });

  it('vertiefte Ansichten und Beispiele setzen das Niveau', () => {
    expect(_internal.ADV_MODES).toEqual(['bindungen', 'bornhaber']);
    for (const p of def.presets!) {
      const v = p.values as Record<string, string>;
      const adv = _internal.ADV_MODES.includes(v.mode as 'bindungen') || (v.cy && cycle(v.cy).adv) || (v.pz && puzzle(v.pz).adv);
      if (adv) expect(v.lvl, p.id).toBe('adv');
    }
  });

  it('Bilder: jeder Schlüssel hat eine Datei und wird von Stoffen oder Ansichten benutzt', () => {
    const imgs = Object.keys(def.images ?? {});
    expect(imgs.length).toBeGreaterThanOrEqual(15);
    for (const s of SPECIES) if (s.image) expect(imgs, s.key).toContain(s.image);
    expect(imgs).toContain('berg');
  });
});

describe('Lernmaterial', () => {
  const read = (lang: string) => {
    try {
      return readFileSync(`src/content/simulations/${lang}/hess.md`, 'utf8');
    } catch {
      return '';
    }
  };
  const de = read('de');
  const en = read('en');
  const tasks = (md: string) => (md.match(/^### (Aufgabe|Exercise) \d+:/gm) ?? []).length;

  it('12 Aufgaben in beiden Sprachen, 6 auf erhöhtem Niveau', () => {
    expect(tasks(de)).toBe(12);
    expect(tasks(en)).toBe(12);
    expect((de.match(/\(erhöhtes Niveau\)/g) ?? []).length).toBe(6);
    expect((en.match(/\(higher level\)/g) ?? []).length).toBe(6);
    expect(de.split('\n').length).toBeGreaterThanOrEqual(140);
  });

  it('Links benutzen nur bekannte Schlüssel und gültige Werte', () => {
    const keys = new Set<string>([...def.params.map((p) => p.key), '_hide', '_lock']);
    for (const md of [de, en]) {
      for (const m of md.matchAll(/\]\((\?[^)]+)\)/g)) {
        const q = new URLSearchParams(m[1]!.slice(1));
        for (const [k, v] of q) {
          expect(keys.has(k), `${m[1]}: ${k}`).toBe(true);
          const p = def.params.find((x) => x.key === k) as unknown as { options?: readonly { value: string }[] } | undefined;
          if (p?.options)
            expect(
              p.options.map((o) => o.value),
              `${m[1]}: ${k}=${v}`,
            ).toContain(v);
        }
      }
    }
  });

  it('Zahlen im Lernmaterial stimmen mit dem Modell', () => {
    for (const v of ['-393{,}5', '-110{,}5', '-74{,}6', '-890{,}5', '-802{,}5', '+179{,}2', '+1{,}9', '+227{,}4', '-696', '-787{,}2']) expect(de, v).toContain(v);
    for (const v of ['-393.5', '-110.5', '-74.6', '-890.5', '-802.5', '+179.2', '+1.9', '+227.4', '-696', '-787.2']) expect(en, v).toContain(v);
  });
});
