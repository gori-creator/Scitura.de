/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { dijkstra, dijkstraSteps, edgeBetween, letter, names, negativeGraph, negativeResult, netGraph, pathSum, pathTo, queueOf, tableAt, weight, type Graph, type Table } from './graph';
import { BACK, codeIn } from './programs';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  graph: Graph | null;
  table: Table | null;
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
const int = (a: number, b: number, rand: Rand) => a + Math.floor(rand() * (b - a + 1));
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
/** Behält jede Antwort nur einmal (die erste bleibt vorn). */
const unique = (items: readonly string[], max = 4): Txt[] => [...new Set(items)].slice(0, max).map(same);
const way = (path: readonly number[]) => names(path, '–');
const sumText = (g: Graph, path: readonly number[]) =>
  `${path
    .slice(1)
    .map((k, i) => weight(g, path[i]!, k))
    .join(' + ')} = ${pathSum(g, path)}`;
/** Weg mit den wenigsten Kanten; bei Gleichstand der mit der kleineren Summe. */
export function fewest(g: Graph, to: number): number[] {
  const unit: Graph = { ...g, edges: g.edges.map((e) => ({ ...e, w: 1000 + e.w })) };
  return pathTo(dijkstra(unit, 0).prev, to);
}

/* ---------------- Grundniveau ---------------- */

