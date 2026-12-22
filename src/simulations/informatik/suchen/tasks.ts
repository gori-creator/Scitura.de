/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Die Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { CODE, countText, makeList, maxBinary, meanLinear, runBinary, runLinear, shuffle, sortedList, type Bug } from './model';

export const TASK_COUNT = 12;

export interface SearchTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Antworten in Festschrift (Listen, Bereiche). */
  mono?: boolean;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Liste über der Aufgabe (leer: keine). */
  show: number[];
  /** Programm neben der Aufgabe. */
  code?: string[];
}

const listText = (a: readonly number[]): string => `[${a.join(', ')}]`;
const num = (x: number): Txt => txt(formatNumber(x, 'de', { decimals: 0 }), formatNumber(x, 'en', { decimals: 0 }));

/** Mischt Antworten; die erste ist die richtige. Doppelte fallen weg. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

/** Platz, dessen Suche `want` Vergleiche braucht (oder der tiefste). */
function placeWithDepth(list: number[], want: number, rand: () => number): number {
  const depth = list.map((x) => runBinary(list, x).comparisons);
  const best = Math.min(want, Math.max(...depth));
  const places = depth.flatMap((d, i) => (d === best ? [i] : []));
  return places[Math.floor(rand() * places.length)]!;
}

/** Fehlerhafte Programmzeilen und ihre Wirkung (im Test mit `buggyBinary` belegt). */
const BUGS: { bug: Bug; line: number; text: string; effect: Txt; why: Txt }[] = [
  {
    bug: 'strict',
    line: 4,
    text: '    while left < right:',
    effect: txt('Ist nur noch ein Element übrig, wird es nicht mehr angesehen.', 'When only one element is left, it is no longer checked.'),
    why: txt(
      'Bei left = right ist noch genau ein Element möglich. Mit `<` endet die Schleife vorher, und x wird manchmal nicht gefunden. Richtig: while left <= right.',
      'With left = right exactly one element is still possible. With `<` the loop ends too early, and x is sometimes not found. Correct: while left <= right.',
    ),
  },
  {
    bug: 'stuckLeft',
    line: 9,
    text: '            left = m',
    effect: txt('Das Programm kann endlos laufen.', 'The program can run forever.'),
    why: txt(
      'Bei zwei übrigen Elementen ist m = left. Mit left = m ändert sich nichts, und die Schleife endet nie. Richtig: left = m + 1, denn f[m] ist schon geprüft.',
      'With two elements left, m = left. With left = m nothing changes and the loop never ends. Correct: left = m + 1, because f[m] has already been checked.',
    ),
  },
  {
    bug: 'swapped',
    line: 8,
    text: '        elif f[m] > x:',
    effect: txt('Es wird immer in der falschen Hälfte weitergesucht.', 'The search always continues in the wrong half.'),
    why: txt(
      'Ist f[m] größer als x, liegt x links von m. Hier wird aber left verschoben, also rechts gesucht. Richtig: elif f[m] < x.',
      'If f[m] is larger than x, x lies to the left of m. But here left is moved, so the right half is searched. Correct: elif f[m] < x.',
    ),
  },
];

