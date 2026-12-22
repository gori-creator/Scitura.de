/**
 * Tests der Simulation „Nichtdeterministische Automaten“
 * (src/simulations/informatik/nea-dea): jeder Beispiel-NEA und der daraus
 * gebaute DEA gegen eine Referenzfunktion für alle Wörter bis zur Länge 8,
 * Zufalls-NEAs (auch mit ε) gegen ihren DEA, die 2ⁿ Zustände unabhängig
 * nachgewiesen, Baum, Raten, Powerset Construction, Link-Code, Aufgaben,
 * Beispiele, Texte und die Lage der Beschriftungen im Diagramm.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize, seededRandom } from '../src/sim-core';
import { accepts, isComplete, layoutDfa, words } from '../src/sim-core/info';
import { circleDepth } from '../src/sim-core/info/automaton/draw';
import sim, { START_CODE } from '../src/simulations/informatik/nea-dea';
import { asDiagram, deaFit, nfaHeight, nfaLayout } from '../src/simulations/informatik/nea-dea/graph';
import {
  acceptingPath,
  acceptsNfa,
  bit,
  cleanWord,
  CODE_LENGTH,
  compareSets,
  countPaths,
  decodeNfa,
  DRAW_LIMIT,
  encodeNfa,
  example,
  EXAMPLE_IDS,
  fromEnd,
  isDeterministic,
  MAX_NFA,
  members,
  hasEps,
  minimalDfaStates,
  nfaTable,
  nondeterminism,
  pathTree,
  randomPath,
  readGuess,
  resize,
  runNfa,
  setOf,
  setShort,
  setText,
  subsets,
  subsetState,
  subsetSteps,
  toDfa,
  toggleTarget,
  writeGuess,
  type ExampleId,
  type Nfa,
} from '../src/simulations/informatik/nea-dea/model';
import { compareText, stateCount, witness, witnessText } from '../src/simulations/informatik/nea-dea/scene-compare';
import { ownText } from '../src/simulations/informatik/nea-dea/scene-own';
import { guessText, runText } from '../src/simulations/informatik/nea-dea/scene-run';
import { askText, feedbackText, stepText } from '../src/simulations/informatik/nea-dea/scene-subset';
import { STRINGS } from '../src/simulations/informatik/nea-dea/strings';
import { checkTask, crossings, makeTask, randomNfa, TASK_COUNT, type NeaTask } from '../src/simulations/informatik/nea-dea/tasks';
import { IMAGES } from '../src/simulations/informatik/nea-dea/tiles';

const view = (lang: 'de' | 'en') => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => (STRINGS[lang] as Record<string, string>)[key]!.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
});
const de = view('de');
const en = view('en');

const count = (w: string, c: string) => [...w].filter((x) => x === c).length;

/** Referenzen, unabhängig von den Automaten. */
const REFERENCE: Record<Exclude<ExampleId, 'hinten'>, (w: string) => boolean> = {
  ab: (w) => w.endsWith('ab'),
  aba: (w) => w.includes('aba'),
  rand: (w) => w.startsWith('a') && w.endsWith('a'),
  paar: (w) => w.includes('aa') || w.includes('bb'),
  oder: (w) => count(w, 'a') % 2 === 0 || count(w, 'b') % 2 === 0,
  folge: (w) => /^a*b*$/.test(w),
};
const fromEndRef = (n: number) => (w: string) => w.length >= n && w[w.length - n] === 'a';

const CASES: { id: string; k: number; ref: (w: string) => boolean }[] = [
  ...EXAMPLE_IDS.filter((id) => id !== 'hinten').map((id) => ({ id, k: 0, ref: REFERENCE[id as Exclude<ExampleId, 'hinten'>] })),
  ...[1, 2, 3, 4].map((n) => ({ id: 'hinten', k: n, ref: fromEndRef(n) })),
];

