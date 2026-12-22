/**
 * Bubble Sort, Selection Sort und Insertion Sort: die eine Fassung, die alle
 * Sortier-Simulationen lesen (`sortieren`, `bubble-sort`, `selection-sort`,
 * `insertion-sort`). Merge Sort und Quicksort stehen in `divide.ts`.
 *
 * Jedes Verfahren läuft einmal vollständig und hält jeden Zwischenstand mit
 * dem Schritt-Recorder des Informatik-Kerns fest. Die Ansichten lesen nur
 * diese Schritte; sie rechnen nichts selbst (docs/agenten/QUALITAET-INFORMATIK.md,
 * Abschnitt 2.1).
 *
 * Varianten (immer sichtbar benannt):
 * - Bubble Sort ohne vorzeitigen Abbruch: immer n−1 Durchläufe, der Bereich schrumpft um 1.
 * - Bubble Sort mit vorzeitigem Abbruch: hört nach einem Durchlauf ohne Vertauschung auf.
 * - Selection Sort: tauscht nur, wenn das Minimum nicht schon vorn steht.
 * - Insertion Sort: verschiebt statt zu tauschen.
 * Alle Vergleiche sind strikt (`>`, `<`): gleiche Werte werden nie bewegt.
 *
 * Gezählt werden Schlüsselvergleiche (`comparisons`), Vertauschungen (`swaps`)
 * und Verschiebungen (`shifts`); Schleifenbedingungen wie `j >= 0` zählen nicht.
 */
import { count } from '../fill';
import { seededRandom } from '../../anim';
import type { ArrayPointer } from '../array-view';
import { StepRecorder, txt, type Counters, type Step, type Txt } from '../steps';
import type { Role } from '../style';

/* ------------------------------------------------------------------ */
/* Typen                                                               */
/* ------------------------------------------------------------------ */

export type Algo = 'bubble' | 'bubblestop' | 'selection' | 'insertion';
export const ALGOS: readonly Algo[] = ['bubble', 'bubblestop', 'selection', 'insertion'];

export type InputKind = 'random' | 'sorted' | 'reversed' | 'nearly' | 'duplicates';
export const INPUT_KINDS: readonly InputKind[] = ['random', 'sorted', 'reversed', 'nearly', 'duplicates'];

/** Größte erlaubte Eingabe. */
export const MAX_N = 32;

export type PointerMark = ArrayPointer;

/** Zustand der Reihung in einem Schritt. */
export interface SortState {
  values: number[];
  /** Herkunft: ids[i] = ursprünglicher Platz des Elements, das jetzt an Platz i steht. */
  ids: number[];
  roles: (Role | null)[];
  ptrs: PointerMark[];
  /** Variablen für die Anzeige, z. B. [['i', '2'], ['j', '1']]. */
  vars: [string, string][];
  /** Länge des bisher sortierten Teils (gestrichelter Kasten), 0 = keiner. */
  sorted: number;
}

export interface SortRun {
  algo: Algo;
  input: number[];
  result: number[];
  /** Herkunft der Elemente im Ergebnis (für Stabilitätsprüfung). */
  resultIds: number[];
  steps: Step<SortState>[];
  counters: Counters;
  /** Zustand der Reihung nach jedem Durchlauf der äußeren Schleife. */
  passes: number[][];
  truncated: boolean;
}

export interface RunOptions {
  /** Schlüssel, nach dem verglichen wird (Standard: der Wert selbst). Für Stabilitätstests. */
  key?: (v: number) => number;
  /** Nur zählen, keine Schritte aufzeichnen (schnell, für die Aufwandskurven). */
  lite?: boolean;
}

/* ------------------------------------------------------------------ */
/* Code in der Lehrsprache                                             */
/* ------------------------------------------------------------------ */

