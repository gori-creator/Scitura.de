/**
 * ER-Modelle und ihre Überführung in Tabellen. Jedes Modell ist eine Kette aus
 * drei Entitätstypen mit zwei Beziehungen. Namen stehen auf Deutsch da und
 * werden bei der Anzeige übersetzt (`say`).
 */
import { txt, type Txt } from '../../../sim-core/info';

/** Kardinalität von A zu B: `1n` heißt, ein A gehört zu vielen B, jedes B nur zu einem A. */
export type Card = '11' | '1n' | 'n1' | 'nm';
export const CARDS: readonly Card[] = ['11', '1n', 'n1', 'nm'];
/** Darf ein A mehrere B haben? */
export const manyB = (c: Card): boolean => c === '1n' || c === 'nm';
/** Darf ein B mehrere A haben? */
export const manyA = (c: Card): boolean => c === 'n1' || c === 'nm';
/** Zeichen an den beiden Enden: links bei A, rechts bei B. */
export const signs = (c: Card): [string, string] => (c === 'nm' ? ['n', 'm'] : [manyA(c) ? 'n' : '1', manyB(c) ? 'n' : '1']);
export const cardText = (c: Card): string => signs(c).join('\u00a0:\u00a0');

export interface EntityType {
  name: string;
  key: string;
  attrs: readonly string[];
  /** Beispielwerte zu den Attributen, je Zeile. */
  data: readonly (readonly string[])[];
}
export interface Relationship {
  /** Verb in der Raute. */
  name: string;
  /** Liest man die Raute von unten nach oben? */
  up?: boolean;
  /** Name der Tabelle, falls eine nötig wird. */
  table: string;
  card: Card;
  attrs: readonly string[];
  data: readonly (readonly string[])[];
}
export interface Model {
  key: string;
  title: Txt;
  entities: readonly [EntityType, EntityType, EntityType];
  /** `relations[0]` verbindet Typ 0 und 1, `relations[1]` Typ 1 und 2. */
  relations: readonly [Relationship, Relationship];
}
const NONE: readonly (readonly string[])[] = [[], [], [], []];