/** NEA ohne die Mengenrechnung des Modells: Tiefensuche über (Zustand, Stelle). */
function brute(n: Nfa, w: string): boolean {
  const seen = new Set<string>();
  const go = (q: number, i: number): boolean => {
    const key = `${q}/${i}`;
    if (seen.has(key)) return false;
    seen.add(key);
    if (i === w.length && n.states[q]!.accept) return true;
    for (let t = 0; t < n.states.length; t++) {
      if (n.eps[q]! & (1 << t) && go(t, i)) return true;
      if (i < w.length && n.delta[q]![w[i] === 'a' ? 0 : 1]! & (1 << t) && go(t, i + 1)) return true;
    }
    return false;
  };
  return go(n.start, 0);
}

const all8 = words(['a', 'b'], 8);

describe('Beispielautomaten', () => {
  it('NEA und daraus gebauter DEA stimmen für alle Wörter bis Länge 8 mit der Referenz überein', () => {
    expect(all8.length).toBe(511);
    for (const c of CASES) {
      const nfa = example(c.id, c.k).nfa;
      const dfa = toDfa(nfa);
      expect(isComplete(dfa), c.id).toBe(true);
      for (const w of all8) {
        const want = c.ref(w);
        expect(acceptsNfa(nfa, w), `NEA ${c.id}${c.k} „${w}“`).toBe(want);
        expect(accepts(dfa, w), `DEA ${c.id}${c.k} „${w}“`).toBe(want);
        expect(brute(nfa, w), `Suche ${c.id}${c.k} „${w}“`).toBe(want);
      }
    }
  });

  it('haben die Zustandszahlen aus dem Steckbrief', () => {
    const table: [string, number, number, number, number][] = [
      // Kennung, n, NEA, gebauter DEA, kleinster DEA
      ['ab', 0, 3, 3, 3],
      ['aba', 0, 4, 6, 4],
      ['rand', 0, 3, 4, 4],
      ['paar', 0, 4, 5, 4],
      ['oder', 0, 5, 5, 4],
      ['folge', 0, 2, 3, 3],
      ['hinten', 1, 2, 2, 2],
      ['hinten', 2, 3, 4, 4],
      ['hinten', 3, 4, 8, 8],
      ['hinten', 4, 5, 16, 16],
    ];
    for (const [id, k, nfaStates, dfaStates, min] of table) {
      const nfa = example(id, k).nfa;
      expect(nfa.states.length, id).toBe(nfaStates);
      expect(subsets(nfa).sets.length, `${id}${k}`).toBe(dfaStates);
      expect(minimalDfaStates(nfa), `${id}${k}`).toBe(min);
      expect(isDeterministic(nfa), id).toBe(false);
    }
  });

  it('braucht für das n-te Zeichen von hinten wirklich 2ⁿ Zustände (unabhängig vom DEA der Simulation)', () => {
    // Myhill-Nerode: So viele Anfänge lassen sich durch Anhänge unterscheiden, so viele Zustände braucht jeder DEA.
    for (let n = 1; n <= 4; n++) {
      const ref = fromEndRef(n);
      const endings = words(['a', 'b'], n);
      const classes = new Set(words(['a', 'b'], n + 2).map((u) => endings.map((z) => (ref(u + z) ? '1' : '0')).join('')));
      expect(classes.size).toBe(2 ** n);
      expect(subsets(fromEnd(n)).sets.length).toBe(2 ** n);
    }
  });

  it('zeigt das unterscheidende Wortpaar richtig', () => {
    for (let n = 1; n <= 4; n++) {
      const { u, w, z, place } = witness(n);
      expect(u).toHaveLength(n);
      expect(w).toHaveLength(n);
      expect(place).toBe(n);
      expect(fromEndRef(n)(u + z)).toBe(true);
      expect(fromEndRef(n)(w + z)).toBe(false);
      expect(witnessText(de, n)).toContain(n === 1 ? 'letzte Zeichen' : u + z);
      expect(witnessText(en, n)).not.toContain('{');
    }
  });

  it('rechnet die Prüfwerte von Hand nach', () => {
    const ab = example('ab').nfa;
    expect(runNfa(ab, 'aab').sets.map(setText)).toEqual(['{q0}', '{q0, q1}', '{q0, q1}', '{q0, q2}']);
    expect(subsets(ab).sets.map(setText)).toEqual(['{q0}', '{q0, q1}', '{q0, q2}']);
    expect(subsets(ab).accept).toEqual([false, false, true]);
    const folge = example('folge').nfa;
    expect(runNfa(folge, 'ba').sets.map(setText)).toEqual(['{q0, q1}', '{q1}', '∅']);
    expect(subsets(folge).sets.map(setText)).toEqual(['{q0, q1}', '{q1}', '∅']);
  });
});

