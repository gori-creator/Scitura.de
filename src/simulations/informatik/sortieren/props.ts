/**
 * Eigenschaften der fünf Verfahren: Werte der Tabelle, Begründungen und die
 * gezählten Vergleiche dazu. Die Tests rechnen Wachstum und Stabilität nach.
 */
import { txt, type Txt } from '../../../sim-core/info';
import { bestQuick, FIVE, mergeBounds, pairs, workOf, anyCost, makeInput, type FiveAlgo } from './model';

export const PROPS = ['best', 'avg', 'worst', 'stable', 'memory'] as const;
export type Prop = (typeof PROPS)[number];

/** Mögliche Einträge je Spalte. */
export const CHOICES: Record<Prop, readonly Txt[]> = {
  best: [txt('n', 'n'), txt('n · log n', 'n · log n'), txt('n²', 'n²')],
  avg: [txt('n', 'n'), txt('n · log n', 'n · log n'), txt('n²', 'n²')],
  worst: [txt('n', 'n'), txt('n · log n', 'n · log n'), txt('n²', 'n²')],
  stable: [txt('ja', 'yes'), txt('nein', 'no')],
  memory: [txt('kaum', 'hardly any'), txt('offene Aufrufe', 'open calls'), txt('zweite Liste', 'second list')],
};

/** Richtiger Eintrag (Nummer in `CHOICES`). */
export const TABLE: Record<FiveAlgo, Record<Prop, number>> = {
  bubblestop: { best: 0, avg: 2, worst: 2, stable: 0, memory: 0 },
  selection: { best: 2, avg: 2, worst: 2, stable: 1, memory: 0 },
  insertion: { best: 0, avg: 2, worst: 2, stable: 0, memory: 0 },
  merge: { best: 1, avg: 1, worst: 1, stable: 0, memory: 2 },
  quick: { best: 1, avg: 1, worst: 2, stable: 1, memory: 1 },
};