/** 1: Summe eines vorgegebenen Wegs. */
const kindSum: Maker = (rand, _round, seed) => {
  const g = netGraph(seed + 100);
  const p = pick(
    [
      [0, 1, 3, 5],
      [0, 2, 3, 6, 7],
      [0, 3, 4, 6],
      [0, 1, 4, 6, 7],
      [0, 2, 5, 6],
    ],
    rand,
  );
  return {
    question: txt(`Wie groß ist die Summe der Gewichte auf dem Weg ${way(p)}?`, `What is the sum of the weights on the path ${way(p)}?`),
    graph: g,
    answer: pathSum(g, p),
    solution: txt(`Alle Kanten des Wegs addieren: ${sumText(g, p)}.`, `Add up all edges of the path: ${sumText(g, p)}.`),
  };
};
/** 2: Kleinste Summe, die nicht zum Weg mit den wenigsten Kanten gehört. */
const kindShortest: Maker = (rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const g = netGraph(seed * 3 + i);
    const t = dijkstra(g, 0);
    const goals = [1, 2, 3, 4, 5].filter((k) => pathTo(t.prev, k).length === 3 && pathSum(g, fewest(g, k)) > t.dist[k]!);
    if (!goals.length) continue;
    const k = pick(goals, rand);
    const best = pathTo(t.prev, k);
    return {
      question: txt(`Wie groß ist die kleinste Summe auf einem Weg von A nach ${letter(k)}?`, `What is the smallest sum on a path from A to ${letter(k)}?`),
      graph: g,
      answer: t.dist[k]!,
      solution: txt(`${way(best)}: ${sumText(g, best)}. Zum Vergleich ${way(fewest(g, k))}: ${pathSum(g, fewest(g, k))}.`, `${way(best)}: ${sumText(g, best)}. For comparison ${way(fewest(g, k))}: ${pathSum(g, fewest(g, k))}.`),
    };
  }
};
/** Schrittzahlen, an denen ein Knoten auszuwählen ist und mindestens drei offen sind. */
function pickMoments(g: Graph): number[] {
  const steps = dijkstraSteps(g, 0);
  return steps.map((s, i) => (s.act === 'pick' ? i : -1)).filter((i) => i > 1 && queueOf(tableAt(g, 0, steps, i)).length >= 3);
}
/** 3: Welcher Knoten wird als Nächster fertig? */
const kindNext: Maker = (rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const g = netGraph(seed * 7 + i);
    const steps = dijkstraSteps(g, 0);
    const table = tableAt(g, 0, steps, pick(pickMoments(g), rand));
    const open = queueOf(table);
    const best = open[0]!;
    // Der kleinste Abstand überhaupt gehört A: gute falsche Antwort, dazu der zuletzt fertige Knoten
    const last = table.order[table.order.length - 1]!;
    if (letter(best) === letter(last + 1) && i < 5) continue;
    return {
      question: txt('So steht die Tabelle gerade. Welcher Knoten wird als Nächster fertig?', 'This is the table right now. Which node is finished next?'),
      table,
      ...choice(unique([letter(best), letter(open[1]!), letter(open[2]!), letter(last)]), rand),
      solution: txt(
        `Offen und erreichbar sind ${open.map((k) => `${letter(k)} (${table.dist[k]})`).join(', ')}. Den kleinsten Abstand hat ${letter(best)}.`,
        `Open and reachable are ${open.map((k) => `${letter(k)} (${table.dist[k]})`).join(', ')}. ${letter(best)} has the smallest distance.`,
      ),
    };
  }
};
/** 4: Weg aus den Vorgängern ablesen. */
const kindTrail: Maker = (rand, _round, seed) => {
  const g = netGraph(seed + 200);
  const table = dijkstra(g, 0);
  const goals = [4, 5, 6, 7].filter((k) => pathTo(table.prev, k).length >= 4);
  const k = pick(goals, rand);
  const p = pathTo(table.prev, k);
  const skip = [...p.slice(0, 1), ...p.slice(2)];
  const others = [4, 5, 6, 7].filter((x) => x !== k).map((x) => way([...pathTo(table.prev, x).filter((y) => y !== k), k]));
  return {
    question: txt(`Die Tabelle ist fertig. Wie verläuft der kürzeste Weg von A nach ${letter(k)}?`, `The table is finished. What is the shortest path from A to ${letter(k)}?`),
    table,
    ...choice(unique([way(p), way(fewest(g, k)), way(skip), ...others]), rand),
    solution: txt(`Rückwärts lesen: ${[...p].reverse().map(letter).join(' ← ')}. Vorwärts: ${way(p)}.`, `Read backwards: ${[...p].reverse().map(letter).join(' ← ')}. Forwards: ${way(p)}.`),
  };
};
/** 5: Lohnt sich der Umweg? */
const kindRelax: Maker = (rand, round) => {
  const d = int(4, 15, rand);
  const w = int(2, 9, rand);
  const sum = d + w;
  const better = round % 2 === 0;
  // Die alte Zahl liegt so, dass man wirklich addieren muss
  const old = better ? sum + int(1, 4, rand) : sum - int(1, w - 1, rand);
  const enter = (x: number) => txt(`${x} und Vorgänger K eintragen`, `enter ${x} and predecessor K`);
  const keep = txt(`${old} stehen lassen`, `keep ${old}`);
  const list = better ? [enter(sum), keep, enter(w), enter(sum + old)] : [keep, enter(sum), enter(w), enter(old)];
  return {
    question: txt(`K wird fertig, Abstand ${d}. Die Kante K–X hat das Gewicht ${w}. Bei X steht bisher ${old}. Was passiert mit X?`, `K is finished with distance ${d}. The edge K–X has weight ${w}. So far X has ${old}. What happens to X?`),
    ...choice(list, rand),
    solution: better
      ? txt(`${d} + ${w} = ${sum} ist kleiner als ${old}: eintragen, Vorgänger K.`, `${d} + ${w} = ${sum} is smaller than ${old}: enter it, predecessor K.`)
      : txt(`${d} + ${w} = ${sum} ist nicht kleiner als ${old}: nichts ändern.`, `${d} + ${w} = ${sum} is not smaller than ${old}: no change.`),
  };
};
const WISHES: readonly { q: Txt; right: Txt; why: Txt }[] = [
  {
    q: txt('Ein Rettungswagen soll möglichst schnell am Ziel sein.', 'An ambulance should reach its goal as fast as possible.'),
    right: txt('Fahrzeit in Minuten', 'travel time in minutes'),
    why: txt('Es zählt die Zeit. Eine längere Strecke kann schneller sein.', 'Time counts. A longer route can be faster.'),
  },
  {
    q: txt('Ein Glasfaserkabel soll zwischen zwei Orten möglichst wenig Material brauchen.', 'A fibre-optic cable between two places should need as little material as possible.'),
    right: txt('Länge in Metern', 'length in metres'),
    why: txt('Der Materialbedarf wächst mit der Länge.', 'The material needed grows with the length.'),
  },
  {
    q: txt('Mit dem Bus möchte jemand möglichst selten umsteigen; jede Kante ist die Fahrt mit einer Linie.', 'Someone wants to change buses as rarely as possible; every edge is a ride on one line.'),
    right: txt('immer 1 je Kante', 'always 1 per edge'),
    why: txt('Gezählt werden nur die Fahrten. Dafür reicht auch die BFS.', 'Only the rides are counted. Breadth-first search is enough for that, too.'),
  },
  {
    q: txt('Eine Spedition will für eine Fahrt möglichst wenig Maut und Kraftstoff bezahlen.', 'A haulage firm wants to pay as little toll and fuel as possible for a trip.'),
    right: txt('Kosten in Euro', 'cost in euros'),
    why: txt('Maut und Kraftstoff werden als Betrag je Straße addiert.', 'Toll and fuel are added up as an amount per road.'),
  },
];
/** 6: Welches Gewicht passt zur Frage? */
const kindWeights: Maker = (rand, round) => {
  const w = WISHES[round % WISHES.length]!;
  return {
    question: txt(`${w.q.de} Welches Gewicht gehört an die Kanten?`, `${w.q.en} Which weight belongs to the edges?`),
    ...choice([w.right, ...WISHES.filter((x) => x !== w).map((x) => x.right)], rand),
    solution: w.why,
  };
};

