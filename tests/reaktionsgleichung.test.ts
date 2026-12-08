import { describe, expect, it } from 'vitest';
import { balance, checkBalance, parseEquation, parseFormula } from '../src/sim-core/chem';
import {
  allSpecies,
  atomMoves,
  atomsOf,
  atomsTimes,
  balanceSteps,
  checkInput,
  checkTask,
  elementsOf,
  formulaEquation,
  isBalanced,
  layoutExtent,
  LAYOUTS,
  layoutOf,
  makeTask,
  notSmallest,
  PAIR_IDS,
  PAIRS,
  parseAnswer,
  particleCount,
  plain,
  pretty,
  REACTIONS,
  RX_IDS,
  solution,
  stepsResult,
  tally,
  TASK_KINDS,
  toEquation,
  wordEquation,
  partialMoves,
  nextHint,
  diagnose,
  INDEX_TRAPS,
  CONTEXT,
  sideMasses,
  textBalanced,
  withCoefs,
} from '../src/simulations/chemie/reaktionsgleichung/model';
import sim from '../src/simulations/chemie/reaktionsgleichung/index';

/** Prüfwerte aus dem Steckbrief (kleinste ganze Zahlen) */
const EXPECTED: Partial<Record<(typeof RX_IDS)[number], number[]>> = {
  h2o: [2, 1, 2],
  ch4: [1, 2, 1, 2],
  c3h8: [1, 5, 3, 4],
  al2o3: [4, 3, 2],
  thermit: [1, 2, 2, 1],
  nh3: [1, 3, 2],
  ag2o: [2, 4, 1],
  h2o2: [2, 2, 1],
};

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

describe('Reaktionen', () => {
  it('hat 15 Reaktionen mit eindeutigen IDs', () => {
    expect(RX_IDS.length).toBe(15);
    expect(new Set(RX_IDS).size).toBe(RX_IDS.length);
    for (const id of RX_IDS) expect(REACTIONS[id].id).toBe(id);
  });

  it('höchstens 4 Stoffe je Reaktion (k1–k4)', () => {
    for (const id of RX_IDS) {
      const n = allSpecies(REACTIONS[id]).length;
      expect(n).toBeGreaterThanOrEqual(2);
      expect(n).toBeLessThanOrEqual(4);
    }
  });

  it('hinterlegte Koeffizienten sind ausgeglichen und kleinste ganze Zahlen', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      expect(isBalanced(r, r.coef), id).toBe(true);
      expect(
        r.coef.reduce((a, b) => gcd(a, b), 0),
        id,
      ).toBe(1);
      expect(notSmallest(r.coef)).toBe(false);
      for (const c of r.coef) {
        expect(c).toBeGreaterThanOrEqual(1);
        expect(c).toBeLessThanOrEqual(12);
      }
    }
  });

  it('Prüfwerte aus dem Steckbrief', () => {
    for (const [id, k] of Object.entries(EXPECTED)) expect(REACTIONS[id as keyof typeof REACTIONS].coef, id).toEqual(k);
  });

  it('Lösung stimmt mit dem Ausgleicher des Kerns überein', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      expect(solution(r), id).toEqual(r.coef);
      const core = balance(
        parseEquation(
          formulaEquation(
            r,
            r.coef.map(() => 1),
          ).replace(/_/g, ''),
        ),
      );
      expect(
        [...core.reactants, ...core.products].map((t) => t.coefficient),
        id,
      ).toEqual(r.coef);
    }
  });

  it('Formelgleichung lässt sich vom Kern lesen und ist ausgeglichen', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      const eq = toEquation(r, r.coef);
      expect(checkBalance(eq).balanced, id).toBe(true);
      const text = formulaEquation(r, r.coef);
      expect(text).toContain('→');
      expect(checkBalance(parseEquation(plain(text))).balanced, id).toBe(true);
    }
  });

  it('Koeffizient 1 wird nicht geschrieben', () => {
    const r = REACTIONS.ch4;
    const text = formulaEquation(r, [1, 2, 1, 2]);
    expect(text.startsWith('CH')).toBe(true);
    expect(text).toContain('2 O');
    expect(text).not.toMatch(/(^|\s)1 /);
  });

  it('Alltagsbezug für jede Reaktion, zweisprachig', () => {
    for (const id of RX_IDS) {
      expect(CONTEXT[id].de.length, id).toBeGreaterThan(20);
      expect(CONTEXT[id].en.length, id).toBeGreaterThan(20);
    }
  });

  it('Aufgaben mit Reaktion verweisen auf ausgeglichene Reaktionen', () => {
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      if (t.rx) expect(isBalanced(REACTIONS[t.rx], REACTIONS[t.rx].coef)).toBe(true);
      if (t.pic) expect(t.pic.k).toBeGreaterThanOrEqual(2);
    }
  });

  it('Wortgleichung zweisprachig mit Pfeil', () => {
    for (const id of RX_IDS) {
      const w = wordEquation(REACTIONS[id]);
      expect(w.de).toContain('→');
      expect(w.en).toContain('→');
      expect(w.de.length).toBeGreaterThan(8);
    }
  });

  it('Elemente der Reaktion kommen links und rechts vor', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      for (const el of elementsOf(r)) {
        const t = tally(r, r.coef).find((q) => q.el === el)!;
        expect(t.left).toBeGreaterThan(0);
        expect(t.right).toBe(t.left);
      }
    }
  });
});

