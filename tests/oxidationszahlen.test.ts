import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, equationText, oxidationByRules, oxidationText, oxValue, parseFormula } from '../src/sim-core/chem';
import {
  applyRules,
  defaultAtom,
  EQ_STEPS,
  halfAt,
  ladder,
  ladderHalf,
  LADDERS,
  levelRole,
  mediumFor,
  nearestLevel,
  QUIZ,
  QUIZ_MAX,
  QUIZ_MIN,
  quizFeedback,
  quizItem,
  quizPool,
  reaction,
  reactionMedia,
  REACTIONS,
  RULE_ORDER,
  RULE_SPECIES,
  RULE_TEXT,
  ruleSpecies,
  skeleton,
  solveReaction,
  STEP_TITLE,
  structure,
  structureEntry,
  structureOxidation,
  STRUCTURES,
  SUBSTANCE_COLORS,
  sumTerms,
} from '../src/simulations/chemie/oxidationszahlen/model';
import { fmtFormula, termFormula, tokenize } from '../src/simulations/chemie/oxidationszahlen/formula-draw';
import { drawRulesScene, sumLine } from '../src/simulations/chemie/oxidationszahlen/rules';
import { atomAt, drawStructureScene, molFormula } from '../src/simulations/chemie/oxidationszahlen/structure';
import { drawLadderScene } from '../src/simulations/chemie/oxidationszahlen/ladder';
import { drawEquationScene, stepAt } from '../src/simulations/chemie/oxidationszahlen/equation';
import { buttonAt, drawQuizScene } from '../src/simulations/chemie/oxidationszahlen/quiz';
import type { Theme } from '../src/simulations/chemie/oxidationszahlen/util';
import def from '../src/simulations/chemie/oxidationszahlen/index';

/* ------------------------------------------------------------------ */
/* Zeichenfläche zum Mitschreiben: sammelt alle Texte                  */
/* ------------------------------------------------------------------ */

// Path2D gibt es in Node nicht; die Zeichenwege werden hier nur gesammelt, nicht ausgewertet.
if (!('Path2D' in globalThis))
  (globalThis as Record<string, unknown>).Path2D = class {
    moveTo() {}
    lineTo() {}
    arc() {}
    rect() {}
    closePath() {}
    bezierCurveTo() {}
    quadraticCurveTo() {}
    ellipse() {}
    roundRect() {}
    addPath() {}
  };