export const WHY: Record<FiveAlgo, Record<Prop, Txt>> = {
  bubblestop: {
    best: txt('Die Liste ist schon sortiert: Der erste Durchlauf tauscht nichts, dann ist Schluss.', 'The list is already sorted: the first pass swaps nothing, then it stops.'),
    avg: txt('Meist sind fast alle Durchläufe nötig, denn kleine Werte rücken je Durchlauf nur einen Platz nach vorn.', 'Usually nearly all passes are needed, because small values move only one place forward per pass.'),
    worst: txt('Steht der kleinste Wert ganz hinten, sind alle Durchläufe nötig.', 'If the smallest value is at the very end, all passes are needed.'),
    stable: txt('Getauscht wird nur, wenn der linke Nachbar größer ist. Gleiche Werte überholen sich nie.', 'Neighbours are swapped only if the left one is larger. Equal values never overtake each other.'),
    memory: txt('Getauscht wird in der Liste selbst. Es genügen ein paar Variablen.', 'Swapping happens inside the list. A few variables are enough.'),
  },
  selection: {
    best: txt('Auch in einer sortierten Liste sucht es jedes Mal den ganzen Rest ab.', 'Even in a sorted list it searches the whole rest every time.'),
    avg: txt('Die Zahl der Vergleiche hängt nur von n ab, nie von der Reihenfolge.', 'The number of comparisons depends only on n, never on the order.'),
    worst: txt('Es gibt keinen schlechteren Fall: Es sind immer gleich viele Vergleiche.', 'There is no worse case: the number of comparisons is always the same.'),
    stable: txt('Beim Tausch über weite Strecken springt ein Wert über einen gleichen hinweg.', 'When swapping over long distances, a value jumps over an equal one.'),
    memory: txt('Getauscht wird in der Liste selbst. Gemerkt wird nur der Platz des kleinsten Werts.', 'Swapping happens inside the list. Only the position of the smallest value is stored.'),
  },
  insertion: {
    best: txt('Die Liste ist schon sortiert: Je Wert genügt ein Vergleich mit dem linken Nachbarn.', 'The list is already sorted: one comparison with the left neighbour per value is enough.'),
    avg: txt('Ein neuer Wert rückt im Mittel an der Hälfte der sortierten Werte vorbei.', 'On average a new value moves past half of the sorted values.'),
    worst: txt('Umgekehrt sortiert: Jeder neue Wert muss bis ganz nach vorn.', 'Sorted in reverse: every new value has to go all the way to the front.'),
    stable: txt('Verschoben wird nur, was größer ist. An gleichen Werten bleibt der neue Wert stehen.', 'Only larger values are shifted. The new value stops at equal values.'),
    memory: txt('Verschoben wird in der Liste selbst. Nur der neue Wert wird kurz gemerkt.', 'Shifting happens inside the list. Only the new value is stored for a moment.'),
  },
  merge: {
    best: txt('Halbiert wird immer. Auf jeder Ebene sind mindestens etwa halb so viele Vergleiche nötig, wie Werte da sind.', 'The list is always halved. Each level needs at least about half as many comparisons as there are values.'),
    avg: txt('Etwa log₂ n Ebenen, auf jeder fast n Vergleiche.', 'About log₂ n levels with almost n comparisons each.'),
    worst: txt('Auch im schlechtesten Fall bleibt es bei etwa log₂ n Ebenen mit weniger als n Vergleichen.', 'Even in the worst case there are only about log₂ n levels with fewer than n comparisons.'),
    stable: txt('Bei Gleichstand kommt der Wert aus dem linken Teil zuerst.', 'In a tie the value from the left part goes first.'),
    memory: txt('Gemischt wird in eine neue Liste. Sie kann so lang werden wie die ganze Liste.', 'Merging fills a new list. It can become as long as the whole list.'),
  },
  quick: {
    best: txt('Landet der Pivot immer in der Mitte, halbieren sich die Teile: etwa log₂ n Ebenen.', 'If the pivot always lands in the middle, the parts are halved: about log₂ n levels.'),
    avg: txt('Bei zufälliger Reihenfolge teilt der Pivot meist brauchbar auf.', 'With a random order the pivot usually splits the list well enough.'),
    worst: txt('Ist der Pivot immer der größte oder kleinste Wert, schrumpft die Liste je Ebene nur um eins.', 'If the pivot is always the largest or smallest value, the list shrinks by only one per level.'),
    stable: txt('Beim Aufteilen wird über weite Strecken getauscht. Dabei können sich gleiche Werte überholen.', 'Partitioning swaps over long distances. Equal values can overtake each other.'),
    memory: txt(
      'Sortiert wird in der Liste selbst. Aber jeder offene Aufruf braucht Platz: meist wenige, im schlechtesten Fall bis zu n.',
      'Sorting happens inside the list. But every open call needs memory: usually few, in the worst case up to n.',
    ),
  },
};

export const isFive = (v: string): v is FiveAlgo => (FIVE as readonly string[]).includes(v);
export const isProp = (v: string): v is Prop => (PROPS as readonly string[]).includes(v);

/** Gezählte Vergleiche im günstigsten, mittleren und ungünstigsten Fall; `null` bei den anderen Spalten. */
export function measured(algo: FiveAlgo, prop: Prop, n: number): number | null {
  if (prop === 'stable' || prop === 'memory') return null;
  if (prop === 'avg') return anyCost(algo, 'random', n, 'comparisons');
  if (algo === 'merge') return mergeBounds(n)[prop === 'best' ? 'min' : 'max'];
  if (algo === 'quick') return prop === 'best' ? bestQuick(n) : pairs(n);
  return workOf(algo, makeInput(prop === 'best' ? 'sorted' : 'reversed', n, 1, n)).cmp;
}

export const CELLS = FIVE.length * PROPS.length;
export const cellIndex = (algo: FiveAlgo, prop: Prop): number => FIVE.indexOf(algo) * PROPS.length + PROPS.indexOf(prop);
/** Liest den Stand der Tabelle aus dem Link: eine Ziffer je Zelle, 1 = richtig gelöst. */
export function solvedCells(raw: string): boolean[] {
  return Array.from({ length: CELLS }, (_, i) => raw[i] === '1');
}
export function solveCell(raw: string, algo: FiveAlgo, prop: Prop): string {
  const s = solvedCells(raw);
  s[cellIndex(algo, prop)] = true;
  return s.map((x) => (x ? '1' : '0')).join('');
}
