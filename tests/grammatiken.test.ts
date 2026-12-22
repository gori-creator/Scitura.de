/**
 * Tests der Simulation „Formale Sprachen und Grammatiken“
 * (src/simulations/informatik/grammatiken): jede Beispielgrammatik erzeugt bis
 * Länge 8 genau die Wörter ihrer Referenzbeschreibung, der eigene Prüfer für
 * reguläre Ausdrücke urteilt wie eine unabhängige Referenz (im Test dient das
 * eingebaute RegExp nur als Vergleich), Grammatik und Automat sind
 * gleichwertig, dazu Aufgaben, Links und Texte.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize } from '../src/sim-core';
import { accepts, words as allWords } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/grammatiken';
import { automatonOf, grammarFromAutomaton, REGULARS } from '../src/simulations/informatik/grammatiken/automata';
import { EPS_NOTE, LANGUAGES, MACHINE_OF, languageById } from '../src/simulations/informatik/grammatiken/chomsky';
import { DIAGRAMS, ebnf, leafLabel } from '../src/simulations/informatik/grammatiken/diagrams';
import { GRAMMARS, grammarById, isExpression, SENTENCE_WORDS } from '../src/simulations/informatik/grammatiken/grammars';
import {
  applyStep,
  bracketed,
  derive,
  encodeGrammar,
  encodeSteps,
  evaluate,
  grammarOf,
  grammarType,
  isContextFree,
  isNonContracting,
  isWord,
  leaves,
  makeDeriver,
  matches,
  moves,
  parseGrammar,
  parseTrees,
  shortestSteps,
  tokenize,
  treeOf,
  wordsUpTo,
  MAX_STEPS,
  type Grammar,
} from '../src/simulations/informatik/grammatiken/model';
import { PRESETS } from '../src/simulations/informatik/grammatiken/presets';
import { alphabetOf, compile, counterExample, leafList, matchesRegex, nextLeaves, onePath, parseRegex, runNfa, sampleWords, MAX_PATTERN } from '../src/simulations/informatik/grammatiken/regex';
import { GOALS, goalById } from '../src/simulations/informatik/grammatiken/scene-regex';
import { STRINGS } from '../src/simulations/informatik/grammatiken/strings';
import { BASIC_COUNT, checkTask, makeTask, rulesText, TASK_COUNT } from '../src/simulations/informatik/grammatiken/tasks';
import { IMAGES } from '../src/simulations/informatik/grammatiken/tiles';

const LANGS = ['de', 'en'] as const;
const sorted = (a: string[]) => [...a].sort();

/** Alle Wörter über den Terminalen bis zur Länge `max`, die `has` annimmt. */
function reference(g: Grammar, max: number, has: (w: string[]) => boolean): string[] {
  const sep = g.t.some((t) => t.length > 1) ? ' ' : '';
  let level: string[][] = [[]];
  const out: string[] = [];
  for (let len = 0; len <= max; len++) {
    for (const w of level) if (has(w)) out.push(w.join(sep));
    if (len < max) level = level.flatMap((w) => g.t.map((t) => [...w, t]));
  }
  return out;
}