describe('Atombilanz', () => {
  it('Knallgas mit 1,1,1: H stimmt, O nicht', () => {
    const r = REACTIONS.h2o;
    const t = tally(r, [1, 1, 1]);
    expect(t.find((q) => q.el === 'H')).toMatchObject({ left: 2, right: 2 });
    expect(t.find((q) => q.el === 'O')).toMatchObject({ left: 2, right: 1 });
    expect(isBalanced(r, [1, 1, 1])).toBe(false);
  });

  it('Vielfache sind ausgeglichen, aber nicht gekürzt', () => {
    const r = REACTIONS.h2o;
    expect(isBalanced(r, [4, 2, 4])).toBe(true);
    expect(notSmallest([4, 2, 4])).toBe(true);
    expect(notSmallest([2, 1, 2])).toBe(false);
  });

  it('Propan: Atomzahlen 3 C, 8 H, 10 O', () => {
    const t = tally(REACTIONS.c3h8, [1, 5, 3, 4]);
    const m = Object.fromEntries(t.map((q) => [q.el, q]));
    expect(m.C).toMatchObject({ left: 3, right: 3 });
    expect(m.H).toMatchObject({ left: 8, right: 8 });
    expect(m.O).toMatchObject({ left: 10, right: 10 });
  });

  it('Teilchenzahl muss nicht erhalten bleiben', () => {
    expect(particleCount(REACTIONS.c3h8, [1, 5, 3, 4])).toEqual({
      left: 6,
      right: 7,
    });
    expect(particleCount(REACTIONS.h2o, [2, 1, 2])).toEqual({
      left: 3,
      right: 2,
    });
    expect(particleCount(REACTIONS.hcl, REACTIONS.hcl.coef)).toEqual({
      left: 2,
      right: 2,
    });
  });

  it('Gesamtzahl der Atome bleibt bei jeder ausgeglichenen Reaktion gleich', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      const t = tally(r, r.coef);
      const L = t.reduce((a, q) => a + q.left, 0);
      const R = t.reduce((a, q) => a + q.right, 0);
      expect(L, id).toBe(R);
    }
  });
});

describe('Schritt für Schritt', () => {
  it('führt bei jeder Reaktion zur kleinsten Lösung', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      expect(stepsResult(r), id).toEqual(r.coef);
    }
  });

  it('jeder Schritt hat Begründung und gültige Koeffizienten', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      const steps = balanceSteps(r);
      expect(steps.length, id).toBeLessThanOrEqual(10);
      for (const s of steps) {
        expect(s.why.de.length).toBeGreaterThan(10);
        expect(s.why.en.length).toBeGreaterThan(10);
        expect(s.k.length).toBe(allSpecies(r).length);
        for (const c of s.k) {
          expect(Number.isInteger(c)).toBe(true);
          expect(c).toBeGreaterThanOrEqual(1);
          expect(c).toBeLessThanOrEqual(24);
        }
      }
      if (steps.length) expect(isBalanced(r, steps[steps.length - 1]!.k), id).toBe(true);
    }
  });

  it('Begründungen nennen Formeln mit tiefgestellten Ziffern', () => {
    const steps = balanceSteps(REACTIONS.al2o3);
    expect(steps.some((s) => s.why.de.includes('O₂'))).toBe(true);
    expect(steps.every((s) => !/[A-Z][a-z]?\d/.test(s.why.de.replace(/kgV \d+|\d+ (links|rechts)|(links|rechts) \d+|auf \d+|durch \d+/g, '')))).toBe(true);
  });

  it('Knallgas: gerade machen kommt vor', () => {
    const steps = balanceSteps(REACTIONS.h2o);
    expect(steps.length).toBeGreaterThan(0);
    expect(steps[steps.length - 1]!.k).toEqual([2, 1, 2]);
  });

  it('schon ausgeglichene Reaktion braucht keine Schritte', () => {
    expect(REACTIONS.co2.coef).toEqual([1, 1, 1]);
    expect(balanceSteps(REACTIONS.co2)).toEqual([]);
    expect(stepsResult(REACTIONS.co2)).toEqual([1, 1, 1]);
  });
});