export const CODE: Record<Algo, string[]> = {
  bubble: [
    'def bubble_sort(f):',
    '    n = len(f)',
    '    for i in range(n - 1):',
    '        for j in range(n - 1 - i):',
    '            if f[j] > f[j + 1]:',
    '                f[j], f[j + 1] = f[j + 1], f[j]',
  ],
  bubblestop: [
    'def bubble_sort(f):',
    '    n = len(f)',
    '    for i in range(n - 1):',
    '        swapped = False',
    '        for j in range(n - 1 - i):',
    '            if f[j] > f[j + 1]:',
    '                f[j], f[j + 1] = f[j + 1], f[j]',
    '                swapped = True',
    '        if not swapped:',
    '            break',
  ],
  selection: [
    'def selection_sort(f):',
    '    n = len(f)',
    '    for i in range(n - 1):',
    '        m = i',
    '        for j in range(i + 1, n):',
    '            if f[j] < f[m]:',
    '                m = j',
    '        if m != i:',
    '            f[i], f[m] = f[m], f[i]',
  ],
  insertion: [
    'def insertion_sort(f):',
    '    for i in range(1, len(f)):',
    '        x = f[i]',
    '        j = i - 1',
    '        while j >= 0 and f[j] > x:',
    '            f[j + 1] = f[j]',
    '            j = j - 1',
    '        f[j + 1] = x',
  ],
};

/** Zeilennummern (1-basiert) der wichtigen Stellen je Verfahren. */
export const LINES = {
  bubble: { pass: 3, compare: 5, swap: 6 },
  bubblestop: { pass: 4, compare: 6, swap: 7, flag: 8, check: 9, stop: 10 },
  selection: { pass: 4, compare: 6, newMin: 7, check: 8, swap: 9 },
  insertion: { lift: 3, start: 4, compare: 5, shift: 6, dec: 7, place: 8 },
} as const;

export const ALGO_NAME: Record<Algo, Txt> = {
  bubble: txt('Bubble Sort (ohne Abbruch)', 'Bubble Sort (no early exit)'),
  bubblestop: txt('Bubble Sort (mit Abbruch)', 'Bubble Sort (with early exit)'),
  selection: txt('Selection Sort', 'Selection Sort'),
  insertion: txt('Insertion Sort', 'Insertion Sort'),
};

export const ALGO_SHORT: Record<Algo, Txt> = {
  bubble: txt('Bubble Sort', 'Bubble Sort'),
  bubblestop: txt('Bubble Sort mit Abbruch', 'Bubble Sort, early exit'),
  selection: txt('Selection Sort', 'Selection Sort'),
  insertion: txt('Insertion Sort', 'Insertion Sort'),
};

/** Stabil: gleiche Werte behalten ihre Reihenfolge (mit strikten Vergleichen). */
export const STABLE: Record<Algo, boolean> = { bubble: true, bubblestop: true, selection: false, insertion: true };

/** Name des zweiten Zählers (Vertauschungen bzw. Verschiebungen). */
export function moveCounter(algo: Algo): 'swaps' | 'shifts' {
  return algo === 'insertion' ? 'shifts' : 'swaps';
}

export function counterNames(algo: Algo): [string, string] {
  return ['comparisons', moveCounter(algo)];
}

/** Bewegungen insgesamt: Vertauschungen, Verschiebungen und abgelegte Werte (Merge Sort). */
export function moves(c: Counters): number {
  return (c.swaps ?? 0) + (c.shifts ?? 0) + (c.placed ?? 0);
}

/* ------------------------------------------------------------------ */
/* Eingaben                                                            */
/* ------------------------------------------------------------------ */

export function clampN(n: number, max = MAX_N): number {
  return Math.max(0, Math.min(max, Math.round(Number.isFinite(n) ? n : 0)));
}

function shuffleInPlace(a: number[], rand: () => number): void {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
}

/**
 * Eingabe der gewünschten Art. Alle Arten außer „viele gleiche“ sind
 * Umordnungen von 1 … n. Gleicher `seed` ergibt gleiche Eingabe. `max` hebt
 * die übliche Obergrenze an, wenn nichts Schritt für Schritt gezeigt wird.
 */
