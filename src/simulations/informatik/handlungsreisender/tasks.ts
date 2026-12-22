/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { bestPack, greedy, itemsOf, orderBy, sumV, sumW, type Item, type ItemKey } from './pack';
import { codeIn, PACK } from './programs';
import { allTours, bestTour, cityMap, letter, matrixOf, names, nearest, openFrom, percentMore, roundName, tourCount, tourLength, type Matrix } from './tour';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  matrix: Matrix | null;
  items: Item[] | null;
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
const num = (x: number, d = 0): Txt => txt(formatNumber(x, 'de', { decimals: d }), formatNumber(x, 'en', { decimals: d }));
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
export const mapFor = (seed: number, n: number): Matrix => matrixOf(cityMap(2 + (seed % 98), n));
const sumText = (m: Matrix, tour: readonly number[]) => `${tour.map((k, i) => m[k]![tour[(i + 1) % tour.length]!]!).join(' + ')} = ${tourLength(m, tour)}`;
export const ITEM_NAMES: Record<ItemKey, Txt> = {
  zelt: txt('Zelt', 'tent'),
  kanister: txt('Kanister', 'canister'),
  schlafsack: txt('Schlafsack', 'sleeping bag'),
  gaskocher: txt('Kocher', 'stove'),
  kamera: txt('Kamera', 'camera'),
  buch: txt('Buch', 'book'),
};
const listOf = (items: readonly Item[], set: readonly number[]): Txt => txt(set.map((i) => ITEM_NAMES[items[i]!.key].de).join(', '), set.map((i) => ITEM_NAMES[items[i]!.key].en).join(', '));

/** Satzanfang groß. */
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------------- Grundniveau ---------------- */

