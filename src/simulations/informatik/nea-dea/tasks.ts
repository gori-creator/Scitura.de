/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Automaten und Wörter wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { seededRandom } from '../../../sim-core';
import { words } from '../../../sim-core/info';
import {
  acceptMask,
  acceptsNfa,
  bit,
  closure,
  countPaths,
  decodeNfa,
  example,
  has,
  hasEps,
  members,
  runNfa,
  setText,
  size,
  stepSet,
  subsets,
  txt,
  wordText,
  type Mask,
  type Nfa,
  type Txt,
} from './model';
import { power } from './scene-compare';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface NeaTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Diagramm neben der Aufgabe. */
  show: Nfa | null;
  /** Bild zur Aufgabe. */
  picture: ImageKey;
}

const same = (s: string): Txt => txt(s, s);

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. Doppelte fallen weg, höchstens vier. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const word = (rand: () => number, len: number) => Array.from({ length: len }, () => (rand() < 0.5 ? 'a' : 'b')).join('');

const B32 = '0123456789abcdefghijklmnopqrstuv';

/** Zufälliger NEA mit `count` Zuständen; mit `eps` auch mit ε-Pfeilen. */
export function randomNfa(rand: () => number, count: number, eps = false): Nfa {
  const set = () => {
    let m = 0;
    for (let q = 0; q < count; q++) if (rand() < 0.28) m |= bit(q);
    return m;
  };
  const rows = Array.from({ length: count }, (_, q) => {
    let e = 0;
    // ε-Pfeile nur vorwärts: so bleibt das Diagramm übersichtlich
    if (eps && q < count - 1 && rand() < (q === 0 ? 0.9 : 0.35)) e = bit(int(rand, q + 1, count - 1));
    return `${B32[set()]}${B32[set()]}${B32[e]}`;
  });
  const accept = bit(count > 1 ? int(rand, 1, count - 1) : 0);
  return decodeNfa(`${count}${B32[accept]}${rows.join('')}`)!;
}

type Spot = { x: number; y: number };

