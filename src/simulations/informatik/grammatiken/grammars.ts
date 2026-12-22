/**
 * Beispielgrammatiken der Ansichten „Ableiten“ und „Ableitungsbaum“. Zu jeder
 * gibt es eine direkte Beschreibung ihrer Sprache (`has`), gegen die die Tests
 * alle Wörter bis Länge 8 prüfen.
 */
import { grammarOf, makeGrammar, txt, type Grammar, type Lang, type Rule, type Txt } from './model';

export type GrammarId = 'anbn' | 'klammern' | 'palindrom' | 'astarbstar' | 'bezeichner' | 'term' | 'mehrdeutig' | 'satz' | 'abc';
export type GrammarChoice = GrammarId | 'eigen';

export interface GrammarDef {
  id: GrammarId;
  title: Txt;
  grammar: (lang: Lang) => Grammar;
  /** Zielwort (Vorgabe). */
  target: Txt;
  /** Weitere Zielwörter zum Antippen. */
  more: Txt[];
  has: (w: readonly string[], lang: Lang) => boolean;
  /** Ein Satz zur Sprache. */
  about: Txt;
  /** Bildschlüssel der Kachel. */
  picture: string;
}

const same = (s: string): Txt => ({ de: s, en: s });
const count = (w: readonly string[], c: string) => w.filter((x) => x === c).length;

export const balanced = (w: readonly string[], open = '(', close = ')'): boolean => {
  let depth = 0;
  for (const c of w) {
    depth += c === open ? 1 : c === close ? -1 : NaN;
    if (depth < 0 || Number.isNaN(depth)) return false;
  }
  return depth === 0;
};

/** Rechenausdruck mit a, +, *, Klammern (ohne Vorzeichen). */
export function isExpression(w: readonly string[]): boolean {
  let i = 0;
  const factor = (): boolean => {
    if (w[i] === 'a') {
      i++;
      return true;
    }
    if (w[i] !== '(') return false;
    i++;
    if (!sum() || w[i] !== ')') return false;
    i++;
    return true;
  };
  const sum = (): boolean => {
    if (!factor()) return false;
    while (w[i] === '+' || w[i] === '*') {
      i++;
      if (!factor()) return false;
    }
    return true;
  };
  return sum() && i === w.length;
}

interface Words {
  art: string[];
  noun: string[];
  verb: string[];
  adv: string[];
}
export const SENTENCE_WORDS: Record<Lang, Words> = {
  de: { art: ['der', 'ein'], noun: ['Igel', 'Hund', 'Biber'], verb: ['schläft', 'läuft'], adv: ['gern', 'oft'] },
  en: { art: ['the', 'a'], noun: ['dog', 'fox', 'beaver'], verb: ['sleeps', 'runs'], adv: ['well', 'often'] },
};

/** Satz = Artikel Nomen Verb [Adverb]. */
function sentenceGrammar(lang: Lang): Grammar {
  const w = SENTENCE_WORDS[lang];
  const [S, NP, VP, Art, N, V, Adv] = lang === 'de' ? ['Satz', 'NG', 'VG', 'Art', 'N', 'V', 'Adv'] : ['Sentence', 'NP', 'VP', 'Art', 'N', 'V', 'Adv'];
  const rules: Rule[] = [
    { l: [S!], r: [NP!, VP!] },
    { l: [NP!], r: [Art!, N!] },
    { l: [VP!], r: [V!] },
    { l: [VP!], r: [V!, Adv!] },
    ...w.art.map((a) => ({ l: [Art!], r: [a] })),
    ...w.noun.map((a) => ({ l: [N!], r: [a] })),
    ...w.verb.map((a) => ({ l: [V!], r: [a] })),
    ...w.adv.map((a) => ({ l: [Adv!], r: [a] })),
  ];
  return makeGrammar(rules, S!, [NP!, VP!, Art!, N!, V!, Adv!]);
}

export function sentenceHas(w: readonly string[], lang: Lang): boolean {
  const d = SENTENCE_WORDS[lang];
  return (w.length === 3 || w.length === 4) && d.art.includes(w[0]!) && d.noun.includes(w[1]!) && d.verb.includes(w[2]!) && (w.length === 3 || d.adv.includes(w[3]!));
}

const g = (list: string[], start = 'S') => () => grammarOf(list, start);