export function makeInput(kind: InputKind, n: number, seed = 1, max = MAX_N): number[] {
  const size = clampN(n, max);
  const base = Array.from({ length: size }, (_, i) => i + 1);
  const rand = seededRandom(Math.imul(Math.round(seed) || 1, 7919) + size * 104729 + 17);
  switch (kind) {
    case 'sorted':
      return base;
    case 'reversed':
      return base.reverse();
    case 'random': {
      shuffleInPlace(base, rand);
      // Nicht zufällig sortiert herauskommen lassen (ab 3 Elementen): einmal weiter mischen.
      for (let k = 0; k < 4 && size >= 3 && isSorted(base); k++) shuffleInPlace(base, rand);
      return base;
    }
    case 'nearly': {
      if (size < 2) return base;
      const swaps = Math.max(1, Math.ceil(size / 8));
      const used = new Set<number>();
      let done = 0;
      for (let tries = 0; done < swaps && tries < 200; tries++) {
        const i = Math.floor(rand() * (size - 1));
        if (used.has(i) || used.has(i + 1) || used.has(i - 1)) continue;
        used.add(i);
        used.add(i + 1);
        [base[i], base[i + 1]] = [base[i + 1]!, base[i]!];
        done++;
      }
      if (done === 0) [base[0], base[1]] = [base[1]!, base[0]!];
      return base;
    }
    case 'duplicates': {
      const k = Math.max(2, Math.ceil(size / 3));
      const out = Array.from({ length: size }, () => 1 + Math.floor(rand() * k));
      return out;
    }
  }
}

export function isInputKind(v: string): v is InputKind {
  return (INPUT_KINDS as readonly string[]).includes(v);
}

export function isAlgo(v: string): v is Algo {
  return (ALGOS as readonly string[]).includes(v);
}

export function isSorted(a: readonly number[]): boolean {
  for (let i = 1; i < a.length; i++) if (a[i - 1]! > a[i]!) return false;
  return true;
}

/** Zahl der Fehlstände (Paare i < j mit a[i] > a[j]): so viele Vertauschungen benachbarter Elemente sind nötig. */
export function inversions(a: readonly number[]): number {
  let c = 0;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i]! > a[j]!) c++;
  return c;
}

/**
 * Kleinste Zahl beliebiger Vertauschungen zweier Elemente (Fernvertauschung)
 * für Reihungen ohne gleiche Werte: n minus Zahl der Zyklen. Bei gleichen
 * Werten wird die stabile Anordnung zugrunde gelegt (dann nur eine Obergrenze).
 */
export function minSwaps(a: readonly number[]): number {
  const n = a.length;
  const order = a.map((v, i) => ({ v, i })).sort((p, q) => p.v - q.v || p.i - q.i);
  // target[i] = Platz, an den das Element von Platz i gehört
  const target = new Array<number>(n);
  order.forEach((e, rank) => {
    target[e.i] = rank;
  });
  const seen = new Array<boolean>(n).fill(false);
  let cycles = 0;
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    cycles++;
    for (let j = i; !seen[j]; j = target[j]!) seen[j] = true;
  }
  return n - cycles;
}

/* ------------------------------------------------------------------ */
/* Aufzeichnung                                                        */
/* ------------------------------------------------------------------ */

interface EmitOptions {
  /** Welche Plätze schon an ihrem endgültigen Platz stehen. */
  done?: (i: number) => boolean;
  marks?: [number, Role][];
  ptrs?: PointerMark[];
  vars?: [string, string][];
  sorted?: number;
}

class Trace {
  readonly rec: StepRecorder<SortState>;
  readonly a: number[];
  readonly ids: number[];
  readonly n: number;
  readonly passes: number[][] = [];
  private readonly key: (v: number) => number;

  constructor(
    input: readonly number[],
    names: readonly string[],
    readonly lite: boolean,
    key: (v: number) => number,
  ) {
    this.a = [...input];
    this.ids = input.map((_, i) => i);
    this.n = input.length;
    this.rec = new StepRecorder<SortState>(names);
    this.key = key;
  }

