/**
 * Übungsaufgaben: 15 Arten, die ersten sieben auf dem Grundniveau, die
 * anderen auf erhöhtem Niveau. Grammatiken und Wörter wechseln mit der
 * Aufgabennummer (reproduzierbar); jede Lösung kommt aus der Rechenlogik.
 */
import { seededRandom } from '../../../sim-core';
import { automatonOf, grammarFromAutomaton, regularById, type Automaton, type RegularId } from './automata';
import { LANGUAGES, TYPE_NAMES, languageById } from './chomsky';
import { diagramById, type DiagramId } from './diagrams';
import { grammarById, type GrammarId } from './grammars';
import {
  applyStep,
  bracketed,
  derive,
  encodeSteps,
  evaluate,
  grammarOf,
  grammarType,
  isWord,
  joinSymbols,
  leaves,
  makeDeriver,
  moves,
  parseTrees,
  shortestSteps,
  tokenize,
  treeOf,
  txt,
  wordsUpTo,
  type Grammar,
  type Node,
  type Txt,
} from './model';
import { compile, matchesRegex, parseRegex, runNfa } from './regex';

export const TASK_COUNT = 15;
export const BASIC_COUNT = 7;

export interface TaskShow {
  /** Regeln als Zeilen. */
  rules?: string[];
  /** Ein Automat (Zustandsdiagramm). */
  automaton?: Automaton;
  /** Ein Ableitungsbaum. */
  tree?: Node;
  /** Ein regulärer Ausdruck. */
  regex?: string;
  /** Ein Syntaxdiagramm. */
  diagram?: DiagramId;
}

export interface GrTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Eingaben. */
  options: Txt[] | null;
  /** Art der Eingabe, wenn es keine Auswahl gibt. */
  input: 'number' | 'word' | null;
  mono?: boolean;
  /** Index der richtigen Antwort bzw. gesuchte Zahl. */
  answer: number;
  /** Prüfung einer Worteingabe. */
  test: ((w: string) => boolean) | null;
  /** Ein richtiges Beispiel (für Worteingaben). */
  example: string;
  solution: Txt;
  show: TaskShow;
  picture: string;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. Doppelte fallen weg. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const same = (s: string): Txt => txt(s, s);
const pick = <T>(list: readonly T[], rand: () => number): T => list[Math.floor(rand() * list.length)]!;
const eps = (w: string) => w || 'ε';

/** Regeln zusammengefasst: „S → aSb | ε“. */
export function rulesText(g: Grammar): string[] {
  const by = new Map<string, string[]>();
  for (const r of g.rules) {
    const key = joinSymbols(g, r.l);
    by.set(key, [...(by.get(key) ?? []), joinSymbols(g, r.r)]);
  }
  return [...by].map(([l, rs]) => `${l} → ${rs.join(' | ')}`);
}

/** Ableitung als Text: S ⇒ aSb ⇒ ab. */
export function derivationText(g: Grammar, code: string): string {
  return derive(g, code)
    .forms.map((f) => joinSymbols(g, f))
    .join(' ⇒ ');
}

/** Zufällige Wörter über dem Alphabet, die nicht zur Sprache gehören. */
function nonWords(has: (w: string) => boolean, alphabet: string, near: string, rand: () => number, n: number): string[] {
  const out: string[] = [];
  const letters = [...alphabet];
  for (let i = 0; i < 400 && out.length < n; i++) {
    // Reicht eine Änderung nicht für genug falsche Wörter, wird ein falsches weiter abgewandelt
    const chars = [...(i >= 200 && out.length ? pick(out, rand) : near)];
    const at = Math.floor(rand() * (chars.length + 1));
    const change = Math.floor(rand() * 3);
    if (change === 0 && chars.length) chars.splice(Math.min(at, chars.length - 1), 1);
    else if (change === 1) chars.splice(at, 0, pick(letters, rand));
    else if (chars.length) chars[Math.min(at, chars.length - 1)] = pick(letters, rand);
    const w = chars.join('');
    if (w && !has(w) && !out.includes(w)) out.push(w);
  }
  return out;
}

const asHas = (id: GrammarId) => (w: string) => grammarById(id).has(tokenize(grammarById(id).grammar('de'), w), 'de');