/** 1: Länge einer vorgegebenen Rundreise samt Rückweg. */
const kindLength: Maker = (rand, _round, seed) => {
  const m = mapFor(seed, 4);
  const t = pick(allTours(4), rand);
  return {
    question: txt(`Wie lang ist die Rundreise ${roundName(t)} in Kilometern?`, `How long is the round trip ${roundName(t)} in kilometres?`),
    matrix: m,
    answer: tourLength(m, t),
    solution: txt(`Auch der Rückweg zählt: ${sumText(m, t)}.`, `The way back counts as well: ${sumText(m, t)}.`),
  };
};
/** 2: Zahl der Rundreisen. */
const kindCount: Maker = (_rand, round) => {
  const n = [5, 6, 7, 8, 4][round % 5]!;
  const f = Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' · ');
  return {
    question: txt(`Wie viele verschiedene Rundreisen gibt es durch ${n} Städte? Hin und zurück zählt als dieselbe.`, `How many different round trips are there through ${n} cities? There and back counts as the same.`),
    answer: tourCount(n),
    solution: txt(
      `(${n} − 1)! : 2 = (${f}) : 2 = ${tourCount(n)}. Der Startort ist fest, und jede Rundreise kommt in beiden Richtungen vor.`,
      `(${n} − 1)! ÷ 2 = (${f}) ÷ 2 = ${tourCount(n)}. The start is fixed, and every round trip appears in both directions.`,
    ),
  };
};
/** 3: Nächste Stadt nach Nearest Neighbour; die insgesamt nächste ist schon besucht. */
const kindNext: Maker = (rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const m = mapFor(seed * 5 + i, 6);
    const full = nearest(m, Math.floor(rand() * 6));
    const path = full.slice(0, 3);
    const here = path[2]!;
    const open = openFrom(m, path);
    const near = m[here]!.map((d, k) => ({ d, k })).filter((o) => o.k !== here);
    const first = near.sort((a, b) => a.d - b.d)[0]!.k;
    if (!path.includes(first)) continue;
    const next = open[0]!;
    return {
      question: txt(`Nearest Neighbour: Besucht sind ${names(path, ', ')}, du bist in ${letter(here)}. Wohin geht es als Nächstes?`, `Nearest neighbour: ${names(path, ', ')} are visited, you are in ${letter(here)}. Where next?`),
      matrix: m,
      ...choice(
        [next.k, first, ...open.slice(1).map((o) => o.k)].slice(0, 4).map((k) => same(letter(k))),
        rand,
      ),
      solution: txt(
        `Offen sind ${open.map((o) => `${letter(o.k)} (${o.d})`).join(', ')}. ${letter(first)} liegt zwar am nächsten, ist aber schon besucht. Also ${letter(next.k)}.`,
        `Open are ${open.map((o) => `${letter(o.k)} (${o.d})`).join(', ')}. ${letter(first)} is the closest but has been visited. So ${letter(next.k)}.`,
      ),
    };
  }
};
/** 4: Greedy nach Nutzen von Hand. */
const kindGreedy: Maker = (rand, round, seed) => {
  for (let i = 0; ; i++) {
    const items = itemsOf(2 + ((seed * 3 + i) % 97));
    const cap = 9 + (round % 4);
    const set = greedy(items, cap, 'nutzen');
    const others = [greedy(items, cap, 'leicht'), greedy(items, cap, 'quote'), bestPack(items, cap), orderBy(items, 'nutzen').slice(0, 2)].filter((o) => sumW(items, o) <= cap);
    const texts = [set, ...others].map((o) =>
      listOf(
        items,
        [...o].sort((a, b) => a - b),
      ),
    );
    const seen = texts.filter((t, k) => texts.findIndex((u) => u.de === t.de) === k).slice(0, 4);
    // Die Regel soll etwas überspringen müssen
    const order = orderBy(items, 'nutzen');
    const skip = order.findIndex((k) => !set.includes(k));
    if (seen.length < 3 || !order.slice(skip).some((k) => set.includes(k))) continue;
    const miss = ITEM_NAMES[items[order[skip]!]!.key];
    return {
      question: txt(
        `Rucksack für ${cap} kg. Regel: immer den Gegenstand mit den meisten Punkten nehmen, der noch passt. Was ist am Ende drin?`,
        `Backpack for ${cap} kg. Rule: always take the item with the most points that still fits. What is inside at the end?`,
      ),
      items,
      ...choice(seen, rand),
      solution: txt(
        `Der Reihe nach: ${order.map((k) => ITEM_NAMES[items[k]!.key].de).join(', ')}. ${miss.de} passt nicht mehr und wird übersprungen. Drin sind ${texts[0]!.de} mit ${sumW(items, set)} kg.`,
        `In order: ${order.map((k) => ITEM_NAMES[items[k]!.key].en).join(', ')}. The ${miss.en} no longer fits and is skipped. Inside: ${texts[0]!.en} with ${sumW(items, set)} kg.`,
      ),
    };
  }
};
/** 5: Begriffe und Aussagen. */
export const FACTS: readonly { q: Txt; a: readonly Txt[]; s: Txt }[] = [
  {
    q: txt('Was ist eine Heuristik?', 'What is a heuristic?'),
    a: [
      txt('eine Regel, die schnell eine gute Lösung liefert, aber nicht sicher die beste', 'a rule that quickly gives a good solution, but not surely the best one'),
      txt('ein Verfahren, das immer die beste Lösung findet', 'a method that always finds the best solution'),
      txt('ein Verfahren, das alle Möglichkeiten probiert', 'a method that tries all possibilities'),
      txt('eine zufällige Auswahl', 'a random choice'),
    ],
    s: txt('Eine Heuristik spart Zeit und verzichtet dafür auf die Garantie für das Optimum.', 'A heuristic saves time and gives up the guarantee of the optimum in return.'),
  },
  {
    q: txt('Warum findet Brute Force sicher die kürzeste Rundreise?', 'Why does brute force certainly find the shortest round trip?'),
    a: [
      txt('Es vergleicht jede mögliche Rundreise.', 'It compares every possible round trip.'),
      txt('Es fährt immer zur nächsten Stadt.', 'It always goes to the nearest city.'),
      txt('Es rechnet mit genaueren Entfernungen.', 'It uses more exact distances.'),
      txt('Es beginnt in der Mitte der Karte.', 'It starts in the middle of the map.'),
    ],
    s: txt('Wer alle Möglichkeiten vergleicht, kann die beste nicht übersehen. Dafür dauert es bei vielen Städten zu lange.', 'If you compare all possibilities, you cannot miss the best one. But with many cities it takes too long.'),
  },
  {
    q: txt('Zwei Strecken einer Rundreise kreuzen sich auf der Karte (Luftlinie). Was folgt daraus?', 'Two roads of a round trip cross on the map (straight lines). What follows?'),
    a: [
      txt('Es gibt eine kürzere Rundreise.', 'There is a shorter round trip.'),
      txt('Es ist die kürzeste Rundreise.', 'It is the shortest round trip.'),
      txt('Eine Stadt wird zweimal besucht.', 'One city is visited twice.'),
      txt('Die Rundreise ist nicht möglich.', 'The round trip is not possible.'),
    ],
    s: txt('Tauscht man die beiden gekreuzten Strecken gegen zwei ungekreuzte, wird der Weg kürzer.', 'If you swap the two crossed roads for two uncrossed ones, the trip gets shorter.'),
  },
  {
    q: txt('Welche Frage passt zum Problem des Handlungsreisenden?', 'Which question matches the travelling salesman problem?'),
    a: [
      txt('In welcher Reihenfolge fährt der Paketdienst alle Kunden an?', 'In which order does the parcel service visit all customers?'),
      txt('Wie komme ich am schnellsten von A nach B?', 'What is the fastest way from A to B?'),
      txt('Welche Kabel verbinden alle Häuser am billigsten?', 'Which cables connect all houses most cheaply?'),
      txt('Welcher Kunde steht vorn im Alphabet?', 'Which customer comes first in the alphabet?'),
    ],
    s: txt(
      'Gesucht ist eine Rundreise durch alle Orte. Von A nach B hilft Dijkstra, beim Verbinden der minimale Spannbaum.',
      'We are looking for a round trip through all places. From A to B Dijkstra helps, for connecting the minimum spanning tree.',
    ),
  },
];
const kindFacts: Maker = (rand, round) => {
  const f = FACTS[round % FACTS.length]!;
  return { question: f.q, ...choice(f.a, rand), solution: f.s };
};
/** 6: Rechenzeit für alle Rundreisen. */
const kindTime: Maker = (_rand, round) => {
  const [n, rate] = (
    [
      [6, 5],
      [7, 10],
      [8, 60],
      [9, 1000],
      [5, 2],
    ] as const
  )[round % 5]!;
  const s = tourCount(n) / rate;
  const t = num(tourCount(n));
  const r = num(rate);
  return {
    question: txt(
      `Durch ${n} Städte gibt es ${t.de} Rundreisen. Ein Programm prüft ${r.de} pro Sekunde. Wie viele Sekunden braucht es für alle? Runde auf ganze Sekunden.`,
      `There are ${t.en} round trips through ${n} cities. A program checks ${r.en} per second. How many seconds does it need for all? Round to whole seconds.`,
    ),
    answer: Math.round(s),
    solution: txt(`${t.de} : ${r.de} = ${num(s, Number.isInteger(s) ? 0 : 2).de}, also ${Math.round(s)} Sekunden.`, `${t.en} ÷ ${r.en} = ${num(s, Number.isInteger(s) ? 0 : 2).en}, so ${Math.round(s)} seconds.`),
  };
};