  /** a[i] > a[j] nach dem Schlüssel (strikt). */
  gt(x: number, y: number): boolean {
    return this.key(x) > this.key(y);
  }

  lt(x: number, y: number): boolean {
    return this.key(x) < this.key(y);
  }

  swap(i: number, j: number): void {
    [this.a[i], this.a[j]] = [this.a[j]!, this.a[i]!];
    [this.ids[i], this.ids[j]] = [this.ids[j]!, this.ids[i]!];
  }

  endPass(): void {
    this.passes.push([...this.a]);
  }

  emit(line: number, text: () => Txt, o: EmitOptions = {}): void {
    if (this.lite) return;
    const roles: (Role | null)[] = new Array<Role | null>(this.n).fill(null);
    if (o.done) for (let i = 0; i < this.n; i++) if (o.done(i)) roles[i] = 'done';
    for (const [i, r] of o.marks ?? []) if (i >= 0 && i < this.n) roles[i] = r;
    this.rec.emit(
      {
        values: [...this.a],
        ids: [...this.ids],
        roles,
        ptrs: o.ptrs ?? [],
        vars: o.vars ?? [],
        sorted: o.sorted ?? 0,
      },
      line,
      text(),
    );
  }

  /** Letzter Schritt: alles fertig. */
  finish(line: number, algo: Algo): void {
    const c = this.rec.snapshot();
    const cmp = c.comparisons ?? 0;
    const mv = moves(c);
    const word = algo === 'insertion' ? (['Verschiebung', 'Verschiebungen', 'shift', 'shifts'] as const) : (['Vertauschung', 'Vertauschungen', 'swap', 'swaps'] as const);
    this.emit(line, () => txt(`Fertig: Die Reihung ist sortiert. ${count(cmp, 'Vergleich', 'Vergleiche')}, ${count(mv, word[0], word[1])}.`, `Done: the array is sorted. ${count(cmp, 'comparison', 'comparisons')}, ${count(mv, word[2], word[3])}.`), {
      done: () => true,
    });
  }
}

const sub = (i: number, d: number): string => (i + d < 0 ? `−${-(i + d)}` : String(i + d));

/* ------------------------------------------------------------------ */
/* Verfahren                                                           */
/* ------------------------------------------------------------------ */