/** Grammatiken mit einfachen Wörtern für die Aufgaben. */
const WORDS: { id: GrammarId; alphabet: string; words: string[] }[] = [
  { id: 'anbn', alphabet: 'ab', words: ['ab', 'aabb', 'aaabbb'] },
  { id: 'klammern', alphabet: '()', words: ['()()', '(())', '(()())', '()(())'] },
  { id: 'palindrom', alphabet: 'ab', words: ['abba', 'aba', 'bab', 'aaaa', 'abaaba'] },
  { id: 'astarbstar', alphabet: 'ab', words: ['aab', 'abbb', 'aabbb', 'bbb'] },
  { id: 'bezeichner', alphabet: 'ab1', words: ['a1b', 'ab1', 'b11', 'aab'] },
];

const REG_PAIRS: { regex: string; has: (w: string) => boolean; alphabet: string; desc: Txt; word: string }[] = [
  { regex: '(a|b)*abb', has: (w) => /^[ab]*abb$/.test(w), alphabet: 'ab', desc: txt('Wörter aus a und b, die auf abb enden', 'words of a and b that end in abb'), word: 'aabb' },
  { regex: 'a*b*', has: (w) => /^a*b*$/.test(w), alphabet: 'ab', desc: txt('erst beliebig viele a, dann beliebig viele b', 'first any number of a, then any number of b'), word: 'aabbb' },
  { regex: '(ab)*', has: (w) => /^(?:ab)*$/.test(w), alphabet: 'ab', desc: txt('beliebig oft ab hintereinander', 'ab repeated any number of times'), word: 'abab' },
  { regex: 'a+b?', has: (w) => /^a+b?$/.test(w), alphabet: 'ab', desc: txt('mindestens ein a, danach höchstens ein b', 'at least one a, then at most one b'), word: 'aaab' },
  { regex: '(a|b)(a|b)', has: (w) => /^[ab]{2}$/.test(w), alphabet: 'ab', desc: txt('alle Wörter der Länge 2 aus a und b', 'all words of length 2 over a and b'), word: 'ba' },
  { regex: '[a-z][0-9]*', has: (w) => /^[a-z][0-9]*$/.test(w), alphabet: 'ab1', desc: txt('ein Kleinbuchstabe, dann beliebig viele Ziffern', 'one lower-case letter followed by any number of digits'), word: 'a11' },
  { regex: 'b*(ab*ab*)*', has: (w) => /^[ab]*$/.test(w) && [...w].filter((c) => c === 'a').length % 2 === 0, alphabet: 'ab', desc: txt('Wörter aus a und b mit gerade vielen a', 'words of a and b with an even number of a'), word: 'abab' },
];

const TYPE_CASES: { rules: string[]; why: Txt }[] = [
  { rules: ['S>aS', 'S>b'], why: txt('Jede Regel hat die Form A → aB oder A → a: rechtslinear.', 'Every rule has the form A → aB or A → a: right-linear.') },
  { rules: ['S>Ab', 'A>Aa', 'A>a'], why: txt('Jede Regel hat die Form A → Ba oder A → a: linkslinear, also auch Typ 3.', 'Every rule has the form A → Ba or A → a: left-linear, also type 3.') },
  { rules: ['S>aSb', 'S>ab'], why: txt('Links steht immer genau ein Nichtterminal, rechts steht aber S zwischen zwei Zeichen: nicht regulär gebaut.', 'There is always one nonterminal on the left, but S stands between two symbols on the right: not regular in form.') },
  { rules: ['S>SS', 'S>(S)', 'S>()'], why: txt('Links genau ein Nichtterminal, rechts beliebig: kontextfrei.', 'One nonterminal on the left, anything on the right: context-free.') },
  { rules: ['S>aSBC', 'S>abC', 'CB>BC', 'bB>bb', 'bC>bc', 'cC>cc'], why: txt('Links stehen mehrere Zeichen, keine Regel macht die Satzform kürzer: kontextsensitiv.', 'Several symbols on the left and no rule shortens the sentential form: context-sensitive.') },
  { rules: ['S>aAb', 'aA>bAa', 'A>c'], why: txt('Links mehrere Zeichen, keine Regel verkürzt: kontextsensitiv.', 'Several symbols on the left, no rule shortens: context-sensitive.') },
  { rules: ['S>aSB', 'S>a', 'aB>a'], why: txt('Die Regel aB → a macht die Satzform kürzer. Das darf nur Typ 0.', 'The rule aB → a shortens the sentential form. Only type 0 allows that.') },
  { rules: ['S>ABS', 'S>a', 'AB>'], why: txt('AB → ε löscht zwei Zeichen: verkürzend, nur Typ 0.', 'AB → ε deletes two symbols: shortening, only type 0.') },
];