export function bugOf(n: number): { bug: Bug; line: number } {
  const b = BUGS[Math.floor((n - 1) / TASK_COUNT) % BUGS.length]!;
  return { bug: b.bug, line: b.line };
}

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): SearchTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 53 + kind * 97 + 11);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, show: [] as number[], options: null };

  switch (kind) {
    case 1: {
      const list = makeList(false, 7 + (round % 3), nn);
      const at = 2 + Math.floor(rand() * (list.length - 2));
      const x = list[at]!;
      const run = runLinear(list, x);
      return {
        ...base,
        show: list,
        question: txt(`Linear Search sucht x = ${x} in dieser Liste. Wie viele Vergleiche sind nötig?`, `Linear Search looks for x = ${x} in this list. How many comparisons are needed?`),
        answer: run.comparisons,
        solution: txt(
          `Von vorn wird jedes Element angesehen, bis x gefunden ist. ${x} steht auf Platz ${at}. Die Plätze zählen ab 0, also sind es ${countText(run.comparisons).de}.`,
          `Every element is checked from the front until x is found. ${x} is at position ${at}. Positions start at 0, so that makes ${countText(run.comparisons).en}.`,
        ),
      };
    }
    case 2: {
      const list = sortedList([7, 9, 11, 8][round % 4]!, nn);
      const run = runBinary(list, list[0]!);
      const m = run.seen[0]!;
      const c = choice(
        [String(list[m]!), String(list[0]!), String(list[list.length - 1]!), String(list[m + 1]!)].map((s) => txt(s, s)),
        rand,
      );
      return {
        ...base,
        ...c,
        mono: true,
        show: list,
        question: txt('Binary Search beginnt mit dieser Liste. Welches Element wird zuerst angesehen?', 'Binary Search starts with this list. Which element is checked first?'),
        solution: txt(`Mitte: m = (0 + ${list.length - 1}) // 2 = ${m}. Auf Platz ${m} steht ${list[m]}.`, `Middle: m = (0 + ${list.length - 1}) // 2 = ${m}. Position ${m} holds ${list[m]}.`),
      };
    }
    case 3: {
      const max = [100, 50, 60, 80][round % 4]!;
      const g = Math.floor(max * (0.3 + rand() * 0.4));
      const low = rand() < 0.5;
      const range = (a: number, b: number) => txt(`${a} bis ${b}`, `${a} to ${b}`);
      const c = choice(low ? [range(g + 1, max), range(g, max), range(1, g - 1), range(1, g)] : [range(1, g - 1), range(1, g), range(g + 1, max), range(g, max)], rand);
      const count = low ? max - g : g - 1;
      return {
        ...base,
        ...c,
        question: txt(
          `Zahlenraten von 1 bis ${max}: Du tippst ${g}. Antwort: „${low ? 'zu klein' : 'zu groß'}“. Welche Zahlen sind noch möglich?`,
          `Guess the number from 1 to ${max}: you say ${g}. Answer: "${low ? 'too small' : 'too large'}". Which numbers are still possible?`,
        ),
        solution: txt(
          `${g} ist ${low ? 'zu klein, also ist die gesuchte Zahl größer' : 'zu groß, also ist die gesuchte Zahl kleiner'}. Auch ${g} selbst fällt weg. Es bleiben ${count} Zahlen.`,
          `${g} is ${low ? 'too small, so the number is larger' : 'too large, so the number is smaller'}. ${g} itself is ruled out too. That leaves ${count} numbers.`,
        ),
      };
    }
    case 4: {
      const size = 6;
      const good = sortedList(size, nn);
      const bad = [0, 1, 2].map((k) => {
        const a = sortedList(size, nn + 200 * (k + 1));
        // Genau ein Paar vertauscht: Der Fehler ist zu sehen, aber nicht auf den ersten Blick
        const i = k === 0 ? 0 : k === 1 ? 2 : 4;
        [a[i], a[i + 1]] = [a[i + 1]!, a[i]!];
        return a;
      });
      const c = choice(
        [good, ...bad].map((a) => txt(listText(a), listText(a))),
        rand,
      );
      return {
        ...base,
        ...c,
        mono: true,
        question: txt('In welcher Liste findet Binary Search jedes Element zuverlässig?', 'In which list does Binary Search reliably find every element?'),
        solution: txt(
          `Nur ${listText(good)} ist aufsteigend sortiert. In den anderen Listen steht ein Paar falsch herum; dort kann die falsche Hälfte verworfen werden.`,
          `Only ${listText(good)} is sorted in ascending order. In the other lists one pair is the wrong way round, so the wrong half may be discarded.`,
        ),
      };
    }
    case 5: {
      const max = [100, 31, 60, 15, 1000, 200][round % 6]!;
      const k = maxBinary(max);
      const p = num(2 ** k - 1);
      const q = num(2 ** (k - 1) - 1);
      const m = num(max);
      return {
        ...base,
        question: txt(`Zahlenraten von 1 bis ${m.de}: Du nimmst immer die Mitte. Wie viele Tipps brauchst du höchstens?`, `Guess the number from 1 to ${m.en}: you always choose the middle. How many guesses do you need at most?`),
        answer: k,
        solution: txt(
          `Mit ${k - 1} Tipps schafft man sicher ${q.de} Zahlen (2 hoch ${k - 1} minus 1), mit ${k} Tipps ${p.de}. Für ${m.de} Zahlen sind es also höchstens ${k}.`,
          `${k - 1} guesses are enough for ${q.en} numbers (2 to the power ${k - 1} minus 1), ${k} guesses for ${p.en}. So for ${m.en} numbers it takes at most ${k}.`,
        ),
      };
    }
    case 6: {
      const size = [25, 40, 120, 64][round % 4]!;
      return {
        ...base,
        question: txt(`Eine unsortierte Liste hat ${size} Elemente. x kommt nicht vor. Wie viele Vergleiche macht Linear Search?`, `An unsorted list has ${size} elements. x does not occur. How many comparisons does Linear Search make?`),
        answer: runLinear(
          Array.from({ length: size }, (_, i) => i),
          -1,
        ).comparisons,
        solution: txt(
          `Ohne Ordnung kann x überall stehen. Erst wenn alle ${size} Elemente angesehen sind, steht fest: x kommt nicht vor.`,
          `Without any order x could be anywhere. Only after checking all ${size} elements is it certain that x does not occur.`,
        ),
      };
    }
    case 7: {
      const list = sortedList(11 + (round % 3) * 2, nn);
      const at = placeWithDepth(list, 3 + (round % 2), rand);
      const x = list[at]!;
      const run = runBinary(list, x);
      const path = run.seen.map((i) => list[i]).join(', ');
      return {
        ...base,
        show: list,
        question: txt(`Binary Search sucht x = ${x}. Wie viele Vergleiche sind nötig?`, `Binary Search looks for x = ${x}. How many comparisons are needed?`),
        answer: run.comparisons,
        solution: txt(`Angesehen werden nacheinander ${path}. Das sind ${countText(run.comparisons).de}.`, `The elements checked are ${path}. That makes ${countText(run.comparisons).en}.`),
      };
    }
    case 8: {
      const list = sortedList(15, nn);
      const at = placeWithDepth(list, 4, rand);
      const x = list[at]!;
      const run = runBinary(list, x);
      const path = run.seen.map((i) => list[i]!);
      const other = (p: number) => runBinary(list, list[p]!).seen.map((i) => list[i]!);
      const wrongs = [at + 2, at - 2, at + 4, at - 4, 14 - at, at + 6, at - 6].filter((p) => p >= 0 && p < 15).map(other);
      const c = choice(
        [path, ...wrongs.filter((w) => w.length === path.length)].map((a) => txt(a.join(' → '), a.join(' → '))),
        rand,
      );
      return {
        ...base,
        ...c,
        mono: true,
        show: list,
        question: txt(`Binary Search sucht x = ${x}. Welche Elemente werden der Reihe nach angesehen?`, `Binary Search looks for x = ${x}. Which elements are checked, in order?`),
        solution: txt(run.ranges.map((q) => `left = ${q.l}, right = ${q.r}: m = ${q.m} (${list[q.m]})`).join('; ') + '.', run.ranges.map((q) => `left = ${q.l}, right = ${q.r}: m = ${q.m} (${list[q.m]})`).join('; ') + '.'),
      };
    }
    case 9: {
      const n0 = [1000, 500, 2000, 100][round % 4]!;
      const factor = [2, 4, 8, 1000][round % 4]!;
      const a = maxBinary(n0);
      const b = maxBinary(n0 * factor);
      const s0 = num(n0);
      const s1 = num(n0 * factor);
      return {
        ...base,
        question: txt(
          `Bei ${s0.de} sortierten Elementen braucht Binary Search höchstens ${a} Vergleiche. Wie viele sind es höchstens bei ${s1.de} Elementen?`,
          `With ${s0.en} sorted elements Binary Search needs at most ${a} comparisons. How many at most with ${s1.en} elements?`,
        ),
        answer: b,
        solution: txt(
          factor === 1000
            ? `2 hoch ${b - 1} ist höchstens ${s1.de}, 2 hoch ${b} ist größer. Also höchstens ${b}: Tausendmal so viele Daten kosten nur ${b - a} Vergleiche mehr.`
            : `Jede Verdopplung kostet genau einen Vergleich mehr. ${s1.de} ist das ${factor}-Fache, also ${b - a}-mal verdoppelt: ${a} + ${b - a} = ${b}.`,
          factor === 1000
            ? `2 to the power ${b - 1} is at most ${s1.en}, 2 to the power ${b} is larger. So at most ${b}: a thousand times as much data costs only ${b - a} more comparisons.`
            : `Each doubling costs exactly one more comparison. ${s1.en} is ${factor} times as many, so ${b - a} doubling${b - a === 1 ? '' : 's'}: ${a} + ${b - a} = ${b}.`,
        ),
      };
    }
    case 10: {
      const list = sortedList(15, nn);
      const at = placeWithDepth(list, 4, rand);
      const x = list[at]!;
      const run = runBinary(list, x);
      const q = run.ranges[2]!;
      const p = run.ranges[1]!;
      const fmt = (l: number, r: number) => txt(`left = ${l}, right = ${r}`, `left = ${l}, right = ${r}`);
      const c = choice([fmt(q.l, q.r), fmt(p.l, p.r), at > p.m ? fmt(p.m, p.r) : fmt(p.l, p.m), at > p.m ? fmt(p.l, p.m - 1) : fmt(p.m + 1, p.r)], rand);
      return {
        ...base,
        ...c,
        mono: true,
        show: list,
        question: txt(`Binary Search sucht x = ${x}. Welche Werte haben left und right nach zwei Vergleichen?`, `Binary Search looks for x = ${x}. What are the values of left and right after two comparisons?`),
        solution: txt(
          `Start: left = 0, right = 14. m = ${run.ranges[0]!.m} (${list[run.ranges[0]!.m]}) führt zu left = ${p.l}, right = ${p.r}. m = ${p.m} (${list[p.m]}) führt zu left = ${q.l}, right = ${q.r}.`,
          `Start: left = 0, right = 14. m = ${run.ranges[0]!.m} (${list[run.ranges[0]!.m]}) leads to left = ${p.l}, right = ${p.r}. m = ${p.m} (${list[p.m]}) leads to left = ${q.l}, right = ${q.r}.`,
        ),
      };
    }
    case 11: {
      const size = [99, 49, 199, 9][round % 4]!;
      const mean = meanLinear(size);
      return {
        ...base,
        question: txt(
          `Eine Liste hat ${size} Elemente. x kommt vor, jeder Platz ist gleich wahrscheinlich. Wie viele Vergleiche macht Linear Search im Mittel?`,
          `A list has ${size} elements. x occurs, and every position is equally likely. How many comparisons does Linear Search make on average?`,
        ),
        answer: mean,
        solution: txt(`Es sind 1, 2, … oder ${size} Vergleiche, alle gleich oft. Das Mittel ist (1 + ${size}) / 2 = ${mean}.`, `It takes 1, 2, … or ${size} comparisons, each equally often. The mean is (1 + ${size}) / 2 = ${mean}.`),
      };
    }
    default: {
      const b = BUGS[round % BUGS.length]!;
      const code = [...CODE.binary];
      code[b.line - 1] = b.text;
      const never = txt('Nichts: Das Programm findet jedes Element, nur langsamer.', 'Nothing: the program finds every element, just more slowly.');
      const c = choice([b.effect, ...BUGS.filter((q) => q !== b).map((q) => q.effect), never], rand);
      return {
        ...base,
        ...c,
        code,
        question: txt(`In Zeile ${b.line} dieses Programms steckt ein Fehler. Was passiert?`, `Line ${b.line} of this program contains a mistake. What happens?`),
        solution: b.why,
      };
    }
  }
}

/** Antwort prüfen: Nummer der Auswahl (ab 1) oder Zahl. */
export function checkTask(task: SearchTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const s = input
    .trim()
    .replace(/[\s\u202f\u00a0]/g, '')
    .replace(',', '.')
    .replace('−', '-');
  if (s === '' || !Number.isFinite(Number(s))) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (!Number.isInteger(x) || x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(x - task.answer) < 1e-9 ? 'ok' : 'wrong';
}
