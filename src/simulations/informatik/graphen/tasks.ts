/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { byWeight, costGraph, degree, edgeName, farthest, fullSearch, letter, listEntries, matrixGraph, neighbours, oddNodes, pathTo, SEARCH_MAPS, spanningTree, total, type Graph, type Point } from './graph';
import { codeIn, MATRIX_CODE, type MatrixCode } from './programs';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  graph: Graph | null;
  /** Statt der Zeichnung nur die Matrix zeigen. */
  asMatrix: boolean;
  code: Txt | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number, seed: number) => Draft;
const same = (s: string): Txt => txt(s, s);
/** Mischt eine Liste, ohne sie zu verändern. */
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
/** Behält jede Antwort nur einmal (die erste bleibt vorn). */
const unique = (items: readonly string[], max = 4): Txt[] => [...new Set(items)].slice(0, max).map(same);
const row = (list: readonly number[]) => list.map(letter).join(', ');

const pt = (x: number, y: number): Point => ({ x, y });
const SEVEN = [pt(0, 0.5), pt(0.3, 0), pt(0.34, 1), pt(0.5, 0.5), pt(0.72, 0), pt(0.7, 1), pt(1, 0.5)];
/** Zusammenhängender Graph mit sieben Knoten; die Kanten kreuzen sich nicht. */
export function smallMap(seed: number): Graph {
  const rand = seededRandom(seed * 4337 + 3);
  const all = ['AB', 'AC', 'AD', 'BD', 'BE', 'CD', 'CF', 'DE', 'DF', 'EG', 'FG', 'DG'];
  for (;;) {
    const keep = all.filter(() => rand() < 0.64);
    const g: Graph = { n: 7, directed: false, weighted: false, at: SEVEN, edges: keep.map((s) => ({ a: s.charCodeAt(0) - 65, b: s.charCodeAt(1) - 65, w: 1 })) };
    if (keep.length >= 7 && keep.length <= 9 && fullSearch(g, 0, 'breite').order.length === 7 && order(g, 'breite') !== order(g, 'tiefe')) return g;
  }
}
const order = (g: Graph, kind: 'breite' | 'tiefe', start = 0): string => row(fullSearch(g, start, kind).order);
/** Reihenfolge, bei der die Nachbarn rückwärts im Alphabet drankommen. */
function reversed(g: Graph, kind: 'breite' | 'tiefe'): string {
  const flip = (k: number) => g.n - 1 - k;
  const mirror: Graph = { ...g, edges: g.edges.map((e) => ({ ...e, a: flip(e.a), b: flip(e.b) })) };
  return row(fullSearch(mirror, flip(0), kind).order.map(flip));
}

/* ---------------- Grundniveau ---------------- */