/** Kreuzen sich die Strecken a–b und c–d (ohne gemeinsame Enden)? */
function cross(a: Spot, b: Spot, c: Spot, d: Spot): boolean {
  const side = (p: Spot, q: Spot, r: Spot) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/** Zahl der Kreuzungen zwischen den Verbindungen verschiedener Zustände (als gerade Strecken). */
export function crossings(n: Nfa): number {
  const pairs: [number, number][] = [];
  n.states.forEach((_, p) =>
    n.states.forEach((__, q) => {
      const linked = (a: number, b: number) => has(n.delta[a]!.reduce((m, x) => m | x, n.eps[a]!), b);
      if (p < q && (linked(p, q) || linked(q, p))) pairs.push([p, q]);
    }),
  );
  let count = 0;
  pairs.forEach(([a, b], i) =>
    pairs.slice(i + 1).forEach(([c, d]) => {
      if (a !== c && a !== d && b !== c && b !== d && cross(n.states[a]!, n.states[b]!, n.states[c]!, n.states[d]!)) count++;
    }),
  );
  return count;
}

const permutations = <T>(items: readonly T[]): T[][] => (items.length < 2 ? [[...items]] : items.flatMap((x, i) => permutations(items.filter((_, j) => j !== i)).map((rest) => [x, ...rest])));

/** Verteilt die Zustände so auf die festen Plätze, dass möglichst wenige Pfeile kreuzen; q0 bleibt möglichst links. */
export function tidy(n: Nfa): Nfa {
  const spots = n.states.map(({ x, y }) => ({ x, y }));
  let best = n;
  let score = Infinity;
  for (const order of permutations(spots)) {
    const next = { ...n, states: n.states.map((s, q) => ({ ...s, ...order[q]! })) };
    const value = crossings(next) * 1000 + order[n.start]!.x;
    if (value < score) {
      score = value;
      best = next;
    }
  }
  return best;
}

/** Würfelt, bis die Bedingung erfüllt ist (mit sicherem Ausweg). */
function find(rand: () => number, count: number, ok: (n: Nfa) => boolean, eps = false): Nfa {
  for (let i = 0; i < 4000; i++) {
    const n = randomNfa(rand, count, eps);
    if (!ok(n)) continue;
    const drawn = tidy(n);
    if (!crossings(drawn)) return drawn;
  }
  return example('ab').nfa;
}

/** Jeder Zustand erreichbar, mindestens ein echter Zweig, Sprache weder leer noch alles. */
function interesting(n: Nfa): boolean {
  const s = subsets(n);
  if (s.sets.reduce((a, m) => a | m, 0) !== (1 << n.states.length) - 1) return false;
  if (!n.delta.some((row) => row.some((m) => size(m) > 1))) return false;
  // Höchstens fünf Verbindungen zwischen verschiedenen Zuständen, damit das Diagramm lesbar bleibt
  const pairs = n.states.reduce((sum, _, q) => sum + size((n.delta[q]![0]! | n.delta[q]![1]! | n.eps[q]!) & ~bit(q)), 0);
  if (pairs > 5) return false;
  const all = words(n.alphabet, 4);
  const good = all.filter((w) => acceptsNfa(n, w)).length;
  return good >= 3 && good <= all.length - 6;
}

/** Weg der aktiven Mengen als Text: {q0} –a→ {q0, q1}. */
export function setPath(n: Nfa, w: string): string {
  const r = runNfa(n, w);
  return [...w].reduce((s, c, i) => `${s} –${c}→ ${setText(r.sets[i + 1]!)}`, setText(r.sets[0]!));
}

const STATEMENTS: readonly { right: Txt; why: Txt }[] = [
  { right: txt('Ein NEA akzeptiert ein Wort, wenn mindestens ein Weg in einem Endzustand endet.', 'An NFA accepts a word if at least one path ends in an accepting state.'), why: txt('Ein gescheiterter Weg zählt nicht, solange ein anderer zum Ziel führt.', 'A failed path does not count as long as another one succeeds.') },
  { right: txt('Zu jedem NEA gibt es einen DEA, der dieselbe Sprache erkennt.', 'For every NFA there is a DFA recognising the same language.'), why: txt('Die Powerset Construction baut ihn: Jeder DEA-Zustand ist eine Menge von NEA-Zuständen.', 'The powerset construction builds it: every DFA state is a set of NFA states.') },
  { right: txt('Ein NEA darf zu einem Zeichen mehrere Pfeile oder gar keinen haben.', 'An NFA may have several arrows or none at all for a symbol.'), why: txt('Gerade das unterscheidet ihn vom DEA.', 'That is exactly what distinguishes it from a DFA.') },
  { right: txt('Der DEA zu einem NEA mit 3 Zuständen hat höchstens 8 erreichbare Zustände.', 'The DFA for an NFA with 3 states has at most 8 reachable states.'), why: txt('Mehr als 2³ = 8 verschiedene Teilmengen gibt es nicht.', 'There are no more than 2³ = 8 different subsets.') },
  { right: txt('Jeder DEA ist auch ein NEA.', 'Every DFA is also an NFA.'), why: txt('Er nutzt die Freiheit nur nicht: Jede Zielmenge hat genau ein Element.', 'It just does not use the freedom: every set of targets has exactly one element.') },
];

const WRONG: readonly Txt[] = [
  txt('Ein NEA würfelt; dasselbe Wort kann einmal akzeptiert und einmal abgelehnt werden.', 'An NFA rolls dice; the same word may be accepted once and rejected the next time.'),
  txt('Ein NEA erkennt Sprachen, die kein DEA erkennen kann.', 'An NFA recognises languages that no DFA can recognise.'),
  txt('Scheitert ein Weg, so wird das Wort abgelehnt.', 'If one path fails, the word is rejected.'),
  txt('Der DEA hat immer genau 2ⁿ erreichbare Zustände.', 'The DFA always has exactly 2ⁿ reachable states.'),
  txt('Ein NEA akzeptiert nur, wenn alle Wege in einem Endzustand enden.', 'An NFA only accepts if all paths end in an accepting state.'),
  txt('Die leere Menge ist in der Powerset Construction ein Endzustand.', 'In the powerset construction the empty set is an accepting state.'),
];

/** Beschreibungen der Sprachen für Aufgabe 11. */
const LANGUAGES: readonly [string, number][] = [
  ['ab', 2],
  ['aba', 3],
  ['rand', 2],
  ['paar', 2],
  ['oder', 2],
  ['folge', 2],
  ['hinten', 2],
  ['hinten', 3],
];

/** Alle Mengen außer der richtigen, gemischt. */
const otherSets = (right: Mask, count: number, rand: () => number): Mask[] =>
  shuffle(Array.from({ length: 1 << count }, (_, m) => m).filter((m) => m !== right), rand);

const row = (n: Nfa, a: Mask, b: Mask): Txt => same(`a → ${setText(a)}, b → ${setText(b)}`);

export function makeTask(n: number): NeaTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(n * 7919 + 17);
  const level = kind <= 6 ? 'basic' : 'advanced';
  const base = { n, kind, level } as const;

  if (kind === 1) {
    const w = word(rand, int(rand, 2, 3));
    const nfa = find(rand, 3, (x) => interesting(x) && size(runNfa(x, w).sets[w.length]!) >= 2);
    const right = runNfa(nfa, w).sets[w.length]!;
    const c = choice([right, ...otherSets(right, 3, rand)].map((m) => same(setText(m))), rand);
    return {
      ...base,
      ...c,
      show: nfa,
      picture: 'faden',
      question: txt(`Welche Zustände sind nach dem Wort ${w} gleichzeitig aktiv?`, `Which states are active at the same time after the word ${w}?`),
      solution: txt(`Zeichen für Zeichen alle Ziele sammeln: ${setPath(nfa, w)}. Aktiv: ${setText(right)}.`, `Collect all targets symbol by symbol: ${setPath(nfa, w)}. Active: ${setText(right)}.`),
    };
  }

  if (kind === 2) {
    let good: string[] = [];
    let bad: string[] = [];
    const nfa = find(rand, 3, (x) => {
      const all = words(x.alphabet, 4).filter((w) => w.length >= 3);
      good = all.filter((w) => acceptsNfa(x, w));
      bad = all.filter((w) => !acceptsNfa(x, w));
      return interesting(x) && good.length >= 1 && bad.length >= 3;
    });
    const right = shuffle(good, rand)[0]!;
    const c = choice([right, ...shuffle(bad, rand)].map(same), rand);
    return {
      ...base,
      ...c,
      show: nfa,
      picture: 'labyrinth',
      question: txt('Welches dieser Wörter akzeptiert der NEA?', 'Which of these words does the NFA accept?'),
      solution: txt(`Nur ${right} hat einen Weg in einen Endzustand: ${setPath(nfa, right)}.`, `Only ${right} has a path into an accepting state: ${setPath(nfa, right)}.`),
    };
  }

  if (kind === 3) {
    const w = word(rand, 4);
    const nfa = find(rand, 3, (x) => {
      const p = countPaths(x, w);
      return interesting(x) && p.all >= 2 && p.all <= 9;
    });
    const p = countPaths(nfa, w);
    return {
      ...base,
      options: null,
      answer: p.all,
      show: nfa,
      picture: 'baum',
      question: txt(`Wie viele verschiedene Wege lesen das ganze Wort ${w}? Sackgassen zählen nicht.`, `How many different paths read the whole word ${w}? Dead ends do not count.`),
      solution: txt(
        `Wege, die bis zum Ende reichen: ${p.all}, davon im Endzustand: ${p.good}. Sackgassen unterwegs: ${p.dead}.`,
        `Paths reaching the end: ${p.all}, of these in an accepting state: ${p.good}. Dead ends on the way: ${p.dead}.`,
      ),
    };
  }

  if (kind === 4) {
    const c4 = rand() < 0.5 ? 'a' : 'b';
    let from = 0;
    const nfa = find(rand, 3, (x) => {
      const list = [0b011, 0b101, 0b110, 0b111].filter((m) => size(stepSet(x, m, c4)) >= 2);
      from = list[int(rand, 0, Math.max(0, list.length - 1))] ?? 0;
      return interesting(x) && !!from;
    });
    const right = stepSet(nfa, from, c4);
    const c = choice([right, ...otherSets(right, 3, rand)].map((m) => same(setText(m))), rand);
    const parts = members(from).map((q) => `q${q} → ${setText(stepSet(nfa, bit(q), c4))}`).join(', ');
    return {
      ...base,
      ...c,
      show: nfa,
      picture: 'gabelung',
      question: txt(`Der NEA ist in der Menge ${setText(from)} und liest ${c4}. Welche Menge entsteht?`, `The NFA is in the set ${setText(from)} and reads ${c4}. Which set results?`),
      solution: txt(`Alle Ziele vereinigen: ${parts}. Zusammen ${setText(right)}.`, `Unite all targets: ${parts}. Together ${setText(right)}.`),
    };
  }

  if (kind === 5) {
    const s = STATEMENTS[int(rand, 0, STATEMENTS.length - 1)]!;
    const c = choice([s.right, ...shuffle(WRONG, rand)], rand);
    return {
      ...base,
      ...c,
      show: null,
      picture: 'wuerfel',
      question: txt('Welche Aussage ist richtig?', 'Which statement is true?'),
      solution: txt(`Richtig: ${s.right.de} ${s.why.de}`, `True: ${s.right.en} ${s.why.en}`),
    };
  }

  if (kind === 6) {
    const nfa = find(rand, 3, interesting);
    const F = acceptMask(nfa);
    const all = shuffle(Array.from({ length: 8 }, (_, m) => m), rand);
    const right = all.find((m) => (m & F) !== 0)!;
    const c = choice([right, ...all.filter((m) => (m & F) === 0)].map((m) => same(setText(m))), rand);
    return {
      ...base,
      ...c,
      show: nfa,
      picture: 'stempel',
      question: txt('Welche dieser Mengen ist im DEA ein Endzustand?', 'Which of these sets is an accepting state of the DFA?'),
      solution: txt(`Endzustand ist jede Menge, die einen Endzustand des NEA enthält (hier ${setText(F)}): also ${setText(right)}.`, `A set is accepting if it contains an accepting state of the NFA (here ${setText(F)}): so ${setText(right)}.`),
    };
  }

  if (kind === 7) {
    const count = int(rand, 3, 4);
    const nfa = find(rand, count, (x) => {
      const s = subsets(x).sets.length;
      return interesting(x) && s >= 3 && s <= 8;
    });
    const s = subsets(nfa);
    const list = s.sets.map(setText).join(', ');
    return {
      ...base,
      options: null,
      answer: s.sets.length,
      show: nfa,
      picture: 'karten',
      question: txt('Wie viele erreichbare Zustände hat der DEA der Powerset Construction (∅ mitgezählt)?', 'How many reachable states does the DFA of the powerset construction have (counting ∅)?'),
      solution: txt(`Erreichbar sind ${s.sets.length} Mengen: ${list}.`, `${s.sets.length} sets are reachable: ${list}.`),
    };
  }

  if (kind === 8) {
    const tail = rand() < 0.6;
    const k = int(rand, 2, 7);
    const answer = 2 ** k;
    return {
      ...base,
      options: null,
      answer,
      show: null,
      picture: tail ? 'fernglas' : 'schluessel',
      question: tail
        ? txt(`Ein NEA mit ${k + 1} Zuständen prüft: Das ${k}. Zeichen von hinten ist a. Wie viele Zustände braucht der kleinste DEA?`, `An NFA with ${k + 1} states checks: symbol number ${k} from the end is a. How many states does the smallest DFA need?`)
        : txt(`Ein NEA hat ${k} Zustände. Wie viele Zustände kann der DEA der Powerset Construction höchstens haben?`, `An NFA has ${k} states. How many states can the DFA of the powerset construction have at most?`),
      solution: tail
        ? txt(`Der DEA muss sich die letzten ${k} Zeichen merken. Dafür gibt es ${power(k)} = ${answer} Möglichkeiten.`, `The DFA has to remember the last ${k} symbols. There are ${power(k)} = ${answer} possibilities.`)
        : txt(`Jeder DEA-Zustand ist eine Teilmenge. Eine Menge mit ${k} Elementen hat ${power(k)} = ${answer} Teilmengen.`, `Every DFA state is a subset. A set with ${k} elements has ${power(k)} = ${answer} subsets.`),
    };
  }

  if (kind === 9) {
    let at = 0;
    const nfa = find(rand, 3, (x) => {
      const list = subsets(x).sets.filter((m) => size(m) >= 2 && stepSet(x, m, 'a') !== stepSet(x, m, 'b'));
      at = list[int(rand, 0, Math.max(0, list.length - 1))] ?? 0;
      return interesting(x) && !!at;
    });
    const a = stepSet(nfa, at, 'a');
    const b = stepSet(nfa, at, 'b');
    const one = bit(members(at)[0]!);
    const wrong = [row(nfa, b, a), row(nfa, stepSet(nfa, one, 'a'), stepSet(nfa, one, 'b')), ...shuffle(Array.from({ length: 8 }, (_, m) => m), rand).flatMap((m) => [row(nfa, a, m), row(nfa, m, b)])];
    const c = choice([row(nfa, a, b), ...wrong], rand);
    return {
      ...base,
      ...c,
      show: nfa,
      picture: 'karten',
      question: txt(`Welche Tabellenzeile gehört zum DEA-Zustand ${setText(at)}?`, `Which table row belongs to the DFA state ${setText(at)}?`),
      solution: txt(`Für jedes Zeichen die Ziele aller Zustände aus ${setText(at)} vereinigen: a → ${setText(a)}, b → ${setText(b)}.`, `For each symbol unite the targets of all states in ${setText(at)}: a → ${setText(a)}, b → ${setText(b)}.`),
    };
  }

  if (kind === 10) {
    const count = 4;
    const q = int(rand, 0, 1);
    const nfa = find(rand, count, (x) => size(closure(x, bit(q))) >= 2 && hasEps(x) && subsets(x).sets.length >= 2 && x.delta.some((r) => r.some((m) => m !== 0)), true);
    const right = closure(nfa, bit(q));
    const c = choice([right, bit(q), ...otherSets(right, count, rand).filter((m) => m !== 0)].map((m) => same(setText(m))), rand);
    return {
      ...base,
      ...c,
      show: nfa,
      picture: 'wegweiser',
      question: txt(`Was ist die ε-Hülle von q${q}?`, `What is the ε-closure of q${q}?`),
      solution: txt(`q${q} selbst und alles, was nur über ε-Pfeile erreichbar ist: ${setText(right)}.`, `q${q} itself and everything reachable by ε-arrows only: ${setText(right)}.`),
    };
  }

  if (kind === 11) {
    const list = shuffle(LANGUAGES, rand);
    const i = int(rand, 0, list.length - 1);
    const [id, k] = list[i]!;
    const x = example(id, k);
    const others = list.filter((_, j) => j !== i).map(([o, m]) => example(o, m).rule);
    const c = choice([x.rule, ...others], rand);
    return {
      ...base,
      ...c,
      show: x.nfa,
      picture: 'lupe',
      question: txt('Welche Sprache erkennt dieser NEA?', 'Which language does this NFA recognise?'),
      solution: txt(`${x.rule.de} Beispiel: ${setPath(x.nfa, x.word)} (Wort ${x.word}).`, `${x.rule.en} Example: ${setPath(x.nfa, x.word)} (word ${x.word}).`),
    };
  }

  // Art 12: kürzestes akzeptiertes Wort
  let first = '';
  const nfa = find(rand, 4, (x) => {
    first = words(x.alphabet, 5).find((w) => acceptsNfa(x, w)) ?? '';
    return first.length >= 2 && subsets(x).sets.reduce((a, m) => a | m, 0) === 15;
  });
  if (!first) first = words(nfa.alphabet, 5).find((w) => acceptsNfa(nfa, w))!;
  return {
    ...base,
    options: null,
    answer: first.length,
    show: nfa,
    picture: 'zahlenschloss',
    question: txt('Wie lang ist das kürzeste Wort, das dieser NEA akzeptiert?', 'How long is the shortest word this NFA accepts?'),
    solution: txt(`Kürzestes Wort: ${wordText(first)} mit der Länge ${first.length}, denn ${setPath(nfa, first)}.`, `Shortest word: ${wordText(first)} with length ${first.length}, since ${setPath(nfa, first)}.`),
  };
}

export function checkTask(task: NeaTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  const s = answer.trim();
  if (!/^\d{1,4}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) return x >= 1 && x <= task.options.length ? (x - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  return x === task.answer ? 'ok' : 'wrong';
}