describe('Teilchenbilder', () => {
  it('Layouts passen zu den Formeln', () => {
    for (const [key, lay] of Object.entries(LAYOUTS)) {
      const want = parseFormula(key).atoms;
      const have: Record<string, number> = {};
      for (const q of lay.atoms) have[q.el] = (have[q.el] ?? 0) + 1;
      expect(have, key).toEqual(want);
      for (const [i, j] of lay.bonds) {
        expect(lay.atoms[i], key).toBeDefined();
        expect(lay.atoms[j], key).toBeDefined();
        expect(i).not.toBe(j);
      }
    }
  });

  it('jeder Stoff jeder Reaktion hat ein festes Layout', () => {
    for (const id of RX_IDS) for (const s of allSpecies(REACTIONS[id])) expect(LAYOUTS[plain(s.f)], `${id}: ${s.f}`).toBeDefined();
  });

  it('Glucose hat alle 24 Atome', () => {
    const lay = layoutOf('C_6H_12O_6');
    expect(lay.atoms.length).toBe(24);
    expect(lay.bonds.length).toBe(23);
  });

  it('Ersatz-Layout für unbekannte Formeln enthält alle Atome', () => {
    const lay = layoutOf('C_2H_5OH');
    expect(lay.atoms.length).toBe(9);
    expect(lay.bonds).toEqual([]);
  });

  it('Ausdehnung ist nicht negativ und bei Einzelatomen 0', () => {
    expect(layoutExtent(layoutOf('Fe'))).toEqual({ w: 0, h: 0 });
    const e = layoutExtent(layoutOf('C_3H_8'));
    expect(e.w).toBeGreaterThan(2);
    expect(e.h).toBeGreaterThan(1);
  });

  it('Atome in Bindungen liegen nicht zu weit auseinander', () => {
    for (const [key, lay] of Object.entries(LAYOUTS))
      for (const [i, j] of lay.bonds) {
        const a = lay.atoms[i]!;
        const b = lay.atoms[j]!;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        expect(d, key).toBeGreaterThan(0.5);
        expect(d, key).toBeLessThan(1.6);
      }
  });
});

describe('Atome wandern (Animation)', () => {
  it('nur bei ausgeglichener Gleichung', () => {
    expect(atomMoves(REACTIONS.h2o, [1, 1, 1])).toBeNull();
    expect(atomMoves(REACTIONS.h2o, [2, 1, 2])).not.toBeNull();
  });

  it('jedes Atom links bekommt genau einen Platz rechts, gleiches Element', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      for (const f of [1, 2]) {
        const k = r.coef.map((c) => c * f);
        if (k.some((c) => c > 12)) continue;
        const moves = atomMoves(r, k)!;
        const nAtoms = tally(r, k).reduce((a, q) => a + q.left, 0);
        expect(moves.length, id).toBe(nAtoms);
        const from = new Set(moves.map((m) => `${m.from.s}/${m.from.n}/${m.from.slot}`));
        const to = new Set(moves.map((m) => `${m.to.s}/${m.to.n}/${m.to.slot}`));
        expect(from.size).toBe(nAtoms);
        expect(to.size).toBe(nAtoms);
        const nR = r.reactants.length;
        for (const m of moves) {
          expect(m.from.s).toBeLessThan(nR);
          expect(m.to.s).toBeGreaterThanOrEqual(nR);
          const sp = allSpecies(r);
          expect(layoutOf(sp[m.from.s]!.f).atoms[m.from.slot]!.el).toBe(m.el);
          expect(layoutOf(sp[m.to.s]!.f).atoms[m.to.slot]!.el).toBe(m.el);
          expect(m.from.n).toBeLessThan(k[m.from.s]!);
          expect(m.to.n).toBeLessThan(k[m.to.s]!);
        }
      }
    }
  });
});