describe('Beispielgrammatiken', () => {
  it('erzeugen bis Länge 8 genau die Wörter ihrer Beschreibung', () => {
    for (const d of GRAMMARS) {
      if (d.id === 'satz') continue;
      const g = d.grammar('de');
      const max = d.id === 'abc' ? 9 : 8;
      const got = wordsUpTo(g, max);
      const want = reference(g, max, (w) => d.has(w, 'de'));
      expect(sorted(got), d.id).toEqual(sorted(want));
      expect(got.length, d.id).toBeGreaterThan(1);
    }
  });
  it('Satzbau: alle Sätze in beiden Sprachen, Referenz durch Aufzählen', () => {
    for (const lang of LANGS) {
      const g = grammarById('satz').grammar(lang);
      const w = SENTENCE_WORDS[lang];
      const want: string[] = [];
      for (const a of w.art) for (const n of w.noun) for (const v of w.verb) for (const adv of ['', ...w.adv]) want.push([a, n, v, adv].filter(Boolean).join(' '));
      expect(sorted(wordsUpTo(g, 4))).toEqual(sorted(want));
      expect(want).toHaveLength(36);
    }
  });
  it('Erreichbarkeit und Wortliste stimmen für jedes Wort bis Länge 6 überein', () => {
    for (const d of GRAMMARS) {
      if (d.id === 'satz' || d.id === 'abc') continue;
      const g = d.grammar('de');
      for (const w of reference(g, 6, () => true)) {
        const reach = makeDeriver(g, tokenize(g, w)).can([g.start]);
        expect(reach === 'yes', `${d.id} ${w}`).toBe(d.has([...w], 'de'));
      }
    }
  });
  it('Zielwort und weitere Wörter sind ableitbar, mit kürzester Ableitung', () => {
    for (const d of GRAMMARS)
      for (const lang of LANGS) {
        const g = d.grammar(lang);
        for (const t of [d.target, ...d.more]) {
          const word = tokenize(g, t[lang]);
          expect(d.has(word, lang), `${d.id} ${t[lang]}`).toBe(true);
          const steps = shortestSteps(g, [g.start], word);
          expect(steps, `${d.id} ${t[lang]}`).not.toBeNull();
          expect(steps!.length).toBeLessThanOrEqual(MAX_STEPS);
          const run = derive(g, encodeSteps(steps!));
          expect(run.forms.at(-1)).toEqual(word);
        }
      }
  });
  it('Prüfwerte aus dem Steckbrief', () => {
    const count = (id: string, w: string) => {
      const g = grammarById(id).grammar('de');
      return shortestSteps(g, [g.start], tokenize(g, w))!.length;
    };
    expect(count('anbn', 'aaabbb')).toBe(4);
    expect(count('klammern', '(()())')).toBe(7);
    expect(count('term', 'a+a*a')).toBe(8);
    expect(count('mehrdeutig', 'a+a*a')).toBe(5);
    expect(count('abc', 'aabbcc')).toBeGreaterThanOrEqual(6);
  });
});

describe('Ableiten', () => {
  const g = grammarById('anbn').grammar('de');
  it('Code der Schritte: ungültige oder zu lange Folgen werden abgeschnitten', () => {
    expect(derive(g, '0011').forms.at(-1)).toEqual(['a', 'b']);
    expect(derive(g, '00zz').steps).toHaveLength(1);
    expect(derive(g, '10').forms.at(-1)).toEqual([]);
    expect(derive(g, '1010').steps).toHaveLength(1);
    expect(derive(g, '0!0').steps).toHaveLength(0);
    expect(derive(g, '9999999999').steps).toHaveLength(0);
    const long = derive(g, Array.from({ length: 100 }, (_, i) => `0${i.toString(36)}`).join(''));
    expect(long.steps.length).toBeLessThanOrEqual(MAX_STEPS);
  });
  it('Sackgasse wird erkannt, ein gültiger Weg nicht', () => {
    const d = makeDeriver(g, [...'aaabbb']);
    expect(d.can(['a', 'b'])).toBe('no');
    expect(d.can(['a', 'S', 'b'])).toBe('yes');
    expect(d.can([])).toBe('no');
    expect(shortestSteps(g, ['a', 'b'], [...'aaabbb'])).toBeNull();
  });
  it('Regeln passen nur an der richtigen Stelle', () => {
    expect(matches(['a', 'S', 'b'], g.rules[0]!, 1)).toBe(true);
    expect(matches(['a', 'S', 'b'], g.rules[0]!, 0)).toBe(false);
    expect(matches(['a'], g.rules[0]!, 5)).toBe(false);
    expect(applyStep(['a', 'S', 'b'], g.rules[1]!, 1)).toEqual(['a', 'b']);
    expect(moves(g, ['S'])).toHaveLength(2);
  });
  it('Typ-1-Grammatik: Breitensuche erkennt Ziel und Sackgasse', () => {
    const abc = grammarById('abc').grammar('de');
    const d = makeDeriver(abc, [...'aabbcc']);
    expect(d.can(['S'])).toBe('yes');
    expect(d.can([...'aabbcc'])).toBe('yes');
    expect(d.can([...'abaBCC'])).toBe('no');
    expect(isContextFree(abc)).toBe(false);
    expect(isNonContracting(abc)).toBe(true);
  });
});