export const GRAMMARS: readonly GrammarDef[] = [
  {
    id: 'anbn',
    title: txt('aⁿbⁿ: erst a, dann gleich viele b', 'aⁿbⁿ: first a, then equally many b'),
    grammar: g(['S>aSb', 'S>']),
    target: same('aaabbb'),
    more: [same('ab'), same('aabb'), same('aaaabbbb')],
    has: (w) => {
      const n = w.length / 2;
      return Number.isInteger(n) && w.every((c, i) => c === (i < n ? 'a' : 'b'));
    },
    about: txt('Gleich viele a und b, alle a zuerst. Das kann kein endlicher Automat prüfen.', 'As many a as b, all a first. No finite automaton can check that.'),
    picture: 'bloecke',
  },
  {
    id: 'klammern',
    title: txt('Klammern richtig gesetzt', 'Correctly nested brackets'),
    grammar: g(['S>(S)S', 'S>']),
    target: same('(()())'),
    more: [same('()'), same('()()'), same('((()))')],
    has: (w) => balanced(w),
    about: txt('Zu jeder öffnenden Klammer gehört eine schließende, in der richtigen Reihenfolge.', 'Every opening bracket has a closing one, in the right order.'),
    picture: 'matrjoschka',
  },
  {
    id: 'palindrom',
    title: txt('Palindrome über a und b', 'Palindromes over a and b'),
    grammar: g(['S>aSa', 'S>bSb', 'S>a', 'S>b', 'S>']),
    target: same('abba'),
    more: [same('a'), same('aba'), same('baaab')],
    has: (w) => w.every((c) => c === 'a' || c === 'b') && w.join('') === [...w].reverse().join(''),
    about: txt('Vorwärts und rückwärts gleich.', 'The same forwards and backwards.'),
    picture: 'spiegel',
  },
  {
    id: 'astarbstar',
    title: txt('erst a, dann b (regulär)', 'first a, then b (regular)'),
    grammar: g(['S>aS', 'S>bB', 'S>', 'B>bB', 'B>']),
    target: same('aabbb'),
    more: [same('a'), same('bb'), same('aaab')],
    has: (w) => w.join('').split('').every((c, i, a) => (c === 'a' || c === 'b') && !(c === 'a' && a.slice(0, i).includes('b'))),
    about: txt('Beliebig viele a, danach beliebig viele b.', 'Any number of a, then any number of b.'),
    picture: 'dominos',
  },
  {
    id: 'bezeichner',
    title: txt('Bezeichner (mit a, b, 1)', 'Identifiers (with a, b, 1)'),
    grammar: g(['S>aR', 'S>bR', 'R>aR', 'R>bR', 'R>1R', 'R>']),
    target: same('a1b'),
    more: [same('b'), same('ab1'), same('b11a')],
    has: (w) => w.length >= 1 && (w[0] === 'a' || w[0] === 'b') && w.every((c) => c === 'a' || c === 'b' || c === '1'),
    about: txt('Ein Name beginnt mit einem Buchstaben, danach Buchstaben oder Ziffern.', 'A name starts with a letter, then letters or digits follow.'),
    picture: 'etiketten',
  },
  {
    id: 'term',
    title: txt('Rechenterme (eindeutig)', 'Arithmetic terms (unambiguous)'),
    grammar: g(['E>E+T', 'E>T', 'T>T*F', 'T>F', 'F>(E)', 'F>a'], 'E'),
    target: same('a+a*a'),
    more: [same('a*a+a'), same('(a+a)*a'), same('a+a+a')],
    has: isExpression,
    about: txt('Punkt vor Strich ist in die Grammatik eingebaut: E, T und F.', 'Multiplication before addition is built into the grammar: E, T and F.'),
    picture: 'taschenrechner',
  },
  {
    id: 'mehrdeutig',
    title: txt('Rechenterme (mehrdeutig)', 'Arithmetic terms (ambiguous)'),
    grammar: g(['E>E+E', 'E>E*E', 'E>(E)', 'E>a'], 'E'),
    target: same('a+a*a'),
    more: [same('a+a+a'), same('a*(a+a)'), same('a*a+a')],
    has: isExpression,
    about: txt('Ein Wort, aber mehrere Ableitungsbäume: Die Grammatik ist mehrdeutig.', 'One word but several derivation trees: the grammar is ambiguous.'),
    picture: 'taschenrechner',
  },
  {
    id: 'satz',
    title: txt('Satzbau', 'Sentences'),
    grammar: sentenceGrammar,
    target: txt('ein Igel schläft gern', 'a fox sleeps well'),
    more: [txt('der Hund läuft', 'the dog runs'), txt('der Biber läuft oft', 'a beaver runs often')],
    has: sentenceHas,
    about: txt('Auch Sätze entstehen aus Regeln. Hier sind die Terminale ganze Wörter.', 'Sentences also come from rules. Here the terminals are whole words.'),
    picture: 'satzkarten',
  },
  {
    id: 'abc',
    title: txt('aⁿbⁿcⁿ (Typ 1)', 'aⁿbⁿcⁿ (type 1)'),
    grammar: () => grammarOf(['S>aSBC', 'S>aBC', 'CB>BC', 'aB>ab', 'bB>bb', 'bC>bc', 'cC>cc']),
    target: same('aabbcc'),
    more: [same('abc'), same('aaabbbccc')],
    has: (w) => {
      const n = w.length / 3;
      return n >= 1 && Number.isInteger(n) && w.every((c, i) => c === (i < n ? 'a' : i < 2 * n ? 'b' : 'c'));
    },
    about: txt('Gleich viele a, b und c. Links stehen auch mehrere Zeichen: kontextsensitiv.', 'Equally many a, b and c. Left sides have several symbols: context-sensitive.'),
    picture: 'murmeln',
  },
];

export const grammarById = (id: string): GrammarDef => GRAMMARS.find((x) => x.id === id) ?? GRAMMARS[0]!;

/** Kleinste Zahl (für Tests): wie oft ein Zeichen vorkommt. */
export const countSymbol = count;