function bubble(t: Trace, stop: boolean): void {
  const { a, n } = t;
  const L = stop ? LINES.bubblestop : LINES.bubble;
  const flag = (s: boolean) => (stop ? ([['swapped', s ? 'True' : 'False']] as [string, string][]) : []);
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    const fixed = n - i; // ab diesem Platz stehen die größten Elemente schon richtig
    t.emit(
      L.pass,
      () =>
        i === 0
          ? txt(`Durchlauf 1 von ${n - 1}: Das größte Element wandert Schritt für Schritt nach rechts.`, `Pass 1 of ${n - 1}: the largest element moves to the right step by step.`)
          : txt(
              `Durchlauf ${i + 1} von ${n - 1}: Platz ${n - i} ist fertig, es wird nur noch bis Platz ${n - 1 - i} verglichen.`,
              `Pass ${i + 1} of ${n - 1}: position ${n - i} is done, only positions up to ${n - 1 - i} are compared.`,
            ),
      { done: (k) => k >= fixed, vars: [['i', String(i)], ...flag(false)] },
    );
    for (let j = 0; j < n - 1 - i; j++) {
      t.rec.count('comparisons');
      const x = a[j]!;
      const y = a[j + 1]!;
      const bigger = t.gt(x, y);
      t.emit(
        L.compare,
        () =>
          txt(
            `Vergleiche f[${j}] = ${x} mit f[${j + 1}] = ${y}: ${x} > ${y} ist ${bigger ? 'wahr, also wird getauscht' : 'falsch, nichts passiert'}.`,
            `Compare f[${j}] = ${x} with f[${j + 1}] = ${y}: ${x} > ${y} is ${bigger ? 'true, so swap' : 'false, nothing happens'}.`,
          ),
        {
          done: (k) => k >= fixed,
          marks: [
            [j, 'compare'],
            [j + 1, 'compare'],
          ],
          ptrs: [{ index: j, label: 'j', series: 3 }],
          vars: [['i', String(i)], ['j', String(j)], ...flag(swapped)],
        },
      );
      if (bigger) {
        t.swap(j, j + 1);
        t.rec.count('swaps');
        swapped = true;
        t.emit(
          L.swap,
          () => txt(`Vertausche f[${j}] und f[${j + 1}]: ${y} steht jetzt links von ${x}.`, `Swap f[${j}] and f[${j + 1}]: ${y} is now to the left of ${x}.`),
          {
            done: (k) => k >= fixed,
            marks: [
              [j, 'swap'],
              [j + 1, 'swap'],
            ],
            ptrs: [{ index: j, label: 'j', series: 3 }],
            vars: [['i', String(i)], ['j', String(j)], ...flag(swapped)],
          },
        );
      }
    }
    t.endPass();
    if (stop) {
      const fixed2 = n - 1 - i; // nach dem Durchlauf ist auch Platz n−1−i fertig
      t.emit(
        LINES.bubblestop.check,
        () =>
          swapped
            ? txt(`Ende von Durchlauf ${i + 1}: Es wurde getauscht (swapped = True), also geht es weiter.`, `End of pass ${i + 1}: something was swapped (swapped = True), so it continues.`)
            : txt(`Ende von Durchlauf ${i + 1}: Es wurde nichts getauscht (swapped = False). Die Reihung ist sortiert.`, `End of pass ${i + 1}: nothing was swapped (swapped = False). The array is sorted.`),
        { done: (k) => k >= fixed2 || !swapped, vars: [['i', String(i)], ...flag(swapped)] },
      );
      if (!swapped) {
        t.emit(LINES.bubblestop.stop, () => txt('break: Die Schleife wird vorzeitig verlassen.', 'break: the loop is left early.'), {
          done: () => true,
          vars: [['i', String(i)], ...flag(false)],
        });
        break;
      }
    }
  }
}