describe('Nicht ausgeglichen abspielen', () => {
  it('Knallgas 1,1,1: ein O-Atom bleibt übrig, nichts fehlt', () => {
    const pm = partialMoves(REACTIONS.h2o, [1, 1, 1]);
    expect(pm.left.map((q) => q.el)).toEqual(['O']);
    expect(pm.missing).toEqual([]);
    expect(pm.moves.length).toBe(3);
  });

  it('Knallgas 1,1,2: zwei H-Atome fehlen', () => {
    const pm = partialMoves(REACTIONS.h2o, [1, 1, 2]);
    expect(pm.left).toEqual([]);
    expect(pm.missing.map((q) => q.el)).toEqual(['H', 'H']);
  });

  it('Bilanz: verschoben + übrig = links, verschoben + fehlend = rechts', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      for (const k of [allSpecies(r).map(() => 1), allSpecies(r).map((_, i) => (i % 2 ? 3 : 1))]) {
        const pm = partialMoves(r, k);
        const t = tally(r, k);
        const L = t.reduce((a, q) => a + q.left, 0);
        const R = t.reduce((a, q) => a + q.right, 0);
        expect(pm.moves.length + pm.left.length, id).toBe(L);
        expect(pm.moves.length + pm.missing.length, id).toBe(R);
        for (const m of pm.moves) expect(layoutOf(allSpecies(r)[m.to.s]!.f).atoms[m.to.slot]!.el).toBe(m.el);
      }
    }
  });

  it('ausgeglichen: nichts übrig, nichts fehlt, gleiche Zuordnung wie atomMoves', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      const pm = partialMoves(r, r.coef);
      expect(pm.left).toEqual([]);
      expect(pm.missing).toEqual([]);
      expect(pm.moves).toEqual(atomMoves(r, r.coef));
    }
  });
});

describe('Tipps', () => {
  it('nennt Element und Stoff', () => {
    const h = nextHint(REACTIONS.h2o, [1, 1, 1]);
    expect(h.de).toContain('O');
    expect(h.de).toContain('H₂O');
    expect(h.en).toContain('increase');
  });

  it('Metall vor Sauerstoff: Aluminium zuerst', () => {
    expect(nextHint(REACTIONS.al2o3, [1, 1, 1]).de.startsWith('Al')).toBe(true);
  });

  it('Kürzen und fertig', () => {
    expect(nextHint(REACTIONS.h2o, [4, 2, 4]).de).toContain('2');
    expect(nextHint(REACTIONS.h2o, [4, 2, 4]).de).toContain('kürze');
    expect(nextHint(REACTIONS.h2o, [2, 1, 2]).de).toContain('Fertig');
  });

  it('jeder Tipp führt Schritt für Schritt zur Lösung (Simulation des Befolgens)', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      const sp = allSpecies(r);
      const k = sp.map(() => 1);
      for (let i = 0; i < 40 && !isBalanced(r, k); i++) {
        const h = nextHint(r, k).de;
        const j = sp.findIndex((s) => h.endsWith(`vor ${pretty(s.f)}.`));
        expect(j, `${id}: ${h}`).toBeGreaterThanOrEqual(0);
        k[j]! += 1;
      }
      expect(isBalanced(r, k), id).toBe(true);
    }
  });
});

describe('Typische Fehler erkennen', () => {
  const ids = (s: string) => diagnose(parseEquation(s)).map((d) => d.id);
  it('Gas als Einzelatom', () => {
    expect(ids('H + O -> H2O')).toContain('atomgas');
    expect(ids('2 H2 + O2 -> 2 H2O')).not.toContain('atomgas');
    expect(ids('Fe + O2 -> Fe2O3')).not.toContain('atomgas');
  });
  it('Element nur auf einer Seite', () => {
    expect(ids('H2 + O2 -> H2O + N2')).toContain('oneside');
    expect(ids('CH4 + O2 -> CO2 + H2O')).not.toContain('oneside');
  });
  it('nicht gekürzt', () => {
    expect(ids('4 H2 + 2 O2 -> 4 H2O')).toContain('reduce');
    expect(ids('2 H2 + O2 -> 2 H2O')).toEqual([]);
  });
  it('gleicher Stoff auf beiden Seiten', () => {
    expect(ids('H2O -> H2O')).toContain('same');
  });
  it('alle Meldungen zweisprachig', () => {
    for (const d of diagnose(parseEquation('4 H + 2 O -> 2 H2O + N2'))) {
      expect(d.text.de.length).toBeGreaterThan(10);
      expect(d.text.en.length).toBeGreaterThan(10);
    }
  });
});