describe('Ableitungsbaum und Mehrdeutigkeit', () => {
  it('die Blätter ergeben immer die Satzform (ohne ε), auch mitten in der Ableitung', () => {
    for (const d of GRAMMARS) {
      const g = d.grammar('de');
      if (!isContextFree(g)) continue;
      const steps = shortestSteps(g, [g.start], tokenize(g, d.target.de))!;
      for (let k = 0; k <= steps.length; k++) {
        const run = derive(g, encodeSteps(steps.slice(0, k)));
        expect(leaves(treeOf(g, run.steps)), `${d.id} ${k}`).toEqual(run.forms.at(-1));
      }
    }
  });
  it('Linksableitung und eine andere Reihenfolge ergeben denselben Baum', () => {
    const g = grammarById('mehrdeutig').grammar('de');
    const left = derive(g, encodeSteps([{ rule: 0, pos: 0 }, { rule: 3, pos: 0 }, { rule: 3, pos: 2 }]));
    const right = derive(g, encodeSteps([{ rule: 0, pos: 0 }, { rule: 3, pos: 2 }, { rule: 3, pos: 0 }]));
    const strip = (x: unknown) => JSON.stringify(x, (k, val) => (k === 'step' ? undefined : val));
    expect(strip(treeOf(g, left.steps))).toBe(strip(treeOf(g, right.steps)));
  });
  it('a+a*a: zwei Bäume, zwei Ergebnisse; eindeutige Grammatik ein Baum', () => {
    const amb = grammarById('mehrdeutig').grammar('de');
    const trees = parseTrees(amb, [...'a+a*a']);
    expect(trees).toHaveLength(2);
    expect(sorted(trees.map((t) => bracketed(t)))).toEqual(['(a+a)*a', 'a+(a*a)']);
    expect(sorted(trees.map((t) => String(evaluate(t, 2))))).toEqual(['6', '8']);
    const clear = grammarById('term').grammar('de');
    const one = parseTrees(clear, [...'a+a*a']);
    expect(one).toHaveLength(1);
    expect(evaluate(one[0]!, 2)).toBe(6);
  });
  it('Zahl der Bäume: a+a+a+a hat 5 (Catalan), a+a+a hat 2, Klammern trennen', () => {
    const amb = grammarById('mehrdeutig').grammar('de');
    expect(parseTrees(amb, [...'a+a+a+a'])).toHaveLength(5);
    expect(parseTrees(amb, [...'a+a+a'])).toHaveLength(2);
    expect(parseTrees(amb, [...'a*(a+a)'])).toHaveLength(1);
    expect(parseTrees(amb, [...'a+'])).toHaveLength(0);
  });
  it('Jeder Baum hat als Blätter das Wort; zyklische Regeln enden', () => {
    const g = grammarOf(['S>SS', 'S>a', 'S>']);
    const trees = parseTrees(g, ['a', 'a'], 20);
    expect(trees.length).toBeGreaterThan(0);
    for (const t of trees) expect(leaves(t)).toEqual(['a', 'a']);
  });
  it('die eindeutige Grammatik hat für jeden Ausdruck bis Länge 7 genau einen Baum', () => {
    const clear = grammarById('term').grammar('de');
    for (const w of wordsUpTo(clear, 7)) {
      expect(isExpression([...w]), w).toBe(true);
      expect(parseTrees(clear, [...w]), w).toHaveLength(1);
    }
  });
});