export const MODELS: readonly Model[] = [
  {
    key: 'schule',
    title: txt('Schule', 'School'),
    entities: [
      {
        name: 'Klasse',
        key: 'klasse_id',
        attrs: ['name', 'raum'],
        data: [
          ['7a', 'R12'],
          ['7b', 'R14'],
          ['7c', 'R15'],
        ],
      },
      {
        name: 'Kind',
        key: 'kind_id',
        attrs: ['name', 'alter'],
        data: [
          ['Ada', '13'],
          ['Ben', '12'],
          ['Cem', '13'],
        ],
      },
      {
        name: 'Kurs',
        key: 'kurs_id',
        attrs: ['titel', 'tag'],
        data: [
          ['Robotik', 'Mo'],
          ['Chor', 'Di'],
          ['Schach', 'Do'],
        ],
      },
    ],
    relations: [
      { name: 'hat', table: 'Zuordnung', card: '1n', attrs: [], data: NONE },
      { name: 'belegt', table: 'Belegung', card: 'nm', attrs: ['note'], data: [['2'], ['1'], ['3'], ['2']] },
    ],
  },
  {
    key: 'bibliothek',
    title: txt('Bibliothek', 'Library'),
    entities: [
      {
        name: 'Verlag',
        key: 'verlag_id',
        attrs: ['name', 'ort'],
        data: [
          ['Blauwal', 'Kiel'],
          ['Morgenrot', 'Ulm'],
          ['Lupe', 'Bonn'],
        ],
      },
      {
        name: 'Buch',
        key: 'buch_id',
        attrs: ['titel', 'jahr'],
        data: [
          ['Nachtzug', '2019'],
          ['Kompass', '2021'],
          ['Inselweg', '2016'],
        ],
      },
      {
        name: 'Leser',
        key: 'leser_id',
        attrs: ['name', 'alter'],
        data: [
          ['Dana', '15'],
          ['Emil', '14'],
          ['Fee', '16'],
        ],
      },
    ],
    relations: [
      { name: 'veröffentlicht', table: 'Ausgabe', card: '1n', attrs: [], data: NONE },
      { name: 'bewertet', up: true, table: 'Bewertung', card: 'nm', attrs: ['sterne'], data: [['4'], ['5'], ['3'], ['5']] },
    ],
  },
  {
    key: 'verein',
    title: txt('Sportverein', 'Sports club'),
    entities: [
      {
        name: 'Trainer',
        key: 'trainer_id',
        attrs: ['name', 'seit'],
        data: [
          ['Kim', '2018'],
          ['Toni', '2021'],
          ['Robin', '2023'],
        ],
      },
      {
        name: 'Mannschaft',
        key: 'team_id',
        attrs: ['name', 'liga'],
        data: [
          ['Falken', 'A'],
          ['Otter', 'B'],
          ['Luchse', 'A'],
        ],
      },
      {
        name: 'Mitglied',
        key: 'mitglied_id',
        attrs: ['name', 'jahrgang'],
        data: [
          ['Ida', '2012'],
          ['Jan', '2011'],
          ['Lea', '2012'],
        ],
      },
    ],
    relations: [
      { name: 'trainiert', table: 'Training', card: '11', attrs: [], data: NONE },
      { name: 'spielt in', up: true, table: 'Aufstellung', card: '1n', attrs: ['nummer'], data: [['7'], ['10'], ['4'], ['9']] },
    ],
  },
  {
    key: 'zoo',
    title: txt('Zoo', 'Zoo'),
    entities: [
      {
        name: 'Gehege',
        key: 'gehege_id',
        attrs: ['name', 'fläche'],
        data: [
          ['Teich', '300'],
          ['Felsen', '450'],
          ['Wiese', '800'],
        ],
      },
      {
        name: 'Tier',
        key: 'tier_id',
        attrs: ['name', 'art'],
        data: [
          ['Momo', 'Otter'],
          ['Pia', 'Otter'],
          ['Rudi', 'Steinbock'],
        ],
      },
      {
        name: 'Pflegekraft',
        key: 'pflege_id',
        attrs: ['name', 'schicht'],
        data: [
          ['Sam', 'früh'],
          ['Uli', 'spät'],
          ['Mika', 'früh'],
        ],
      },
    ],
    relations: [
      { name: 'beherbergt', table: 'Haltung', card: '1n', attrs: [], data: NONE },
      { name: 'versorgt', up: true, table: 'Pflege', card: 'nm', attrs: ['seit'], data: [['2020'], ['2022'], ['2021'], ['2024']] },
    ],
  },
];
export const modelOf = (key: string): Model => MODELS.find((m) => m.key === key) ?? MODELS[0]!;

/** Kardinalitäten aus dem Link lesen („1nnm“); Unlesbares ersetzt der Vorschlag des Modells. */
export function readCards(m: Model, raw: string): [Card, Card] {
  const at = (i: 0 | 1): Card => CARDS.find((c) => c === raw.slice(i * 2, i * 2 + 2)) ?? m.relations[i].card;
  return [at(0), at(1)];
}
export const nextCard = (c: Card): Card => CARDS[(CARDS.indexOf(c) + 1) % CARDS.length]!;

/* ---------------- Tabellenschema ---------------- */
export interface Column {
  name: string;
  pk: boolean;
  /** Tabelle, auf die der Fremdschlüssel zeigt. */
  ref?: string;
}
export interface Table {
  name: string;
  cols: Column[];
  /** Beziehung, aus der die Tabelle entstanden ist, sonst -1. */
  rel: number;
}
/** Tabelle, in die der Fremdschlüssel von Beziehung `i` kommt: 0/1/2 oder -1 (eigene Tabelle). */
export const homeOf = (i: number, c: Card): number => (c === 'nm' ? -1 : c === 'n1' ? i : i + 1);

/**
 * Überführung in Schritten: erst je Entitätstyp eine Tabelle (Schritt 1–3),
 * dann die beiden Beziehungen (Schritt 4 und 5).
 */
