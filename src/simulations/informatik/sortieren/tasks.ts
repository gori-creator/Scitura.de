/**
 * Übungsaufgaben zu den Sortierverfahren: 12 Arten, die ersten sechs auf dem
 * Grundniveau, die anderen auf erhöhtem Niveau. Die Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar, `seededRandom`); jede Lösung kommt aus dem
 * Modell (`runSort`), nicht aus einer zweiten Rechnung.
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { ALGO_SHORT, inversions, isSorted, makeInput, pairs, runSort, type Algo } from './model';

export const TASK_COUNT = 12;

export interface SortTask {
  /** Aufgabennummer (ab 1). */
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl: Index der richtigen Antwort (0-basiert); sonst die gesuchte Zahl. */
  answer: number;
  unit?: Txt;
  solution: Txt;
  /** Reihung, die über der Aufgabe gezeigt wird (leer: keine). */
  show: number[];
  /** Beschriftung der gezeigten Reihung. */
  showLabel: Txt;
  /** Zweite gezeigte Reihung (z. B. Zwischenstand). */
  show2?: number[];
  show2Label?: Txt;
  /** Herkunftsmarken (a, b, …) bei Stabilitätsaufgaben anzeigen. */
  tags?: boolean;
}

const arr = (a: readonly number[]): string => `[${a.join(', ')}]`;

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

/** Vier verschiedene Reihungen: die richtige und drei Ablenker (fehlende werden durch Vertauschungen aufgefüllt). */
function stateOptions(correct: number[], pool: number[][], rand: () => number): { options: number[][]; answer: number } {
  const seen = new Set<string>([arr(correct)]);
  const out: number[][] = [correct];
  for (const c of pool) {
    if (out.length >= 4) break;
    if (!seen.has(arr(c))) {
      seen.add(arr(c));
      out.push(c);
    }
  }
  for (let tries = 0; out.length < 4 && tries < 200; tries++) {
    const c = [...correct];
    const i = Math.floor(rand() * c.length);
    const j = Math.floor(rand() * c.length);
    [c[i], c[j]] = [c[j]!, c[i]!];
    if (!seen.has(arr(c))) {
      seen.add(arr(c));
      out.push(c);
    }
  }
  const s = shuffled(out, 0, rand);
  return { options: s.items, answer: s.answer };
}

/** Eingabe, die nicht schon sortiert ist (feste Reihe von Seeds). */
function unsortedInput(n: number, seed: number): number[] {
  for (let s = seed; s < seed + 50; s++) {
    const a = makeInput('random', n, s);
    if (!isSorted(a)) return a;
  }
  return makeInput('reversed', n);
}