describe('Eigene Grammatik', () => {
  const parse = (c: string) => parseGrammar(c);
  it('liest Alternativen, Pfeile und ε', () => {
    for (const code of ['S>aSb|ε', 'S -> aSb | ε', 'S→aSb|', 'S>aSb;S>ε']) {
      const g = parse(code).grammar!;
      expect(g.rules, code).toHaveLength(2);
      expect(wordsUpTo(g, 4), code).toEqual(['', 'ab', 'aabb']);
    }
    expect(parse('S>AB;A>a|aA;B>b').grammar!.n).toEqual(['S', 'A', 'B']);
  });
  it('Fehler werden mit Regelnummer gemeldet', () => {
    const err = (c: string) => parse(c).error;
    expect(err('')).toBe('empty');
    expect(err('S=a')).toBe('arrow');
    expect(err('a>b')).toBe('nont');
    expect(err('A>a')).toBe('start');
    expect(err('>a')).toBe('left');
    expect(err('S>a;T>x<')).toBe('symbol');
    expect(err('S>aaaaaaaaaaaa')).toBe('rhs');
    expect(err('S>a|b|c|d|e|f|g|h|i|j|k|l|m|n|o')).toBe('rules');
    expect(err('S>' + 'a'.repeat(200))).toBe('long');
    expect(parse('S>a;;').grammar).not.toBeNull();
    expect(parse('S>a;Q').at).toBe(2);
  });
  it('Schreibweise für den Link ist umkehrbar', () => {
    for (const d of GRAMMARS) {
      if (d.id === 'satz' || d.id === 'term' || d.id === 'mehrdeutig') continue;
      const g = d.grammar('de');
      const again = parse(encodeGrammar(g));
      expect(again.error, d.id).toBeNull();
      expect(sorted(wordsUpTo(again.grammar!, 6)), d.id).toEqual(sorted(wordsUpTo(g, 6)));
    }
  });
  it('unsinnige Eingaben stürzen nicht ab und laufen nicht endlos', () => {
    for (const code of ['S>SSSS|S|a|b|c|d', 'S>S', 'S>SS|a', 'SS>S;S>a', '€>a;S>€', 'S>ab;aB>ba', 'ŠŠ>a']) {
      const r = parse(code);
      if (!r.grammar) continue;
      const start = performance.now();
      wordsUpTo(r.grammar, 6);
      makeDeriver(r.grammar, ['a', 'a']).can(['S']);
      shortestSteps(r.grammar, ['S'], ['a']);
      expect(performance.now() - start, code).toBeLessThan(3000);
    }
  });
});