export const STEPS = 5;
export function schemaOf(m: Model, cards: readonly [Card, Card], steps = STEPS): Table[] {
  const tables: Table[] = m.entities.slice(0, steps).map((e) => ({ name: e.name, rel: -1, cols: [{ name: e.key, pk: true }, ...e.attrs.map((a) => ({ name: a, pk: false }))] }));
  m.relations.slice(0, Math.max(0, steps - 3)).forEach((r, i) => {
    const [a, b] = [m.entities[i]!, m.entities[i + 1]!];
    const extra = r.attrs.map((x) => ({ name: x, pk: false }));
    const home = homeOf(i, cards[i]!);
    if (home < 0)
      tables.push({
        name: r.table,
        rel: i,
        cols: [{ name: a.key, pk: true, ref: a.name }, { name: b.key, pk: true, ref: b.name }, ...extra],
      });
    else {
      const from = home === i ? b : a;
      tables[home]!.cols.push({ name: from.key, pk: false, ref: from.name }, ...extra);
    }
  });
  return tables;
}
export const foreignKeys = (tables: readonly Table[]): number => tables.reduce((n, t) => n + t.cols.filter((c) => c.ref).length, 0);

/** Beispielpaare (Zeile von A, Zeile von B), die zur Kardinalität passen. */
export const PAIRS_FOR: Record<Card, readonly (readonly [number, number])[]> = {
  '11': [
    [0, 0],
    [1, 1],
    [2, 2],
  ],
  '1n': [
    [0, 0],
    [0, 1],
    [1, 2],
  ],
  n1: [
    [0, 0],
    [1, 0],
    [2, 1],
  ],
  nm: [
    [0, 0],
    [0, 1],
    [1, 1],
    [2, 2],
  ],
};
/** Zeilen aller Tabellen; Schlüssel sind die Zeilennummern ab 1. */
export function rowsOf(m: Model, cards: readonly [Card, Card], steps = STEPS): string[][][] {
  return schemaOf(m, cards, steps).map((t, ti) => {
    if (t.rel >= 0) return PAIRS_FOR[cards[t.rel]!].map(([a, b], k) => [String(a + 1), String(b + 1), ...m.relations[t.rel]!.data[k]!]);
    return m.entities[ti]!.data.map((d, row) => {
      const cells = [String(row + 1), ...d];
      m.relations.slice(0, Math.max(0, steps - 3)).forEach((r, i) => {
        if (homeOf(i, cards[i]!) !== ti) return;
        const k = PAIRS_FOR[cards[i]!].findIndex((p) => (ti === i ? p[0] : p[1]) === row);
        const pair = PAIRS_FOR[cards[i]!][k]!;
        cells.push(String((ti === i ? pair[1] : pair[0]) + 1), ...r.data[k]!);
      });
      return cells;
    });
  });
}

/* ---------------- Verbindungen und Kardinalität ---------------- */
export type Link = readonly [a: number, b: number];
/** Größte Zahl von Partnern: eines A und eines B. */
export function most(links: readonly Link[]): { ofA: number; ofB: number } {
  const max = (side: 0 | 1) => Math.max(0, ...links.map((l) => links.filter((k) => k[side] === l[side]).length));
  return { ofA: max(0), ofB: max(1) };
}
/** Sind die Daten mit der Kardinalität erlaubt? */
export function fits(c: Card, links: readonly Link[]): boolean {
  const { ofA, ofB } = most(links);
  return (manyB(c) || ofA <= 1) && (manyA(c) || ofB <= 1);
}
/** Engste Kardinalität, die zu den Daten passt. */
export const tightest = (links: readonly Link[]): Card => CARDS.find((c) => fits(c, links))!;
/** Vergleich mit der Regel: erlaubt `c` zu wenig oder zu viel? */
export function compare(c: Card, rule: Card): { narrow: boolean; wide: boolean } {
  return { narrow: (manyA(rule) && !manyA(c)) || (manyB(rule) && !manyB(c)), wide: (!manyA(rule) && manyA(c)) || (!manyB(rule) && manyB(c)) };
}