function selection(t: Trace): void {
  const { a, n } = t;
  const L = LINES.selection;
  for (let i = 0; i < n - 1; i++) {
    let m = i;
    t.emit(
      L.pass,
      () => txt(`Platz ${i}: Suche das kleinste Element ab Platz ${i}. Vorläufig ist m = ${i}.`, `Position ${i}: find the smallest element from position ${i} on. For now m = ${i}.`),
      {
        done: (k) => k < i,
        marks: [[i, 'current']],
        ptrs: [{ index: i, label: 'i', series: 0 }],
        vars: [['i', String(i)], ['m', String(m)]],
      },
    );
    for (let j = i + 1; j < n; j++) {
      t.rec.count('comparisons');
      const x = a[j]!;
      const y = a[m]!;
      const smaller = t.lt(x, y);
      t.emit(
        L.compare,
        () =>
          txt(
            `Vergleiche f[${j}] = ${x} mit dem bisherigen Minimum f[${m}] = ${y}: ${x} < ${y} ist ${smaller ? 'wahr, neues Minimum' : 'falsch, Minimum bleibt'}.`,
            `Compare f[${j}] = ${x} with the minimum so far f[${m}] = ${y}: ${x} < ${y} is ${smaller ? 'true, new minimum' : 'false, minimum stays'}.`,
          ),
        {
          done: (k) => k < i,
          marks: [
            [m, 'current'],
            [j, 'compare'],
          ],
          ptrs: [
            { index: i, label: 'i', series: 0 },
            { index: j, label: 'j', series: 3 },
            { index: m, label: 'm', series: 5 },
          ],
          vars: [['i', String(i)], ['j', String(j)], ['m', String(m)]],
        },
      );
      if (smaller) {
        m = j;
        t.emit(
          L.newMin,
          () => txt(`m = ${j}: Das Minimum steht jetzt an Platz ${j} (Wert ${x}).`, `m = ${j}: the minimum is now at position ${j} (value ${x}).`),
          {
            done: (k) => k < i,
            marks: [[m, 'current']],
            ptrs: [
              { index: i, label: 'i', series: 0 },
              { index: m, label: 'j,m', series: 5 },
            ],
            vars: [['i', String(i)], ['j', String(j)], ['m', String(m)]],
          },
        );
      }
    }
    const need = m !== i;
    t.emit(
      L.check,
      () =>
        need
          ? txt(`Das Minimum ${a[m]} steht an Platz ${m}, nicht an Platz ${i}: Es wird getauscht.`, `The minimum ${a[m]} is at position ${m}, not at position ${i}: swap.`)
          : txt(`Das Minimum ${a[m]} steht schon an Platz ${i}: kein Tausch nötig.`, `The minimum ${a[m]} is already at position ${i}: no swap needed.`),
      {
        done: (k) => k < i,
        marks: [[m, 'current']],
        ptrs: [
          { index: i, label: need ? 'i' : 'i,m', series: 0 },
          ...(need ? [{ index: m, label: 'm', series: 5 }] : []),
        ],
        vars: [['i', String(i)], ['m', String(m)]],
      },
    );
    if (need) {
      const vi = a[i]!;
      const vm = a[m]!;
      t.swap(i, m);
      t.rec.count('swaps');
      t.emit(
        L.swap,
        () => txt(`Vertausche f[${i}] = ${vi} und f[${m}] = ${vm}: ${vm} steht jetzt an Platz ${i}, endgültig.`, `Swap f[${i}] = ${vi} and f[${m}] = ${vm}: ${vm} is now at position ${i}, for good.`),
        {
          done: (k) => k < i,
          marks: [
            [i, 'swap'],
            [m, 'swap'],
          ],
          ptrs: [{ index: i, label: 'i', series: 0 }],
          vars: [['i', String(i)], ['m', String(m)]],
        },
      );
    }
    t.endPass();
  }
}