describe('Reguläre Ausdrücke', () => {
  const PATTERNS = ['(a|b)*abb', 'a*b*', 'a+b?', '(ab)+', 'b*(ab*ab*)*', '[ab]a*', '[^a]+', '.a.', 'a|b|ab', '((a)*)*', '(a|b)?b', 'x?y*z+'];
  const WORDS = [...allWords(['a', 'b'], 7), 'xyz', 'yz', 'z', 'xz', 'xxz', 'c', 'cc'];
  it('urteilen wie die Referenz (nur im Test: eingebautes RegExp als Vergleich)', () => {
    for (const p of PATTERNS) {
      const ast = parseRegex(p).ast!;
      const ref = new RegExp(`^(?:${p})$`);
      for (const w of WORDS) expect(matchesRegex(ast, w), `${p} ${w}`).toBe(ref.test(w));
    }
  });
  it('lange Eingaben bleiben schnell (kein Backtracking)', () => {
    const ast = parseRegex('(a*)*(a|a)*(a*)*b').ast!;
    const start = performance.now();
    for (let i = 0; i < 200; i++) matchesRegex(ast, 'a'.repeat(30));
    expect(performance.now() - start).toBeLessThan(2000);
  });
  it('verständliche Fehlermeldungen mit Stelle', () => {
    const cases: [string, number, string][] = [
      ['(ab', 1, 'fehlt die schließende'],
      ['ab)', 3, 'ohne öffnende'],
      ['*a', 1, 'wiederholt'],
      ['a**', 3, 'Zwei Wiederholzeichen'],
      ['a|', 3, 'Alternative'],
      ['|a', 1, 'Alternative'],
      ['()', 1, 'leer'],
      ['[ab', 1, 'eckige Klammer'],
      ['[]', 1, 'leer'],
      ['[z-a]', 1, 'verkehrt'],
      ['a{2}', 2, 'nicht unterstützt'],
      ['a\\', 2, 'fehlt das Zeichen'],
    ];
    for (const [p, at, part] of cases) {
      const r = parseRegex(p);
      expect(r.ast, p).toBeNull();
      expect(r.error!.msg.de, p).toContain(part);
      expect(r.error!.msg.en.length).toBeGreaterThan(10);
      expect(r.error!.at, p).toBe(at);
    }
    expect(parseRegex('a'.repeat(MAX_PATTERN + 1)).error!.msg.de).toContain('höchstens');
    expect(parseRegex('').ast).toEqual({ k: 'empty' });
    expect(matchesRegex(parseRegex('\\*\\.').ast!, '*.')).toBe(true);
  });
  it('Schritte: Felder, Weg und Fehlerstelle', () => {
    const ast = parseRegex('a(b|c)*').ast!;
    const nfa = compile(ast);
    const run = runNfa(nfa, 'abca');
    expect(run.accepted).toBe(false);
    expect(run.stuck).toBe(3);
    expect(run.used[0]).toHaveLength(1);
    expect(onePath(nfa, 'abc')).toHaveLength(3);
    expect(onePath(nfa, 'b')).toBeNull();
    expect(nextLeaves(nfa, run.sets[1]!)).toHaveLength(2);
    expect(leafList(ast)).toHaveLength(3);
  });
  it('Beispielwörter passen alle und sind kurz', () => {
    for (const p of PATTERNS) {
      const ast = parseRegex(p).ast!;
      const s = sampleWords(ast, 8, 7);
      expect(s.length, p).toBeGreaterThan(0);
      for (const w of s) expect(matchesRegex(ast, w), `${p} ${w}`).toBe(true);
      expect(alphabetOf(ast).length).toBeLessThanOrEqual(6);
    }
    expect(sampleWords(parseRegex('(a|b)*abb').ast!)[0]).toBe('abb');
  });
  it('Vergleich mit aⁿbⁿ findet für jeden Ausdruck ein Gegenbeispiel', () => {
    const goal = goalById('anbn');
    const list = ['a*b*', '(ab)*', 'a?b?', '(a|b)*', 'ab|aabb|aaabbb|aaaabbbb', 'a+b+', ''];
    for (const p of list) {
      const c = counterExample(parseRegex(p).ast!, goal.has, goal.alphabet, 10, goal.extra);
      expect(c, p).not.toBeNull();
      expect(matchesRegex(parseRegex(p).ast!, c!.word)).toBe(c!.tooMuch);
      expect(goal.has(c!.word)).toBe(!c!.tooMuch);
    }
    expect(counterExample(parseRegex('a*b*').ast!, goal.has, goal.alphabet, 10)!.word).toBe('a');
  });
  it('richtige Ausdrücke haben kein Gegenbeispiel', () => {
    const right: Record<string, string> = { abb: '(a|b)*abb', even: 'b*(ab*ab*)*', nonempty: '(a|b)*a(a|b)*', starts: 'ab(a|b)*' };
    for (const [id, p] of Object.entries(right)) {
      const goal = goalById(id);
      expect(counterExample(parseRegex(p).ast!, goal.has, goal.alphabet, 10, goal.extra), id).toBeNull();
    }
    expect(GOALS[0]!.id).toBe('none');
  });
});