/* ---------------- Erhöhtes Niveau ---------------- */

/** 7: Reihenfolge, in der die Knoten fertig werden. */
const kindOrder: Maker = (rand, _round, seed) => {
  const g = netGraph(seed + 300);
  const t = dijkstra(g, 0);
  const bfs = dijkstra({ ...g, edges: g.edges.map((e) => ({ ...e, w: 1 })) }, 0).order;
  // Häufiger Fehler: immer die billigste Kante vom letzten Knoten weitergehen
  const greedy = [0];
  for (;;) {
    const k = greedy[greedy.length - 1]!;
    const next = g.at.map((_, x) => x).filter((x) => !greedy.includes(x) && edgeBetween(g, k, x) >= 0);
    if (!next.length) break;
    greedy.push(next.reduce((a, b) => (weight(g, k, b) < weight(g, k, a) ? b : a)));
  }
  g.at.forEach((_, x) => greedy.includes(x) || greedy.push(x));
  const swapped = [...t.order];
  [swapped[4], swapped[5]] = [swapped[5]!, swapped[4]!];
  // Fällt eine falsche Antwort mit einer anderen zusammen, rückt diese nach
  const late = [...t.order.slice(0, 2), t.order[3]!, t.order[2]!, ...t.order.slice(4)];
  return {
    question: txt('In welcher Reihenfolge werden die Knoten bei Dijkstra ab A fertig?', 'In which order are the nodes finished by Dijkstra from A?'),
    graph: g,
    ...choice(unique([names(t.order), names(greedy), names(bfs), names(swapped), names(late)]), rand),
    solution: txt(`Nach Abstand sortiert: ${t.order.map((k) => `${letter(k)} (${t.dist[k]})`).join(', ')}.`, `Sorted by distance: ${t.order.map((k) => `${letter(k)} (${t.dist[k]})`).join(', ')}.`),
  };
};
/** 8: Vorläufiger Abstand mitten im Ablauf (später wird er noch besser). */
const kindInterim: Maker = (rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const g = netGraph(seed * 11 + i);
    const steps = dijkstraSteps(g, 0);
    const end = dijkstra(g, 0);
    const moments = pickMoments(g).flatMap((s) => {
      const t = tableAt(g, 0, steps, s);
      return queueOf(t)
        .filter((k) => t.dist[k]! > end.dist[k]!)
        .map((k) => ({ t, k }));
    });
    if (!moments.length) continue;
    const { t, k } = pick(moments, rand);
    const n = t.order.length;
    return {
      question: txt(
        `Dijkstra ab A: ${n === 1 ? '1 Knoten ist' : `${n} Knoten sind`} fertig (${names(t.order)}), ${n === 1 ? 'seine' : 'ihre'} Nachbarn geprüft. Welcher Abstand steht jetzt bei ${letter(k)}?`,
        `Dijkstra from A: ${n === 1 ? '1 node is' : `${n} nodes are`} done (${names(t.order)}) and ${n === 1 ? 'its' : 'their'} neighbours checked. Which distance does ${letter(k)} have now?`,
      ),
      graph: g,
      answer: t.dist[k]!,
      solution: txt(`Bisher bester Weg: ${way(pathTo(t.prev, k))} mit ${t.dist[k]}. Endgültig werden es später ${end.dist[k]}.`, `Best path so far: ${way(pathTo(t.prev, k))} with ${t.dist[k]}. In the end it will be ${end.dist[k]}.`),
    };
  }
};
/** 9: Negative Kante: Was findet Dijkstra, was stimmt? */
const kindNegative: Maker = (rand, round) => {
  const w = [-4, -1, -3, -6, -2, -5][round % 6]!;
  const graph = negativeGraph(w);
  const r = negativeResult(w, false);
  const m = (x: number) => String(x).replace('-', '−');
  const said = (found: number, best: number) => (found === best ? txt(`${m(found)}, und das stimmt`, `${m(found)}, and that is right`) : txt(`${m(found)}, möglich wäre ${m(best)}`, `${m(found)}, but ${m(best)} would be possible`));
  const via = pathSum(graph, [0, 2, 1, 3]);
  const wrong = [said(5, 5), said(via, via), said(5, 4), said(7, r.bestSum), said(3, 3)];
  const list = [said(r.sum, r.bestSum)];
  for (const o of wrong) if (list.length < 4 && !list.some((x) => x.de === o.de)) list.push(o);
  return {
    question: txt('Dijkstra läuft ab A. Fertige Knoten werden nicht mehr geändert. Welchen Abstand nennt er für D?', 'Dijkstra runs from A. Finished nodes are not changed any more. Which distance does it give for D?'),
    graph,
    ...choice(list, rand),
    solution: r.ok
      ? txt(`A–B–D: 3 + 2 = 5. Der Umweg A–C–B–D kostet 5 − ${-w} + 2 = ${m(via)}, ist also nicht billiger.`, `A–B–D: 3 + 2 = 5. The detour A–C–B–D costs 5 − ${-w} + 2 = ${m(via)}, so it is not cheaper.`)
      : txt(`B wird mit 3 fertig, bevor C (5) dran ist. A–C–B–D = 5 − ${-w} + 2 = ${m(via)} bleibt unentdeckt.`, `B is finished with 3 before C (5) has its turn. A–C–B–D = 5 − ${-w} + 2 = ${m(via)} is not found.`),
  };
};
/** 10: Zuschlag auf jede Kante. */
const kindSurcharge: Maker = (rand, round) => {
  const plus = int(3, 6, rand);
  const flips = round % 2 === 0;
  // Weg 2 hat zwei Kanten mehr; ohne Zuschlag ist er um `gap` billiger
  const gap = flips ? int(1, 2 * plus - 1, rand) : 2 * plus + int(1, 4, rand);
  const s2 = int(4, 9, rand);
  const s1 = s2 + gap;
  const [e1, e2] = [2, 4];
  const n1 = s1 + e1 * plus;
  const n2 = s2 + e2 * plus;
  const say = (k: number, a: number, b: number) => txt(`Weg ${k} (${a} gegen ${b})`, `path ${k} (${a} against ${b})`);
  const right = n1 < n2 ? say(1, n1, n2) : say(2, n2, n1);
  const list = [right, n1 < n2 ? say(2, n1, n2) : say(1, n2, n1), say(2, s2 + plus, s1 + plus), say(1, s2, s1)];
  return {
    question: txt(
      `Weg 1 hat ${e1} Kanten und die Summe ${s1}, Weg 2 hat ${e2} Kanten und die Summe ${s2}. Jede Kante wird um ${plus} teurer. Welcher Weg ist jetzt billiger?`,
      `Path 1 has ${e1} edges and the sum ${s1}, path 2 has ${e2} edges and the sum ${s2}. Every edge becomes ${plus} more expensive. Which path is cheaper now?`,
    ),
    ...choice(list, rand),
    solution: txt(`Weg 1: ${s1} + ${e1} · ${plus} = ${n1}. Weg 2: ${s2} + ${e2} · ${plus} = ${n2}.`, `Path 1: ${s1} + ${e1} · ${plus} = ${n1}. Path 2: ${s2} + ${e2} · ${plus} = ${n2}.`),
  };
};
/** 11: Aufwand der einfachen Fassung. */
const kindEffort: Maker = (rand, round) => {
  const n = pick([20, 50, 100, 200, 300], rand);
  const f = pick([2, 3, 10], rand);
  const ask = round % 2 === 0;
  return {
    question: ask
      ? txt(
          `Das Programm wählt ${formatNumber(n, 'de')} Mal einen Knoten aus und schaut dafür jedes Mal alle ${formatNumber(n, 'de')} Abstände an. Wie viele Abstände schaut es dabei insgesamt an?`,
          `The program selects a node ${formatNumber(n, 'en')} times and looks at all ${formatNumber(n, 'en')} distances each time. How many distances does it look at in total?`,
        )
      : txt(
          `Das Programm schaut bei jeder Auswahl alle n Abstände an, und es wählt n Mal aus. Der Graph bekommt ${formatNumber(f, 'de')}-mal so viele Knoten. Auf das Wievielfache wächst dieser Aufwand?`,
          `The program looks at all n distances for each selection, and it selects n times. The graph gets ${formatNumber(f, 'en')} times as many nodes. By which factor does this effort grow?`,
        ),
    answer: ask ? n * n : f * f,
    solution: ask
      ? txt(`${formatNumber(n, 'de')} · ${formatNumber(n, 'de')} = ${formatNumber(n * n, 'de')}. Eine geschickte Prioritätsliste findet den kleinsten Wert viel schneller.`, `${formatNumber(n, 'en')} · ${formatNumber(n, 'en')} = ${formatNumber(n * n, 'en')}. A clever priority queue finds the smallest value much faster.`)
      : txt(`Der Aufwand ist n · n. Aus n wird ${formatNumber(f, 'de')} · n, also ${formatNumber(f, 'de')} · ${formatNumber(f, 'de')} = ${formatNumber(f * f, 'de')}-mal so viel.`, `The effort is n · n. n becomes ${formatNumber(f, 'en')} · n, so ${formatNumber(f, 'en')} · ${formatNumber(f, 'en')} = ${formatNumber(f * f, 'en')} times as much.`),
  };
};
/** 12: Ausgabe des Programms zum Zurückverfolgen. */
const kindProgram: Maker = (rand, _round, seed) => {
  const g = netGraph(seed + 400);
  const t = dijkstra(g, 0);
  const goal = pick(
    [4, 5, 6, 7].filter((k) => pathTo(t.prev, k).length >= 4),
    rand,
  );
  const p = pathTo(t.prev, goal);
  const data = `vorgaenger = [${t.prev.map((x) => x ?? -1).join(', ')}]\nstart = 0\nziel = ${goal}\n${BACK}`;
  const show = (l: readonly number[]) => `[${l.join(', ')}]`;
  const back = [...p].reverse();
  return {
    question: txt('Was gibt das Programm aus?', 'What does the program print?'),
    code: txt(codeIn(data, 'de'), codeIn(data, 'en')),
    ...choice(unique([show(back), show(p), show(back.slice(0, -1)), show(back.slice(1))]), rand),
    solution: txt(`Es springt vom Ziel ${goal} immer zum Vorgänger, bis 0 erreicht ist: ${show(back)}.`, `From the goal ${goal} it always jumps to the predecessor until it reaches 0: ${show(back)}.`),
  };
};

const MAKERS: readonly Maker[] = [kindSum, kindShortest, kindNext, kindTrail, kindRelax, kindWeights, kindOrder, kindInterim, kindNegative, kindSurcharge, kindEffort, kindProgram];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7331 + 41);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', code: null, options: null, graph: null, table: null, ...MAKERS[kind - 1]!(rand, round, n) };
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