function insertion(t: Trace): void {
  const { a, n } = t;
  const L = LINES.insertion;
  for (let i = 1; i < n; i++) {
    const x = a[i]!;
    const idX = t.ids[i]!;
    t.emit(
      L.lift,
      () => txt(`Nimm x = f[${i}] = ${x} heraus. Links davon (Platz 0 bis ${i - 1}) ist alles schon sortiert.`, `Take x = f[${i}] = ${x}. Everything to its left (positions 0 to ${i - 1}) is already sorted.`),
      { marks: [[i, 'current']], ptrs: [{ index: i, label: 'i', series: 0 }], vars: [['i', String(i)], ['x', String(x)]], sorted: i },
    );
    let j = i - 1;
    t.emit(
      L.start,
      () => txt(`j = ${j}: Es wird von rechts nach links gesucht, wo x hingehört.`, `j = ${j}: search from right to left for the place where x belongs.`),
      { marks: [[i, 'current']], ptrs: [{ index: i, label: 'i', series: 0 }, { index: j, label: 'j', series: 3 }], vars: [['i', String(i)], ['j', String(j)], ['x', String(x)]], sorted: i },
    );
    let go = true;
    while (go) {
      if (j < 0) {
        t.emit(
          L.compare,
          () => txt(`j = −1: Der Anfang ist erreicht, es gibt nichts mehr zu vergleichen (kein Vergleich gezählt).`, `j = −1: the start is reached, nothing left to compare (no comparison counted).`),
          { marks: [[0, 'current']], ptrs: [{ index: 0, label: 'j+1', series: 3 }], vars: [['i', String(i)], ['j', '−1'], ['x', String(x)]], sorted: i },
        );
        break;
      }
      t.rec.count('comparisons');
      const y = a[j]!;
      const bigger = t.gt(y, x);
      go = bigger;
      t.emit(
        L.compare,
        () =>
          txt(
            `Vergleiche f[${j}] = ${y} mit x = ${x}: ${y} > ${x} ist ${bigger ? 'wahr, f[' + j + '] rutscht nach rechts' : 'falsch, x gehört rechts davon hin'}.`,
            `Compare f[${j}] = ${y} with x = ${x}: ${y} > ${x} is ${bigger ? 'true, f[' + j + '] moves right' : 'false, x belongs to the right of it'}.`,
          ),
        {
          marks: [[j, 'compare']],
          ptrs: [{ index: i, label: 'i', series: 0 }, { index: j, label: 'j', series: 3 }],
          vars: [['i', String(i)], ['j', String(j)], ['x', String(x)]],
          sorted: i,
        },
      );
      if (!bigger) break;
      a[j + 1] = a[j]!;
      t.ids[j + 1] = t.ids[j]!;
      t.rec.count('shifts');
      t.emit(
        L.shift,
        () => txt(`f[${j + 1}] = f[${j}]: ${y} wird um einen Platz nach rechts verschoben (die Lücke wandert nach links).`, `f[${j + 1}] = f[${j}]: ${y} is shifted one position to the right (the gap moves left).`),
        {
          marks: [[j + 1, 'swap']],
          ptrs: [{ index: j, label: 'j', series: 3 }],
          vars: [['i', String(i)], ['j', String(j)], ['x', String(x)]],
          sorted: i,
        },
      );
      j--;
      t.emit(
        L.dec,
        () =>
          j >= 0
            ? txt(`j = ${j}: Der nächste Kandidat links davon.`, `j = ${j}: the next candidate to the left.`)
            : txt(`j = −1: Links von Platz 0 ist nichts mehr.`, `j = −1: there is nothing left of position 0.`),
        {
          marks: [[j + 1, 'swap']],
          ptrs: j >= 0 ? [{ index: j, label: 'j', series: 3 }] : [],
          vars: [['i', String(i)], ['j', sub(j, 0)], ['x', String(x)]],
          sorted: i,
        },
      );
    }
    // x an die Lücke setzen (die Herkunft des angehobenen Elements wandert mit)
    a[j + 1] = x;
    t.ids[j + 1] = idX;
    t.emit(
      L.place,
      () => txt(`f[${j + 1}] = x: ${x} wird an Platz ${j + 1} eingefügt. Platz 0 bis ${i} ist jetzt sortiert.`, `f[${j + 1}] = x: ${x} is inserted at position ${j + 1}. Positions 0 to ${i} are now sorted.`),
      { marks: [[j + 1, 'swap']], vars: [['i', String(i)], ['j', sub(j, 0)], ['x', String(x)]], sorted: i + 1 },
    );
    t.endPass();
  }
}

/* ------------------------------------------------------------------ */
/* Aufruf                                                              */
/* ------------------------------------------------------------------ */

/**
 * Führt ein Verfahren aus und zeichnet alle Schritte auf. Die Eingabe wird
 * nicht verändert.
 */
export function runSort(algo: Algo, input: readonly number[], opts: RunOptions = {}): SortRun {
  const key = opts.key ?? ((v: number) => v);
  const t = new Trace(input, counterNames(algo), !!opts.lite, key);
  const n = t.n;
  const first = (): void =>
    t.emit(
      0,
      () =>
        n <= 1
          ? txt(`Start: ${n === 0 ? 'Die Reihung ist leer' : 'Ein einzelnes Element'} – es gibt nichts zu sortieren.`, `Start: ${n === 0 ? 'the array is empty' : 'a single element'} – nothing to sort.`)
          : txt(`Start: ${n} Elemente. Das Programm weiß noch nicht, ob sie sortiert sind.`, `Start: ${n} elements. The program does not know yet whether they are sorted.`),
      { done: () => n <= 1 },
    );
  first();
  if (algo === 'bubble') bubble(t, false);
  else if (algo === 'bubblestop') bubble(t, true);
  else if (algo === 'selection') selection(t);
  else insertion(t);
  if (n > 1) t.finish(0, algo);
  return {
    algo,
    input: [...input],
    result: [...t.a],
    resultIds: [...t.ids],
    steps: t.rec.steps,
    counters: t.rec.snapshot(),
    passes: t.passes,
    truncated: t.rec.truncated,
  };
}