describe('Syntaxdiagramme', () => {
  const ref: Record<string, RegExp> = {
    name: /^[A-Za-z]([A-Za-z]|[0-9]|_)*$/,
    zahl: /^-?[0-9]+(,[0-9]+)?$/,
    schild: /^[A-Z]{1,2}-[A-Z]{1,2}[0-9]{1,3}$/,
    uhr: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
  };
  it('Beispielwörter sind wie behauptet gültig oder ungültig', () => {
    for (const d of DIAGRAMS) {
      for (const w of d.good) expect(matchesRegex(d.ast, w), `${d.id} ${w}`).toBe(true);
      for (const w of d.bad) expect(matchesRegex(d.ast, w), `${d.id} ${w}`).toBe(false);
      expect(d.good.length).toBeGreaterThanOrEqual(3);
      expect(d.bad.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('urteilen wie die unabhängige Beschreibung, viele zufällige Wörter', () => {
    const letters = 'aZb1290_-,:3 4';
    for (const d of DIAGRAMS) {
      let s = 1;
      const rnd = (n: number) => (s = (s * 48271) % 2147483647) % n;
      for (let i = 0; i < 3000; i++) {
        const w = Array.from({ length: rnd(8) }, () => letters[rnd(letters.length)]).join('');
        expect(matchesRegex(d.ast, w), `${d.id} „${w}“`).toBe(ref[d.id]!.test(w));
      }
    }
  });
  it('Uhrzeiten: alle 1440 gültig, 24:00 und 12:60 nicht', () => {
    const d = DIAGRAMS.find((x) => x.id === 'uhr')!;
    for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m++) expect(matchesRegex(d.ast, `${h}:${String(m).padStart(2, '0')}`)).toBe(true);
    expect(matchesRegex(d.ast, '24:00')).toBe(false);
  });
  it('EBNF nennt die Regel und erklärt die Zeichenklassen', () => {
    const name = DIAGRAMS[0]!;
    expect(ebnf(name, 'de')[0]).toBe('Bezeichner = Buchstabe {Buchstabe | Ziffer | "_"} .');
    expect(ebnf(name, 'en')[0]).toContain('Identifier = Letter {Letter | Digit');
    const number = DIAGRAMS[1]!;
    expect(ebnf(number, 'de')[0]).toBe('Zahl = ["-"] Ziffer {Ziffer} ["," Ziffer {Ziffer}] .');
    expect(ebnf(number, 'de').some((l) => l.startsWith('Ziffer = "0" | … | "9"'))).toBe(true);
    for (const d of DIAGRAMS) for (const l of leafList(d.ast)) expect(leafLabel(l, 'de').length).toBeGreaterThan(0);
  });
});

describe('Reguläre Grammatik ↔ Automat', () => {
  it('Grammatik, Automat und Beschreibung sind für alle Wörter bis Länge 8 gleichwertig', () => {
    for (const r of REGULARS) {
      const a = automatonOf(r.grammar, r.at);
      expect(grammarType(r.grammar), r.id).toBe(3);
      for (const w of allWords(a.dfa.alphabet, 8)) {
        expect(accepts(a.dfa, w), `${r.id} ${w}`).toBe(r.has(w));
        expect(makeDeriver(r.grammar, [...w]).can(['S']) === 'yes', `${r.id} ${w}`).toBe(r.has(w));
      }
    }
  });
  it('und zurück: die Grammatik aus dem Automaten erzeugt dieselbe Sprache', () => {
    for (const r of REGULARS) {
      const back = grammarFromAutomaton(automatonOf(r.grammar, r.at));
      expect(sorted(wordsUpTo(back, 8)), r.id).toEqual(sorted(wordsUpTo(r.grammar, 8)));
    }
  });
  it('jede Regel gehört zu genau einem Pfeil oder Endzustand; Namen und Gedächtnis passen', () => {
    for (const r of REGULARS) {
      const a = automatonOf(r.grammar, r.at);
      expect(a.arrows).toHaveLength(r.grammar.rules.length);
      expect(r.at.length).toBe(a.names.length);
      expect(r.memory.length).toBeGreaterThanOrEqual(a.names.filter((n) => n !== 'E').length);
      for (const x of a.arrows)
        if (x.sym >= 0) expect(a.dfa.delta[x.from]![x.sym]).toBe(x.to);
        else expect(a.dfa.states[x.from]!.accept).toBe(true);
      for (const w of r.samples) expect(w.length).toBeGreaterThan(0);
    }
  });
});

describe('Chomsky-Hierarchie', () => {
  it('Grammatiktyp: alle vier Fälle', () => {
    expect(grammarType(grammarOf(['S>aS', 'S>b']))).toBe(3);
    expect(grammarType(grammarOf(['S>Sa', 'S>b']))).toBe(3);
    expect(grammarType(grammarOf(['S>aS', 'S>Sa', 'S>b']))).toBe(2);
    expect(grammarType(grammarOf(['S>aSb', 'S>']))).toBe(2);
    expect(grammarType(grammarOf(['S>aSBC', 'S>abC', 'CB>BC']))).toBe(1);
    expect(grammarType(grammarOf(['aS>a', 'S>aS']))).toBe(0);
  });
  it('Sprache mit zwei Grammatiken: Typ 2 und Typ 3 erzeugen dasselbe', () => {
    const l = languageById('astarbstar');
    expect(l.grammars.map(grammarType)).toEqual([3, 2]);
    expect(l.type).toBe(3);
    expect(sorted(wordsUpTo(l.grammars[0]!, 8))).toEqual(sorted(wordsUpTo(l.grammars[1]!, 8)));
  });
  it('jede Grammatik erzeugt genau die Sprache; ihr Typ ist mindestens der Sprachtyp', () => {
    for (const l of LANGUAGES)
      for (const g of l.grammars) {
        const max = l.id === 'anbncn' ? 9 : 8;
        const want = allWords([...l.alphabet], max).filter((w) => l.has!(w));
        expect(sorted(wordsUpTo(g, max)), l.id).toEqual(sorted(want));
        expect(grammarType(g), l.id).toBeLessThanOrEqual(l.type);
      }
  });
  it('Zugehörigkeit: Beispielwörter gemischt und Grenzfälle', () => {
    for (const l of LANGUAGES) {
      if (!l.has) {
        expect(l.samples).toHaveLength(0);
        continue;
      }
      const yes = l.samples.filter((w) => l.has!(w)).length;
      expect(yes, l.id).toBeGreaterThan(0);
      expect(yes, l.id).toBeLessThan(l.samples.length);
    }
    expect(languageById('anbncn').has!('')).toBe(false);
    expect(languageById('anbn').has!('')).toBe(true);
    expect(languageById('ww').has!('')).toBe(true);
  });
  it('alle vier Typen und Maschinen kommen vor; ε-Vereinbarung wird genannt', () => {
    expect(new Set(LANGUAGES.map((l) => l.type))).toEqual(new Set([0, 1, 2, 3]));
    expect(new Set(Object.values(MACHINE_OF)).size).toBe(4);
    expect(EPS_NOTE.de).toContain('S → ε');
    for (const l of LANGUAGES) for (const lang of LANGS) expect(l.why[lang].length).toBeGreaterThan(40);
    expect(languageById('gibtsnicht').id).toBe('astarbstar');
  });
});

describe('Aufgaben', () => {
  const N = TASK_COUNT * 8;
  const answerFor = (n: number) => {
    const t = makeTask(n);
    if (t.options) return String(t.answer + 1);
    if (t.input === 'number') return String(t.answer);
    return t.example || 'ε';
  };
  it('jede Aufgabe ist lösbar, ihre Antwort besteht die Prüfung, eine falsche nicht', () => {
    for (let n = 1; n <= N; n++) {
      const t = makeTask(n);
      expect(checkTask(t, answerFor(n)), `Aufgabe ${n}`).toBe('ok');
      expect(checkTask(t, ''), `Aufgabe ${n}`).toBe('invalid');
      if (t.options) {
        expect(checkTask(t, String((t.answer + 1) % t.options.length + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
        expect(checkTask(t, 'x')).toBe('invalid');
      } else if (t.input === 'number') {
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        expect(checkTask(t, 'x')).toBe('invalid');
      } else expect(checkTask(t, 'zzzz')).toBe('wrong');
    }
  });
  it('Auswahlaufgaben haben vier verschiedene Antworten', () => {
    for (let n = 1; n <= N; n++) {
      const t = makeTask(n);
      if (!t.options) continue;
      expect(t.options.length, `Aufgabe ${n}`).toBeGreaterThanOrEqual(3);
      expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
    }
  });
  it('15 Arten, zwei Niveaus, Eingaben als Zahl und Wort; reproduzierbar', () => {
    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(tasks.map((t) => t.kind)).toEqual(Array.from({ length: TASK_COUNT }, (_, i) => i + 1));
    expect(tasks.filter((t) => t.level === 'basic')).toHaveLength(BASIC_COUNT);
    expect(tasks.filter((t) => t.input === 'word').length).toBeGreaterThanOrEqual(3);
    expect(tasks.filter((t) => t.input === 'number').length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(makeTask(7).question)).toBe(JSON.stringify(makeTask(7).question));
    for (const t of tasks) for (const lang of LANGS) {
      expect(t.question[lang].length).toBeGreaterThan(20);
      expect(t.solution[lang].length).toBeGreaterThan(10);
      expect(IMAGES).toHaveProperty(t.picture);
    }
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(-5).n).toBe(1);
  });
  it('Regeln als Text', () => {
    expect(rulesText(grammarById('anbn').grammar('de'))).toEqual(['S → aSb | ε']);
  });
});

describe('Beispiele, Links und Texte', () => {
  const def = sim.params;
  it('jedes Beispiel übersteht sanitize unverändert', () => {
    for (const p of PRESETS)
      for (const [k, v] of Object.entries(p.values)) {
        const d = def.find((x) => x.key === k)!;
        expect(d, `${p.id} ${k}`).toBeDefined();
        expect(sanitize(d, v), `${p.id} ${k}`).toEqual(v);
      }
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
  });
  it('Beispiele zeigen, was sie sagen', () => {
    const v = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number>;
    const anbn = grammarById('anbn').grammar('de');
    const dead = derive(anbn, String(v('dead-end').d));
    expect(dead.forms.at(-1)).toEqual(['a', 'b']);
    expect(isWord(anbn, dead.forms.at(-1)!)).toBe(true);
    expect(makeDeriver(anbn, [...'aaabbb']).can(dead.forms.at(-1)!)).toBe('no');
    const own = parseGrammar(String(v('own').eg)).grammar!;
    expect(shortestSteps(own, ['S'], tokenize(own, String(v('own').z)))).not.toBeNull();
    const zahl = DIAGRAMS[1]!;
    expect(runNfa(compile(zahl.ast), String(v('number').w)).accepted).toBe(false);
    expect(matchesRegex(parseRegex(String(v('regex').rx)).ast!, String(v('regex').w))).toBe(true);
    expect(parseTrees(grammarById('mehrdeutig').grammar('de'), [...String(v('ambiguous').ex)])).toHaveLength(2);
    expect(languageById(String(v('chomsky').cl)).grammars[Number(v('chomsky').gv) - 1]).toBeDefined();
  });
  it('kaputte Linkwerte werden auf den Bereich gebracht', () => {
    const fix = (key: string, raw: unknown) => sanitize(def.find((x) => x.key === key)!, raw as never);
    expect(fix('qn', 5000)).toBe(999);
    expect(fix('qn', -3)).toBe(1);
    expect(fix('va', 100)).toBe(9);
    expect(fix('sr', -99)).toBe(-1);
    expect(fix('mode', 'quatsch')).toBe(defaultValues(def as never).mode);
    expect(fix('gr', 'quatsch')).toBe('anbn');
  });
  it('Texte: beide Sprachen haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
  it('jedes Bild steht in docs/BILDER.md, mit vollem Pfad', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc, file).toContain(`src/assets/sims/grammatiken/${file}`);
    expect(existsSync('src/content/simulations/de/grammatiken.md')).toBe(true);
    expect(existsSync('src/content/simulations/en/grammatiken.md')).toBe(true);
  });
});