describe('Koeffizient oder Index', () => {
  it('Paare unterscheiden sich in der Formel, nicht nur in der Zahl der Teilchen', () => {
    for (const id of PAIR_IDS) {
      const p = PAIRS[id];
      expect(p.f).not.toBe(p.g);
      expect(atomsOf(p.f)).not.toEqual(atomsOf(p.g));
      expect(Object.keys(atomsOf(p.f)).sort()).toEqual(Object.keys(atomsOf(p.g)).sort());
      expect(p.about.de.length).toBeGreaterThan(10);
      expect(p.about.en.length).toBeGreaterThan(10);
    }
  });

  it('Koeffizient multipliziert alle Atome', () => {
    expect(atomsTimes('H_2O', 2)).toEqual({ H: 4, O: 2 });
    expect(atomsTimes('O_2', 3)).toEqual({ O: 6 });
    expect(atomsTimes('FeCl_3', 2)).toEqual({ Fe: 2, Cl: 6 });
  });

  it('2 H₂O und H₂O₂ haben gleich viele H, aber verschieden viele O', () => {
    expect(atomsTimes('H_2O', 2).H).toBe(atomsOf('H_2O_2').H! * 2);
    expect(atomsOf('H_2O_2').O).toBe(2);
  });
});

describe('Index-Falle', () => {
  it('richtige Gleichungen sind ausgeglichen, Fallen ändern einen Index', () => {
    for (const id of PAIR_IDS) {
      const tr = INDEX_TRAPS[id];
      expect(textBalanced(tr.right.eq, tr.right.k), id).toBe(true);
      expect(tr.right.eq).not.toBe(tr.wrong.eq);
      expect(tr.meaning.de.length).toBeGreaterThan(20);
      expect(tr.meaning.en.length).toBeGreaterThan(20);
      expect(tr.right.k.length).toBe(tr.right.eq.split(' + ').length + 1);
      expect(tr.wrong.k.length).toBe(tr.wrong.eq.split(' + ').length + 1);
    }
  });

  it('die meisten Fallen „gehen auf“ – darum sind sie gefährlich', () => {
    const balanced = PAIR_IDS.filter((id) => textBalanced(INDEX_TRAPS[id].wrong.eq, INDEX_TRAPS[id].wrong.k));
    expect(balanced.length).toBe(PAIR_IDS.length);
  });

  it('withCoefs schreibt Koeffizient 1 nicht', () => {
    expect(withCoefs('H_2 + O_2 → H_2O', [2, 1, 2])).toBe('2 H_2 + O_2 → 2 H_2O');
    expect(withCoefs('C + O_2 → CO_2', [1, 1, 1])).toBe('C + O_2 → CO_2');
  });
});

describe('Massenprobe', () => {
  it('ausgeglichene Reaktionen: Masse links = rechts', () => {
    for (const id of RX_IDS) {
      const r = REACTIONS[id];
      const m = sideMasses(r, r.coef);
      expect(Math.abs(m.left - m.right), id).toBeLessThan(1e-6);
      expect(m.left).toBeGreaterThan(0);
    }
  });

  it('Knallgas: 2 H₂ + O₂ ≈ 36 g', () => {
    const m = sideMasses(REACTIONS.h2o, [2, 1, 2]);
    expect(m.left).toBeCloseTo(36.03, 1);
  });

  it('nicht ausgeglichen: Massen verschieden', () => {
    const m = sideMasses(REACTIONS.h2o, [1, 1, 1]);
    expect(m.left - m.right).toBeGreaterThan(15);
  });
});

