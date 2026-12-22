/**
 * Alltagsfälle für „Welches Verfahren passt?“. Jeder Fall hat eigene Daten;
 * die Zahlen in den Begründungen ({c} Vergleiche, {m} Bewegungen) werden an
 * diesen Daten gezählt. Urteil: 2 = passt gut, 1 = geht, 0 = ungünstig.
 */
import { txt, type Txt } from '../../../sim-core/info';
import type { ImageKey } from './tiles';
import { makeInput, workOf, type FiveAlgo, type Work } from './model';

export type Verdict = 0 | 1 | 2;
export interface SortCase {
  id: string;
  title: Txt;
  story: Txt;
  /** Worauf es ankommt. */
  need: Txt;
  image: ImageKey;
  input: () => number[];
  verdict: Record<FiveAlgo, readonly [Verdict, Txt]>;
}

const big = (seed: number): number[] => makeInput('random', 1000, seed, 1000);

export const CASES: readonly SortCase[] = [
  {
    id: 'karten',
    title: txt('Karten auf der Hand', 'Cards in your hand'),
    story: txt('Du ziehst zehn Karten, eine nach der anderen. Deine Hand soll nach jeder Karte geordnet sein.', 'You draw ten cards, one after the other. Your hand should be in order after every card.'),
    need: txt('Neue Werte kommen einzeln dazu.', 'New values arrive one at a time.'),
    image: 'karten',
    input: () => makeInput('random', 10, 3),
    verdict: {
      bubblestop: [0, txt('Nach jeder neuen Karte müsstest du wieder Nachbarn vergleichen, Durchlauf für Durchlauf.', 'After every new card you would have to compare neighbours again, pass after pass.')],
      selection: [0, txt('Es sucht die kleinste aller Karten. Dafür müssen alle Karten schon da sein.', 'It looks for the smallest of all cards. For that, all cards must be there already.')],
      insertion: [2, txt('Jede neue Karte kommt gleich an ihren Platz, die Hand bleibt immer geordnet.', 'Every new card goes straight to its place, and the hand always stays in order.')],
      merge: [0, txt('Es teilt die ganze Liste in Hälften. Dafür müssen alle Karten schon da sein.', 'It splits the whole list into halves. For that, all cards must be there already.')],
      quick: [0, txt('Es teilt alle Karten um eine Karte auf. Dafür müssen alle schon da sein.', 'It splits all cards around one card. For that, all of them must be there already.')],
    },
  },
  {
    id: 'bestenliste',
    title: txt('Neuer Eintrag in der Bestenliste', 'New entry in the high-score list'),
    story: txt('Eine Bestenliste mit 499 Einträgen ist schon sortiert. Hinten kommt ein neues Ergebnis dazu.', 'A high-score list with 499 entries is already sorted. A new result is added at the end.'),
    need: txt('Die Daten sind fast sortiert.', 'The data are almost sorted.'),
    image: 'pokal',
    input: () => [...Array.from({ length: 499 }, (_, i) => (i < 99 ? i + 1 : i + 2)), 100],
    verdict: {
      bubblestop: [0, txt('Der neue Wert rückt je Durchlauf nur einen Platz nach vorn: {c} {c|Vergleich|Vergleiche}.', 'The new value moves only one place forward per pass: {c} {c|comparison|comparisons}.')],
      selection: [0, txt('Es merkt nicht, dass fast alles stimmt: {c} {c|Vergleich|Vergleiche}.', 'It does not notice that nearly everything is right: {c} {c|comparison|comparisons}.')],
      insertion: [2, txt('Nur der neue Wert wandert, alles andere kostet je einen Vergleich: zusammen {c}.', 'Only the new value travels, everything else costs one comparison each: {c} in total.')],
      merge: [1, txt('Es zerlegt trotzdem die ganze Liste. Mit {c} {c|Vergleich|Vergleichen} ist es aber noch gut.', 'It still takes the whole list apart. With {c} {c|comparison|comparisons} it is still good, though.')],
      quick: [0, txt('Auf fast sortierten Daten ist der letzte Wert ein schlechter Pivot: {c} {c|Vergleich|Vergleiche}.', 'On almost sorted data the last value is a bad pivot: {c} {c|comparison|comparisons}.')],
    },
  },
  {
    id: 'messwerte',
    title: txt('Wetterstation mit wenig Speicher', 'Weather station with little memory'),
    story: txt('Ein kleiner Rechner sortiert 1000 Messwerte in zufälliger Reihenfolge. Für eine zweite Liste ist kein Platz.', 'A small computer sorts 1000 measured values in random order. There is no room for a second list.'),
    need: txt('Viele zufällige Daten, kaum zusätzlicher Speicher.', 'A lot of random data, hardly any extra memory.'),
    image: 'wetter',
    input: () => big(3),
    verdict: {
      bubblestop: [0, txt('Es braucht keinen Speicher, aber {c} {c|Vergleich|Vergleiche} und {m} {m|Vertauschung|Vertauschungen}.', 'It needs no memory, but {c} {c|comparison|comparisons} and {m} {m|swap|swaps}.')],
      selection: [0, txt('Es braucht keinen Speicher, aber {c} {c|Vergleich|Vergleiche}.', 'It needs no memory, but {c} {c|comparison|comparisons}.')],
      insertion: [0, txt('Es braucht keinen Speicher, aber bei zufälligen Daten {c} {c|Vergleich|Vergleiche}.', 'It needs no memory, but {c} {c|comparison|comparisons} on random data.')],
      merge: [0, txt('Mit {c} {c|Vergleich|Vergleichen} wäre es schnell, aber die zweite Liste passt nicht in den Speicher.', 'With {c} {c|comparison|comparisons} it would be fast, but the second list does not fit into memory.')],
      quick: [2, txt('Es sortiert in der Liste selbst und braucht nur {c} {c|Vergleich|Vergleiche}.', 'It sorts inside the list itself and needs only {c} {c|comparison|comparisons}.')],
    },
  },
  {
    id: 'laden',
    title: txt('Erst nach Preis, dann nach Sternen', 'First by price, then by stars'),
    story: txt(
      '1000 Artikel stehen schon nach Preis geordnet da. Jetzt sortierst du nach Sternen. Bei gleichen Sternen soll der Preis weiter stimmen.',
      '1000 items are already ordered by price. Now you sort by stars. For equal stars the price order should stay.',
    ),
    need: txt('Gleiche Werte behalten ihre Reihenfolge (stabil).', 'Equal values keep their order (stable).'),
    image: 'preis',
    input: () => big(4).map((x) => 1 + (x % 5)),
    verdict: {
      bubblestop: [1, txt('Es ist stabil, braucht aber {c} {c|Vergleich|Vergleiche}.', 'It is stable but needs {c} {c|comparison|comparisons}.')],
      selection: [0, txt('Es ist nicht stabil: Die Preise geraten durcheinander.', 'It is not stable: the prices get mixed up.')],
      insertion: [1, txt('Es ist stabil, braucht aber {c} {c|Vergleich|Vergleiche}.', 'It is stable but needs {c} {c|comparison|comparisons}.')],
      merge: [2, txt('Es ist stabil und braucht nur {c} {c|Vergleich|Vergleiche}.', 'It is stable and needs only {c} {c|comparison|comparisons}.')],
      quick: [0, txt('Es ist nicht stabil: Die Preise geraten durcheinander.', 'It is not stable: the prices get mixed up.')],
    },
  },
  {
    id: 'kisten',
    title: txt('Schwere Kisten ordnen', 'Putting heavy crates in order'),
    story: txt(
      'Zwölf schwere Kisten stehen in einer Reihe. Das Gewicht steht darauf, Vergleichen geht also schnell. Jedes Umstellen ist harte Arbeit.',
      'Twelve heavy crates stand in a row. The weight is written on them, so comparing is quick. Every move is hard work.',
    ),
    need: txt('Bewegen ist teuer, Vergleichen ist billig.', 'Moving is expensive, comparing is cheap.'),
    image: 'kiste',
    input: () => makeInput('random', 12, 5),
    verdict: {
      bubblestop: [0, txt('Es tauscht immer nur Nachbarn: {m} {m|Vertauschung|Vertauschungen}.', 'It only ever swaps neighbours: {m} {m|swap|swaps}.')],
      selection: [2, txt('Jeder Tausch bringt eine Kiste an ihren endgültigen Platz: nur {m} {m|Vertauschung|Vertauschungen}.', 'Every swap brings a crate to its final place: only {m} {m|swap|swaps}.')],
      insertion: [0, txt('Jede Kiste, die im Weg steht, rückt einen Platz weiter: {m} {m|Verschiebung|Verschiebungen}.', 'Every crate in the way moves one place on: {m} {m|shift|shifts}.')],
      merge: [0, txt('Auf jeder Ebene werden alle Kisten umgesetzt: {m}-mal, und du brauchst eine zweite Reihe.', 'On every level all crates are moved: {m} times, and you need a second row.')],
      quick: [1, txt('Es sind {m} {m|Vertauschung|Vertauschungen}: wenige, aber nicht die wenigsten.', 'There are {m} {m|swap|swaps}: few, but not the fewest.')],
    },
  },
  {
    id: 'notruf',
    title: txt('Notrufzentrale', 'Emergency call centre'),
    story: txt(
      'Ein Programm sortiert 1000 Einsätze. Es darf nie langsam werden, auch nicht bei einer ungünstigen Reihenfolge. Heute liegen die Daten genau umgekehrt.',
      'A program sorts 1000 calls. It must never become slow, not even with a bad order. Today the data are exactly in reverse.',
    ),
    need: txt('Auch der ungünstigste Fall muss schnell sein.', 'Even the worst case must be fast.'),
    image: 'rettung',
    input: () => makeInput('reversed', 1000, 1, 1000),
    verdict: {
      bubblestop: [0, txt('Umgekehrt sortiert ist der ungünstigste Fall: {c} {c|Vergleich|Vergleiche}.', 'Reverse order is the worst case: {c} {c|comparison|comparisons}.')],
      selection: [0, txt('Es braucht immer gleich lang, aber immer lang: {c} {c|Vergleich|Vergleiche}.', 'It always takes the same time, but always long: {c} {c|comparison|comparisons}.')],
      insertion: [0, txt('Jeder Wert muss bis ganz nach vorn: {c} {c|Vergleich|Vergleiche}.', 'Every value has to go all the way to the front: {c} {c|comparison|comparisons}.')],
      merge: [2, txt('Hier sind es {c} {c|Vergleich|Vergleiche}. Mehr als 8977 werden es bei 1000 Werten nie.', 'Here there are {c} {c|comparison|comparisons}. With 1000 values there are never more than 8977.')],
      quick: [0, txt('Meist ist es schnell. Aber hier ist der Pivot immer der kleinste oder der größte Wert: {c} {c|Vergleich|Vergleiche}.', 'Usually it is fast. But here the pivot is always the smallest or the largest value: {c} {c|comparison|comparisons}.')],
    },
  },
  {
    id: 'roboter',
    title: txt('Roboterarm mit kurzer Reichweite', 'Robot arm with a short reach'),
    story: txt('Ein Roboterarm steht auf Schienen vor acht Bauteilen. Er kann immer nur zwei Nachbarn vergleichen und vertauschen.', 'A robot arm on rails stands in front of eight parts. It can only ever compare and swap two neighbours.'),
    need: txt('Nur Nachbarn vergleichen und tauschen.', 'Only neighbours can be compared and swapped.'),
    image: 'arm',
    input: () => makeInput('random', 8, 2),
    verdict: {
      bubblestop: [2, txt('Mehr als Nachbarn vergleichen und tauschen braucht es nicht: {c} {c|Vergleich|Vergleiche}, {m} {m|Vertauschung|Vertauschungen}.', 'It needs nothing but comparing and swapping neighbours: {c} {c|comparison|comparisons}, {m} {m|swap|swaps}.')],
      selection: [0, txt('Es tauscht den kleinsten Wert über weite Strecken nach vorn. So weit reicht der Arm nicht.', 'It swaps the smallest value to the front over a long distance. The arm cannot reach that far.')],
      insertion: [
        1,
        txt(
          'Es hebt ein Bauteil heraus und verschiebt die anderen. Das ginge nur mit einer Ablage oder mit Tauschen statt Verschieben.',
          'It lifts one part out and shifts the others. That would need a tray, or swapping instead of shifting.',
        ),
      ],
      merge: [0, txt('Es braucht eine zweite Reihe zum Ablegen.', 'It needs a second row to put the parts down.')],
      quick: [0, txt('Es tauscht über weite Strecken. So weit reicht der Arm nicht.', 'It swaps over long distances. The arm cannot reach that far.')],
    },
  },
  {
    id: 'umfrage',
    title: txt('Umfrage mit Noten von 1 bis 6', 'Survey with grades from 1 to 6'),
    story: txt('1000 Fragebögen werden nach der Note sortiert. Es gibt nur sechs verschiedene Werte. Speicher ist genug da.', '1000 questionnaires are sorted by grade. There are only six different values. There is plenty of memory.'),
    need: txt('Viele Daten mit sehr vielen gleichen Werten.', 'A lot of data with very many equal values.'),
    image: 'klemm',
    input: () => big(5).map((x) => 1 + (x % 6)),
    verdict: {
      bubblestop: [0, txt('Gleiche Werte helfen kaum: {c} {c|Vergleich|Vergleiche}.', 'Equal values hardly help: {c} {c|comparison|comparisons}.')],
      selection: [0, txt('Die Werte sind ihm egal: {c} {c|Vergleich|Vergleiche}.', 'It does not care about the values: {c} {c|comparison|comparisons}.')],
      insertion: [0, txt('Es sind immer noch {c} {c|Vergleich|Vergleiche}.', 'There are still {c} {c|comparison|comparisons}.')],
      merge: [2, txt('Gleiche Werte stören es nicht: {c} {c|Vergleich|Vergleiche}.', 'Equal values do not bother it: {c} {c|comparison|comparisons}.')],
      quick: [0, txt('Gleiche Werte landen alle auf derselben Seite, die Teile werden sehr ungleich: {c} {c|Vergleich|Vergleiche}.', 'Equal values all land on the same side, so the parts become very uneven: {c} {c|comparison|comparisons}.')],
    },
  },
];

const memo = new Map<string, Work>();
/** Gezählte Schritte eines Verfahrens auf den Daten eines Falls. */
export function caseWork(c: SortCase, algo: FiveAlgo): Work {
  const key = `${c.id}${algo}`;
  let w = memo.get(key);
  if (!w) memo.set(key, (w = workOf(algo, c.input())));
  return w;
}