/** 1: Grad eines Knotens. */
const kindDegree: Maker = (rand, _round, seed) => {
  const g = smallMap(seed);
  const best = Math.max(...g.at.map((_, k) => degree(g, k)));
  const k = pick(
    g.at.map((_, i) => i).filter((i) => degree(g, i) >= Math.min(3, best)),
    rand,
  );
  return {
    question: txt(`Welchen Grad hat der Knoten ${letter(k)}?`, `What is the degree of node ${letter(k)}?`),
    graph: g,
    answer: degree(g, k),
    solution: txt(
      `Der Grad zählt die Kanten am Knoten. ${letter(k)} hat die Nachbarn ${row(neighbours(g, k))}: Grad ${degree(g, k)}.`,
      `The degree counts the edges at the node. ${letter(k)} has the neighbours ${row(neighbours(g, k))}: degree ${degree(g, k)}.`,
    ),
  };
};
/** 2: Nachbarn aus der Matrix lesen (gerichtet: Zeile, nicht Spalte). */
const kindRow: Maker = (rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const g = matrixGraph(seed * 31 + i, true);
    const into = (k: number) =>
      g.edges
        .filter((e) => e.b === k)
        .map((e) => e.a)
        .sort((a, b) => a - b);
    const ks = g.at.map((_, k) => k).filter((k) => neighbours(g, k).length > 0 && row(neighbours(g, k)) !== row(into(k)) && into(k).length > 0);
    if (!ks.length) continue;
    const k = pick(ks, rand);
    const out = row(neighbours(g, k));
    const others = g.at.map((_, x) => x).filter((x) => x !== k && !neighbours(g, k).includes(x));
    const both = row([...new Set([...neighbours(g, k), ...into(k)])].sort((a, b) => a - b));
    return {
      question: txt(`Die Matrix gehört zu einem gerichteten Graphen. Zu welchen Knoten führt ein Pfeil von ${letter(k)}?`, `The matrix belongs to a directed graph. To which nodes does an arrow lead from ${letter(k)}?`),
      graph: g,
      asMatrix: true,
      ...choice(unique([out, row(into(k)), both, row(others), row([...neighbours(g, k), k].sort((a, b) => a - b))].filter((s) => s !== '')), rand),
      solution: txt(`Zeile = Start. In Zeile ${letter(k)} stehen Einsen bei ${out}.`, `Row = start. Row ${letter(k)} has ones at ${out}.`),
    };
  }
};
/** 3: Kanten aus der Matrix zählen. */
const kindCount: Maker = (_rand, _round, seed) => {
  const g = matrixGraph(seed * 17 + 5, false);
  return {
    question: txt('Die Matrix gehört zu einem ungerichteten Graphen. Wie viele Kanten hat er?', 'The matrix belongs to an undirected graph. How many edges does it have?'),
    graph: g,
    asMatrix: true,
    answer: g.edges.length,
    solution: txt(
      `In der Matrix stehen ${listEntries(g)} Einsen. Jede Kante steht zweimal da: ${listEntries(g)} : 2 = ${g.edges.length}.`,
      `The matrix holds ${listEntries(g)} ones. Each edge appears twice: ${listEntries(g)} ÷ 2 = ${g.edges.length}.`,
    ),
  };
};
/** 4: Reihenfolge der Breitensuche. */
const kindBfs: Maker = (rand, _round, seed) => {
  // Wäre die Lösung einfach das Alphabet, könnte man sie raten
  const plain = row([0, 1, 2, 3, 4, 5, 6]);
  let g = smallMap(seed + 40);
  for (let i = 1; order(g, 'breite') === plain; i++) g = smallMap(seed + 40 + i * 11);
  const right = order(g, 'breite');
  return {
    question: txt('Breadth-First Search (BFS) ab A, Nachbarn alphabetisch. In welcher Reihenfolge werden die Knoten entdeckt?', 'Breadth-first search from A, neighbours in alphabetical order. In which order are the nodes discovered?'),
    graph: g,
    ...choice(unique([right, order(g, 'tiefe'), reversed(g, 'breite'), reversed(g, 'tiefe'), plain]), rand),
    solution: txt(`Erst alle Nachbarn von A, dann deren Nachbarn: ${right}.`, `First all neighbours of A, then their neighbours: ${right}.`),
  };
};
interface Situation {
  s: Txt;
  directed: boolean;
  weighted: boolean;
}
export const SITUATIONS: readonly Situation[] = [
  { s: txt('Flüsse fließen von See zu See.', 'Rivers flow from lake to lake.'), directed: true, weighted: false },
  { s: txt('Zwischen Hütten gibt es Wanderwege. Bekannt ist die Länge jedes Wegs.', 'There are footpaths between huts. The length of each path is known.'), directed: false, weighted: true },
  { s: txt('Zwei Länder haben eine gemeinsame Grenze.', 'Two countries share a border.'), directed: false, weighted: false },
  { s: txt('Personen überweisen einander Geld. Wichtig ist, wie viel.', 'People transfer money to each other. The amount matters.'), directed: true, weighted: true },
  { s: txt('Webseiten verlinken auf andere Webseiten.', 'Web pages link to other web pages.'), directed: true, weighted: false },
  { s: txt('Router sind mit Kabeln verbunden. Bekannt ist, was jedes Kabel kostet.', 'Routers are joined by cables. The cost of each cable is known.'), directed: false, weighted: true },
  { s: txt('Zwei Teams haben gegeneinander gespielt, egal mit welchem Ergebnis.', 'Two teams have played against each other, no matter the result.'), directed: false, weighted: false },
  { s: txt('Einbahnstraßen verbinden Kreuzungen. Wichtig ist die Fahrzeit.', 'One-way streets join crossings. The travel time matters.'), directed: true, weighted: true },
];
const KIND_NAME = (d: boolean, w: boolean): Txt => txt(`${d ? 'gerichtet' : 'ungerichtet'}, ${w ? 'gewichtet' : 'ungewichtet'}`, `${d ? 'directed' : 'undirected'}, ${w ? 'weighted' : 'unweighted'}`);
/** 5: Welche Art von Graph passt? */
const kindSituation: Maker = (_rand, round) => {
  const it = SITUATIONS[round % SITUATIONS.length]!;
  const options = [KIND_NAME(false, false), KIND_NAME(false, true), KIND_NAME(true, false), KIND_NAME(true, true)];
  return {
    question: txt(`${it.s.de} Welcher Graph passt am besten?`, `${it.s.en} Which graph fits best?`),
    options,
    answer: (it.directed ? 2 : 0) + (it.weighted ? 1 : 0),
    solution: txt(
      `${it.directed ? 'Die Beziehung hat eine Richtung: Pfeile.' : 'Die Beziehung gilt in beide Richtungen: keine Pfeile.'} ${it.weighted ? 'Zu jeder Kante gehört eine Zahl: Gewicht.' : 'Eine Zahl je Kante ist nicht gefragt.'}`,
      `${it.directed ? 'The relation has a direction: arrows.' : 'The relation works both ways: no arrows.'} ${it.weighted ? 'Each edge comes with a number: a weight.' : 'No number per edge is asked for.'}`,
    ),
  };
};
/** 6: Abstand in Kanten. */
const kindDistance: Maker = (_rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const g = smallMap(seed + 80 + i * 13);
    const goal = farthest(g, 0);
    const way = pathTo(fullSearch(g, 0, 'breite').parent, goal);
    if (way.length < 3) continue;
    return {
      question: txt(`Wie viele Kanten hat der kürzeste Weg von A nach ${letter(goal)}?`, `How many edges does the shortest path from A to ${letter(goal)} have?`),
      graph: g,
      answer: way.length - 1,
      solution: txt(`Zum Beispiel ${way.map(letter).join('–')}: ${way.length - 1} Kanten.`, `For example ${way.map(letter).join('–')}: ${way.length - 1} edges.`),
    };
  }
};