/** Zustand nach nur dem ersten Vergleich mit Tausch (Ablenker „es wurde nur einmal getauscht“). */
function firstSwapOnly(input: readonly number[]): number[] {
  const a = [...input];
  for (let i = 0; i + 1 < a.length; i++) {
    if (a[i]! > a[i + 1]!) {
      [a[i], a[i + 1]] = [a[i + 1]!, a[i]!];
      break;
    }
  }
  return a;
}

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): SortTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 37 + kind * 101 + 5);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level };
  const noShow = { show: [] as number[], showLabel: txt('', '') };
  const choiceState = (
    question: Txt,
    input: number[],
    correct: number[],
    pool: number[][],
    solution: Txt,
    label: Txt = txt('Ausgangsreihung', 'Starting array'),
  ): SortTask => {
    const s = stateOptions(correct, pool, rand);
    return {
      ...base,
      question,
      options: s.options.map((o) => txt(arr(o), arr(o))),
      answer: s.answer,
      solution,
      show: input,
      showLabel: label,
    };
  };

  switch (kind) {
    case 1: {
      // Zustand nach dem 1. Durchlauf von Bubblesort
      const size = 5 + (round % 2);
      const input = unsortedInput(size, nn * 3);
      const run = runSort('bubble', input);
      const pool = [run.passes[1] ?? input, firstSwapOnly(input), runSort('selection', input).passes[0]!, [...input].sort((a, b) => a - b)];
      return choiceState(
        txt(`Die Reihung ${arr(input)} wird mit Bubblesort sortiert. Wie sieht sie nach dem ersten Durchlauf aus?`, `The array ${arr(input)} is sorted with bubble sort. What does it look like after the first pass?`),
        input,
        run.passes[0]!,
        pool,
        txt(
          `Im ersten Durchlauf wird von links nach rechts jedes Nachbarpaar verglichen und bei Bedarf getauscht: ${arr(input)} wird zu ${arr(run.passes[0]!)}. Das größte Element (${size}) steht danach ganz rechts. Dabei werden ${size - 1} Vergleiche gemacht.`,
          `In the first pass every neighbouring pair is compared from left to right and swapped if needed: ${arr(input)} becomes ${arr(run.passes[0]!)}. The largest element (${size}) is now at the far right. That took ${size - 1} comparisons.`,
        ),
      );
    }
    case 2: {
      // Vergleiche bei Sortieren durch Auswahl
      const size = 5 + (nn % 5);
      const input = makeInput(['random', 'sorted', 'reversed'][nn % 3] as 'random', size, nn);
      const run = runSort('selection', input);
      const c = run.counters.comparisons!;
      return {
        ...base,
        question: txt(
          `Eine Reihung mit ${size} Elementen wird durch Auswahl sortiert (Beispiel: ${arr(input)}). Wie viele Vergleiche sind es?`,
          `An array of ${size} elements is sorted by selection (example: ${arr(input)}). How many comparisons are there?`,
        ),
        options: null,
        answer: c,
        unit: txt('Vergleiche', 'comparisons'),
        solution: txt(
          `Im ersten Durchlauf ${size - 1} Vergleiche, im zweiten ${size - 2}, … im letzten 1: ${size} · ${size - 1} / 2 = ${c}. Die Zahl hängt nicht von der Reihenfolge ab.`,
          `${size - 1} comparisons in the first pass, ${size - 2} in the second, … 1 in the last: ${size} · ${size - 1} / 2 = ${c}. The number does not depend on the order.`,
        ),
        show: input,
        showLabel: txt('Beispiel', 'Example'),
      };
    }
    case 3: {
      // Bubblesort mit Abbruch auf sortierter Eingabe
      const size = 6 + (nn % 6);
      const input = makeInput('sorted', size);
      const run = runSort('bubblestop', input);
      const c = run.counters.comparisons!;
      return {
        ...base,
        question: txt(
          `Bubblesort mit vorzeitigem Abbruch bekommt eine schon sortierte Reihung mit ${size} Elementen. Wie viele Vergleiche macht er?`,
          `Bubble sort with early exit gets an already sorted array of ${size} elements. How many comparisons does it make?`,
        ),
        options: null,
        answer: c,
        unit: txt('Vergleiche', 'comparisons'),
        solution: txt(
          `Der erste Durchlauf vergleicht alle ${size - 1} Nachbarpaare und tauscht nichts. Dann endet das Verfahren: ${c} Vergleiche, 0 Vertauschungen. Ohne Abbruch wären es ${pairs(size)}.`,
          `The first pass compares all ${size - 1} neighbouring pairs and swaps nothing. Then it stops: ${c} comparisons, 0 swaps. Without early exit it would be ${pairs(size)}.`,
        ),
        show: input,
        showLabel: txt('Eingabe', 'Input'),
      };
    }
    case 4: {
      // Zustand nach dem 1. Durchlauf von Selectionsort
      const size = 5 + (round % 2);
      const input = unsortedInput(size, nn * 5);
      const run = runSort('selection', input);
      const pool = [runSort('bubble', input).passes[0]!, runSort('insertion', input).passes[0]!, firstSwapOnly(input), run.passes[1] ?? input];
      const min = Math.min(...input);
      return choiceState(
        txt(`Die Reihung ${arr(input)} wird durch Auswahl sortiert. Wie sieht sie nach dem ersten Durchlauf aus?`, `The array ${arr(input)} is sorted by selection. What does it look like after the first pass?`),
        input,
        run.passes[0]!,
        pool,
        txt(
          `Der erste Durchlauf sucht das kleinste Element (${min}) und tauscht es mit dem Element an Platz 0: ${arr(input)} wird zu ${arr(run.passes[0]!)}. Mehr passiert nicht.`,
          `The first pass finds the smallest element (${min}) and swaps it with the element at position 0: ${arr(input)} becomes ${arr(run.passes[0]!)}. Nothing else happens.`,
        ),
      );
    }
    case 5: {
      // Welches Verfahren hat diesen Zwischenstand erzeugt?
      const size = 6;
      let input = unsortedInput(size, nn);
      let passes: Record<Algo, number[]> = { bubble: [], bubblestop: [], selection: [], insertion: [] };
      for (let s = nn; s < nn + 400; s++) {
        input = makeInput('random', size, s);
        passes = {
          bubble: runSort('bubble', input).passes[0]!,
          bubblestop: [],
          selection: runSort('selection', input).passes[0]!,
          insertion: runSort('insertion', input).passes[0]!,
        };
        const keys = [arr(input), arr(passes.bubble), arr(passes.selection), arr(passes.insertion)];
        if (new Set(keys).size === 4) break;
      }
      const which: Algo = (['bubble', 'selection', 'insertion'] as const)[nn % 3]!;
      const algos: Algo[] = ['bubble', 'selection', 'insertion'];
      const opts = algos.map((a) => ALGO_SHORT[a]);
      const s = shuffled(opts, algos.indexOf(which), rand);
      const stateTxt = arr(passes[which]);
      return {
        ...base,
        question: txt(
          `Ein Verfahren hat die Reihung ${arr(input)} nach seinem ersten Durchlauf in ${stateTxt} verwandelt. Welches war es?`,
          `A method turned the array ${arr(input)} into ${stateTxt} after its first pass. Which one was it?`,
        ),
        options: s.items,
        answer: s.answer,
        solution: txt(
          which === 'bubble'
            ? `Das größte Element ist nach rechts gewandert und mehrere Nachbarn wurden getauscht: Bubblesort.`
            : which === 'selection'
              ? `Nur zwei Plätze haben sich geändert: Das kleinste Element wurde an Platz 0 getauscht: Sortieren durch Auswahl.`
              : `Die ersten beiden Elemente sind jetzt sortiert, der Rest ist unverändert: Sortieren durch Einfügen.`,
          which === 'bubble'
            ? `The largest element has moved to the right and several neighbours were swapped: bubble sort.`
            : which === 'selection'
              ? `Only two positions changed: the smallest element was swapped to position 0: selection sort.`
              : `The first two elements are now sorted, the rest is unchanged: insertion sort.`,
        ),
        show: input,
        showLabel: txt('Vorher', 'Before'),
        show2: passes[which],
        show2Label: txt('Nach dem 1. Durchlauf', 'After the first pass'),
      };
    }
    case 6: {
      // Vertauschungen bei Bubblesort, kleine Reihung
      const input = unsortedInput(4, nn * 7);
      const run = runSort('bubble', input);
      const sw = run.counters.swaps!;
      return {
        ...base,
        question: txt(`Bubblesort sortiert ${arr(input)}. Wie viele Vertauschungen werden insgesamt gemacht?`, `Bubble sort sorts ${arr(input)}. How many swaps are made in total?`),
        options: null,
        answer: sw,
        unit: txt('Vertauschungen', 'swaps'),
        solution: txt(
          `Jede Vertauschung beseitigt genau einen Fehlstand (ein Paar, das in falscher Reihenfolge steht). ${arr(input)} hat ${inversions(input)} Fehlstände, also ${sw} Vertauschungen.`,
          `Every swap removes exactly one inversion (a pair in the wrong order). ${arr(input)} has ${inversions(input)} inversions, so ${sw} swaps.`,
        ),
        show: input,
        showLabel: txt('Eingabe', 'Input'),
      };
    }
    case 7: {
      // Verschiebungen beim Einfügen
      const size = 6 + (nn % 3);
      const input = unsortedInput(size, nn * 11);
      const run = runSort('insertion', input);
      const sh = run.counters.shifts!;
      const cmp = run.counters.comparisons!;
      return {
        ...base,
        question: txt(
          `Sortieren durch Einfügen bekommt ${arr(input)}. Wie viele Verschiebungen werden insgesamt gemacht?`,
          `Insertion sort gets ${arr(input)}. How many shifts are made in total?`,
        ),
        options: null,
        answer: sh,
        unit: txt('Verschiebungen', 'shifts'),
        solution: txt(
          `Jede Verschiebung beseitigt einen Fehlstand: ${arr(input)} hat ${inversions(input)} Fehlstände, also ${sh} Verschiebungen. Vergleiche: ${cmp}, das sind Verschiebungen plus höchstens ein Vergleich je Element, das nicht ganz nach links wandert.`,
          `Every shift removes an inversion: ${arr(input)} has ${inversions(input)} inversions, so ${sh} shifts. Comparisons: ${cmp}, which is the shifts plus at most one comparison for each element that does not travel all the way to the left.`,
        ),
        show: input,
        showLabel: txt('Eingabe', 'Input'),
      };
    }
    case 8: {
      // Verdopplung von n
      const a = [4, 5, 6, 8, 10][nn % 5]!;
      const ca = pairs(a);
      return {
        ...base,
        question: txt(
          `Sortieren durch Auswahl braucht für ${a} Elemente ${ca} Vergleiche. Wie viele Vergleiche braucht es für ${2 * a} Elemente?`,
          `Selection sort needs ${ca} comparisons for ${a} elements. How many comparisons does it need for ${2 * a} elements?`,
        ),
        options: null,
        answer: pairs(2 * a),
        unit: txt('Vergleiche', 'comparisons'),
        solution: txt(
          `n(n−1)/2 mit n = ${2 * a}: ${2 * a} · ${2 * a - 1} / 2 = ${pairs(2 * a)}. Doppelt so viele Elemente bedeuten etwa viermal so viele Vergleiche (${pairs(2 * a)} : ${ca} ≈ ${(pairs(2 * a) / ca).toFixed(2).replace('.', ',')}), nicht doppelt so viele.`,
          `n(n−1)/2 with n = ${2 * a}: ${2 * a} · ${2 * a - 1} / 2 = ${pairs(2 * a)}. Twice as many elements means about four times as many comparisons (${pairs(2 * a)} : ${ca} ≈ ${(pairs(2 * a) / ca).toFixed(2)}), not twice as many.`,
        ),
        show: [],
        showLabel: txt('', ''),
      };
    }
    case 9: {
      // Stabilität
      const wanted = ['selection', 'insertion', 'bubble'][nn % 3] as Algo;
      const v = 2 + (nn % 3);
      // [v_a, v_b, 1]: gleiche Werte vorn, der kleinste ganz hinten
      const input = [v, v, 1];
      const run = runSort(wanted, input.map((x, i) => x * 10 + i), { key: (x) => Math.floor(x / 10) });
      const tag = (x: number) => (Math.floor(x / 10) === v ? `${v}${'ab'[x % 10]!}` : String(Math.floor(x / 10)));
      const result = run.result.map(tag);
      const correctTxt = `[${result.join(', ')}]`;
      const stableTxt = `[1, ${v}a, ${v}b]`;
      const swappedTxt = `[1, ${v}b, ${v}a]`;
      const pool = [stableTxt, swappedTxt, `[${v}a, 1, ${v}b]`, `[${v}b, ${v}a, 1]`];
      const opts = [correctTxt, ...pool.filter((p) => p !== correctTxt)].slice(0, 4);
      const s = shuffled(opts.map((o) => txt(o, o)), 0, rand);
      return {
        ...base,
        question: txt(
          `Die Reihung [${v}a, ${v}b, 1] hat zwei gleiche Werte (a und b merken sich die Herkunft). ${ALGO_SHORT[wanted].de} sortiert sie mit strikten Vergleichen. Was kommt heraus?`,
          `The array [${v}a, ${v}b, 1] has two equal values (a and b record where they came from). ${ALGO_SHORT[wanted].en} sorts it with strict comparisons. What is the result?`,
        ),
        options: s.items,
        answer: s.answer,
        solution: txt(
          wanted === 'selection'
            ? `Das Minimum 1 wird mit ${v}a vertauscht und landet hinter ${v}b: ${correctTxt}. Sortieren durch Auswahl ist nicht stabil.`
            : `Gleiche Werte werden nie vertauscht oder überholt: ${correctTxt}. Dieses Verfahren ist stabil.`,
          wanted === 'selection'
            ? `The minimum 1 is swapped with ${v}a and ends up behind ${v}b: ${correctTxt}. Selection sort is not stable.`
            : `Equal values are never swapped or overtaken: ${correctTxt}. This method is stable.`,
        ),
        show: [],
        showLabel: txt('', ''),
        tags: true,
      };
    }
    case 10: {
      // Zustand nach dem 2. Durchlauf
      const size = 6;
      const input = unsortedInput(size, nn * 13);
      const algo: Algo = nn % 2 === 0 ? 'insertion' : 'bubble';
      const run = runSort(algo, input);
      const correct = run.passes[1]!;
      const pool = [run.passes[0]!, run.passes[2] ?? run.result, runSort(algo === 'bubble' ? 'insertion' : 'bubble', input).passes[1]!, run.result];
      return choiceState(
        txt(
          `${ALGO_SHORT[algo].de} sortiert ${arr(input)}. Wie sieht die Reihung nach dem zweiten Durchlauf aus?`,
          `${ALGO_SHORT[algo].en} sorts ${arr(input)}. What does the array look like after the second pass?`,
        ),
        input,
        correct,
        pool,
        txt(
          algo === 'bubble'
            ? `Nach dem zweiten Durchlauf stehen die zwei größten Elemente rechts: ${arr(correct)}.`
            : `Nach dem zweiten Durchlauf sind die ersten drei Elemente zueinander sortiert, der Rest ist unverändert: ${arr(correct)}.`,
          algo === 'bubble'
            ? `After the second pass the two largest elements are at the right: ${arr(correct)}.`
            : `After the second pass the first three elements are sorted among themselves, the rest is unchanged: ${arr(correct)}.`,
        ),
      );
    }
    case 11: {
      // günstigster Fall
      const algo = (['insertion', 'bubblestop', 'selection'] as const)[nn % 3]!;
      const optsDe = ['schon sortiert', 'umgekehrt sortiert', 'zufällig', 'bei allen Eingaben gleich viele'];
      const optsEn = ['already sorted', 'sorted in reverse', 'random', 'the same for every input'];
      const correct = algo === 'selection' ? 3 : 0;
      const idx = [0, 1, 2, 3];
      const s = shuffled(idx.map((i) => txt(optsDe[i]!, optsEn[i]!)), correct, rand);
      return {
        ...base,
        question: txt(
          `Für welche Eingabe braucht ${ALGO_SHORT[algo].de} (mit strikten Vergleichen) die wenigsten Vergleiche?`,
          `For which input does ${ALGO_SHORT[algo].en} (with strict comparisons) need the fewest comparisons?`,
        ),
        options: s.items,
        answer: s.answer,
        solution: txt(
          algo === 'selection'
            ? `Das Auswahlverfahren sucht in jedem Durchlauf den ganzen Rest ab: immer n(n−1)/2 Vergleiche. Vorsortierte Daten helfen nicht.`
            : algo === 'insertion'
              ? `Bei sortierter Eingabe genügt je Element ein Vergleich: n−1 Vergleiche statt n(n−1)/2.`
              : `Bei sortierter Eingabe sieht der erste Durchlauf keinen Tausch und das Verfahren hört auf: n−1 Vergleiche.`,
          algo === 'selection'
            ? `Selection sort scans the whole rest in every pass: always n(n−1)/2 comparisons. Presorted data does not help.`
            : algo === 'insertion'
              ? `With sorted input one comparison per element is enough: n−1 comparisons instead of n(n−1)/2.`
              : `With sorted input the first pass sees no swap and the method stops: n−1 comparisons.`,
        ),
        show: [],
        showLabel: txt('', ''),
      };
    }
    case 12: {
      // Bubblesort mit Abbruch auf fast sortierter Eingabe: Zahl der Durchläufe/Vergleiche
      const size = 7 + (nn % 4);
      const input = makeInput('nearly', size, nn);
      const run = runSort('bubblestop', input);
      const c = run.counters.comparisons!;
      const passes = run.passes.length;
      return {
        ...base,
        question: txt(
          `Bubblesort mit vorzeitigem Abbruch sortiert ${arr(input)}. Wie viele Vergleiche macht er insgesamt?`,
          `Bubble sort with early exit sorts ${arr(input)}. How many comparisons does it make in total?`,
        ),
        options: null,
        answer: c,
        unit: txt('Vergleiche', 'comparisons'),
        solution: txt(
          `Es braucht ${passes} Durchläufe (der letzte ohne Tausch). Die Durchläufe haben ${Array.from({ length: passes }, (_, i) => size - 1 - i).join(' + ')} = ${c} Vergleiche. Ohne Abbruch wären es ${pairs(size)}.`,
          `It needs ${passes} passes (the last one without a swap). The passes have ${Array.from({ length: passes }, (_, i) => size - 1 - i).join(' + ')} = ${c} comparisons. Without early exit it would be ${pairs(size)}.`,
        ),
        show: input,
        showLabel: txt('Eingabe (fast sortiert)', 'Input (almost sorted)'),
      };
    }
  }
  // unerreichbar (kind ist 1 … 12), hält den Typ geschlossen
  return { ...base, question: txt('', ''), options: null, answer: 0, solution: txt('', ''), ...noShow };
}

/**
 * Antwort prüfen. Bei Auswahl zählt die Nummer der Antwort (1 …), sonst eine
 * ganze Zahl. `invalid`: leer, keine Zahl oder Nummer außerhalb.
 */
export function checkTask(task: SortTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const raw = input.trim().replace(',', '.').replace('−', '-');
  if (raw === '' || !/^-?\d+(\.0+)?$/.test(raw)) return 'invalid';
  const v = Math.round(Number(raw));
  if (task.options) {
    if (v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return v === task.answer ? 'ok' : 'wrong';
}
