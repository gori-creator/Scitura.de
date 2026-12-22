/** Paare von Entitätstypen mit einer Regel in Worten und Beispieldaten zum Verbinden. */
import { txt, type Txt } from '../../../sim-core/info';
import type { Card, Link } from './erm';

export interface Pair {
  key: string;
  a: string;
  b: string;
  verb: string;
  up?: boolean;
  rule: Txt;
  card: Card;
  /** Beispielobjekte: Namen links und rechts. */
  left: readonly string[];
  right: readonly string[];
  /** Startdaten; sie passen oft auch zu einer zu engen Kardinalität. */
  start: string;
}
export const PAIRS: readonly Pair[] = [
  {
    key: 'klasse',
    a: 'Klasse',
    b: 'Kind',
    verb: 'hat',
    rule: txt('Eine Klasse hat viele Kinder. Jedes Kind geht in genau eine Klasse.', 'A class has many pupils. Every pupil is in exactly one class.'),
    card: '1n',
    left: ['7a', '7b', '7c'],
    right: ['Ada', 'Ben', 'Cem', 'Dana'],
    start: 'a1b2',
  },
  {
    key: 'kurs',
    a: 'Kind',
    b: 'Kurs',
    verb: 'belegt',
    rule: txt('Ein Kind darf mehrere Kurse belegen. In einem Kurs sind mehrere Kinder.', 'A pupil may take several courses. A course has several pupils.'),
    card: 'nm',
    left: ['Ada', 'Ben', 'Cem'],
    right: ['Robotik', 'Chor', 'Schach'],
    start: 'a1a2b3',
  },
  {
    key: 'ausweis',
    a: 'Person',
    b: 'Ausweis',
    verb: 'besitzt',
    rule: txt('Eine Person besitzt höchstens einen Ausweis. Jeder Ausweis gehört genau einer Person.', 'A person owns at most one passport. Every passport belongs to exactly one person.'),
    card: '11',
    left: ['Kim', 'Toni', 'Robin'],
    right: ['P-104', 'P-227', 'P-391'],
    start: 'a1b2c3',
  },
  {
    key: 'gehege',
    a: 'Tier',
    b: 'Gehege',
    verb: 'wohnt in',
    rule: txt('Jedes Tier wohnt in einem Gehege. In einem Gehege dürfen mehrere Tiere wohnen.', 'Every animal lives in one enclosure. Several animals may live in one enclosure.'),
    card: 'n1',
    left: ['Momo', 'Pia', 'Rudi'],
    right: ['Teich', 'Felsen', 'Wiese'],
    start: 'a1b1c2',
  },
  {
    key: 'buch',
    a: 'Buch',
    b: 'Leser',
    verb: 'bewertet',
    up: true,
    rule: txt('Ein Buch wird von vielen Personen bewertet. Jede Person darf viele Bücher bewerten.', 'A book is rated by many people. Every person may rate many books.'),
    card: 'nm',
    left: ['Nachtzug', 'Kompass', 'Inselweg'],
    right: ['Dana', 'Emil', 'Fee', 'Jan'],
    start: 'a1b2c3',
  },
  {
    key: 'wohnung',
    a: 'Haus',
    b: 'Wohnung',
    verb: 'hat',
    rule: txt('Ein Haus hat viele Wohnungen. Jede Wohnung liegt in genau einem Haus.', 'A house has many flats. Every flat is in exactly one house.'),
    card: '1n',
    left: ['H1', 'H2'],
    right: ['W1', 'W2', 'W3', 'W4'],
    start: 'a1a2b3',
  },
];
export const pairOf = (key: string): Pair => PAIRS.find((p) => p.key === key) ?? PAIRS[0]!;

/** Verbindungen aus dem Link (`a1b2`); leer heißt Startdaten, `-` keine. */
export function readLinks(p: Pair, raw: string): Link[] {
  const out: Link[] = [];
  for (const m of (raw || p.start).matchAll(/([a-e])(\d)/g)) {
    const [a, b] = [m[1]!.charCodeAt(0) - 97, Number(m[2]) - 1];
    if (a < p.left.length && b >= 0 && b < p.right.length && !out.some((l) => l[0] === a && l[1] === b)) out.push([a, b]);
  }
  return out;
}
export const writeLinks = (links: readonly Link[]): string => links.map(([a, b]) => String.fromCharCode(97 + a) + (b + 1)).join('') || '-';
export function toggleLink(links: readonly Link[], a: number, b: number): Link[] {
  const rest = links.filter((l) => l[0] !== a || l[1] !== b);
  return rest.length < links.length ? rest : [...links, [a, b]];
}