/* ---------------- Erhöhtes Niveau ---------------- */

/** 7: Reihenfolge der Tiefensuche. */
const kindDfs: Maker = (rand, _round, seed) => {
  const g = smallMap(seed + 120);
  const right = order(g, 'tiefe');
  return {
    question: txt('Depth-First Search (DFS) ab A, Nachbarn alphabetisch. In welcher Reihenfolge werden die Knoten entdeckt?', 'Depth-first search from A, neighbours in alphabetical order. In which order are the nodes discovered?'),
    graph: g,
    ...choice(unique([right, order(g, 'breite'), reversed(g, 'tiefe'), reversed(g, 'breite'), row([0, 1, 2, 3, 4, 5, 6])]), rand),
    solution: txt(`Immer zum ersten freien Nachbarn weiter, erst bei einer Sackgasse zurück: ${right}.`, `Always on to the first free neighbour, back only at a dead end: ${right}.`),
  };
};
/** 8: Summe des minimalen Spannbaums. */
const kindSum: Maker = (_rand, _round, seed) => {
  const base = smallMap(seed + 160);
  const costs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], seededRandom(seed * 97 + 1));
  const g: Graph = { ...base, weighted: true, edges: base.edges.map((e, i) => ({ ...e, w: costs[i]! })) };
  const plan = spanningTree(g, 'kruskal');
  return {
    question: txt('Welche Summe hat der minimale Spannbaum?', 'What is the sum of the minimum spanning tree?'),
    graph: g,
    answer: total(g, plan),
    solution: txt(`Kruskal nimmt ${plan.map((i) => g.edges[i]!.w).join(' + ')} = ${total(g, plan)}.`, `Kruskal takes ${plan.map((i) => g.edges[i]!.w).join(' + ')} = ${total(g, plan)}.`),
  };
};
/** 9: Gibt es einen Eulerweg? */
const kindEuler: Maker = (_rand, round, seed) => {
  const wantYes = round % 2 === 0;
  let g = smallMap(seed + 200);
  for (let i = 1; oddNodes(g).length <= 2 !== wantYes; i++) g = smallMap(seed + 200 + i * 7);
  const odd = oddNodes(g);
  const circle = odd.length === 0;
  const options = [
    txt('Ja, und er endet am Start.', 'Yes, and it ends at the start.'),
    txt('Ja, aber Start und Ende sind verschieden.', 'Yes, but start and end are different.'),
    txt('Nein, zu viele Knoten haben ungeraden Grad.', 'No, too many nodes have an odd degree.'),
  ];
  return {
    question: txt('Gibt es einen Weg, der jede Kante genau einmal benutzt?', 'Is there a path that uses each edge exactly once?'),
    graph: g,
    options,
    answer: circle ? 0 : odd.length === 2 ? 1 : 2,
    solution: circle
      ? txt('Alle Grade sind gerade: Es gibt einen Eulerkreis.', 'All degrees are even: there is an Euler circuit.')
      : txt(
          `Ungeraden Grad ${odd.length === 2 ? 'haben genau' : 'haben'} ${row(odd)}. ${odd.length === 2 ? 'Das sind Start und Ende.' : 'Erlaubt sind höchstens 2.'}`,
          `${odd.length === 2 ? 'Exactly ' : ''}${row(odd)} have an odd degree. ${odd.length === 2 ? 'They are start and end.' : 'At most 2 are allowed.'}`,
        ),
  };
};
/** 10: Welche Kante überspringt Kruskal zuerst? */
const kindSkip: Maker = (rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const g = costGraph(seed * 5 + i);
    const plan = spanningTree(g, 'kruskal');
    const sorted = byWeight(g);
    const at = sorted.findIndex((e) => !plan.includes(e));
    if (at < 3 || at > 6) continue;
    const name = (k: number) => `${edgeName(g, g.edges[k]!)} (${g.edges[k]!.w})`;
    return {
      question: txt('Kruskal geht die Kanten nach Gewicht durch. Welche überspringt er als erste?', 'Kruskal goes through the edges by weight. Which one does it skip first?'),
      graph: g,
      ...choice(unique([name(sorted[at]!), name(sorted[at - 1]!), name(sorted[at + 1]!), name(sorted[at - 2]!)]), rand),
      solution: txt(
        `Vorher sind gewählt: ${sorted.slice(0, at).map(name).join(', ')}. ${name(sorted[at]!)} würde einen Kreis schließen.`,
        `Chosen before: ${sorted.slice(0, at).map(name).join(', ')}. ${name(sorted[at]!)} would close a cycle.`,
      ),
    };
  }
};
/** 11: Speicherbedarf von Matrix und Liste. */
const kindMemory: Maker = (rand, round) => {
  const n = pick([100, 200, 500, 1000], rand);
  const m = n * pick([2, 3, 5], rand);
  const list = round % 2 === 0;
  return {
    question: list
      ? txt(`Ein ungerichteter Graph hat ${formatNumber(n, 'de')} Knoten und ${formatNumber(m, 'de')} Kanten. Wie viele Einträge hat die Adjazenzliste?`, `An undirected graph has ${formatNumber(n, 'en')} nodes and ${formatNumber(m, 'en')} edges. How many entries does the adjacency list have?`)
      : txt(`Ein ungerichteter Graph hat ${formatNumber(n, 'de')} Knoten und ${formatNumber(m, 'de')} Kanten. Wie viele Zellen hat die Adjazenzmatrix?`, `An undirected graph has ${formatNumber(n, 'en')} nodes and ${formatNumber(m, 'en')} edges. How many cells does the adjacency matrix have?`),
    answer: list ? 2 * m : n * n,
    solution: list
      ? txt(`Jede Kante steht bei beiden Enden: 2 · ${formatNumber(m, 'de')} = ${formatNumber(2 * m, 'de')}. Die Matrix hätte ${formatNumber(n * n, 'de')} Zellen.`, `Each edge is listed at both ends: 2 · ${formatNumber(m, 'en')} = ${formatNumber(2 * m, 'en')}. The matrix would have ${formatNumber(n * n, 'en')} cells.`)
      : txt(`Für jedes Paar eine Zelle: ${formatNumber(n, 'de')} · ${formatNumber(n, 'de')} = ${formatNumber(n * n, 'de')}. Die Liste hätte nur ${formatNumber(2 * m, 'de')} Einträge.`, `One cell per pair: ${formatNumber(n, 'en')} · ${formatNumber(n, 'en')} = ${formatNumber(n * n, 'en')}. The list would have only ${formatNumber(2 * m, 'en')} entries.`),
  };
};
const CODES = ['summe', 'kanten', 'grad'] as const satisfies readonly MatrixCode[];
/** 12: Was gibt das Programm für diese Matrix aus? */
const kindProgram: Maker = (_rand, round, seed) => {
  const id = CODES[round % CODES.length]!;
  const g = matrixGraph(seed * 13 + 3, false);
  const m = g.edges.length;
  const answer = { summe: 2 * m, kanten: m, grad: degree(g, 2) }[id];
  const why = {
    summe: txt(`Es addiert alle Einträge, also die Summe aller Grade: 2 · ${m} = ${answer}.`, `It adds up all entries, that is the sum of all degrees: 2 · ${m} = ${answer}.`),
    kanten: txt(`Es addiert nur unter der Diagonale. Dort steht jede Kante einmal: ${answer}.`, `It only adds below the diagonal. There each edge appears once: ${answer}.`),
    grad: txt(`Es addiert die Zeile mit Index 2, also den Grad von C: ${answer}.`, `It adds the row with index 2, that is the degree of C: ${answer}.`),
  }[id];
  return {
    question: txt('M ist die gezeigte Matrix (A hat den Index 0). Was gibt das Programm aus?', 'M is the matrix shown (A has index 0). What does the program print?'),
    graph: g,
    asMatrix: true,
    code: txt(codeIn(MATRIX_CODE[id], 'de'), codeIn(MATRIX_CODE[id], 'en')),
    answer,
    solution: why,
  };
};