/* ------------------------------------------------------------------ */
/* Formeln und Aufwand                                                 */
/* ------------------------------------------------------------------ */

/** n(n−1)/2: Zahl der Paare, auch die Vergleiche im ungünstigen Fall. */
export function pairs(n: number): number {
  return n < 2 ? 0 : (n * (n - 1)) / 2;
}

/**
 * Vergleiche für sortierte bzw. umgekehrte Eingabe aus der Formel (Probe für die Tests).
 */
export function comparisonsFormula(algo: Algo, kind: 'sorted' | 'reversed', n: number): number {
  if (n < 2) return 0;
  if (kind === 'sorted' && (algo === 'bubblestop' || algo === 'insertion')) return n - 1;
  return pairs(n);
}

export type CostKind = 'sorted' | 'random' | 'reversed';
export const COST_KINDS: readonly CostKind[] = ['sorted', 'random', 'reversed'];
export type Metric = 'comparisons' | 'moves';

/** Zahl der festen Zufallsreihen, über die die Kurve „zufällig“ mittelt. */
export const RANDOM_RUNS = 20;

/**
 * Aufwand für n Elemente: Vergleiche oder Bewegungen. „Zufällig“ ist der
 * Mittelwert über `RANDOM_RUNS` feste Zufallsreihen (Seeds 1 … 20).
 */
export function cost(algo: Algo, kind: CostKind, n: number, metric: Metric): number {
  const one = (input: number[]): number => {
    const c = runSort(algo, input, { lite: true }).counters;
    return metric === 'comparisons' ? (c.comparisons ?? 0) : moves(c);
  };
  if (kind === 'sorted') return one(makeInput('sorted', n));
  if (kind === 'reversed') return one(makeInput('reversed', n));
  let sum = 0;
  for (let s = 1; s <= RANDOM_RUNS; s++) sum += one(makeInput('random', n, s));
  return sum / RANDOM_RUNS;
}

/** Aufwandskurve für n = 2 … `max`. */
export function costCurve(algo: Algo, kind: CostKind, metric: Metric, max = MAX_N): { n: number; v: number }[] {
  const out: { n: number; v: number }[] = [];
  for (let n = 2; n <= max; n++) out.push({ n, v: cost(algo, kind, n, metric) });
  return out;
}

/* ------------------------------------------------------------------ */
/* Wettlauf                                                            */
/* ------------------------------------------------------------------ */

/**
 * Gemeinsamer Takt: ein Takt ist ein gezählter Vergleich oder eine gezählte
 * Bewegung. `ticks[k]` = Takte bis einschließlich Schritt k.
 */
export function stepTicks(run: Pick<SortRun, 'steps'>): number[] {
  return run.steps.map((s) => (s.counters.comparisons ?? 0) + moves(s.counters));
}

/** Letzter Schritt, der nach `t` Takten schon erreicht ist. */
export function stepAtTick(ticks: readonly number[], t: number): number {
  let lo = 0;
  let hi = ticks.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ticks[mid]! <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Gesamtzahl der Takte eines Laufs. */
export function totalTicks(run: Pick<SortRun, 'counters'>): number {
  const c = run.counters;
  return (c.comparisons ?? 0) + moves(c);
}

/** Reihenfolge im Wettlauf: wenigste Takte zuerst; Gleichstände teilen den Platz. */
export function placements(totals: readonly number[]): number[] {
  return totals.map((t) => 1 + totals.filter((u) => u < t).length);
}