describe('Eigene Gleichung prüfen', () => {
  it('leere Eingabe und Unsinn geben eine Meldung', () => {
    expect(checkInput('').ok).toBe(false);
    expect(checkInput('').error?.de).toBeTruthy();
    const bad = checkInput('H2 + Xy -> H2Xy');
    expect(bad.ok).toBe(false);
    expect(bad.error?.en).toBeTruthy();
  });

  it('Rost: nicht ausgeglichen, Lösung 4,3,2', () => {
    const r = checkInput('Fe + O2 -> Fe2O3');
    expect(r.ok).toBe(true);
    expect(r.balanced).toBe(false);
    expect([...r.solved!.reactants, ...r.solved!.products].map((t) => t.coefficient)).toEqual([4, 3, 2]);
  });

  it('Fotosynthese ist ausgeglichen', () => {
    const r = checkInput('6 CO2 + 6 H2O -> C6H12O6 + 6 O2');
    expect(r.balanced).toBe(true);
    expect(r.notSmallest).toBe(false);
    expect(r.tally!.find((q) => q.el === 'O')).toMatchObject({
      left: 18,
      right: 18,
    });
  });

  it('Gleichheitszeichen statt Pfeil geht auch; Vielfache werden erkannt', () => {
    const r = checkInput('4 H2 + 2 O2 = 4 H2O');
    expect(r.balanced).toBe(true);
    expect(r.notSmallest).toBe(true);
  });

  it('Gleichung ohne Lösung meldet das', () => {
    const r = checkInput('H2 -> O2');
    expect(r.ok).toBe(true);
    expect(r.balanced).toBe(false);
    expect(r.solved).toBeUndefined();
    expect(r.solveError?.de).toBeTruthy();
  });
});

describe('Aufgaben', () => {
  it('12 Aufgabenarten auf zwei Niveaus, mindestens eine Vorhersage', () => {
    expect(TASK_KINDS.length).toBe(12);
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(12);
    expect(tasks.filter((t) => t.level === 1).length).toBeGreaterThanOrEqual(3);
    expect(tasks.filter((t) => t.level === 2).length).toBeGreaterThanOrEqual(3);
    expect(tasks.some((t) => t.predict)).toBe(true);
  });

  it('jede Aufgabe ist lösbar und zweisprachig', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      expect(Number.isInteger(t.answer), `${n}`).toBe(true);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(3);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer + 1))).toBe(false);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
    }
  });

  it('gleiche Nummer → gleiche Aufgabe', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
  });

  it('Antworten mit Komma, Leerzeichen und leer', () => {
    expect(parseAnswer(' 4 ')).toBe(4);
    expect(parseAnswer('2,0')).toBe(2);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    expect(checkTask(makeTask(1), '')).toBeNull();
  });

  it('pretty setzt tiefgestellte Ziffern', () => {
    expect(pretty('C_6H_12O_6')).toBe('C₆H₁₂O₆');
    expect(pretty('2 H_2O')).toBe('2 H₂O');
  });
});

describe('Simulation', () => {
  it('mindestens 6 Beispiele und gültige Werte', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    const keys = new Set(sim.params.map((p) => p.key));
    for (const pr of sim.presets!) for (const k of Object.keys(pr.values)) expect(keys.has(k as never), `${pr.id}: ${k}`).toBe(true);
  });

  it('Beispiele mit Koeffizienten liegen im Bereich 1–12', () => {
    for (const pr of sim.presets!)
      for (const k of ['k1', 'k2', 'k3', 'k4'] as const)
        if (k in pr.values) {
          const v = pr.values[k] as number;
          expect(Number.isInteger(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(1);
          expect(v).toBeLessThanOrEqual(12);
        }
  });

  it('Beispiel „Knallgas ausgeglichen“ ist wirklich ausgeglichen', () => {
    const pr = sim.presets!.find((p) => p.id === 'knallok')!;
    expect(isBalanced(REACTIONS.h2o, [pr.values.k1, pr.values.k2, pr.values.k3] as number[])).toBe(true);
  });

  it('fünf Ansichten', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as {
      options: { value: string }[];
    };
    expect(mode.options.map((o) => o.value)).toEqual(['ausgleichen', 'schritte', 'index', 'pruefen', 'ueben']);
  });

  it('Parameter-Schlüssel kurz und ohne Unterstrich', () => {
    for (const p of sim.params) {
      expect(p.key.startsWith('_')).toBe(false);
      expect(p.key.length).toBeLessThanOrEqual(4);
    }
  });
});