describe('Zufalls-NEAs', () => {
  it('erkennen dieselbe Sprache wie ihr DEA (mit und ohne ε)', () => {
    const rand = seededRandom(4711);
    const some = words(['a', 'b'], 6);
    for (let i = 0; i < 400; i++) {
      const nfa = randomNfa(rand, 1 + (i % MAX_NFA), i % 2 === 0);
      const dfa = toDfa(nfa);
      expect(isComplete(dfa)).toBe(true);
      expect(dfa.states.length).toBeLessThanOrEqual(2 ** nfa.states.length);
      expect(minimalDfaStates(nfa)).toBeLessThanOrEqual(dfa.states.length);
      for (const w of some) {
        const want = brute(nfa, w);
        expect(acceptsNfa(nfa, w), `${encodeNfa(nfa)} „${w}“`).toBe(want);
        expect(accepts(dfa, w), `${encodeNfa(nfa)} „${w}“`).toBe(want);
      }
    }
  });
});

describe('Wege', () => {
  it('Baum, Wegzahl und akzeptierender Weg passen zusammen', () => {
    for (const c of CASES) {
      const nfa = example(c.id, c.k).nfa;
      for (const w of words(['a', 'b'], 5)) {
        const tree = pathTree(nfa, w, 1000);
        const sets = runNfa(nfa, w).sets;
        tree.levels.forEach((level, i) => expect(setOf(level.map((x) => x.state))).toBe(sets[i]));
        const paths = countPaths(nfa, w);
        expect(tree.levels[w.length]!.length).toBe(paths.all);
        expect(paths.good > 0).toBe(c.ref(w));
        const path = acceptingPath(nfa, w);
        expect(!!path).toBe(c.ref(w));
        if (path) expect(readGuess(nfa, w, writeGuess(path)).status).toBe('won');
      }
    }
  });

  it('legt einen zu breiten Baum zusammen', () => {
    const nfa = example('aba').nfa;
    const tree = pathTree(nfa, 'abababab', 4);
    expect(tree.merged).toBe(true);
    for (const level of tree.levels) expect(level.length).toBeLessThanOrEqual(nfa.states.length);
    expect(pathTree(nfa, 'ab', 10).merged).toBe(false);
  });

  it('Raten: ein Weg kann scheitern, obwohl das Wort akzeptiert wird', () => {
    const nfa = example('ab').nfa;
    const lost = readGuess(nfa, 'aab', '0000');
    expect(lost.status).toBe('lost');
    const text = guessText(de, { ex: example('ab'), word: 'aab', hidden: false }, lost);
    expect(text.tone).toBe('no');
    expect(text.text).toContain('Ein anderer Weg führt zum Ziel');
    // Sackgasse: nach q1 braucht es ein b
    const stuck = readGuess(nfa, 'aab', '01');
    expect(stuck.status).toBe('stuck');
    expect(guessText(de, { ex: example('ab'), word: 'aab', hidden: false }, stuck).text).toContain('Sackgasse');
    // Verdeckt: nichts darüber, ob es geht
    expect(guessText(de, { ex: example('ab'), word: 'aab', hidden: true }, stuck).text).not.toContain('Weg führt');
    expect(guessText(de, { ex: example('ab'), word: 'bb', hidden: false }, readGuess(nfa, 'bb', '000')).text).toContain('nicht akzeptiert');
  });

  it('schneidet ungültige geratene Wege ab', () => {
    const nfa = example('ab').nfa;
    expect(readGuess(nfa, 'ab', 'xyz').path).toEqual([0]);
    expect(readGuess(nfa, 'ab', '0999').path).toEqual([0]);
    expect(readGuess(nfa, 'ab', '012345678').path).toEqual([0, 1, 2]);
    expect(readGuess(example('oder').nfa, 'a', '').status).toBe('choose');
    expect(readGuess(example('oder').nfa, 'a', '').options).toEqual([0, 1, 3]);
  });

  it('würfelt Wege, die mal gelingen und mal scheitern, während der NEA immer gleich antwortet', () => {
    const nfa = example('ab').nfa;
    const rand = seededRandom(3);
    let good = 0;
    let bad = 0;
    for (let i = 0; i < 200; i++) {
      const p = randomPath(nfa, 'aab', rand);
      if (p.length === 4 && nfa.states[p[3]!]!.accept) good++;
      else bad++;
      expect(acceptsNfa(nfa, 'aab')).toBe(true);
    }
    expect(good).toBeGreaterThan(0);
    expect(bad).toBeGreaterThan(0);
  });
});