const DIAGRAM_CASES: DiagramId[] = ['name', 'zahl', 'schild', 'uhr'];

/** Aufgabe Nummer n. */
export function makeTask(n: number): GrTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 131 + kind * 17 + 3);
  rand();
  const base: GrTask = {
    n: nn,
    kind,
    level: kind <= BASIC_COUNT ? 'basic' : 'advanced',
    question: same(''),
    options: null,
    input: null,
    answer: 0,
    test: null,
    example: '',
    solution: same(''),
    show: {},
    picture: 'klemmbrett',
  };
  const make = (t: Partial<GrTask>): GrTask => ({ ...base, ...t });

  if (kind === 1) {
    const e = WORDS[(round + Math.floor(rand() * WORDS.length)) % WORDS.length]!;
    const g = grammarById(e.id).grammar('de');
    const good = pick(e.words, rand);
    const bad = nonWords(asHas(e.id), e.alphabet, good, rand, 3);
    const code = encodeSteps(shortestSteps(g, [g.start], tokenize(g, good))!);
    return make({
      question: txt('Welches dieser Wörter kann man mit der Grammatik ableiten?', 'Which of these words can be derived from the grammar?'),
      ...choice([good, ...bad].map(same), rand),
      mono: true,
      show: { rules: rulesText(g) },
      solution: txt(`${good} lässt sich ableiten: ${derivationText(g, code)}. Die anderen Wörter nicht.`, `${good} can be derived: ${derivationText(g, code)}. The others cannot.`),
      picture: grammarById(e.id).picture,
    });
  }
  if (kind === 2) {
    const e = WORDS[Math.floor(rand() * 3)]!;
    const g = grammarById(e.id).grammar('de');
    const word = pick(e.words, rand);
    const steps = shortestSteps(g, [g.start], tokenize(g, word))!;
    return make({
      question: txt(`Wie viele Ableitungsschritte braucht man für das Wort ${word}?`, `How many derivation steps does the word ${word} need?`),
      input: 'number',
      answer: steps.length,
      show: { rules: rulesText(g) },
      solution: txt(`${steps.length === 1 ? '1 Schritt' : `${steps.length} Schritte`}: ${derivationText(g, encodeSteps(steps))}.`, `${steps.length === 1 ? '1 step' : `${steps.length} steps`}: ${derivationText(g, encodeSteps(steps))}.`),
      picture: 'wuerfel',
    });
  }
  if (kind === 3) {
    const g = grammarById('term').grammar('de');
    const target = pick(['a+a*a', 'a*a+a', '(a+a)*a', 'a+(a*a)'], rand);
    const steps = shortestSteps(g, [g.start], tokenize(g, target))!;
    const at = 1 + Math.floor(rand() * (steps.length - 2));
    const d = derive(g, encodeSteps(steps.slice(0, at)));
    const form = d.forms[d.forms.length - 1]!;
    const step = steps[at]!;
    const rule = g.rules[step.rule]!;
    const next = applyStep(form, rule, step.pos);
    const others = moves(g, form)
      .map((m) => applyStep(form, g.rules[m.rule]!, m.pos).join(''))
      .concat(moves(g, next).map((m) => applyStep(next, g.rules[m.rule]!, m.pos).join('')));
    return make({
      question: txt(
        `In der Satzform ${form.join('')} wird die Regel ${rule.l.join('')} → ${rule.r.join('') || 'ε'} auf das linke passende Zeichen angewendet. Was entsteht?`,
        `In the sentential form ${form.join('')} the rule ${rule.l.join('')} → ${rule.r.join('') || 'ε'} is applied to the leftmost matching symbol. What results?`,
      ),
      ...choice([next.join(''), ...shuffle(others.filter((o) => o !== next.join('')), rand)].map(same), rand),
      mono: true,
      show: { rules: rulesText(g) },
      solution: txt(`${form.join('')} ⇒ ${next.join('')}: Nur das erste ${rule.l.join('')} wird ersetzt.`, `${form.join('')} ⇒ ${next.join('')}: only the first ${rule.l.join('')} is replaced.`),
      picture: 'tauschen',
    });
  }
  if (kind === 4) {
    const cases = [
      { id: 'anbn' as const, len: 4 + 2 * (round % 2) },
      { id: 'palindrom' as const, len: 5 },
      { id: 'klammern' as const, len: 6 },
      { id: 'bezeichner' as const, len: 4 },
    ];
    const c = cases[(round + Math.floor(rand() * 4)) % cases.length]!;
    const g = grammarById(c.id).grammar('de');
    const list = wordsUpTo(g, c.len).filter((w) => w.length === c.len);
    const example = pick(list, rand);
    return make({
      question: txt(`Gib ein Wort mit genau ${c.len} Zeichen ein, das die Grammatik erzeugt.`, `Enter a word with exactly ${c.len} symbols that the grammar generates.`),
      input: 'word',
      test: (w) => w.length === c.len && asHas(c.id)(w),
      example,
      show: { rules: rulesText(g) },
      solution:
        list.length === 1
          ? txt(`${example} ist das einzige Wort mit ${c.len} Zeichen, das diese Grammatik erzeugt.`, `${example} is the only word with ${c.len} symbols that this grammar generates.`)
          : txt(`Zum Beispiel ${example}. Es gibt ${list.length} richtige Wörter mit ${c.len} Zeichen.`, `For example ${example}. There are ${list.length} correct words with ${c.len} symbols.`),
      picture: 'nudeln',
    });
  }
  if (kind === 5) {
    const d = diagramById(DIAGRAM_CASES[(round + Math.floor(rand() * 4)) % 4]!);
    const good = pick(d.good, rand);
    const has = (w: string) => matchesRegex(d.ast, w);
    const bad = shuffle(d.bad, rand).concat(nonWords(has, d.id === 'uhr' ? '0123:' : d.id === 'zahl' ? '01,-' : 'AB1-_', good, rand, 3));
    return make({
      question: txt('Welches Wort führt durch das Syntaxdiagramm bis zum Ende?', 'Which word can travel through the syntax diagram to the end?'),
      ...choice([good, ...bad.filter((w) => !has(w))].map(same), rand),
      mono: true,
      show: { diagram: d.id },
      solution: txt(`${good} passt: Jedes Zeichen findet ein Feld, und am Ende kann man aus dem Diagramm hinaus.`, `${good} fits: every character finds a box, and at the end you can leave the diagram.`),
      picture: d.picture,
    });
  }
  if (kind === 6) {
    const e = REG_PAIRS[(round + Math.floor(rand() * REG_PAIRS.length)) % REG_PAIRS.length]!;
    const good = e.word;
    const bad = nonWords(e.has, e.alphabet, good, rand, 3);
    return make({
      question: txt(`Welches Wort passt auf den regulären Ausdruck ${e.regex}?`, `Which word matches the regular expression ${e.regex}?`),
      ...choice([good, ...bad].map(same), rand),
      mono: true,
      show: { regex: e.regex },
      solution: txt(`${good} passt auf ${e.regex} (${e.desc.de}).`, `${good} matches ${e.regex} (${e.desc.en}).`),
      picture: 'sieb',
    });
  }
  if (kind === 7) {
    const e = WORDS[(round + Math.floor(rand() * 3)) % 3]!;
    const g = grammarById(e.id).grammar('de');
    const word = pick(e.words, rand);
    const steps = shortestSteps(g, [g.start], tokenize(g, word))!;
    const tree = treeOf(g, steps);
    return make({
      question: txt('Welches Wort steht an den Blättern dieses Ableitungsbaums (von links nach rechts)? ε zählt nicht.', 'Which word do the leaves of this derivation tree spell (from left to right)? ε does not count.'),
      input: 'word',
      test: (w) => w === leaves(tree).join(''),
      example: word,
      show: { tree },
      solution: txt(`Die Blätter von links nach rechts ergeben ${word}.`, `Reading the leaves from left to right gives ${word}.`),
      picture: 'baum',
    });
  }
  if (kind === 8) {
    const c = TYPE_CASES[(round * 3 + Math.floor(rand() * TYPE_CASES.length)) % TYPE_CASES.length]!;
    const g = grammarOf(c.rules);
    const type = grammarType(g);
    return make({
      question: txt('Von welchem Typ ist diese Grammatik? Gib die höchste passende Nummer ein (0, 1, 2 oder 3).', 'What type is this grammar? Enter the highest number that fits (0, 1, 2 or 3).'),
      input: 'number',
      answer: type,
      show: { rules: rulesText(g) },
      solution: txt(`${TYPE_NAMES[type].de}. ${c.why.de}`, `${TYPE_NAMES[type].en}. ${c.why.en}`),
      picture: 'ordner',
    });
  }
  if (kind === 9) {
    const list = LANGUAGES.filter((l) => l.id !== 'halt');
    const l = list[(round + Math.floor(rand() * list.length)) % list.length]!;
    return make({
      question: txt(`Welchen Typ hat die Sprache ${l.set.de}? Gemeint ist der engste Typ der Sprache.`, `What is the type of the language ${l.set.en}? Meaning the narrowest type of the language.`),
      ...choice([TYPE_NAMES[l.type], ...[3, 2, 1, 0].filter((t) => t !== l.type).map((t) => TYPE_NAMES[t as 0 | 1 | 2 | 3])], rand),
      solution: txt(`${TYPE_NAMES[l.type].de}. ${l.why.de}`, `${TYPE_NAMES[l.type].en}. ${l.why.en}`),
      picture: languageById(l.id).picture,
    });
  }
  if (kind === 10) {
    const g = grammarById('mehrdeutig').grammar('de');
    const word = pick(['a+a*a', 'a*a+a', 'a+a+a', 'a*a*a', 'a+a*a+a', 'a*(a+a)'], rand);
    const trees = parseTrees(g, tokenize(g, word), 30);
    return make({
      question: txt(`Wie viele verschiedene Ableitungsbäume hat ${word} in dieser Grammatik?`, `How many different derivation trees does ${word} have in this grammar?`),
      input: 'number',
      answer: trees.length,
      show: { rules: rulesText(g) },
      solution: txt(`${trees.length}: ${trees.map((t) => bracketed(t)).join(', ')}.`, `${trees.length}: ${trees.map((t) => bracketed(t)).join(', ')}.`),
      picture: 'taschenrechner',
    });
  }
  if (kind === 11) {
    const ids: RegularId[] = ['endet-ab', 'gerade', 'astarbstar', 'name', 'a-plus-b', 'dreier'];
    const r = regularById(ids[(round + Math.floor(rand() * ids.length)) % ids.length]!);
    const a = automatonOf(r.grammar, r.at);
    const right = rulesText(grammarFromAutomaton(a)).join('; ');
    const wrong = shuffle(ids.filter((i) => i !== r.id), rand).map((i) => {
      const o = regularById(i);
      return rulesText(grammarFromAutomaton(automatonOf(o.grammar, o.at))).join('; ');
    });
    // Der Zusatzzustand E hat kein Nichtterminal: Der Pfeil dorthin beendet das Wort
    const end = a.names.includes('E') ? txt(' Führt der Pfeil in den Endzustand E, aus dem nichts weitergeht, bleibt nur A → x.', ' If the arrow leads into the accepting state E, which has no way on, only A → x remains.') : same('');
    return make({
      question: txt('Welche Grammatik gehört zu diesem Automaten? (S ist q0, die weiteren Zustände stehen unter dem Kreis.)', 'Which grammar belongs to this automaton? (S is q0, the other names are under the circles.)'),
      ...choice([right, ...wrong].map(same), rand),
      mono: true,
      show: { automaton: a },
      solution: txt(`${right}. Jeder Pfeil A –x→ B wird zur Regel A → xB, jeder Endzustand A zur Regel A → ε.${end.de}`, `${right}. Each arrow A –x→ B becomes the rule A → xB, each accepting state A the rule A → ε.${end.en}`),
      picture: 'weiche',
    });
  }
  if (kind === 12) {
    const e = REG_PAIRS[(round * 2 + Math.floor(rand() * REG_PAIRS.length)) % REG_PAIRS.length]!;
    const others = shuffle(REG_PAIRS.filter((x) => x !== e), rand).map((x) => x.regex);
    return make({
      question: txt(`Welcher reguläre Ausdruck beschreibt genau die Wörter: ${e.desc.de}?`, `Which regular expression describes exactly: ${e.desc.en}?`),
      ...choice([e.regex, ...others].map(same), rand),
      mono: true,
      solution: txt(`${e.regex} beschreibt ${e.desc.de}.`, `${e.regex} describes ${e.desc.en}.`),
      picture: 'schluessel',
    });
  }
  if (kind === 13) {
    const pairs = [
      { a: 'a*b*', b: '(ab)*', example: 'a' },
      { a: '(a|b)*', b: 'a*b*', example: 'ba' },
      { a: '(a|b)*abb', b: 'a*b*', example: 'ababb' },
      { a: 'a+b?', b: 'a*b', example: 'a' },
    ];
    const p = pairs[(round + Math.floor(rand() * pairs.length)) % pairs.length]!;
    const [x, y] = [parseRegex(p.a).ast!, parseRegex(p.b).ast!];
    return make({
      question: txt(`Gib ein Wort ein, das auf ${p.a} passt, aber nicht auf ${p.b}.`, `Enter a word that matches ${p.a} but not ${p.b}.`),
      input: 'word',
      test: (w) => matchesRegex(x, w) && !matchesRegex(y, w),
      example: p.example,
      show: { regex: p.a },
      solution: txt(`Zum Beispiel ${p.example}: ${p.a} passt, ${p.b} nicht.`, `For example ${p.example}: ${p.a} matches, ${p.b} does not.`),
      picture: 'sieb',
    });
  }
  if (kind === 14) {
    const g = grammarById('mehrdeutig').grammar('de');
    const word = pick(['a+a*a', 'a*a+a'], rand);
    const value = 2 + Math.floor(rand() * 4);
    const trees = parseTrees(g, tokenize(g, word), 4);
    const tree = trees[Math.floor(rand() * trees.length)]!;
    const result = evaluate(tree, value);
    const other = trees.map((t) => `${bracketed(t)} = ${evaluate(t, value)}`).join(', ');
    return make({
      question: txt(`Für a = ${value}: Welches Ergebnis rechnet dieser Ableitungsbaum aus?`, `For a = ${value}: what result does this derivation tree compute?`),
      input: 'number',
      answer: result,
      show: { tree },
      solution: txt(`${bracketed(tree)} = ${result}. Beide Bäume: ${other}.`, `${bracketed(tree)} = ${result}. Both trees: ${other}.`),
      picture: 'taschenrechner',
    });
  }
  const pairs = ['a*b*', '(ab)*', 'a*b+', '(a|b)*'];
  const rx = pick(pairs, rand);
  const ast = parseRegex(rx).ast!;
  const lang = asHas('anbn');
  const inside = (w: string) => w === '' || lang(w);
  const list = ['a', 'b', 'aab', 'abb', 'ba', 'abab', 'aaabb', 'ab', 'aaab'].filter((w) => matchesRegex(ast, w) && !inside(w));
  return make({
    question: txt(`Zeige, dass ${rx} nicht die Sprache aⁿbⁿ beschreibt: Gib ein Wort ein, das auf den Ausdruck passt, aber nicht zu aⁿbⁿ gehört.`, `Show that ${rx} does not describe aⁿbⁿ: enter a word that matches the expression but is not in aⁿbⁿ.`),
    input: 'word',
    test: (w) => matchesRegex(ast, w) && !inside(w),
    example: list[0] ?? 'a',
    show: { regex: rx },
    solution: txt(`Zum Beispiel ${eps(list[0] ?? 'a')}. Kein regulärer Ausdruck beschreibt genau aⁿbⁿ.`, `For example ${eps(list[0] ?? 'a')}. No regular expression describes exactly aⁿbⁿ.`),
    picture: 'bloecke',
  });
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: GrTask, answer: string): Verdict {
  const s = answer.trim();
  if (task.options || task.input === 'number') {
    if (!/^\d{1,5}$/.test(s)) return 'invalid';
    const v = Number(s);
    if (task.options) {
      if (v < 1 || v > task.options.length) return 'invalid';
      return v - 1 === task.answer ? 'ok' : 'wrong';
    }
    return v === task.answer ? 'ok' : 'wrong';
  }
  if (!s) return 'invalid';
  const w = s === 'ε' ? '' : s.replace(/\s+/g, '');
  return task.test!(w) ? 'ok' : 'wrong';
}

/** Für Tests und Vorschau: Satz aus Grammatiken der Beispiele. */
export const isCfWord = (g: Grammar, w: string): boolean => isWord(g, tokenize(g, w)) && makeDeriver(g, tokenize(g, w)).can([g.start]) === 'yes';
/** Läuft der Ausdruck auf dem Wort (für Tests)? */
export const acceptsText = (rx: string, w: string): boolean => runNfa(compile(parseRegex(rx).ast!), w).accepted;