/* ---------------- Erhöhtes Niveau ---------------- */

/** 7: Kürzeste der drei Rundreisen durch vier Städte. */
const kindBest: Maker = (_rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const m = mapFor(seed * 11 + i, 4);
    const tours = allTours(4);
    const best = bestTour(m);
    if (new Set(tours.map((t) => tourLength(m, t))).size < 3 || tourLength(m, nearest(m, 0)) === best.length) continue;
    const all = tours.map((t) => `${roundName(t)}: ${tourLength(m, t)}`).join('; ');
    return {
      question: txt('Wie lang ist die kürzeste Rundreise durch alle vier Städte in Kilometern?', 'How long is the shortest round trip through all four cities in kilometres?'),
      matrix: m,
      answer: best.length,
      solution: txt(`Es gibt nur drei Rundreisen. ${all}. Die kleinste Länge ist ${best.length}.`, `There are only three round trips. ${all}. The smallest length is ${best.length}.`),
    };
  }
};
/** 8: Abweichung vom Optimum in Prozent. */
const kindPercent: Maker = (_rand, round) => {
  const [best, p] = (
    [
      [400, 15],
      [250, 12],
      [600, 5],
      [320, 25],
      [500, 18],
      [450, 20],
    ] as const
  )[round % 6]!;
  const len = (best * (100 + p)) / 100;
  return {
    question: txt(
      `Eine Heuristik findet eine Rundreise mit ${len} km. Die kürzeste hat ${best} km. Um wie viel Prozent ist die gefundene länger?`,
      `A heuristic finds a round trip of ${len} km. The shortest has ${best} km. By how many per cent is the one found longer?`,
    ),
    answer: p,
    solution: txt(
      `Unterschied: ${len - best} km. ${len - best} : ${best} = ${num(p / 100, 2).de}, also ${p} %. Bezugsgröße ist die kürzeste Rundreise.`,
      `Difference: ${len - best} km. ${len - best} ÷ ${best} = ${num(p / 100, 2).en}, so ${p} %. The reference is the shortest round trip.`,
    ),
  };
};
/** 9: Größter Nutzen im Rucksack; keine Greedy-Regel trifft ihn. */
const kindPack: Maker = (_rand, round, seed) => {
  for (let i = 0; ; i++) {
    const items = itemsOf(2 + ((seed * 7 + i) % 97)).slice(0, 4);
    const cap = 7 + ((round + i) % 5);
    const best = bestPack(items, cap);
    const top = sumV(items, best);
    if (items.length < 4 || sumV(items, greedy(items, cap, 'nutzen')) === top || sumV(items, greedy(items, cap, 'quote')) === top) continue;
    const g = sumV(items, greedy(items, cap, 'nutzen'));
    return {
      question: txt(`Wie viele Punkte passen höchstens in einen Rucksack für ${cap} kg?`, `What is the largest number of points that fits into a backpack for ${cap} kg?`),
      items,
      answer: top,
      solution: txt(
        `${listOf(items, best).de}: ${sumW(items, best)} kg und ${top} Punkte. Wer immer zuerst den größten Nutzen nimmt, kommt nur auf ${g}.`,
        `${capital(listOf(items, best).en)}: ${sumW(items, best)} kg and ${top} points. Always taking the largest value first gives only ${g}.`,
      ),
    };
  }
};
/** 10: Wachstum, wenn eine Stadt dazukommt oder ein Gegenstand mehr da ist. */
const kindGrowth: Maker = (rand, round) => {
  if (round % 2) {
    const n = [10, 20, 12, 15][Math.floor(round / 2) % 4]!;
    return {
      question: txt(`Statt ${n} liegen ${n + 1} Gegenstände bereit. Auf das Wievielfache wächst die Zahl der möglichen Auswahlen?`, `Instead of ${n} there are ${n + 1} items. By what factor does the number of possible selections grow?`),
      ...choice([txt('auf das 2-Fache', 'by a factor of 2'), txt(`auf das ${n + 1}-Fache`, `by a factor of ${n + 1}`), txt('auf das 4-Fache', 'by a factor of 4'), txt('Sie bleibt gleich.', 'It stays the same.')], rand),
      solution: txt(`Jeder Gegenstand kann drin sein oder nicht. Aus 2 hoch ${n} wird 2 hoch ${n + 1}, also doppelt so viel.`, `Each item can be in or out. 2 to the power of ${n} becomes 2 to the power of ${n + 1}, twice as many.`),
    };
  }
  const n = [10, 12, 20, 15][Math.floor(round / 2) % 4]!;
  return {
    question: txt(`Zu ${n} Städten kommt eine dazu. Auf das Wievielfache wächst die Zahl der Rundreisen?`, `One city is added to ${n} cities. By what factor does the number of round trips grow?`),
    ...choice([txt(`auf das ${n}-Fache`, `by a factor of ${n}`), txt('auf das 2-Fache', 'by a factor of 2'), txt(`auf das ${n + 1}-Fache`, `by a factor of ${n + 1}`), txt('Es kommt eine dazu.', 'One is added.')], rand),
    solution: txt(`Aus (${n} − 1)! : 2 wird ${n}! : 2. Das ist ${n}-mal so viel.`, `(${n} − 1)! ÷ 2 becomes ${n}! ÷ 2. That is ${n} times as many.`),
  };
};
/** 11: Nearest Neighbour ganz ausführen. */
const kindNearest: Maker = (_rand, _round, seed) => {
  for (let i = 0; ; i++) {
    const m = mapFor(seed * 13 + i, 5);
    const t = nearest(m, 0);
    const best = bestTour(m);
    if (tourLength(m, t) === best.length) continue;
    return {
      question: txt('Führe Nearest Neighbour ab A aus. Wie lang ist die Rundreise in Kilometern?', 'Carry out nearest neighbour from A. How long is the round trip in kilometres?'),
      matrix: m,
      answer: tourLength(m, t),
      solution: txt(`${roundName(t)}: ${sumText(m, t)}. Die kürzeste Rundreise ${roundName(best.tour)} hat ${best.length} km.`, `${roundName(t)}: ${sumText(m, t)}. The shortest round trip ${roundName(best.tour)} has ${best.length} km.`),
    };
  }
};
/** 12: Ausgabe des Greedy-Programms. */
const kindProgram: Maker = (rand, round, seed) => {
  for (let i = 0; ; i++) {
    const items = itemsOf(2 + ((seed * 17 + i) % 97)).slice(0, 5);
    const cap = 8 + (round % 4);
    const order = orderBy(items, 'quote');
    const run = (stop: boolean) => {
      const bag: number[] = [];
      let free = cap;
      for (const k of order) {
        if (items[k]!.w <= free) {
          bag.push(k);
          free -= items[k]!.w;
        } else if (stop) break;
      }
      return bag;
    };
    const show = (l: readonly number[]) => `[${l.join(', ')}]`;
    const opts = unique([show(run(false)), show(run(true)), show(order.slice(0, run(false).length)), show([...run(false)].sort((a, b) => a - b)), show(order)]);
    if (opts.length < 4 || show(run(false)) === show(run(true))) continue;
    const code = `gewicht = [${items.map((x) => x.w).join(', ')}]\nfolge = ${show(order)}\nplatz = ${cap}\n${PACK}`;
    return {
      question: txt('Was gibt das Programm aus?', 'What does the program print?'),
      code: txt(codeIn(code, 'de'), codeIn(code, 'en')),
      ...choice(opts, rand),
      solution: txt(
        `Es geht die Folge ${show(order)} ganz durch und überspringt, was nicht mehr passt. Ergebnis: ${show(run(false))}.`,
        `It goes through the whole order ${show(order)} and skips what no longer fits. Result: ${show(run(false))}.`,
      ),
    };
  }
};

const MAKERS: readonly Maker[] = [kindLength, kindCount, kindNext, kindGreedy, kindFacts, kindTime, kindBest, kindPercent, kindPack, kindGrowth, kindNearest, kindProgram];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7331 + 41);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', code: null, options: null, matrix: null, items: null, ...MAKERS[kind - 1]!(rand, round, n) };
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