describe('Powerset Construction', () => {
  it('füllt Zelle für Zelle und endet mit der fertigen Tabelle', () => {
    for (const c of CASES) {
      const nfa = example(c.id, c.k).nfa;
      const data = subsets(nfa);
      const steps = subsetSteps(nfa);
      expect(steps.length).toBe(data.sets.length * 2 + 2);
      expect(steps[0]!.kind).toBe('start');
      expect(steps[steps.length - 1]!.kind).toBe('done');
      let known = 1;
      steps.forEach((s, at) => {
        if (s.kind === 'cell') {
          expect(s.i).toBeLessThan(known);
          expect(s.target).toBe(data.sets[data.table[s.i]![s.k]!]);
          expect(s.isNew).toBe(s.j === known);
          if (s.isNew) known++;
        }
        const state = subsetState(nfa, at);
        expect(state.known).toBe(known);
        expect(state.done).toBe(at === steps.length - 1);
        for (const v of [de, en]) {
          const text = stepText(v, example(c.id, c.k), s).text;
          expect(text).not.toContain('{m}');
          expect(askText(v, example(c.id, c.k), s)).not.toMatch(/\{[a-z]\}/);
        }
      });
      expect(known).toBe(data.sets.length);
      expect(subsetState(nfa, steps.length - 1).filled).toBe(data.sets.length * 2);
    }
  });

  it('meldet bei eigenen Zielmengen, was fehlt oder zu viel ist', () => {
    expect(compareSets(0b011, 0b011)).toEqual({ ok: true, missing: 0, extra: 0 });
    expect(compareSets(0b001, 0b011)).toEqual({ ok: false, missing: 1, extra: 0 });
    expect(compareSets(0b110, 0b001)).toEqual({ ok: false, missing: 1, extra: 2 });
    expect(compareSets(0, 0)).toEqual({ ok: true, missing: 0, extra: 0 });
    expect(feedbackText(de, compareSets(0b001, 0b011))).toContain('Es fehlt 1 Zustand.');
    expect(feedbackText(de, compareSets(0b111, 0))).toContain('3 Zustände sind zu viel.');
    expect(feedbackText(de, compareSets(1, 1))).toBe('Richtig!');
  });

  it('schreibt Einzahl und Mehrzahl richtig', () => {
    expect(stateCount(de, 1)).toBe('1 Zustand');
    expect(stateCount(de, 3)).toBe('3 Zustände');
    expect(stateCount(en, 1)).toBe('1 state');
    expect(subsets(decodeNfa('10000')!).sets.length).toBe(2);
  });

  it('beschreibt Lauf und Vergleich ohne offene Platzhalter', () => {
    for (const c of CASES) {
      const ex = example(c.id, c.k);
      for (const w of ['', 'a', 'ab', 'aabab', 'bbbbbbbb']) {
        for (let pos = 0; pos <= w.length; pos++) {
          for (const v of [de, en]) {
            for (const hidden of [false, true]) {
              const texts = [runText(v, { ex, word: w, pos, hidden }).text, compareText(v, { ex, word: w, pos, hidden }).text, ownText(v, { n: ex.nfa, word: w, pos, note: '', hidden }).text];
              for (const t of texts) expect(t, `${c.id} ${w} ${pos}`).not.toMatch(/\{[a-z]\}|undefined/);
            }
          }
        }
        const last = runText(de, { ex, word: w, pos: w.length, hidden: false });
        expect(last.tone).toBe(c.ref(w) ? 'ok' : 'no');
        expect(runText(de, { ex, word: w, pos: w.length, hidden: true }).text).not.toContain('akzeptiert');
      }
    }
  });
});

