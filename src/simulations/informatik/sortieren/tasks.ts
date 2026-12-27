/**
 * Übungsaufgaben zu den Sortierverfahren: 18 Arten. 1 bis 6 und 13 bis
 * 15 haben Grundniveau, 7 bis 12 und 16 bis 18 erhöhtes Niveau; ab 13 geht es
 * um den Vergleich aller fünf Verfahren. Die Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar, `seededRandom`); jede Lösung kommt aus dem
 * Modell (`runSort`), nicht aus einer zweiten Rechnung.
 */
import { seededRandom } from '../../../sim-core';
import { count, txt, type Txt } from '../../../sim-core/info';
import { CASES } from './cases';
import { ALGO_SHORT, ANY_SHORT, FIVE, inversions, isSorted, makeInput, mergeBounds, pairs, runSort, workOf, type Algo, type FiveAlgo } from './model';

export const TASK_COUNT = 18;
export const isBasic = (kind: number): boolean => kind <= 6 || (kind >= 13 && kind <= 15);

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
function unsortedInput(n: number, seed: number, ok: (a: readonly number[]) => boolean = () => true): number[] {
  for (let s = seed; s < seed + 50; s++) {
    const a = makeInput('random', n, s);
    if (!isSorted(a) && ok(a)) return a;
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

/** Aufgabe Nummer n (nach 18 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): SortTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  // Auswahl innerhalb einer Aufgabenart: `nn % 3` wäre bei 18 Arten in jeder Runde gleich
  const vary = kind + round;
  const rand = seededRandom(nn * 37 + kind * 101 + 5);
  const level: 'basic' | 'advanced' = isBasic(kind) ? 'basic' : 'advanced';
  const base = { n: nn, kind, level };
  const noShow = { show: [] as number[], showLabel: txt('', '') };
  const choiceState = (question: Txt, input: number[], correct: number[], pool: number[][], solution: Txt, label: Txt = txt('Ausgangsreihung', 'Starting array')): SortTask => {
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
      // Zustand nach dem 1. Durchlauf von Bubble Sort
      const size = 5 + (round % 2);
      const input = unsortedInput(size, nn * 3);
      const run = runSort('bubble', input);
      const pool = [run.passes[1] ?? input, firstSwapOnly(input), runSort('selection', input).passes[0]!, [...input].sort((a, b) => a - b)];
      return choiceState(
        txt(`Die Reihung ${arr(input)} wird mit Bubble Sort sortiert. Wie sieht sie nach dem ersten Durchlauf aus?`, `The array ${arr(input)} is sorted with Bubble Sort. What does it look like after the first pass?`),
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
      // Vergleiche bei Selection Sort
      const size = 5 + (nn % 5);
      const input = makeInput(['random', 'sorted', 'reversed'][vary % 3] as 'random', size, nn);
      const run = runSort('selection', input);
      const c = run.counters.comparisons!;
      return {
        ...base,
        question: txt(
          `Eine Reihung mit ${size} Elementen wird mit Selection Sort sortiert (Beispiel: ${arr(input)}). Wie viele Vergleiche sind es?`,
          `An array of ${size} elements is sorted with Selection Sort (example: ${arr(input)}). How many comparisons are there?`,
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
      // Bubble Sort mit Abbruch auf sortierter Eingabe
      const size = 6 + (vary % 6);
      const input = makeInput('sorted', size);
      const run = runSort('bubblestop', input);
      const c = run.counters.comparisons!;
      return {
        ...base,
        question: txt(
          `Bubble Sort mit vorzeitigem Abbruch bekommt eine schon sortierte Reihung mit ${size} Elementen. Wie viele Vergleiche macht er?`,
          `Bubble Sort with early exit gets an already sorted array of ${size} elements. How many comparisons does it make?`,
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
      // Zustand nach dem 1. Durchlauf von Selection Sort
      const size = 5 + (round % 2);
      // Steht das Minimum schon vorn, ändert der erste Durchlauf nichts: neu ziehen
      const input = unsortedInput(size, nn * 5, (a) => a[0] !== Math.min(...a));
      const run = runSort('selection', input);
      const pool = [runSort('bubble', input).passes[0]!, runSort('insertion', input).passes[0]!, firstSwapOnly(input), run.passes[1] ?? input];
      const min = Math.min(...input);
      return choiceState(
        txt(`Die Reihung ${arr(input)} wird mit Selection Sort sortiert. Wie sieht sie nach dem ersten Durchlauf aus?`, `The array ${arr(input)} is sorted with Selection Sort. What does it look like after the first pass?`),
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
      const which: Algo = (['bubble', 'selection', 'insertion'] as const)[vary % 3]!;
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
            ? `Das größte Element ist nach rechts gewandert und mehrere Nachbarn wurden getauscht: Bubble Sort.`
            : which === 'selection'
              ? `Nur zwei Plätze haben sich geändert: Das kleinste Element wurde an Platz 0 getauscht: Selection Sort.`
              : `Die ersten beiden Elemente sind jetzt sortiert, der Rest ist unverändert: Insertion Sort.`,
          which === 'bubble'
            ? `The largest element has moved to the right and several neighbours were swapped: Bubble Sort.`
            : which === 'selection'
              ? `Only two positions changed: the smallest element was swapped to position 0: Selection Sort.`
              : `The first two elements are now sorted, the rest is unchanged: Insertion Sort.`,
        ),
        show: input,
        showLabel: txt('Vorher', 'Before'),
        show2: passes[which],
        show2Label: txt('Nach dem 1. Durchlauf', 'After the first pass'),
      };
    }
    case 6: {
      // Vertauschungen bei Bubble Sort, kleine Reihung
      const input = unsortedInput(4, nn * 7);
      const run = runSort('bubble', input);
      const sw = run.counters.swaps!;
      return {
        ...base,
        question: txt(`Bubble Sort sortiert ${arr(input)}. Wie viele Vertauschungen werden insgesamt gemacht?`, `Bubble Sort sorts ${arr(input)}. How many swaps are made in total?`),
        options: null,
        answer: sw,
        unit: txt('Vertauschungen', 'swaps'),
        solution: txt(
          `Jede Vertauschung beseitigt genau einen Fehlstand (ein Paar, das in falscher Reihenfolge steht). ${arr(input)} hat ${count(inversions(input), 'Fehlstand', 'Fehlstände')}, also ${count(sw, 'Vertauschung', 'Vertauschungen')}.`,
          `Every swap removes exactly one inversion (a pair in the wrong order). ${arr(input)} has ${count(inversions(input), 'inversion', 'inversions')}, so ${count(sw, 'swap', 'swaps')}.`,
        ),
        show: input,
        showLabel: txt('Eingabe', 'Input'),
      };
    }
    case 7: {
      // Verschiebungen beim Einfügen
      const size = 6 + (vary % 3);
      const input = unsortedInput(size, nn * 11);
      const run = runSort('insertion', input);
      const sh = run.counters.shifts!;
      const cmp = run.counters.comparisons!;
      return {
        ...base,
        question: txt(`Insertion Sort bekommt ${arr(input)}. Wie viele Verschiebungen werden insgesamt gemacht?`, `Insertion Sort gets ${arr(input)}. How many shifts are made in total?`),
        options: null,
        answer: sh,
        unit: txt('Verschiebungen', 'shifts'),
        solution: txt(
          `Jede Verschiebung beseitigt einen Fehlstand: ${arr(input)} hat ${count(inversions(input), 'Fehlstand', 'Fehlstände')}, also ${count(sh, 'Verschiebung', 'Verschiebungen')}. Vergleiche: ${cmp}, das sind Verschiebungen plus höchstens ein Vergleich je Element, das nicht ganz nach links wandert.`,
          `Every shift removes an inversion: ${arr(input)} has ${count(inversions(input), 'inversion', 'inversions')}, so ${count(sh, 'shift', 'shifts')}. Comparisons: ${cmp}, which is the shifts plus at most one comparison for each element that does not travel all the way to the left.`,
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
          `Selection Sort braucht für ${a} Elemente ${ca} Vergleiche. Wie viele Vergleiche braucht es für ${2 * a} Elemente?`,
          `Selection Sort needs ${ca} comparisons for ${a} elements. How many comparisons does it need for ${2 * a} elements?`,
        ),
        options: null,
        answer: pairs(2 * a),
        unit: txt('Vergleiche', 'comparisons'),
        solution: txt(
          `n · (n − 1)/2 mit n = ${2 * a}: ${2 * a} · ${2 * a - 1} / 2 = ${pairs(2 * a)}. Doppelt so viele Elemente bedeuten etwa viermal so viele Vergleiche (${pairs(2 * a)} : ${ca} ≈ ${(pairs(2 * a) / ca).toFixed(2).replace('.', ',')}), nicht doppelt so viele.`,
          `n · (n − 1)/2 with n = ${2 * a}: ${2 * a} · ${2 * a - 1} / 2 = ${pairs(2 * a)}. Twice as many elements means about four times as many comparisons (${pairs(2 * a)} : ${ca} ≈ ${(pairs(2 * a) / ca).toFixed(2)}), not twice as many.`,
        ),
        show: [],
        showLabel: txt('', ''),
      };
    }
    case 9: {
      // Stabilität
      const wanted = ['selection', 'insertion', 'bubble'][vary % 3] as Algo;
      const v = 2 + (vary % 3);
      // [v_a, v_b, 1]: gleiche Werte vorn, der kleinste ganz hinten
      const input = [v, v, 1];
      const run = runSort(
        wanted,
        input.map((x, i) => x * 10 + i),
        { key: (x) => Math.floor(x / 10) },
      );
      const tag = (x: number) => (Math.floor(x / 10) === v ? `${v}${'ab'[x % 10]!}` : String(Math.floor(x / 10)));
      const result = run.result.map(tag);
      const correctTxt = `[${result.join(', ')}]`;
      const stableTxt = `[1, ${v}a, ${v}b]`;
      const swappedTxt = `[1, ${v}b, ${v}a]`;
      const pool = [stableTxt, swappedTxt, `[${v}a, 1, ${v}b]`, `[${v}b, ${v}a, 1]`];
      const opts = [correctTxt, ...pool.filter((p) => p !== correctTxt)].slice(0, 4);
      const s = shuffled(
        opts.map((o) => txt(o, o)),
        0,
        rand,
      );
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
            ? `Das Minimum 1 wird mit ${v}a vertauscht und landet hinter ${v}b: ${correctTxt}. Selection Sort ist nicht stabil.`
            : `Gleiche Werte werden nie vertauscht oder überholt: ${correctTxt}. Dieses Verfahren ist stabil.`,
          wanted === 'selection' ? `The minimum 1 is swapped with ${v}a and ends up behind ${v}b: ${correctTxt}. Selection Sort is not stable.` : `Equal values are never swapped or overtaken: ${correctTxt}. This method is stable.`,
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
      const algo: Algo = vary % 2 === 0 ? 'insertion' : 'bubble';
      const run = runSort(algo, input);
      const correct = run.passes[1]!;
      const pool = [run.passes[0]!, run.passes[2] ?? run.result, runSort(algo === 'bubble' ? 'insertion' : 'bubble', input).passes[1]!, run.result];
      return choiceState(
        txt(`${ALGO_SHORT[algo].de} sortiert ${arr(input)}. Wie sieht die Reihung nach dem zweiten Durchlauf aus?`, `${ALGO_SHORT[algo].en} sorts ${arr(input)}. What does the array look like after the second pass?`),
        input,
        correct,
        pool,
        txt(
          algo === 'bubble'
            ? `Nach dem zweiten Durchlauf stehen die zwei größten Elemente rechts: ${arr(correct)}.`
            : `Nach dem zweiten Durchlauf sind die ersten drei Elemente zueinander sortiert, der Rest ist unverändert: ${arr(correct)}.`,
          algo === 'bubble' ? `After the second pass the two largest elements are at the right: ${arr(correct)}.` : `After the second pass the first three elements are sorted among themselves, the rest is unchanged: ${arr(correct)}.`,
        ),
      );
    }
    case 11: {
      // günstigster Fall
      const algo = (['insertion', 'bubblestop', 'selection'] as const)[vary % 3]!;
      const optsDe = ['schon sortiert', 'umgekehrt sortiert', 'zufällig', 'bei allen Eingaben gleich viele'];
      const optsEn = ['already sorted', 'sorted in reverse', 'random', 'the same for every input'];
      const correct = algo === 'selection' ? 3 : 0;
      const idx = [0, 1, 2, 3];
      const s = shuffled(
        idx.map((i) => txt(optsDe[i]!, optsEn[i]!)),
        correct,
        rand,
      );
      return {
        ...base,
        question: txt(`Für welche Eingabe braucht ${ALGO_SHORT[algo].de} (mit strikten Vergleichen) die wenigsten Vergleiche?`, `For which input does ${ALGO_SHORT[algo].en} (with strict comparisons) need the fewest comparisons?`),
        options: s.items,
        answer: s.answer,
        solution: txt(
          algo === 'selection'
            ? `Selection Sort sucht in jedem Durchlauf den ganzen Rest ab: immer n · (n − 1)/2 Vergleiche. Vorsortierte Daten helfen nicht.`
            : algo === 'insertion'
              ? `Bei sortierter Eingabe genügt je Element ein Vergleich: n − 1 Vergleiche statt n · (n − 1)/2.`
              : `Bei sortierter Eingabe sieht der erste Durchlauf keinen Tausch und das Verfahren hört auf: n − 1 Vergleiche.`,
          algo === 'selection'
            ? `Selection Sort scans the whole rest in every pass: always n · (n − 1)/2 comparisons. Presorted data does not help.`
            : algo === 'insertion'
              ? `With sorted input one comparison per element is enough: n − 1 comparisons instead of n · (n − 1)/2.`
              : `With sorted input the first pass sees no swap and the method stops: n − 1 comparisons.`,
        ),
        show: [],
        showLabel: txt('', ''),
      };
    }
    case 12: {
      // Bubble Sort mit Abbruch auf fast sortierter Eingabe: Zahl der Durchläufe/Vergleiche
      const size = 7 + (nn % 4);
      const input = makeInput('nearly', size, nn);
      const run = runSort('bubblestop', input);
      const c = run.counters.comparisons!;
      const passes = run.passes.length;
      return {
        ...base,
        question: txt(`Bubble Sort mit vorzeitigem Abbruch sortiert ${arr(input)}. Wie viele Vergleiche macht er insgesamt?`, `Bubble Sort with early exit sorts ${arr(input)}. How many comparisons does it make in total?`),
        options: null,
        answer: c,
        unit: txt('Vergleiche', 'comparisons'),
        solution: txt(
          `Es braucht ${count(passes, 'Durchlauf', 'Durchläufe')} (der letzte ohne Tausch). Die Durchläufe haben ${Array.from({ length: passes }, (_, i) => size - 1 - i).join(' + ')} = ${c} Vergleiche. Ohne Abbruch wären es ${pairs(size)}.`,
          `It needs ${count(passes, 'pass', 'passes')} (the last one without a swap). The passes have ${Array.from({ length: passes }, (_, i) => size - 1 - i).join(' + ')} = ${c} comparisons. Without early exit it would be ${pairs(size)}.`,
        ),
        show: input,
        showLabel: txt('Eingabe (fast sortiert)', 'Input (almost sorted)'),
      };
    }
    case 13: {
      // Wer braucht auf dieser Eingabe die wenigsten Vergleiche?
      const algos: FiveAlgo[] = ['selection', 'insertion', 'merge', 'quick'];
      const kinds = ['reversed', 'sorted', 'random'] as const;
      let input = makeInput(kinds[round % 3]!, 8, nn);
      const count = () => algos.map((a) => workOf(a, input).cmp);
      let c = count();
      // Bei Gleichstand an der Spitze wäre die Frage nicht eindeutig
      if (c.filter((x) => x === Math.min(...c)).length > 1) {
        input = makeInput('reversed', 8);
        c = count();
      }
      const best = c.indexOf(Math.min(...c));
      const s = shuffled(
        algos.map((a) => ANY_SHORT[a]),
        best,
        rand,
      );
      const list = (lang: 'de' | 'en') => algos.map((a, i) => `${ANY_SHORT[a][lang]} ${c[i]}`).join(', ');
      return {
        ...base,
        question: txt(
          'Welches Verfahren braucht für diese Reihung die wenigsten Vergleiche? (Quicksort nimmt den letzten Wert als Pivot.)',
          'Which algorithm needs the fewest comparisons for this array? (Quicksort takes the last value as pivot.)',
        ),
        options: s.items,
        answer: s.answer,
        solution: txt(
          `Gezählt: ${list('de')}. ${algos[best] === 'insertion' ? (isSorted(input) ? 'Schon sortierte Daten sind der günstigste Fall für Insertion Sort.' : 'Die Liste hat nur wenige Fehlstände, das hilft Insertion Sort.') : algos[best] === 'merge' ? 'Merge Sort halbiert immer, die Reihenfolge ist ihm fast egal.' : 'Hier teilt der Pivot günstig auf.'}`,
          `Counted: ${list('en')}. ${algos[best] === 'insertion' ? (isSorted(input) ? 'Data that is already sorted is the best case for Insertion Sort.' : 'The list has only few inversions, which helps Insertion Sort.') : algos[best] === 'merge' ? 'Merge Sort always halves, it hardly cares about the order.' : 'Here the pivot splits well.'}`,
        ),
        show: input,
        showLabel: txt('Eingabe', 'Input'),
      };
    }
    case 14: {
      // Eigenschaften: eine Aussage trifft auf genau ein Verfahren zu
      const unstable: FiveAlgo = round % 2 === 0 ? 'selection' : 'quick';
      const qs: { q: Txt; algos: FiveAlgo[]; sol: Txt }[] = [
        {
          q: txt('Welches dieser Verfahren ist nicht stabil?', 'Which of these algorithms is not stable?'),
          algos: [unstable, 'bubblestop', 'insertion', 'merge'],
          sol: txt(`${ANY_SHORT[unstable].de} tauscht über weite Strecken. Dabei kann ein Wert über einen gleichen springen.`, `${ANY_SHORT[unstable].en} swaps over long distances. A value can jump over an equal one.`),
        },
        {
          q: txt('Welches Verfahren braucht zum Sortieren eine zweite Liste?', 'Which algorithm needs a second list for sorting?'),
          algos: ['merge', 'selection', 'insertion', 'quick'],
          sol: txt('Merge Sort mischt zwei Teile in eine neue Liste. Die anderen sortieren in der Liste selbst.', 'Merge Sort merges two parts into a new list. The others sort inside the list itself.'),
        },
        {
          q: txt('Welches Verfahren macht für jede Eingabe der Länge n gleich viele Vergleiche?', 'Which algorithm makes the same number of comparisons for every input of length n?'),
          algos: ['selection', 'bubblestop', 'insertion', 'quick'],
          sol: txt('Selection Sort sucht immer den ganzen Rest ab: n · (n − 1)/2 Vergleiche, egal wie die Werte liegen.', 'Selection Sort always searches the whole rest: n · (n − 1)/2 comparisons, however the values are arranged.'),
        },
      ];
      const t = qs[round % 3]!;
      const s = shuffled(
        t.algos.map((a) => ANY_SHORT[a]),
        0,
        rand,
      );
      return { ...base, ...noShow, question: t.q, options: s.items, answer: s.answer, solution: t.sol };
    }
    case 15: {
      // Wachstum aus zwei gezählten Werten erkennen
      const size = 200 + 100 * (round % 4);
      const cfg = (
        [
          { a: 'selection', k: 'random', o: 2 },
          { a: 'merge', k: 'random', o: 1 },
          { a: 'insertion', k: 'sorted', o: 0 },
        ] as const
      )[round % 3]!;
      const [c1, c2] = [size, 2 * size].map((m) => workOf(cfg.a, makeInput(cfg.k, m, 1, m)).cmp) as [number, number];
      const opts = [
        txt('wie n: doppelt so viele Werte, doppelt so viele Vergleiche', 'like n: twice the values, twice the comparisons'),
        txt('wie n · log n: etwas mehr als doppelt so viele Vergleiche', 'like n · log n: a little more than twice the comparisons'),
        txt('wie n²: viermal so viele Vergleiche', 'like n²: four times the comparisons'),
      ];
      const f = c2 / c1;
      const [fd, fe] = [f.toFixed(2).replace('.', ','), f.toFixed(2)];
      return {
        ...base,
        ...noShow,
        question: txt(
          `Ein Verfahren braucht für ${size} Werte ${c1} Vergleiche und für ${2 * size} Werte ${c2}. Wie wächst sein Aufwand?`,
          `An algorithm needs ${c1} comparisons for ${size} values and ${c2} for ${2 * size} values. How does its cost grow?`,
        ),
        options: opts,
        answer: cfg.o,
        solution: txt(
          `${c2} : ${c1} ≈ ${fd}. Gezählt wurde ${ANY_SHORT[cfg.a].de}${cfg.a === 'insertion' ? ' auf schon sortierten Daten' : ''}.`,
          `${c2} : ${c1} ≈ ${fe}. The counted algorithm was ${ANY_SHORT[cfg.a].en}${cfg.a === 'insertion' ? ' on data that was already sorted' : ''}.`,
        ),
      };
    }
    case 16: {
      // Merge Sort: Höchstzahl der Vergleiche für Zweierpotenzen
      const levels = 3 + (round % 4);
      const size = 2 ** levels;
      const max = mergeBounds(size).max;
      return {
        ...base,
        ...noShow,
        question: txt(
          `Merge Sort sortiert ${size} Werte. Beim Mischen zu k Werten sind es höchstens k − 1 Vergleiche. Wie viele Vergleiche sind es insgesamt höchstens?`,
          `Merge Sort sorts ${size} values. Merging into k values takes at most k − 1 comparisons. What is the largest possible total number of comparisons?`,
        ),
        options: null,
        answer: max,
        unit: txt('Vergleiche', 'comparisons'),
        solution: txt(
          `Von unten nach oben: ${Array.from({ length: levels }, (_, i) => `${size / 2 ** (i + 1)} · ${2 ** (i + 1) - 1}`).join(' + ')} = ${max}. Selection Sort bräuchte ${pairs(size)}.`,
          `From bottom to top: ${Array.from({ length: levels }, (_, i) => `${size / 2 ** (i + 1)} · ${2 ** (i + 1) - 1}`).join(' + ')} = ${max}. Selection Sort would need ${pairs(size)}.`,
        ),
      };
    }
    case 17: {
      // Quicksort auf sortierter Liste
      const size = 9 + ((round * 3) % 8);
      return {
        ...base,
        ...noShow,
        question: txt(
          `Quicksort nimmt immer den letzten Wert als Pivot. Die Liste mit ${size} verschiedenen Werten ist schon sortiert. Wie viele Vergleiche sind es?`,
          `Quicksort always takes the last value as pivot. The list of ${size} different values is already sorted. How many comparisons are there?`,
        ),
        options: null,
        answer: workOf('quick', makeInput('sorted', size)).cmp,
        unit: txt('Vergleiche', 'comparisons'),
        solution: txt(
          `Der Pivot ist jedes Mal der größte Wert, der Rest wird nur um eins kürzer: ${size - 1} + ${size - 2} + … + 1 = ${pairs(size)}. So viele braucht Selection Sort immer.`,
          `The pivot is the largest value every time, the rest gets only one shorter: ${size - 1} + ${size - 2} + … + 1 = ${pairs(size)}. That is what Selection Sort always needs.`,
        ),
      };
    }
    case 18: {
      // Passendes Verfahren zu einem Alltagsfall
      const c = CASES[(round * 3 + 2) % CASES.length]!;
      const best = FIVE.find((a) => c.verdict[a][0] === 2)!;
      const others = FIVE.filter((a) => a !== best);
      others.splice(
        others.findIndex((a) => c.verdict[a][0] === 0),
        1,
      );
      const s = shuffled(
        [best, ...others].map((a) => ANY_SHORT[a]),
        0,
        rand,
      );
      return {
        ...base,
        ...noShow,
        question: txt(`${c.title.de}: ${c.story.de} Welches Verfahren passt am besten?`, `${c.title.en}: ${c.story.en} Which algorithm fits best?`),
        options: s.items,
        answer: s.answer,
        solution: txt(`${ANY_SHORT[best].de}. Darauf kommt es an: ${c.need.de}`, `${ANY_SHORT[best].en}. What matters: ${c.need.en}`),
      };
    }
  }
  // unerreichbar (kind ist 1 … 18), hält den Typ geschlossen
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