function recorder() {
  const texts: string[] = [];
  const handler: ProxyHandler<Record<string, unknown>> = {
    get(target, key) {
      if (key in target) return target[key as string];
      if (key === 'fillText' || key === 'strokeText') return (s: string) => texts.push(String(s));
      if (key === 'measureText') return (s: string) => ({ width: String(s).length * 6.5, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
      if (key === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (key === 'createLinearGradient' || key === 'createRadialGradient' || key === 'createPattern') return () => ({ addColorStop() {} });
      if (key === 'getLineDash') return () => [];
      return () => undefined;
    },
    set(target, key, value) {
      target[key as string] = value;
      return true;
    },
  };
  const g = new Proxy<Record<string, unknown>>({}, handler) as unknown as CanvasRenderingContext2D;
  // Texte werden teils in Stücken (hoch-/tiefgestellt) geschrieben: zusammenfügen
  return { g, texts, all: () => texts.join('\n').replace(/ /g, ' '), joined: () => texts.join('').replace(/ /g, ' ') };
}

const theme = {
  bg: '#ffffff',
  text: '#111111',
  muted: '#666666',
  grid: '#dddddd',
  axis: '#333333',
  font: 'sans-serif',
  dark: false,
  series: ['#1f77b4', '#d62728', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#e377c2'],
} as unknown as Theme;
const fmt = (v: number, d: number) => v.toFixed(d).replace('.', ',');
const box = { x: 0, y: 0, w: 960, h: 600 };
const narrowBox = { x: 0, y: 0, w: 390, h: 780 };

/** Oxidationszahlen eines Ergebnisses als Text, z. B. { Mn: '+VII' }. */
const ozTexts = (formula: string, style: 'roman' | 'arabic' = 'roman') => {
  const r = applyRules(formula);
  if (!('result' in r)) throw new Error(`${formula}: nicht lesbar`);
  return Object.fromEntries(Object.entries(r.result.values).map(([el, v]) => [el, oxidationText(v, style)]));
};

/* ------------------------------------------------------------------ */
/* Regeln                                                              */
/* ------------------------------------------------------------------ */

describe('Regeln', () => {
  it('32 Teilchen mit eindeutigen IDs; Unbekanntes fällt auf Wasser zurück', () => {
    expect(RULE_SPECIES).toHaveLength(32);
    expect(new Set(RULE_SPECIES.map((s) => s.id)).size).toBe(32);
    expect(ruleSpecies('xyz').id).toBe('h2o');
    for (const s of RULE_SPECIES) expect(() => parseFormula(s.formula), s.id).not.toThrow();
  });

  it('Werte der Grundbeispiele (Prüfwerte aus dem Steckbrief)', () => {
    expect(ozTexts('H2O')).toEqual({ H: '+I', O: '−II' });
    expect(ozTexts('O2')).toEqual({ O: '0' });
    expect(ozTexts('CO2')).toEqual({ C: '+IV', O: '−II' });
    expect(ozTexts('NH3')).toEqual({ N: '−III', H: '+I' });
    expect(ozTexts('CH4')).toEqual({ C: '−IV', H: '+I' });
    expect(ozTexts('Fe^3+')).toEqual({ Fe: '+III' });
    expect(ozTexts('SO4^2-')).toEqual({ S: '+VI', O: '−II' });
    expect(ozTexts('NH4+')).toEqual({ N: '−III', H: '+I' });
    expect(ozTexts('KMnO4')).toEqual({ K: '+I', Mn: '+VII', O: '−II' });
    expect(ozTexts('K2Cr2O7')).toEqual({ K: '+I', Cr: '+VI', O: '−II' });
    expect(ozTexts('KClO3')).toEqual({ K: '+I', Cl: '+V', O: '−II' });
    expect(ozTexts('NaClO')).toEqual({ Na: '+I', Cl: '+I', O: '−II' });
  });

  it('Ausnahmen: Peroxid, Hydrid, Sauerstoffdifluorid, Hyperoxid', () => {
    expect(ozTexts('H2O2').O).toBe('−I');
    expect(ozTexts('NaH').H).toBe('−I');
    expect(ozTexts('OF2')).toEqual({ O: '+II', F: '−I' });
    expect(ozTexts('KO2', 'arabic').O).toBe('−1/2');
    for (const f of ['H2O2', 'OF2', 'KO2']) {
      const r = oxidationByRules(f);
      expect(r.conflict?.element, f).toBe('O');
      expect(r.ok).toBe(true);
    }
  });

  it('Mittelwerte: Fe₃O₄ +8/3, Kohlenstoff in Ethanol −II, Glucose 0', () => {
    expect(ozTexts('Fe3O4').Fe).toBe('+8/3');
    expect(ozTexts('C2H5OH', 'arabic').C).toBe('−2');
    expect(ozTexts('C6H12O6').C).toBe('0');
    expect(ozTexts('CH3COOH').C).toBe('0');
    expect(ozTexts('H2C2O4').C).toBe('+III');
  });

  it('Summe aller Oxidationszahlen = Ladung, für jedes lösbare Teilchen', () => {
    for (const s of RULE_SPECIES) {
      const r = applyRules(s.formula);
      if (!('result' in r) || !r.result.ok) continue;
      const f = r.result.formula;
      const sum = Object.entries(f.atoms).reduce((acc, [el, n]) => acc + n * oxValue(r.result.values[el]!), 0);
      expect(Math.abs(sum - f.charge), s.id).toBeLessThan(1e-9);
    }
  });

  it('Pyrit lässt sich mit den Regeln allein nicht lösen', () => {
    const r = applyRules(ruleSpecies('pyrite').formula);
    expect('result' in r && r.result.ok).toBe(false);
    expect(ruleSpecies('pyrite').note).toBeDefined();
  });

  it('ungültige Eingaben ergeben einen Grund statt eines Fehlers', () => {
    for (const f of ['', 'Xx2', 'e-', '(((']) {
      const r = applyRules(f);
      expect('error' in r, f).toBe(true);
    }
  });

  it('Regeltexte und Reihenfolge', () => {
    for (const k of RULE_ORDER) expect(RULE_TEXT[k], k).toBeDefined();
    for (const s of RULE_SPECIES) {
      const r = oxidationByRules(s.formula);
      for (const st of r.steps) expect(RULE_TEXT[st.rule], `${s.id}: ${st.rule}`).toBeDefined();
    }
  });

  it('Rechenzeile: x für das Element aus der Summe', () => {
    const r = oxidationByRules('KMnO4');
    const terms = sumTerms(r);
    expect(terms.find((t) => t.el === 'Mn')!.value).toBeNull();
    expect(terms.find((t) => t.el === 'O')).toEqual({ el: 'O', count: 4, value: -2 });
    const line = sumLine(r, 'de');
    expect(line.line).toContain('x');
    expect(line.line).toContain('= 0');
    expect(line.result).toContain('7');
  });
});

/* ------------------------------------------------------------------ */
/* Struktur                                                            */
/* ------------------------------------------------------------------ */

describe('Struktur', () => {
  const ox = (id: string) => {
    const o = structureOxidation(id);
    return o.mol.atoms.map((a, i) => `${a.el}${oxidationText(o.atoms[i]!.value)}`).join(' ');
  };

  it('24 Moleküle in vier Reihen, alle aufbaubar', () => {
    expect(STRUCTURES).toHaveLength(24);
    expect(new Set(STRUCTURES.map((s) => s.series))).toEqual(new Set(['c1', 'c2', 'n', 'o']));
    for (const s of STRUCTURES) {
      const mol = structure(s.id);
      expect(mol.atoms.length, s.id).toBeGreaterThan(0);
      expect(structureEntry(s.id).id).toBe(s.id);
    }
  });

  it('C₁-Reihe: Methan −IV bis Kohlenstoffdioxid +IV in Schritten von zwei', () => {
    const c = (id: string) => {
      const o = structureOxidation(id);
      return o.atoms[o.mol.atoms.findIndex((a) => a.el === 'C')]!.value;
    };
    const vals = ['methane', 'methanol', 'methanal', 'methanoic-acid', 'carbon-dioxide'].map((id) => c(id));
    expect(vals).toEqual([-4, -2, 0, 2, 4]);
  });

  it('Ethanol: zwei verschiedene C-Atome (−III und −I), Mittelwert −II wie aus den Regeln', () => {
    expect(ox('ethanol')).toBe('C−III C−I O−II H+I H+I H+I H+I H+I H+I');
    const o = structureOxidation('ethanol');
    const cs = o.mol.atoms.map((a, i) => (a.el === 'C' ? o.atoms[i]!.value : null)).filter((v): v is number => v !== null);
    expect(cs.reduce((a, b) => a + b, 0) / cs.length).toBe(oxValue(oxidationByRules('C2H5OH').values.C!));
    expect(ox('ethanoic-acid')).toContain('C+III');
    expect(ox('propanone')).toBe('C−III C+II C−III O−II H+I H+I H+I H+I H+I H+I');
  });

  it('Stickstoff und Sauerstoff: Struktur stimmt mit den Regeln überein', () => {
    expect(ox('hydrazine')).toBe('N−II N−II H+I H+I H+I H+I');
    expect(ox('hydroxylamine')).toBe('N−I O−II H+I H+I H+I');
    expect(ox('nitric-acid')).toBe('N+V O−II O−II O−II H+I');
    expect(ox('hydrogen-peroxide')).toBe('O−I O−I H+I H+I');
    expect(ox('oxygen-difluoride')).toBe('O+II F−I F−I');
    expect(ox('ammonium')).toBe('N−III H+I H+I H+I H+I');
  });

  it('Summe der Oxidationszahlen eines Moleküls = Ladung', () => {
    for (const s of STRUCTURES) {
      const o = structureOxidation(s.id);
      const sum = o.atoms.reduce((acc, a) => acc + a.value, 0);
      const charge = o.mol.atoms.reduce((acc, a) => acc + (a.charge ?? 0), 0);
      expect(sum, s.id).toBe(charge);
    }
  });

  it('Startatom ist kein Wasserstoff', () => {
    for (const s of STRUCTURES) {
      const mol = structure(s.id);
      const i = defaultAtom(mol);
      expect(mol.atoms[i]!.el, s.id).not.toBe('H');
    }
  });
});

/* ------------------------------------------------------------------ */
/* Leiter                                                              */
/* ------------------------------------------------------------------ */

describe('Leiter', () => {
  it('acht Elemente; Stufen aufsteigend und passend zu den Teilchen', () => {
    expect(LADDERS.map((l) => l.id)).toEqual(['n', 's', 'c', 'cl', 'mn', 'cr', 'fe', 'cu']);
    expect(ladder('xyz').id).toBe('n');
    for (const l of LADDERS) {
      const vals = l.levels.map((x) => x.value);
      expect(
        [...vals].sort((a, b) => a - b),
        l.id,
      ).toEqual(vals);
      for (const lv of l.levels)
        for (const s of lv.species) {
          const v = oxidationByRules(s.formula).values[l.symbol];
          expect(v && oxValue(v), `${l.id} ${s.formula}`).toBe(lv.value);
        }
    }
  });

  it('Stickstoff: neun Stufen von −III bis +V', () => {
    expect(ladder('n').levels.map((x) => x.value)).toEqual([-3, -2, -1, 0, 1, 2, 3, 4, 5]);
    expect(levelRole(ladder('n'), 5)).toBe('oxidant');
    expect(levelRole(ladder('n'), -3)).toBe('reductant');
    expect(levelRole(ladder('n'), 0)).toBe('both');
    expect(nearestLevel(ladder('mn'), 5).value).toBe(4);
  });

  it('jede Teilgleichung zwischen zwei Stufen ist ausgeglichen', () => {
    let n = 0;
    for (const l of LADDERS)
      for (const a of l.levels)
        for (const b of l.levels) {
          if (a.value === b.value) continue;
          const h = ladderHalf(l, a.value, b.value)!;
          expect(checkBalance(h.eq).balanced, `${l.id}: ${equationText(h.eq)}`).toBe(true);
          expect(h.kind, `${l.id} ${a.value}→${b.value}`).toBe(b.value > a.value ? 'ox' : 'red');
          n++;
        }
    expect(n).toBeGreaterThan(150);
    expect(ladderHalf(ladder('n'), 2, 2)).toBeNull();
  });

  it('Permanganat → Mangan(II): fünf Elektronen, acht H⁺', () => {
    const h = ladderHalf(ladder('mn'), 7, 2)!;
    expect(h.electrons).toBe(5);
    expect(equationText(h.eq)).toBe('MnO₄⁻ + 5 e⁻ + 8 H⁺ → Mn²⁺ + 4 H₂O');
  });
});

/* ------------------------------------------------------------------ */
/* Gleichungen                                                         */
/* ------------------------------------------------------------------ */

describe('Redoxgleichungen', () => {
  const eq = (id: string, m?: string) => {
    const r = reaction(id);
    return equationText(solveReaction(r, mediumFor(r, m ?? '')).eq);
  };

  it('15 Reaktionen, alle Varianten ausgeglichen (Atome und Ladung)', () => {
    expect(REACTIONS).toHaveLength(15);
    expect(reaction('xyz').id).toBe('zn-cu');
    for (const r of REACTIONS)
      for (const m of reactionMedia(r)) {
        const s = solveReaction(r, m);
        expect(checkBalance(s.eq).balanced, `${r.id} ${m}: ${equationText(s.eq)}`).toBe(true);
        expect(s.ox.electrons * s.factorOx, r.id).toBe(s.red.electrons * s.factorRed);
      }
  });

  it('Prüfwerte aus dem Steckbrief', () => {
    expect(eq('zn-cu')).toBe('Zn + Cu²⁺ → Zn²⁺ + Cu');
    expect(eq('fe-mno4')).toBe('5 Fe²⁺ + MnO₄⁻ + 8 H⁺ → 5 Fe³⁺ + Mn²⁺ + 4 H₂O');
    expect(eq('cu-hno3')).toBe('3 Cu + 2 NO₃⁻ + 8 H⁺ → 3 Cu²⁺ + 2 NO + 4 H₂O');
    expect(eq('cu-hno3c')).toBe('Cu + 2 NO₃⁻ + 4 H⁺ → Cu²⁺ + 2 NO₂ + 2 H₂O');
    expect(eq('so3-mno4', 'acidic')).toBe('5 SO₃²⁻ + 2 MnO₄⁻ + 6 H⁺ → 5 SO₄²⁻ + 2 Mn²⁺ + 3 H₂O');
    expect(eq('so3-mno4', 'basic')).toBe('3 SO₃²⁻ + 2 MnO₄⁻ + H₂O → 3 SO₄²⁻ + 2 MnO₂ + 2 OH⁻');
    expect(eq('cr-i')).toBe('6 I⁻ + Cr₂O₇²⁻ + 14 H⁺ → 3 I₂ + 2 Cr³⁺ + 7 H₂O');
    expect(eq('ox-mno4')).toBe('5 H₂C₂O₄ + 2 MnO₄⁻ + 6 H⁺ → 10 CO₂ + 2 Mn²⁺ + 8 H₂O');
    expect(eq('cl2-oh')).toBe('Cl₂ + 2 OH⁻ → ClO⁻ + H₂O + Cl⁻');
    expect(eq('h2o2')).toBe('2 H₂O₂ → O₂ + 2 H₂O');
    expect(eq('h2s-so2')).toBe('2 H₂S + SO₂ → 3 S + 2 H₂O');
    expect(eq('thermite')).toBe('2 Al + Fe₂O₃ → Al₂O₃ + 2 Fe');
  });

  it('kgV und Faktoren: Eisen und Permanganat 1 · 5 = 5 · 1', () => {
    const s = solveReaction(reaction('fe-mno4'), 'acidic');
    expect(s.lcm).toBe(5);
    expect(s.factorOx).toBe(5);
    expect(s.factorRed).toBe(1);
    expect(s.ox.element).toBe('Fe');
    expect(s.red.element).toBe('Mn');
  });

  it('Disproportionierung und Komproportionierung sind gekennzeichnet', () => {
    expect(reaction('cl2-oh').kind).toBe('disproportionation');
    expect(reaction('h2o2').kind).toBe('disproportionation');
    expect(reaction('h2s-so2').kind).toBe('comproportionation');
    const sk = skeleton(reaction('cl2-oh'), 'basic');
    expect(sk.reactants).toHaveLength(1);
  });

  it('Zwischenstände der Teilgleichungen: Atome stimmen ab Schritt 2, Ladung ab Schritt 4', () => {
    for (const r of REACTIONS)
      for (const m of reactionMedia(r)) {
        const s = solveReaction(r, m);
        for (const h of [s.ox, s.red]) {
          const final = halfAt(h, 5);
          expect(checkBalance(final).balanced, `${r.id} ${m}`).toBe(true);
          for (let st = 2; st <= 5; st++) expect(() => equationText(halfAt(h, st))).not.toThrow();
        }
      }
  });

  it('sieben Schritte mit Titeln; Medium fällt auf das erste zurück', () => {
    expect(EQ_STEPS).toBe(7);
    expect(STEP_TITLE).toHaveLength(7);
    expect(mediumFor(reaction('zn-cu'), 'acidic')).toBe('none');
    expect(mediumFor(reaction('so3-mno4'), 'basic')).toBe('basic');
    expect(reactionMedia(reaction('so3-mno4'))).toEqual(['acidic', 'basic']);
  });
});

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

describe('Übung', () => {
  it('50 Aufgaben, Antworten ganzzahlig und im Bereich der Knöpfe', () => {
    expect(QUIZ).toHaveLength(50);
    for (const q of QUIZ) {
      expect(Number.isInteger(q.answer), q.formula).toBe(true);
      expect(q.answer, q.formula).toBeGreaterThanOrEqual(QUIZ_MIN);
      expect(q.answer, q.formula).toBeLessThanOrEqual(QUIZ_MAX);
    }
    expect(quizPool('basic').length).toBe(28);
    expect(quizPool('adv').length).toBe(50);
  });

  it('Reihenfolge ist fest (geteilte Links) und wiederholt sich erst nach dem ganzen Pool', () => {
    const pool = quizPool('basic');
    const first = pool.map((_, i) => quizItem(i + 1, 'basic').formula);
    expect(new Set(first).size).toBe(pool.length);
    expect(quizItem(3, 'basic')).toEqual(quizItem(3, 'basic'));
    for (let n = 1; n <= 80; n++) expect(pool).toContain(quizItem(n, 'basic'));
  });

  it('Rückmeldungen erkennen häufige Fehler', () => {
    const q = (f: string) => QUIZ.find((x) => x.formula === f)!;
    expect(quizFeedback(q('KMnO4'), 7)).toBeNull();
    expect(quizFeedback(q('NH3'), 3)!.de).toContain('Vorzeichen');
    expect(quizFeedback(q('Fe2O3'), 6)!.de).toContain('teilen');
    expect(quizFeedback(q('SO4^2-'), 8)!.de).toContain('Ladung');
    expect(quizFeedback(q('H2O2'), 0)!.de).toContain('Ausnahme');
  });
});

/* ------------------------------------------------------------------ */
/* Darstellung                                                         */
/* ------------------------------------------------------------------ */

describe('Formeln zeichnen', () => {
  it('Ladung am Ende: MnO4- ist ein Ion mit −1', () => {
    const toks = tokenize('MnO4-');
    expect(toks.map((t) => t.text).join('')).toContain('Mn');
    expect(parseFormula('MnO4-').charge).toBe(-1);
    expect(fmtFormula('SO4^2-')).toBe('SO₄²⁻');
    expect(molFormula('C_2H_5OH')).toBe('C₂H₅OH');
  });

  it('Teilchen einer Gleichung als Formeltext', () => {
    const s = solveReaction(reaction('fe-mno4'), 'acidic');
    const forms = s.eq.reactants.map(termFormula);
    expect(forms).toEqual(['Fe^2+', 'MnO4^-', 'H^+']);
  });
});

describe('Szenen', () => {
  const t0 = { theme, time: 1, img: null };

  it('Regeln: Kaliumpermanganat zeigt Schritte, Summe und Ergebnis +VII', () => {
    for (const narrow of [false, true]) {
      const rec = recorder();
      const r = applyRules('KMnO4') as { result: ReturnType<typeof oxidationByRules> };
      drawRulesScene(rec.g, {
        ...t0,
        box: narrow ? narrowBox : box,
        lang: 'de',
        narrow,
        formula: 'KMnO4',
        name: 'Kaliumpermanganat',
        result: r.result,
        error: null,
        species: ruleSpecies('kmno4'),
        style: 'roman',
        shown: Infinity,
        hide: false,
      });
      const all = rec.joined();
      expect(all).toContain('+VII');
      expect(all).toContain('Kaliumpermanganat');
    }
  });

  it('Regeln: verdeckt im Aufgabenmodus, Fehlermeldung bei ungültiger Formel', () => {
    const rec = recorder();
    const r = applyRules('KMnO4') as { result: ReturnType<typeof oxidationByRules> };
    drawRulesScene(rec.g, { ...t0, box, lang: 'de', narrow: false, formula: 'KMnO4', name: '', result: r.result, error: null, species: null, style: 'roman', shown: Infinity, hide: true });
    expect(rec.joined()).not.toContain('+VII');
    const rec2 = recorder();
    drawRulesScene(rec2.g, {
      ...t0,
      box,
      lang: 'en',
      narrow: false,
      formula: 'Xx',
      name: '',
      result: null,
      error: { de: 'Unbekanntes Element', en: 'Unknown element' },
      species: null,
      style: 'roman',
      shown: Infinity,
      hide: false,
    });
    expect(rec2.all()).toContain('Unknown element');
  });

  it('Struktur: Ethanol mit Zuordnung; Atome sind antippbar', () => {
    for (const narrow of [false, true]) {
      const rec = recorder();
      const b = narrow ? narrowBox : box;
      const hits = drawStructureScene(rec.g, { box: b, theme, lang: 'de', narrow, molId: 'ethanol', split: true, shift: 1, selected: 1, style: 'roman', hide: false, adv: true, fmt });
      expect(hits.atoms.length).toBe(9);
      expect(hits.chips.length).toBeGreaterThan(2);
      expect(rec.joined()).toContain('−I');
      const a = hits.atoms[0]!.box;
      expect(atomAt(hits, a.x + a.w / 2, a.y + a.h / 2)).toBe(hits.atoms[0]!.index);
      expect(atomAt(hits, -100, -100)).toBeNull();
    }
  });

  it('Leiter: Mangan von +VII nach +II zeigt Stufen und fünf Elektronen', () => {
    for (const narrow of [false, true]) {
      const rec = recorder();
      const l = ladder('mn');
      const hits = drawLadderScene(rec.g, { ...t0, box: narrow ? narrowBox : box, lang: 'de', narrow, ladder: l, from: 7, to: 2, half: ladderHalf(l, 7, 2), style: 'roman', hide: false });
      expect(hits.levels.length).toBe(l.levels.length);
      const all = rec.joined();
      expect(all).toContain('+VII');
      expect(all).toContain('5');
    }
  });

  it('Gleichung: jeder Schritt lässt sich zeichnen; Schrittliste ist antippbar', () => {
    const r = reaction('fe-mno4');
    const solved = solveReaction(r, 'acidic');
    for (const narrow of [false, true])
      for (let st = 1; st <= EQ_STEPS; st++) {
        const rec = recorder();
        const hits = drawEquationScene(rec.g, { ...t0, box: narrow ? narrowBox : box, lang: 'de', narrow, reaction: r, medium: 'acidic', solved, step: st, style: 'roman', hide: false, adv: false });
        expect(hits.steps.length).toBe(EQ_STEPS);
        const s = hits.steps[3]!.box;
        expect(stepAt(hits, s.x + s.w / 2, s.y + s.h / 2)).toBe(hits.steps[3]!.step);
        if (st === 1) expect(rec.joined()).toContain('+VII');
        if (st === 6) expect(rec.joined()).toContain('5');
      }
  });

  it('Gleichung für alle Reaktionen und Medien ohne Fehler', () => {
    for (const r of REACTIONS)
      for (const m of reactionMedia(r)) {
        const rec = recorder();
        expect(
          () => drawEquationScene(rec.g, { ...t0, box, lang: 'en', narrow: false, reaction: r, medium: m, solved: solveReaction(r, m), step: 7, style: 'arabic', hide: false, adv: true }),
          `${r.id} ${m}`,
        ).not.toThrow();
      }
  });

  it('Übung: 13 Knöpfe von −4 bis +8, Rückmeldung nach der Antwort', () => {
    const item = QUIZ.find((q) => q.formula === 'KMnO4')!;
    for (const narrow of [false, true]) {
      const rec = recorder();
      const hits = drawQuizScene(rec.g, { box: narrow ? narrowBox : box, theme, lang: 'de', narrow, item, number: 1, given: null, right: 0, total: 0, streak: 0, style: 'roman', time: 0, since: 0 });
      expect(hits.buttons.map((b) => b.value)).toEqual([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8]);
      const b = hits.buttons[11]!.box;
      expect(buttonAt(hits, b.x + b.w / 2, b.y + b.h / 2)).toBe(7);
      expect(rec.joined()).not.toContain('Richtig!');
    }
    const rec = recorder();
    drawQuizScene(rec.g, { box, theme, lang: 'de', narrow: false, item, number: 1, given: 7, right: 1, total: 1, streak: 1, style: 'roman', time: 1, since: 1 });
    expect(rec.joined()).toContain('Richtig!');
  });
});

/* ------------------------------------------------------------------ */
/* Definition und Lernmaterial                                         */
/* ------------------------------------------------------------------ */

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  type Opt = { options: readonly { value: string }[] };
  const opts = (k: string) => (def.params.find((p) => p.key === k) as unknown as Opt).options.map((o) => o.value);
  const choiceKeys = ['mode', 'lvl', 'sp', 'mol', 'el', 'from', 'to', 'rx', 'med', 'style'];
  const boolKeys = ['split', 'num'];

  it('fünf Ansichten, 14 Beispiele, nur bekannte Schlüssel', () => {
    expect(opts('mode')).toEqual(['regeln', 'struktur', 'leiter', 'gleichung', 'uebung']);
    expect(def.presets!.length).toBe(14);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Menüs passen zu den Daten', () => {
    expect(opts('sp')).toEqual(expect.arrayContaining(RULE_SPECIES.map((s) => s.id)));
    expect(opts('mol')).toEqual(STRUCTURES.map((s) => s.id));
    expect(opts('el')).toEqual(LADDERS.map((l) => l.id));
    expect(opts('rx')).toEqual(REACTIONS.map((r) => r.id));
  });

  it('Werte der Beispiele sind erlaubt', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of choiceKeys) if (typeof v[k] === 'string') expect(opts(k), `${p.id}.${k}`).toContain(v[k]);
      for (const k of boolKeys) if (k in v) expect(typeof v[k], `${p.id}.${k}`).toBe('boolean');
    }
  });

  it('fünfzehn Bilder, alle mit .webp, und jedes wird benutzt', () => {
    const images = def.images ?? {};
    expect(Object.values(images)).toHaveLength(15);
    for (const f of Object.values(images)) expect(f).toMatch(/\.webp$/);
    const used = new Set([...RULE_SPECIES.map((s) => s.image), ...REACTIONS.map((r) => r.image), ...LADDERS.map((l) => l.image)].filter(Boolean));
    for (const k of Object.keys(images)) expect(used.has(k), k).toBe(true);
    for (const k of used) expect(Object.keys(images), String(k)).toContain(k);
  });

  it('Stoff-Farben sind Hex-Werte', () => {
    for (const [k, c] of Object.entries(SUBSTANCE_COLORS)) expect(c, k).toMatch(/^#[0-9a-f]{6}$/i);
  });

  const read = (lang: string) => readFileSync(`src/content/simulations/${lang}/oxidationszahlen.md`, 'utf8');

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und gültige Werte und sind gleich', () => {
    const links = (lang: string) => [...read(lang).matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    const de = links('de');
    expect(de.length).toBeGreaterThanOrEqual(20);
    expect(links('en')).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const [k, val] = part.split('=') as [string, string];
        if (k === '_hide') continue;
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
        if (choiceKeys.includes(k)) expect(opts(k), `${q}: ${k}`).toContain(val);
        if (boolKeys.includes(k)) expect(['0', '1'], `${q}: ${k}`).toContain(val);
      }
    }
  });

  it('zwölf Aufgaben, die Hälfte auf erhöhtem Niveau', () => {
    const de = read('de');
    const en = read('en');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(12);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(12);
    expect(de.match(/\(Grundniveau\)/g)!.length).toBe(6);
    expect(de.match(/\(erhöhtes Niveau\)/g)!.length).toBe(6);
    expect(en.match(/\(basic level\)/g)!.length).toBe(6);
    expect(en.match(/\(higher level\)/g)!.length).toBe(6);
  });

  it('Lernmaterial nennt die Prüfwerte', () => {
    const de = read('de');
    for (const v of ['+VII', '+8/3', '−I', '5 Fe²⁺ + MnO₄⁻ + 8 H⁺ → 5 Fe³⁺ + Mn²⁺ + 4 H₂O', '3 Cu + 2 NO₃⁻ + 8 H⁺ → 3 Cu²⁺ + 2 NO + 4 H₂O']) expect(de, v).toContain(v);
    const en = read('en');
    for (const v of ['+VII', '+8/3', '5 Fe²⁺ + MnO₄⁻ + 8 H⁺ → 5 Fe³⁺ + Mn²⁺ + 4 H₂O']) expect(en, v).toContain(v);
  });
});