describe('Eigener NEA und Link', () => {
  it('Code hin und zurück', () => {
    expect(encodeNfa(decodeNfa(START_CODE)!)).toBe(START_CODE);
    expect(START_CODE).toBe(encodeNfa(example('ab').nfa));
    const rand = seededRandom(9);
    for (let i = 0; i < 100; i++) {
      const n = randomNfa(rand, 1 + (i % MAX_NFA), true);
      const code = encodeNfa(n);
      expect(code.length).toBeLessThanOrEqual(CODE_LENGTH);
      expect(encodeNfa(decodeNfa(code)!)).toBe(code);
    }
  });

  it('weist kaputte Codes ab', () => {
    for (const bad of ['', '0', '6' + '0'.repeat(19), '34', '3431004000', '343100400000', '1z000', '12000', '34810040000', '-1', '<script>', '99999999999999999', 'ab', '3 310040000']) expect(decodeNfa(bad), bad).toBeNull();
    // ε-Schleife auf sich selbst wird weggelassen
    expect(decodeNfa('10001')!.eps).toEqual([0]);
  });

  it('ändert Zellen und Zustandszahl, ohne den alten NEA zu verändern', () => {
    const n = decodeNfa(START_CODE)!;
    const m = toggleTarget(n, 2, 0, 0);
    expect(members(m.delta[2]![0]!)).toEqual([0]);
    expect(members(n.delta[2]![0]!)).toEqual([]);
    expect(encodeNfa(toggleTarget(m, 2, 0, 0))).toBe(START_CODE);
    expect(toggleTarget(n, 1, 2, 1)).toBe(n);
    expect(resize(n, 9).states.length).toBe(MAX_NFA);
    expect(resize(n, 0).states.length).toBe(1);
    const small = resize(n, 2);
    expect(small.states.length).toBe(2);
    expect(small.delta.every((row) => row.every((x) => x < 4))).toBe(true);
    expect(nondeterminism(n).map((x) => x.kind)).toContain('many');
  });

  it('säubert Wörter', () => {
    expect(cleanWord('AbC1 a-b', 8)).toBe('abab');
    expect(cleanWord('a'.repeat(30), 8)).toHaveLength(8);
    expect(cleanWord('<>', 8)).toBe('');
  });
});

/** Unsinnige Werte aus Links landen im erlaubten Bereich. */
describe('Parameter', () => {
  it('fängt kaputte Links ab', () => {
    const get = (key: string) => sim.params.find((p) => p.key === key)!;
    expect(sanitize(get('n'), '-5')).toBe(1);
    expect(sanitize(get('n'), '99')).toBe(4);
    expect(sanitize(get('qn'), '1e9')).toBe(999);
    expect(sanitize(get('qn'), 'abc')).toBe(1);
    expect(sanitize(get('mode'), 'zzz')).toBe('lauf');
    expect(sanitize(get('bm'), '__proto__')).toBe('ab');
    expect(String(sanitize(get('w'), 'a'.repeat(100))).length).toBeLessThanOrEqual(8);
    expect(String(sanitize(get('cb'), '3'.repeat(100))).length).toBeLessThanOrEqual(CODE_LENGTH);
  });
});