const MAKERS: readonly Maker[] = [kindDegree, kindRow, kindCount, kindBfs, kindSituation, kindDistance, kindDfs, kindSum, kindEuler, kindSkip, kindMemory, kindProgram];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 6151 + 29);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', code: null, options: null, graph: null, asMatrix: false, ...MAKERS[kind - 1]!(rand, round, n) };
}
export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Ganze Zahl; Tausender nur in Dreiergruppen (Leerzeichen, DE Punkt, EN Komma). */
const WHOLE = { de: /^(\d+|[1-9]\d{0,2}([.\s]\d{3})+)$/, en: /^(\d+|[1-9]\d{0,2}([,\s]\d{3})+)$/ };
/** Prüft die Eingabe: Nummer der Antwort oder eine ganze Zahl. */
export function checkTask(task: Task, raw: string, lang: 'de' | 'en' = 'de'): Verdict {
  const t = raw.trim();
  const s = WHOLE[lang].test(t) ? t.replace(/\D/g, '') : '';
  if (!/^\d{1,8}$/.test(s)) return 'invalid';
  const k = Number(s);
  if (!task.options) return k === task.answer ? 'ok' : 'wrong';
  if (k < 1 || k > task.options.length) return 'invalid';
  return k - 1 === task.answer ? 'ok' : 'wrong';
}
