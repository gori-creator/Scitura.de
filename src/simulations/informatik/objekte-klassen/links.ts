/**
 * Ansicht „Beziehungen“: Klassendiagramm mit Multiplizitäten und dazu Objekte,
 * die sich verbinden lassen. Geprüft wird jede Zahl an der Linie.
 */
import { txt, type Txt } from '../../../sim-core/info';

export type Kind = 'assoc' | 'aggr' | 'comp';
/** Von … bis …; `Infinity` steht für „*“. */
export type Range = readonly [number, number];
export interface Relation {
  key: string;
  kind: Kind;
  a: string;
  b: string;
  /** Leserichtung von a nach b, zum Beispiel „leiht aus“. */
  verb: Txt;
  /** So viele b gehören zu einem a (steht am Ende bei b). */
  perA: Range;
  /** So viele a gehören zu einem b (steht am Ende bei a). */
  perB: Range;
  countA: number;
  countB: number;
  /** Listenattribut in a. */
  list: string;
  about: Txt;
  /** Anfangslinks und eine gültige Lösung. */
  start: string;
  solution: string;
}
const MANY = Infinity;
export const RELATIONS: readonly Relation[] = [
  {
    key: 'buecher',
    kind: 'assoc',
    a: 'Leser',
    b: 'Buch',
    verb: txt('leiht aus', 'borrows'),
    perA: [0, 3],
    perB: [0, 1],
    countA: 2,
    countB: 5,
    list: 'bücher',
    about: txt('Ein Buch ist höchstens bei einer Person. Pro Person sind höchstens 3 Bücher erlaubt.', 'A book is with at most one person. At most 3 books are allowed per person.'),
    start: 'a1b1',
    solution: 'a1a2b3',
  },
  {
    key: 'haus',
    kind: 'comp',
    a: 'Haus',
    b: 'Raum',
    verb: txt('besteht aus', 'consists of'),
    perA: [1, MANY],
    perB: [1, 1],
    countA: 2,
    countB: 4,
    list: 'räume',
    about: txt('Jeder Raum gehört zu genau einem Haus. Ohne Haus gibt es den Raum nicht.', 'Every room belongs to exactly one house. Without the house there is no room.'),
    start: 'a1a2',
    solution: 'a1a2b3b4',
  },
  {
    key: 'mannschaft',
    kind: 'aggr',
    a: 'Mannschaft',
    b: 'Spieler',
    verb: txt('hat', 'has'),
    perA: [2, 4],
    perB: [0, 1],
    countA: 2,
    countB: 5,
    list: 'mitglieder',
    about: txt('Löst sich die Mannschaft auf, gibt es die Spieler weiter.', 'If the team breaks up, the players still exist.'),
    start: 'a1a2b3',
    solution: 'a1a2b3b4',
  },
  {
    key: 'kurs',
    kind: 'assoc',
    a: 'Kurs',
    b: 'Kind',
    verb: txt('wird besucht von', 'is attended by'),
    perA: [1, MANY],
    perB: [1, 2],
    countA: 3,
    countB: 4,
    list: 'kinder',
    about: txt(
      'Beide Seiten dürfen mehrere haben: Ein Kind besucht 1 oder 2 Kurse, ein Kurs hat beliebig viele Kinder, aber mindestens eins.',
      'Both sides may have several: a pupil attends 1 or 2 courses, a course has any number of pupils but at least one.',
    ),
    start: 'a1a2b2c2',
    solution: 'a1a2b2b3c4',
  },
  {
    key: 'rad',
    kind: 'comp',
    a: 'Fahrrad',
    b: 'Rad',
    verb: txt('besteht aus', 'consists of'),
    perA: [2, 2],
    perB: [1, 1],
    countA: 2,
    countB: 4,
    list: 'räder',
    about: txt('Eine einzelne Zahl heißt „genau so viele“: Jedes Fahrrad hat genau 2 Räder.', 'A single number means “exactly that many”: every bicycle has exactly 2 wheels.'),
    start: 'a1b3b4',
    solution: 'a1a2b3b4',
  },
];
export const relationOf = (key: string): Relation => RELATIONS.find((r) => r.key === key) ?? RELATIONS[0]!;
export const rangeText = ([lo, hi]: Range): string => (lo === hi ? String(lo) : lo === 0 && hi === Infinity ? '*' : `${lo}..${hi === Infinity ? '*' : hi}`);
export const inRange = (n: number, [lo, hi]: Range): boolean => n >= lo && n <= hi;

export type Link = readonly [number, number];
/** Links im Link der Seite: „a1“ verbindet das erste a mit dem ersten b. „-“ heißt: keine. */
export function readLinks(r: Relation, raw: string): Link[] {
  const seen = new Set<string>();
  const out: Link[] = [];
  for (const m of raw.matchAll(/([a-c])([1-5])/g)) {
    const [i, k] = ['abc'.indexOf(m[1]!), Number(m[2]) - 1];
    if (i >= r.countA || k >= r.countB || seen.has(m[0])) continue;
    seen.add(m[0]);
    out.push([i, k]);
  }
  return out;
}
export const writeLinks = (links: readonly Link[]): string =>
  [...links]
    .sort((p, q) => p[0] - q[0] || p[1] - q[1])
    .map(([i, k]) => 'abc'[i]! + (k + 1))
    .join('') || '-';
export function toggleLink(links: readonly Link[], i: number, k: number): Link[] {
  const rest = links.filter(([a, b]) => a !== i || b !== k);
  return rest.length < links.length ? rest : [...links, [i, k]];
}
export interface Fault {
  side: 'a' | 'b';
  index: number;
  have: number;
  want: Range;
}
/** Alle Objekte, deren Anzahl nicht zur Multiplizität passt. */
export function faultsOf(r: Relation, links: readonly Link[]): Fault[] {
  const out: Fault[] = [];
  for (let i = 0; i < r.countA; i++) {
    const have = links.filter(([a]) => a === i).length;
    if (!inRange(have, r.perA)) out.push({ side: 'a', index: i, have, want: r.perA });
  }
  for (let k = 0; k < r.countB; k++) {
    const have = links.filter(([, b]) => b === k).length;
    if (!inRange(have, r.perB)) out.push({ side: 'b', index: k, have, want: r.perB });
  }
  return out;
}
/** Objektname wie im Programm: `leser1`, `buch2`. */
export const objName = (cls: string, i: number): string => `${cls.toLowerCase()}${i + 1}`;