describe('Aufgaben', () => {
  const tasks: NeaTask[] = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  const answerOf = (t: NeaTask) => String(t.options ? t.answer + 1 : t.answer);

  it('nehmen die Lösung an und sonst nichts', () => {
    for (const t of tasks) {
      expect(checkTask(t, answerOf(t)), String(t.n)).toBe('ok');
      if (t.options) {
        t.options.forEach((_, i) => i !== t.answer && expect(checkTask(t, String(i + 1))).toBe('wrong'));
        expect(checkTask(t, '0')).toBe('invalid');
        expect(checkTask(t, '5')).toBe('invalid');
      } else expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      for (const bad of ['', 'x', '-1', '1.5']) expect(checkTask(t, bad)).toBe('invalid');
    }
  });

  it('haben vier verschiedene Antworten, zwei Niveaus und alle Arten', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      if (!t.options) continue;
      expect(t.options.length, `${t.n}: ${t.question.de}`).toBe(4);
      expect(new Set(t.options.map((o) => o.de)).size).toBe(4);
      expect(new Set(t.options.map((o) => o.en)).size).toBe(4);
    }
  });

  it('nennen im Lösungsweg die Antwort und sind reproduzierbar', () => {
    for (const t of tasks) {
      for (const lang of ['de', 'en'] as const) {
        const want = t.options ? t.options[t.answer]![lang] : String(t.answer);
        // Zeilen der Tabelle und Aussagen stehen wörtlich im Lösungsweg
        if (t.kind !== 2 || lang === 'de') expect(t.solution[lang], `${t.n} ${t.question[lang]}`).toContain(want);
        expect(t.question[lang] + t.solution[lang]).not.toMatch(/undefined|NaN|\b1 Zustände/);
      }
      expect(makeTask(t.n)).toEqual(t);
    }
  });

  it('stimmen mit einer unabhängigen Rechnung überein', () => {
    for (const t of tasks) {
      const nfa = t.show;
      const q = t.question.de;
      const right = t.options?.[t.answer]?.de;
      const sets = (text: string) => setOf([...text.matchAll(/q(\d)/g)].map((m) => Number(m[1])));
      if (t.kind === 1) {
        const w = q.match(/Wort ([ab]+)/)![1]!;
        // Aktiv ist q genau dann, wenn ein Weg über w in q endet
        const active = nfa!.states.map((_, s) => s).filter((s) => brute({ ...nfa!, states: nfa!.states.map((x, i) => ({ ...x, accept: i === s })) }, w));
        expect(sets(right!), q).toBe(setOf(active));
      } else if (t.kind === 2) {
        t.options!.forEach((o, i) => expect(brute(nfa!, o.de), `${t.n}`).toBe(i === t.answer));
      } else if (t.kind === 3) {
        const w = q.match(/Wort ([ab]+)/)![1]!;
        const paths = (s: number, i: number): number => (i === w.length ? 1 : members(nfa!.delta[s]![w[i] === 'a' ? 0 : 1]!).reduce((n, x) => n + paths(x, i + 1), 0));
        expect(t.answer).toBe(paths(0, 0));
      } else if (t.kind === 4) {
        const [, from, c] = q.match(/Menge (\{.*?\}) und liest ([ab])/)!;
        const to = members(sets(from!)).reduce((m, s) => m | nfa!.delta[s]![c === 'a' ? 0 : 1]!, 0);
        expect(sets(right!)).toBe(to);
      } else if (t.kind === 6) {
        t.options!.forEach((o, i) => expect(members(sets(o.de)).some((s) => nfa!.states[s]!.accept)).toBe(i === t.answer));
      } else if (t.kind === 7) {
        // Verschiedene aktive Mengen über alle Wörter
        const seen = new Set(words(['a', 'b'], 8).map((w) => runNfa(nfa!, w).sets[w.length]));
        expect(t.answer).toBe(seen.size);
      } else if (t.kind === 8) {
        const k = Number(q.match(/(\d)\. Zeichen|hat (\d) Zustände/)!.slice(1).find(Boolean));
        expect(t.answer).toBe(2 ** k);
      } else if (t.kind === 12) {
        expect(t.answer).toBe(words(['a', 'b'], 8).find((w) => brute(nfa!, w))!.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('beschreiben in Art 11 genau die gezeigte Sprache', () => {
    const rules = CASES.map((c) => ({ rule: example(c.id, c.k).rule.de, ref: c.ref }));
    for (const t of tasks.filter((x) => x.kind === 11)) {
      t.options!.forEach((o, i) => {
        const ref = rules.find((r) => r.rule === o.de)!.ref;
        const same = words(['a', 'b'], 6).every((w) => ref(w) === brute(t.show!, w));
        expect(same, `${t.n} ${o.de}`).toBe(i === t.answer);
      });
    }
  });
});

describe('Beispiele, Texte, Bilder, Diagramme', () => {
  it('haben gültige Werte und halten, was ihr Name sagt', () => {
    const values = (id: string) => ({ ...defaultValues(sim.params), ...sim.presets!.find((p) => p.id === id)!.values }) as Record<string, string | number | boolean>;
    for (const preset of sim.presets!) {
      for (const [key, v] of Object.entries(preset.values)) {
        const def = sim.params.find((p) => p.key === key)!;
        expect(def, `${preset.id}.${key}`).toBeDefined();
        expect(sanitize(def, v), `${preset.id}.${key}`).toBe(v);
      }
    }
    expect(sim.presets!.length).toBeGreaterThanOrEqual(10);
    const guess = values('guess-fail');
    expect(readGuess(example(String(guess.bm)).nfa, String(guess.w), String(guess.gp)).status).toBe('lost');
    expect(acceptsNfa(example(String(guess.bm)).nfa, String(guess.w))).toBe(true);
    expect(subsets(example(String(values('trap').bm)).nfa).sets).toContain(0);
    expect(subsets(example('hinten', Number(values('third-last').n)).nfa).sets.length).toBe(8);
    expect(subsets(example('hinten', Number(values('fourth-last').n)).nfa).sets.length).toBe(16);
    const own = decodeNfa(String(values('own').cb))!;
    for (const w of all8) expect(acceptsNfa(own, w)).toBe(w.length >= 2 && w[w.length - 2] === 'b');
  });

  it('haben alle Texte in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    const folder = 'src/simulations/informatik/nea-dea';
    for (const file of ['index', 'graph', 'scene-run', 'scene-subset', 'scene-compare', 'scene-own', 'scene-quiz']) {
      const code = readFileSync(`${folder}/${file}.ts`, 'utf8');
      for (const m of code.matchAll(/\btr\('([A-Za-z0-9]+)'/g)) expect(STRINGS.de, `${file}: ${m[1]}`).toHaveProperty(m[1]!);
    }
  });

  it('haben jedes Bild in docs/BILDER.md', () => {
    const docs = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(docs, file).toContain(`src/assets/sims/nea-dea/${file}`);
    expect(existsSync('src/simulations/informatik/nea-dea/thumb.svg')).toBe(true);
  });

  it('legen keine Pfeilbeschriftung auf Zustände', () => {
    const measure = (s: string) => s.length * 7.8;
    const boxes = [
      { x: 0, y: 0, w: 440, h: 270 },
      { x: 0, y: 0, w: 336, h: 192 },
      { x: 0, y: 0, w: 336, h: 330 },
      { x: 0, y: 0, w: 316, h: 236 },
      { x: 0, y: 0, w: 270, h: 180 },
    ];
    for (const c of CASES) {
      const nfa = example(c.id, c.k).nfa;
      for (const box of boxes) {
        const lay = nfaLayout({ ...box, h: nfaHeight(nfa, box.h) }, nfa, measure);
        for (const e of lay.edges) {
          for (const p of lay.centers) expect(circleDepth(e.label, p, lay.gm.r), `${c.id}${c.k} ${box.w}×${box.h} ${e.text}`).toBeLessThan(6);
          expect(e.label.x, `${c.id}${c.k} ${box.w} ${e.text}`).toBeGreaterThan(-3);
          expect(e.label.y, `${c.id}${c.k} ${box.w}×${box.h} ${e.text}`).toBeGreaterThan(-3);
          expect(e.label.y + e.label.h, `${c.id}${c.k} ${box.w}×${box.h} ${e.text}`).toBeLessThan(nfaHeight(nfa, box.h) + 3);
        }
      }
    }
  });

  it('legen Schleifen nach außen: oben über, unten unter den Zustand', () => {
    for (const [id, box] of [['rand', { x: 0, y: 0, w: 270, h: 180 }], ['oder', { x: 0, y: 0, w: 270, h: 210 }], ['oder', { x: 0, y: 0, w: 336, h: 330 }]] as const) {
      const nfa = example(id).nfa;
      const lay = nfaLayout(box, nfa, (s) => s.length * 7.8);
      const ys = nfa.states.map((s) => s.y);
      const mid = (Math.min(...ys) + Math.max(...ys)) / 2;
      for (const e of lay.edges.filter((x) => x.from === x.to)) {
        const below = e.label.y + e.label.h / 2 > lay.centers[e.from]!.y;
        expect(below, `${id} q${e.from}`).toBe(nfa.states[e.from]!.y > mid);
      }
    }
  });

  it('zeigen in der Tabelle genau die Pfeile des Diagramms', () => {
    const shown = [...CASES.map((c) => example(c.id, c.k).nfa), ...Array.from({ length: 999 }, (_, i) => makeTask(i + 1).show).filter((n): n is Nfa => !!n)];
    for (const nfa of shown) {
      const table = nfaTable(nfa);
      const { d, name } = asDiagram(nfa);
      expect(table.rows.length).toBe(d.states.length);
      table.rows.forEach((row, q) => {
        expect(row.accept).toBe(d.states[q]!.accept);
        expect(row.start).toBe(q === d.start);
        table.symbols.forEach((sym, k) => {
          const targets = d.delta[q]!.filter((t, col): t is number => t !== null && name(col) === sym);
          expect(row.cells[k]).toBe(setShort(setOf(targets)));
        });
      });
      // Kein ε-Pfeil ohne ε-Spalte
      expect(table.symbols.includes('ε')).toBe(hasEps(nfa));
    }
  });

  it('ordnen die Zufallsautomaten ohne gekreuzte Verbindungen an', () => {
    for (let n = 1; n <= 999; n++) {
      const show = makeTask(n).show;
      if (show && makeTask(n).kind !== 11) expect(crossings(show), String(n)).toBe(0);
    }
  });

  it('zeichnen den DEA nur bis zur Grenze als Diagramm', () => {
    expect(DRAW_LIMIT).toBe(6);
    for (const c of CASES) {
      const nfa = example(c.id, c.k).nfa;
      const at = example(c.id, c.k).dfaAt;
      const d = toDfa(nfa, at);
      if (d.states.length > DRAW_LIMIT) continue;
      const names = subsets(nfa).sets.map(setText);
      for (const box of [{ x: 0, y: 0, w: 440, h: 420 }, { x: 0, y: 0, w: 264, h: 220 }]) {
        const lay = layoutDfa(d, deaFit(box, d), (s) => s.length * 7.8, (s) => d.alphabet[s]!, box, names);
        for (const e of lay.edges) {
          for (const p of lay.centers) expect(circleDepth(e.label, p, lay.gm.r), `DEA ${c.id}${c.k} ${box.w} ${e.text}`).toBeLessThan(6);
          expect(e.label.y + e.label.h, `DEA ${c.id}${c.k} ${box.w} ${e.text}`).toBeLessThan(box.h + 3);
        }
      }
      for (let i = 0; i < d.states.length; i++)
        for (let j = i + 1; j < d.states.length; j++) expect(Math.hypot(d.states[i]!.x - d.states[j]!.x, d.states[i]!.y - d.states[j]!.y), `${c.id}${c.k}`).toBeGreaterThanOrEqual(4);
      if (at) expect(at.length, `${c.id}${c.k}`).toBe(d.states.length);
    }
    expect(bit(3)).toBe(8);
  });
});
